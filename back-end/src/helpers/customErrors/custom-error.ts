import { HttpErrorType, HttpStatusCode } from '../../constants/http-constants';
import { FailureResponseModel } from '../../models/application-models';
import { buildFailureResponse } from '../api-util';

abstract class CustomError extends Error {
    abstract readonly statusCode: HttpStatusCode;
    abstract readonly type: HttpErrorType;
    private _errorDetails: Record<string, string> = {};

    constructor(message: string, errorDetails: Record<string, string> = {}) {
        super(message);
        this._errorDetails = errorDetails;

        Object.setPrototypeOf(this, CustomError.prototype);
        Error.captureStackTrace(this);
    }

    getErrorDetails(): FailureResponseModel {
        return buildFailureResponse(this.message, {}, this._errorDetails);
    }
}

export { CustomError };
