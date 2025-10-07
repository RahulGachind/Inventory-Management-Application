import { Request, Response } from 'express';
import CustomLogger from '../configs/logger-config';
import { HttpStatusCode } from '../constants/http-constants';
import { FailureResponseModel, SuccessResponseModel } from '../models/application-models';

/* Logger util */
export function logEntry(logger: CustomLogger, request: Request, data: any = {}) {
    logger.logInfo(`Entry of [${request.method}] - ${request.originalUrl}`, data);
}

export function logExit(logger: CustomLogger, request: Request, statusCode: HttpStatusCode, body: any = {}) {
    logger.logInfo(`Exit of [${request.originalUrl}] with success response. Status: ${statusCode}`, body);
}

/* Response util */

export function buildSuccessResponse(message: string, body: any = {}): SuccessResponseModel {
    return { message, data: body };
}

export function buildFailureResponse(message: string, body: any = {}, errors: Record<string, string> = {}): FailureResponseModel {
    return { message, data: body, errors };
}

export function sendResponse(
    logger: CustomLogger,
    request: Request,
    response: Response,
    statusCode: HttpStatusCode,
    message: string = '',
    body: any = {},
) {
    const responseBody = buildFailureResponse(message, body);
    logExit(logger, request, statusCode, responseBody);
    response.status(statusCode).json(buildSuccessResponse(message, body));
}

export function fullJitterDelay(retryCount: number): number {
    const baseDelay = Math.pow(2, retryCount) * 1000; // exponential backoff base
    const jitter = Math.random() * baseDelay; // random jitter
    console.log(jitter);
    
    return jitter;
}