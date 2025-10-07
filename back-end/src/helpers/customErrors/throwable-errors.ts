import { HttpStatusCode, HttpErrorType } from '../../constants/http-constants';
import { CustomError } from './custom-error';

class AuthenticationError extends CustomError {
    readonly statusCode!: HttpStatusCode;
    readonly type!: HttpErrorType;

    constructor(message: string, errorDetails: Record<string, string> = {}) {
        super(message, errorDetails);
        this.statusCode = HttpStatusCode.AUTHENTICATION_ERROR;
        this.type = HttpErrorType.AUTHENTICATION_ERROR;

        Object.setPrototypeOf(this, AuthenticationError.prototype);
    }
}

class AuthorizationError extends CustomError {
    readonly statusCode!: HttpStatusCode;
    readonly type!: HttpErrorType;

    constructor(message: string, errorDetails: Record<string, string> = {}) {
        super(message, errorDetails);
        this.statusCode = HttpStatusCode.AUTHORIZATION_ERROR;
        this.type = HttpErrorType.AUTHORIZATION_ERROR;

        Object.setPrototypeOf(this, AuthorizationError.prototype);
    }
}

class ClientError extends CustomError {
    readonly statusCode!: HttpStatusCode;
    readonly type!: HttpErrorType;

    constructor(message: string, errorDetails: Record<string, string> = {}) {
        super(message, errorDetails);
        this.statusCode = HttpStatusCode.CLIENT_ERROR;
        this.type = HttpErrorType.CLIENT_ERROR;

        Object.setPrototypeOf(this, ClientError.prototype);
    }
}

class UnprocessableEntityError extends CustomError {
    readonly statusCode!: HttpStatusCode;
    readonly type!: HttpErrorType;

    constructor(message: string, errorDetails: Record<string, string> = {}) {
        super(message, errorDetails);
        this.statusCode = HttpStatusCode.UNPROCESSABLE_ENTITY_ERROR;
        this.type = HttpErrorType.UNPROCESSABLE_ENTITY_ERROR;

        Object.setPrototypeOf(this, UnprocessableEntityError.prototype);
    }
}

class InternalError extends CustomError {
    readonly statusCode!: HttpStatusCode;
    readonly type!: HttpErrorType;

    constructor(message: string, errorDetails: Record<string, string> = {}) {
        super(message, errorDetails);
        this.statusCode = HttpStatusCode.INTERNAL_ERROR;
        this.type = HttpErrorType.INTERNAL_ERROR;

        Object.setPrototypeOf(this, InternalError.prototype);
    }
}

class NotAcceptableError extends CustomError {
    statusCode!: HttpStatusCode;
    type!: HttpErrorType;

    constructor(message: string, errorDetails: Record<string, string> = {}) {
        super(message, errorDetails);
        this.statusCode = HttpStatusCode.NOT_ACCEPTABLE_ERROR;
        this.type = HttpErrorType.NOT_ACCEPTABLE_ERROR;

        Object.setPrototypeOf(this, NotAcceptableError.prototype);
    }
}

class ConflictError extends CustomError {
    statusCode!: HttpStatusCode;
    type!: HttpErrorType;

    constructor(message: string, errorDetails: Record<string, string> = {}) {
        super(message, errorDetails);
        this.statusCode = HttpStatusCode.CONFLICT_ERROR;
        this.type = HttpErrorType.CONFLICT_ERROR;

        Object.setPrototypeOf(this, ConflictError.prototype);
    }
}

class NotFoundError extends CustomError {
    statusCode!: HttpStatusCode;
    type!: HttpErrorType;

    constructor(message: string, errorDetails: Record<string, string> = {}) {
        super(message, errorDetails);

        this.statusCode = HttpStatusCode.NOT_FOUND_ERROR;
        this.type = HttpErrorType.NOT_FOUND_ERROR;

        Object.setPrototypeOf(this, NotFoundError.prototype);
    }
}

export {
    AuthenticationError,
    AuthorizationError,
    ClientError,
    ConflictError,
    InternalError,
    NotAcceptableError,
    NotFoundError,
    UnprocessableEntityError,
};
