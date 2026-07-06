import { config } from './config';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LEVELS: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const COLORS: Record<LogLevel | 'reset', string> = {
  debug: '\x1b[90m',
  info: '\x1b[36m',
  warn: '\x1b[33m',
  error: '\x1b[31m',
  reset: '\x1b[0m',
};

function shouldLog(level: LogLevel): boolean {
  return LEVELS[level] >= LEVELS[config.logLevel];
}

function write(level: LogLevel, message: string, meta?: Record<string, unknown>): void {
  if (!shouldLog(level)) return;
  const metaStr = meta ? ` ${JSON.stringify(meta)}` : '';
  console.log(
    `${COLORS[level]}[${new Date().toISOString()}] [${level.toUpperCase()}]${COLORS.reset} ${message}${metaStr}`,
  );
}

export const logger = {
  debug(message: string, meta?: Record<string, unknown>): void {
    write('debug', message, meta);
  },
  info(message: string, meta?: Record<string, unknown>): void {
    write('info', message, meta);
  },
  warn(message: string, meta?: Record<string, unknown>): void {
    write('warn', message, meta);
  },
  error(message: string, meta?: Record<string, unknown>): void {
    write('error', message, meta);
  },
  request(meta: Record<string, unknown>): void {
    write('info', 'HTTP request', meta);
  },
  payment(message: string, meta?: Record<string, unknown>): void {
    write('info', `[payment] ${message}`, meta);
  },
  startup(message: string, meta?: Record<string, unknown>): void {
    write('info', `[startup] ${message}`, meta);
  },
};
