import Joi from 'joi';
import { join } from 'path';
import { generateValidationErrorMessage } from '../helpers/validation/schema-validation-util';
import { filterSchema } from './common-schema';

const formulaItemSchema = Joi.object({
    rawMaterial: Joi.string().required().length(36).messages(generateValidationErrorMessage('Raw material ID')),
    quantity: Joi.number().precision(3).required().messages(generateValidationErrorMessage('Quantity')),
});

export const formulaSchema = Joi.object({
    formulaPrefix: Joi.string().optional().allow('').messages(generateValidationErrorMessage('Formula prefix')),
    formulaItems: Joi.array().items(formulaItemSchema).min(1).required().messages(generateValidationErrorMessage('Formula items')),
});

/* API schemas */

export const createFormulaSchema = {
    body: formulaSchema.keys({
        productDefinitionId: Joi.string().length(36).required().messages(generateValidationErrorMessage('Product definition ID')),
    }),
};

export const getFormulaeSchema = { query: filterSchema };
