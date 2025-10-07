import Joi from 'joi';
import { generateValidationErrorMessage } from '../helpers/validation/schema-validation-util';

export const commentSchema: Joi.ObjectSchema = Joi.object({
    key: Joi.string().required().messages(generateValidationErrorMessage("Comment's key")),
    value: Joi.string().required().messages(generateValidationErrorMessage("Comment's value")),
});
