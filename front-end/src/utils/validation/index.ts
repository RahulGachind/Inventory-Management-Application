import { FormError } from '../types/validationTypes';

/* GENERAL VALIDATION FUNCTIONS */

// to check if any of the validation field has error.
export function isFormInvalid(formError: FormError) {
    return Object.values(formError).some((fieldError) => !fieldError.status);
}