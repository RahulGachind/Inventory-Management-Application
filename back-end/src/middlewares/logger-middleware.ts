import { NextFunction, Request, Response } from 'express';
import CustomLogger from '../configs/logger-config';

export function logProcessTime(request: Request, response: Response, next: NextFunction) {
  const logger = new CustomLogger('LOGGER-MIDDLEWARE');
  const startTime = process.hrtime();

  response.on('finish', () => {
    const endTime = process.hrtime(startTime);
    const endTimeInMs = (endTime[0] * 1000 + endTime[1] / 1e6).toFixed(3);
    logger.logInfo(
      `Time taken to process - [${request.method.toUpperCase()}] - [${request.originalUrl}] - ${endTimeInMs}ms`,
    );
  });
  next();
}
