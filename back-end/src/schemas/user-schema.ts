import Joi from 'joi';
import { generateValidationErrorMessage } from '../helpers/validation/schema-validation-util';
import { RoleTypes } from '../constants/type-constants';
import { nameRegex, passwordRegex } from '../helpers/validation/regex-util';

export const signUpSchema = {
    body: Joi.object({
        firstName: Joi.string().trim().required().regex(nameRegex).messages(generateValidationErrorMessage('First name')),
        lastName: Joi.string().trim().required().regex(nameRegex).messages(generateValidationErrorMessage('Last name')),
        email: Joi.string().trim().email().required().messages(generateValidationErrorMessage('Email')),
        password: Joi.string().trim().required().regex(passwordRegex).messages(generateValidationErrorMessage('Password')),
        role: Joi.string()
            .trim()
            .valid(...Object.values(RoleTypes))
            .optional()
            .messages(generateValidationErrorMessage('Role')),
    }),
};

export const validateUserSchema = {
    body: Joi.object({
        email: Joi.string().trim().email().required().messages(generateValidationErrorMessage('Email')),
    }),
};

export const loginSchema = {
    body: Joi.object({
        email: Joi.string().trim().email().required().messages(generateValidationErrorMessage('Email')),
        password: Joi.string().trim().required().messages(generateValidationErrorMessage('Password')),
    }),
};
