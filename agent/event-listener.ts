import { EventSource } from 'eventsource';
import { log } from './logger';

export interface CasperEvent {
  type: 'Deploy' | 'Transfer' | 'ContractCall' | 'BlockAdded';
  hash: string;
  timestamp: string;
  data: object;
}

type EventCallback = (event: CasperEvent) => void;

export class CasperEventListener {
  private source: EventSource | null = null;
  private deployCallbacks: EventCallback[] = [];
  private transferCallbacks: EventCallback[] = [];
  private contractCallCallbacks: EventCallback[] = [];
  private generalCallback: (event: CasperEvent) => void;

  constructor(
    private nodeUrl: string,
    eventCallback: (event: CasperEvent) => void,
  ) {
    this.generalCallback = eventCallback;
  }

  start(): void {
    if (this.source) return;

    const url = `${this.nodeUrl.replace(/\/$/, '')}/events/main`;
    log('info', 'Starting Casper SSE listener', { url });

    const source = new EventSource(url);
    this.source = source;

    source.onmessage = (message) => {
      this.handleRawMessage(message.data);
    };

    source.onerror = (error) => {
      log('warn', 'SSE connection error', { error: String(error) });
    };
  }

  stop(): void {
    if (!this.source) return;
    this.source.close();
    this.source = null;
    log('info', 'Casper SSE listener stopped');
  }

  onDeploy(callback: EventCallback): void {
    this.deployCallbacks.push(callback);
  }

  onTransfer(callback: EventCallback): void {
    this.transferCallbacks.push(callback);
  }

  onContractCall(callback: EventCallback): void {
    this.contractCallCallbacks.push(callback);
  }

  handleRawMessage(raw: string): void {
    const event = this.parseEvent(raw);
    if (!event) return;

    log('debug', 'SSE event received', { type: event.type, hash: event.hash });
    this.generalCallback(event);
    this.dispatch(event);
  }

  private parseEvent(raw: string): CasperEvent | null {
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const type = String(parsed.type ?? parsed.eventType ?? 'Deploy') as CasperEvent['type'];
      const hash = String(parsed.hash ?? parsed.deploy_hash ?? parsed.transaction_hash ?? '');
      const timestamp = String(parsed.timestamp ?? new Date().toISOString());

      if (!hash) return null;

      return {
        type,
        hash,
        timestamp,
        data: parsed,
      };
    } catch {
      return null;
    }
  }

  private dispatch(event: CasperEvent): void {
    if (event.type === 'Deploy') {
      this.deployCallbacks.forEach((cb) => cb(event));
    }
    if (event.type === 'Transfer') {
      this.transferCallbacks.forEach((cb) => cb(event));
    }
    if (event.type === 'ContractCall') {
      this.contractCallCallbacks.forEach((cb) => cb(event));
    }
  }
}
