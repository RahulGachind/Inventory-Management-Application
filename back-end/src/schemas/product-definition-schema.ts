import Joi from 'joi';
import { ProductCategoryTypes } from '../constants/type-constants';
import { generateValidationErrorMessage } from '../helpers/validation/schema-validation-util';
import { commentSchema } from './comment-schema';
import { filterSchema } from './common-schema';
import { formulaSchema } from './formula-schema';

export const addProductDefSchema = {
    body: formulaSchema.keys({
        name: Joi.string().trim().max(150).required().messages(generateValidationErrorMessage('Name')),
        description: Joi.string().optional().allow('').messages(generateValidationErrorMessage('Description')),
        category: Joi.string()
            .required()
            .valid(...Object.values(ProductCategoryTypes))
            .messages(generateValidationErrorMessage('Category')),
        comment: Joi.array().items(commentSchema).optional().messages(generateValidationErrorMessage('Comments')),
    }),
};

export const updateProductDefSchema = {
    body: Joi.object({
        refId: Joi.string().required().length(36).messages(generateValidationErrorMessage('Product definition ID')),
        name: Joi.string().trim().max(150).optional().messages(generateValidationErrorMessage('Name')),
        description: Joi.string().optional().allow('').messages(generateValidationErrorMessage('Description')),
        category: Joi.string()
            .optional()
            .valid(...Object.values(ProductCategoryTypes))
            .messages(generateValidationErrorMessage('Category')),
        comment: Joi.array().items(commentSchema).optional().messages(generateValidationErrorMessage('Comments')),
    }),
};

export const getMultipleProductDefSchema = {
    query: filterSchema.keys({
        category: Joi.array()
            .optional()
            .items(Joi.string().valid(...Object.values(ProductCategoryTypes)))
            .messages(generateValidationErrorMessage('Category')),
    }),
};
