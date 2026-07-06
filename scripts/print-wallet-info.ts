import * as fs from 'fs';
import * as path from 'path';
import { PrivateKey, KeyAlgorithm } from 'casper-js-sdk';

const pemPath = path.join(process.cwd(), 'keys', 'Account 1_secret_key.pem');
const pemContent = fs.readFileSync(pemPath, 'utf8');
const privateKey = PrivateKey.fromPem(pemContent, KeyAlgorithm.SECP256K1);

console.log('Public key (hex):', privateKey.publicKey.toHex());
console.log('Account hash:', privateKey.publicKey.accountHash().toPrefixedString());
console.log('PEM path (keep this private):', pemPath);
