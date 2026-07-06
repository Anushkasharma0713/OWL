type LogLevel = 'info' | 'warn' | 'error' | 'debug';

const COLORS: Record<LogLevel | 'agent' | 'tx' | 'reset', string> = {
  info: '\x1b[34m',
  warn: '\x1b[33m',
  error: '\x1b[31m',
  debug: '\x1b[90m',
  agent: '\x1b[32m',
  tx: '\x1b[36m',
  reset: '\x1b[0m',
};

function timestamp(): string {
  return new Date().toISOString();
}

function formatData(data?: object): string {
  return data ? ` | ${JSON.stringify(data)}` : '';
}

export function log(level: LogLevel, message: string, data?: object): void {
  const color = COLORS[level];
  console.log(
    `${color}[${timestamp()}] [${level.toUpperCase()}]${COLORS.reset} ${message}${formatData(data)}`,
  );
}

export function agentAction(action: string, details: object): void {
  console.log(
    `${COLORS.agent}[${timestamp()}] [AGENT] ${action}${COLORS.reset}${formatData(details)}`,
  );
}

export function txLog(txHash: string, action: string, amount?: string): void {
  const amountStr = amount ? ` amount=${amount}` : '';
  console.log(
    `${COLORS.tx}[${timestamp()}] [TX] ${action}${amountStr} | hash=${txHash}${COLORS.reset}`,
  );
}
