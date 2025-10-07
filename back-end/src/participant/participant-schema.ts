import Joi from "joi";
import { generateValidationErrorMessage } from "../helpers/validation/schema-validation-util";
import { commentSchema } from "../schemas/comment-schema";
import { phoneNumberRegex } from "../helpers/validation/regex-util";
import { filterSchema } from "../schemas/common-schema";
import { ParticipantCategory, ParticipantStatus } from ".";

export const addParticipantSchema = {
    body: Joi.object({
        name: Joi.string().trim().max(150).required().messages(generateValidationErrorMessage('Name')),
        description: Joi.string().optional().allow('').messages(generateValidationErrorMessage('Description')),
        phoneNumber: Joi.string().trim().required().regex(phoneNumberRegex).messages(generateValidationErrorMessage('Phone Number')),
        email: Joi.string().trim().email().optional().allow('').messages(generateValidationErrorMessage('Email')),
        activity: Joi.string().required().length(36).messages(generateValidationErrorMessage('Activity')),
        otherActivity: Joi.string().optional().allow('').messages(generateValidationErrorMessage('Other activity')),
        category: Joi.string()
            .trim()
            .required()
            .valid(...Object.values(ParticipantCategory))
            .messages(generateValidationErrorMessage('Category')),
        otherCategory: Joi.string().optional().allow('').messages(generateValidationErrorMessage('Other category')),
        status: Joi.string()
            .trim()
            .required()
            .valid(...Object.values(ParticipantStatus))
            .messages(generateValidationErrorMessage('Status')),
        otherStatus: Joi.string().optional().allow('').messages(generateValidationErrorMessage('Other status')),
        comment: Joi.array().items(commentSchema).optional().messages(generateValidationErrorMessage('Comments')),
    }),
};

export const updateParticipantSchema = {
    body: Joi.object({
        refId: Joi.string().required().length(36).messages(generateValidationErrorMessage('Participant ID')),
        name: Joi.string().trim().max(150).optional().messages(generateValidationErrorMessage('Name')),
        description: Joi.string().optional().allow('').messages(generateValidationErrorMessage('Description')),
        phoneNumber: Joi.string().trim().optional().regex(phoneNumberRegex).messages(generateValidationErrorMessage('Phone Number')),
        email: Joi.string().trim().email().optional().allow('').messages(generateValidationErrorMessage('Email')),
        activity: Joi.string().optional().length(36).messages(generateValidationErrorMessage('Activity')),
        otherActivity: Joi.string().optional().allow('').messages(generateValidationErrorMessage('Other activity')),
        category: Joi.string()
            .trim()
            .optional()
            .valid(...Object.values(ParticipantCategory))
            .messages(generateValidationErrorMessage('Category')),
        otherCategory: Joi.string().optional().allow('').messages(generateValidationErrorMessage('Other category')),
        status: Joi.string()
            .trim()
            .optional()
            .valid(...Object.values(ParticipantStatus))
            .messages(generateValidationErrorMessage('Status')),
        otherStatus: Joi.string().optional().allow('').messages(generateValidationErrorMessage('Other status')),
        comment: Joi.array().items(commentSchema).optional().messages(generateValidationErrorMessage('Comments')),
    }),
};

export const getMultipleParticipantSchema = {
    query: filterSchema,
};
