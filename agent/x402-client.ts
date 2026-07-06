import axios, { AxiosRequestConfig } from 'axios';
import fs from 'fs';
import path from 'path';
import {
  AccountHash,
  Deploy,
  KeyAlgorithm,
  NativeTransferBuilder,
  PrivateKey,
  PublicKey,
  TransactionV1,
} from 'casper-js-sdk';
import { log, txLog } from './logger';

export interface X402Response {
  data: unknown;
  paymentTxHash?: string;
  paidAmount?: string;
}

export interface RequestOptions {
  headers?: Record<string, string>;
  params?: Record<string, string>;
}

export class X402PaymentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'X402PaymentError';
  }
}

export class X402Client {
  private privateKey: PrivateKey;
  private publicKey: PublicKey;

  constructor(
  privateKeyHex: string,
  publicKeyHex: string,
  private nodeUrl: string,
  private chainName: string,
  private facilitatorUrl: string,
) {
  this.publicKey = PublicKey.fromHex(publicKeyHex);

  if (privateKeyHex && privateKeyHex.trim() !== "") {
    this.privateKey = PrivateKey.fromHex(
      privateKeyHex,
      KeyAlgorithm.ED25519
    );
  } else {
    const pemPath =
      process.env.ACCOUNT_PRIVATE_KEY_PATH || "";

    const pem = fs.readFileSync(
      path.resolve(process.cwd(), pemPath),
      "utf8"
    );

    this.privateKey = PrivateKey.fromPem(
      pem,
      KeyAlgorithm.ED25519
    );
  }
}

  async buildPaymentProof(toAddress: string, amountMotes: string): Promise<string> {
    log('info', 'Building x402 payment proof', { toAddress, amountMotes });

    const transferId = Date.now();
    const builder = new NativeTransferBuilder()
      .from(this.publicKey)
      .amount(amountMotes)
      .id(transferId)
      .chainName(this.chainName)
      .payment(100_000_000);

    let transaction;
    if (toAddress.startsWith('account-hash-')) {
      transaction = builder
        .targetAccountHash(AccountHash.fromString(toAddress))
        .build();
    } else {
      try {
        transaction = builder.target(PublicKey.fromHex(toAddress)).buildFor1_5();
      } catch {
        transaction = builder
          .targetAccountHash(AccountHash.fromString(`account-hash-${toAddress}`))
          .build();
      }
    }

    transaction.sign(this.privateKey);

    const deploy = transaction.getDeploy();
    if (deploy) {
      return Buffer.from(JSON.stringify(Deploy.toJSON(deploy))).toString('base64');
    }

    const txV1 = transaction.getTransactionV1();
    if (txV1) {
      return Buffer.from(JSON.stringify(TransactionV1.toJSON(txV1))).toString('base64');
    }

    throw new X402PaymentError('Failed to build payment proof');
  }

  async request(url: string, options: RequestOptions = {}): Promise<X402Response> {
    log('info', 'x402 GET request', { url });

    const config: AxiosRequestConfig = {
      method: 'GET',
      url,
      headers: options.headers ?? {},
      params: options.params,
      validateStatus: () => true,
    };

    let response = await axios.request(config);

    if (response.status === 200) {
      log('info', 'x402 response 200 — no payment required');
      return { data: response.data };
    }

    if (response.status !== 402) {
      throw new X402PaymentError(`Unexpected status ${response.status}`);
    }

    log('warn', 'Received 402 Payment Required');

    const payeeAddress = String(response.headers['x-payment-address'] ?? '');
    const amount = String(response.headers['x-payment-amount'] ?? '');
    const network = String(response.headers['x-payment-network'] ?? '');

    if (!payeeAddress || !amount) {
      throw new X402PaymentError('Missing X-Payment headers on 402 response');
    }

    log('info', 'Payment headers parsed', { payeeAddress, amount, network });

    const proof = await this.buildPaymentProof(payeeAddress, amount);
    const paymentHeader = `casper:${payeeAddress}:${amount}:${proof}`;

    log('info', 'Retrying with X-Payment header');
    response = await axios.request({
      ...config,
      headers: { ...config.headers, 'X-Payment': paymentHeader },
    });

    if (response.status === 402) {
      throw new X402PaymentError('Payment rejected — still receiving 402');
    }
    if (response.status !== 200) {
      throw new X402PaymentError(`Request failed after payment: ${response.status}`);
    }

    const proofJson = JSON.parse(Buffer.from(proof, 'base64').toString('utf8')) as {
      hash?: string;
    };
    const paymentTxHash = proofJson.hash;

    if (paymentTxHash) {
      txLog(paymentTxHash, 'x402 payment settled', amount);
    }

    log('info', 'x402 flow complete — 200 OK');
    return { data: response.data, paymentTxHash, paidAmount: amount };
  }
}
