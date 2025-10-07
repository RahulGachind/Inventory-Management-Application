import Joi from 'joi';
import { generateValidationErrorMessage } from '../helpers/validation/schema-validation-util';
import { commentSchema } from './comment-schema';
import { ProductCategoryTypes } from '../constants/type-constants';
import { filterSchema } from './common-schema';
import { isValidDate } from '../helpers/validation/format-validation-util';
import { selectedStocksSchema } from './stock-schema';

export const addManuProductSchema = {
    body: Joi.object({
        productDefinition: Joi.string().length(36).required().messages(generateValidationErrorMessage('Product definition ID')),
        quantityProduced: Joi.number().disallow(0).required().messages(generateValidationErrorMessage('Quantity produced')),
        comment: Joi.array().items(commentSchema).optional().messages(generateValidationErrorMessage('Comments')),
        expiryDate: Joi.string()
            .required()
            .custom((value, helpers) => {
                if (!isValidDate(value)) return helpers.error('date.format');

                return value;
            })
            .messages(generateValidationErrorMessage('Expiry date')),
        rawMaterialCost: Joi.number().precision(2).optional().messages(generateValidationErrorMessage('Raw material cost')),
        manufacturingCost: Joi.number().precision(2).optional().messages(generateValidationErrorMessage('Manufacturing cost')),
        totalCost: Joi.number().precision(2).optional().messages(generateValidationErrorMessage('Total cost')),
        unitCost: Joi.number().precision(2).optional().messages(generateValidationErrorMessage('Unit cost')),
        selectedStocks: Joi.array().items(selectedStocksSchema).required().messages(generateValidationErrorMessage('Selected stock list')),
    }),
};

export const getMultipleManuProductSchema = {
    query: filterSchema.keys({
        category: Joi.array()
            .optional()
            .items(Joi.string().valid(...Object.values(ProductCategoryTypes)))
            .messages(generateValidationErrorMessage('Category')),
    }),
};
