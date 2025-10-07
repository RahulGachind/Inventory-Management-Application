import Joi from 'joi';
import { generateValidationErrorMessage } from '../helpers/validation/schema-validation-util';
import { commentSchema } from './comment-schema';
import { filterSchema } from './common-schema';
import { isValidDate } from '../helpers/validation/format-validation-util';
import { StockStatus } from '../constants/type-constants';

export const addStockSchema = {
    body: Joi.object({
        rawMaterial: Joi.string().required().length(36).messages(generateValidationErrorMessage('Raw material')),
        supplier: Joi.string().optional().length(36).messages(generateValidationErrorMessage('Supplier')),
        purchaseId: Joi.string().optional().messages(generateValidationErrorMessage('Purchase ID')),
        stockQuantity: Joi.number().precision(3).required().messages(generateValidationErrorMessage('Stock quantity')),
        costPerUnit: Joi.number().precision(2).required().messages(generateValidationErrorMessage('Cost per unit')),
        purchaseCost: Joi.number().precision(2).required().messages(generateValidationErrorMessage('Purchase cost')),
        comment: Joi.array().items(commentSchema).optional().messages(generateValidationErrorMessage('Comments')),
        expiryDate: Joi.string()
            .required()
            .custom((value, helpers) => {
                if (!isValidDate(value)) return helpers.error('date.format');

                return value;
            })
            .messages(generateValidationErrorMessage('Expiry date')),
    }).or('purchaseCost', 'costPerUnit'),
};

export const updateStockSchema = {
    body: Joi.object({
        refId: Joi.string().required().length(36).messages(generateValidationErrorMessage('Stock ID')),
        supplier: Joi.string().optional().length(36).messages(generateValidationErrorMessage('Supplier')),
        rawMaterial: Joi.string().optional().length(36).messages(generateValidationErrorMessage('Raw material')),
        stockQuantity: Joi.number().precision(3).optional().messages(generateValidationErrorMessage('Stock quantity')),
        costPerUnit: Joi.number().precision(2).optional().messages(generateValidationErrorMessage('Cost per unit')),
        purchaseCost: Joi.number().precision(2).optional().messages(generateValidationErrorMessage('Purchase cost')),
        comment: Joi.array().items(commentSchema).optional().messages(generateValidationErrorMessage('Comments')),
        expiryDate: Joi.string()
            .optional()
            .custom((value, helpers) => {
                if (!isValidDate(value)) return helpers.error('date.format');

                return value;
            })
            .messages(generateValidationErrorMessage('Expiry date')),
    }),
};

export const getMultipleStocksSchema = {
    query: filterSchema.keys({
        status: Joi.string()
            .optional()
            .valid(...Object.values(StockStatus))
            .messages(generateValidationErrorMessage('Status')),
        supplier: Joi.string().optional().length(36).messages(generateValidationErrorMessage('Supplier')),
        rawMaterial: Joi.string().optional().length(36).messages(generateValidationErrorMessage('Raw material')),
    }),
};

/* Extra schemas */

export const selectedStocksSchema = Joi.object({
    stock: Joi.string().required().length(36).messages(generateValidationErrorMessage('Stock ID')),
    quantity: Joi.number().precision(3).required().messages(generateValidationErrorMessage('quantity')),
});
