import Joi from 'joi';
import { generateValidationErrorMessage } from '../helpers/validation/schema-validation-util';

export const filterSchema = Joi.object({
    count: Joi.number().optional().positive().messages(generateValidationErrorMessage('Take')),
    page: Joi.number().optional().positive().messages(generateValidationErrorMessage('Page')),
    orderColumn: Joi.string().optional().allow('').messages(generateValidationErrorMessage('Order column')),
    searchColumns: Joi.array().items(Joi.string()).optional().messages(generateValidationErrorMessage('Search columns')),
    isAscOrder: Joi.boolean().optional().messages(generateValidationErrorMessage('Ascending order')),
    pattern: Joi.string().optional().allow('').messages(generateValidationErrorMessage('Pattern')),
});

export const individualEntitySchema = (entity: string) => ({
    params: Joi.object({
        refId: Joi.string()
            .required()
            .length(36)
            .messages(generateValidationErrorMessage(`${entity} ID`)),
    }),
});
