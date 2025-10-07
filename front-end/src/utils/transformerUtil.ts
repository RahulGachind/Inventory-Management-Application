import { FormError } from './types/validationTypes';

// constructs a form error object using a list of fields with default status as 'true'.
export function constructFormErrorObject(fields: string[]): FormError {
    const formError: FormError = fields.reduce((formError, field) => {
        formError[field] = { status: true, message: '' };
        return formError;
    }, {} as FormError);

    return formError;
}

// maps the error object from the api response to the error
export function mapErrorResponseToFormError(responseError: Record<string, string>, errorDetails: FormError) {
    Object.keys(responseError).forEach((errorKey) => {
        errorDetails[errorKey] = { status: false, message: responseError[errorKey] };
    });

    return errorDetails;
}

// constructs form data for API body from an object.
export function constructFormData(obj: Record<string, unknown>) {
    const formData = new FormData();

    Object.keys(obj).forEach((key) => {
        const value = obj[key];

        // handle if value is an array
        if (Array.isArray(value)) {
            value.forEach((item, index) => {
                formData.append(`${key}[${index}]`, JSON.stringify(item));
            });
        } else if (value instanceof File || typeof value === 'string') {
            formData.append(key, value);
        } else {
            formData.append(key, JSON.stringify(value));
        }
    });

    return formData;
}

export function convertDateToString(date: string) {
    return date.split('T')[0];
}

export function getActualFileName(fileFromApi: string): string {
    return fileFromApi.split('-').at(-1) || '';
}

export function fixToDecimals(num: number, decimal = 2): number {
    return Number((Math.round(num * 100) / 100).toFixed(decimal));
}
