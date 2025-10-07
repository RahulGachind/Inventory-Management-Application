import Joi from 'joi';
import { phoneNumberRegex } from '../helpers/validation/regex-util';
import { generateValidationErrorMessage } from '../helpers/validation/schema-validation-util';
import { commentSchema } from './comment-schema';
import { filterSchema } from './common-schema';

const commonSupplierSchema = Joi.object({
    description: Joi.string().optional().allow('').messages(generateValidationErrorMessage('Description')),
    contactPerson: Joi.string().trim().max(150).optional().allow('').messages(generateValidationErrorMessage('Contact Person')),
    phoneNumber: Joi.string()
        .trim()
        .allow('')
        .regex(phoneNumberRegex)
        // .custom((value, helpers) => {
        //     // Remove spaces and dashes
        //     const cleanedValue = value.replace(/\s|-/g, '');

        //     // Validate the phone number with or without +91
        //     if (!indianPhoneWithCodeRegex.test(cleanedValue)) {
        //         return helpers.error('any.custom', { message: 'Invalid Indian phone number. Must start with +91 (optional) and have 10 digits.' });
        //     }
        //     // 'Invalid Indian phone number. Must start with +91 (optional) and have 10 digits.';
        //     return cleanedValue; // Return cleaned value if valid
        // })
        .messages(generateValidationErrorMessage('Phone Number')),
    email: Joi.string().trim().email().optional().allow('').messages(generateValidationErrorMessage('Email')),
    address: Joi.string().optional().allow('').messages(generateValidationErrorMessage('Address')),
    postalCode: Joi.string().trim().max(10).optional().allow('').messages(generateValidationErrorMessage('Postal code')),
    comment: Joi.array().items(commentSchema).optional().messages(generateValidationErrorMessage('Comments')),
});

export const addSupplierSchema = {
    body: commonSupplierSchema.keys({
        name: Joi.string().trim().max(150).required().messages(generateValidationErrorMessage('Name')),
    }),
};

export const updateSupplierSchema = {
    body: commonSupplierSchema.keys({
        refId: Joi.string().required().length(36).messages(generateValidationErrorMessage('Supplier ID')),
        name: Joi.string().trim().max(150).optional().messages(generateValidationErrorMessage('Name')),
    }),
};

export const getMultipleSupplierSchema = {
    query: filterSchema,
};
