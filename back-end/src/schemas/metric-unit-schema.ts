import Joi from 'joi';
import { generateValidationErrorMessage } from '../helpers/validation/schema-validation-util';
import { filterSchema } from './common-schema';

export const addMetricUnitSchema = {
    body: Joi.object({
        name: Joi.string().trim().max(50).required().messages(generateValidationErrorMessage('Name')),
    }),
};

export const updateMetricUnitSchema = {
    body: Joi.object({
        refId: Joi.string().required().length(36).messages(generateValidationErrorMessage('Metric unit ID')),
        name: Joi.string().trim().max(50).required().messages(generateValidationErrorMessage('Name')),
    }),
};

export const getMultipleMetricUnitsSchema = { query: filterSchema };
