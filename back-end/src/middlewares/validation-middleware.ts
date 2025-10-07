import { NextFunction, Request, Response } from 'express';
import Joi, { ValidationErrorItem } from 'joi';
import CustomLogger from '../configs/logger-config';
import { ClientError } from '../helpers/customErrors/throwable-errors';
import { pickKeys } from '../helpers/validation/object-util';
import { capitalizeFirstLetter } from '../helpers/common-utils';

const logger: CustomLogger = new CustomLogger('VALIDATION-MIDDLEWARE');

export function validateRequest(schema: object) {
    return (request: Request, _: Response, next: NextFunction) => {
        // pick correct object property based on the type of request
        const validSchema = pickKeys(schema, ['params', 'query', 'body']);
        const payload = pickKeys(request, Object.keys(validSchema));
        logger.logInfo(`Validating the payload for the request to  [${request.method}] - ${request.url}`, payload);

        // validate for errors.
        const { value, error } = Joi.compile(validSchema)
            .prefs({ errors: { label: 'key' }, abortEarly: false })
            .validate(payload);

        // construct and send error response.
        if (error) {
            // get error details
            const joiErrorDetails: ValidationErrorItem[] = error.details;
            logger.logError(`Error in validating the request to [${request.method}] - ${request.url}`, joiErrorDetails);

            // construct error body.
            const errorBody = joiErrorDetails.reduce((errorObj: Record<string, any>, error) => {
                const { type, context, message } = error;
                if (type === 'object.unknown') {
                    errorObj[context?.label!] = `${context?.label} is not allowed`;
                } else if (type === 'any.custom') {
                    errorObj[context?.modifiedLabel || context?.label] = context?.message;
                } else if (message.includes('"')) {
                    errorObj[context?.label!] = capitalizeFirstLetter(context?.label!) + ' ' + message.split('"').at(-1)?.trim();
                } else {
                    errorObj[context?.label!] = message;
                }

                return errorObj;
            }, {});

            // return error response;
            return next(new ClientError('Errors in payload', errorBody));
        }

        Object.assign(request, value);
        next();
    };
}
