import { NextFunction, Request, Response } from 'express';
import CustomLogger from '../configs/logger-config';
import { HttpErrorType, HttpStatusCode } from '../constants/http-constants';
import { buildFailureResponse } from '../helpers/api-util';
import { CustomError } from '../helpers/customErrors/custom-error';

const logger = new CustomLogger('ERROR-HANDLER-MIDDLEWARE');

export function errorHandler(error: any, request: Request, response: Response, next: NextFunction) {
    logger.logWarn(`Exit of API call from [${request.method}] - ${request.url} due to error!`);

    if (error instanceof CustomError) {
        const customError = error as CustomError;

        logger.logError(`[${error.type}] - ${customError.message}`, [customError.getErrorDetails(), customError.stack]);

        response.status(customError.statusCode).json(customError.getErrorDetails());
    } else {
        const responseBody = buildFailureResponse(`Server error! Please try again later. Error: ${error.message}`);

        logger.logError(`[${HttpErrorType.INTERNAL_ERROR}] - ${error.message}`, error.stack);

        response.status(HttpStatusCode.INTERNAL_ERROR).json(responseBody);
    }
}
