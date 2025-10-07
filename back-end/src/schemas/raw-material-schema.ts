import Joi from 'joi';
import { generateValidationErrorMessage } from '../helpers/validation/schema-validation-util';
import { commentSchema } from './comment-schema';
import { filterSchema } from './common-schema';

// validates stock quantity against min and max values(JOI).
function validateQuantity(value: any, helpers: Joi.CustomHelpers) {
    const { minStockLevel, maxStockLevel } = value;

    if (minStockLevel && maxStockLevel) {
        if (minStockLevel > maxStockLevel) {
            return helpers.error('any.custom', { modifiedLabel: 'minStockLevel', message: 'Must be less than the maximum quantity specified' });
        } else if (maxStockLevel < minStockLevel) {
            return helpers.error('any.custom', { modifiedLabel: 'maxStockLevel', message: 'Must be higher than the minimum quantity specified' });
        }
        return value;
    } else {
        return value;
    }
}

export const addRawMaterialSchema = {
    body: Joi.object({
        name: Joi.string().trim().max(150).required().messages(generateValidationErrorMessage('Name')),
        description: Joi.string().optional().allow('').messages(generateValidationErrorMessage('Description')),
        metricUnit: Joi.string().required().length(36).messages(generateValidationErrorMessage('Metric Unit')),
        minStockLevel: Joi.number().precision(3).required().messages(generateValidationErrorMessage('Minimum stock level')),
        maxStockLevel: Joi.number().precision(3).optional().allow(null).messages(generateValidationErrorMessage('Maximum stock level')),
        comment: Joi.array().items(commentSchema).optional().messages(generateValidationErrorMessage('Comments')),
       }).custom(validateQuantity),
};

export const updateRawMaterialSchema = {
    body: Joi.object({
        refId: Joi.string().required().length(36).messages(generateValidationErrorMessage('Raw material ID')),
        name: Joi.string().trim().max(150).optional().messages(generateValidationErrorMessage('Name')),
        description: Joi.string().optional().allow('').messages(generateValidationErrorMessage('Description')),
        metricUnit: Joi.string().optional().length(36).messages(generateValidationErrorMessage('Metric Unit')),
        minStockLevel: Joi.number().precision(3).optional().allow(null, 0).messages(generateValidationErrorMessage('Minimum stock level')),
        maxStockLevel: Joi.number().precision(3).optional().allow(null, 0).messages(generateValidationErrorMessage('Maximum stock level')),
        comment: Joi.array().items(commentSchema).optional().messages(generateValidationErrorMessage('Comments')),
    }),
};

export const getMultipleRawMaterialSchema = {
    query: filterSchema,
};
