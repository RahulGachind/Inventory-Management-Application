import Joi from 'joi';

export function generateValidationErrorMessage(field: string): Joi.LanguageMessages {
    return {
        'string.base': `Invalid format of ${field}`,
        'string.pattern.base': `Invalid format of ${field}`,
        'string.empty': `${field} cannot be empty`,
        'string.email': `Invalid format of ${field}`,
        'number.empty': `${field} cannot be empty`,
        'number.base': `Invalid format of ${field}`,
        'number.pattern.base': `Invalid format of ${field}`,
        'number.positive': `Invalid ${field}`,
        'array.base': `${field} must be an array`,
        'array.min': `${field} cannot be empty`,
        'boolean.base': `Invalid format of ${field} boolean`,
        'boolean.empty': `${field} boolean cannot be empty`,
        'any.required': `${field} is required`,
        'date.format': `Invalid format of ${field}`,
        'object.unknown': 'One of the fields in the request is not allowed',
        // 'object.missing': `Invalid ${field}`,
    };
}
