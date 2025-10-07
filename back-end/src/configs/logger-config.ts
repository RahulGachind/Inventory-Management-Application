import { Service } from 'typedi';
import winston, { format } from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';

enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
}

@Service()
class CustomLogger {
  private _logger!: winston.Logger;

  constructor(private readonly _identifier: string) {
    this._logger = this._initializeLogger();
  }

  logInfo(message: string, context?: any) {
    this._log(message, LogLevel.INFO, context);
  }

  logError(message: string, context?: any) {
    this._log(message, LogLevel.ERROR, context);
  }

  logDebug(message: string, context?: any) {
    this._log(message, LogLevel.DEBUG, context);
  }

  logWarn(message: string, context?: any) {
    this._log(message, LogLevel.WARN, context);
  }

  private _log(message: string, level: LogLevel, context?: any) {
    this._logger.log(level, message, { context: context });
  }

  private _initializeLogger(): winston.Logger {
    const logger = winston.createLogger({
      level: LogLevel.INFO,
      transports: this._getTransports(),
    });
    return logger;
  }

  private _getTransports() {
    const transports: Array<any> = [
      new winston.transports.Console({
        format: this._getFormat(),
      }),
      this._getFileTransport(),
    ];
    return transports;
  }

  private _getFileTransport(): DailyRotateFile {
    const dailyRotateFile = new DailyRotateFile({
      dirname:'logs',
      filename: 'inventory-app-%DATE%',
      extension:'.log',
      
      // zippedArchive: true,
      maxSize: '1m',
      maxFiles: '14d',
      format: this._getFormat(),
    });

    return dailyRotateFile;
  }

  private _getFormat(): winston.Logform.Format | undefined {
    const logFormat = format.combine(
      format.timestamp({ format: 'DD-MM-YYYY HH:mm:ss' }),
      format.printf(
        (info) =>
          `[${info.timestamp}] || [${info.level.toUpperCase()}] ${
            this._identifier?.length ? `|| ${this._identifier}` : ''
          } || ${info.message}${
            info.context
              ? ` || ${
                  JSON.stringify(info.context, null, 2) !== '{}'
                    ? JSON.stringify(info.context, null, 2)
                    : info.context
                }`
              : ''
          }`,
      ),
    );

    return logFormat;
  }
}

export default CustomLogger;
