export enum LogLevel {
  debug = "debug",
  info = "info",
  notice = "notice",
  warn = "warn",
  error = "error",
  critical = "critical",
}

/* eslint-disable */
export class LocalLogger {
  public level: LogLevel = LogLevel.info;
  public context: boolean = true;

  constructor(_level?: LogLevel, _context?: boolean) {
    this.level = _level || LogLevel.info;
    this.context = _context || false;
  }

  static pretty(tag: string, method: "log" | "warn" | "error", args: any) {
    const msg = Array.isArray(args) ? args[0] : args;
    const obj = Array.isArray(args) ? args[1] : undefined;

    console[method](`[${tag}]: ${msg}`, obj);
  }

  static debug(...args: any) {
    this.pretty("DEBUG", "log", args);
  }

  static info(...args: any) {
    this.pretty("INFO", "log", args);
  }

  static notice(...args: any) {
    this.pretty("NOTICE", "log", args);
  }

  static warn(...args: any) {
    this.pretty("WARN", "warn", args);
  }

  static error(...args: any) {
    this.pretty("ERROR", "error", args);
  }

  static critical(...args: any) {
    this.pretty("CRITICAL", "error", args);
  }
}
