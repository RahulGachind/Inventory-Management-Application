// to handle validation errors in the components.
export type ValidationError = {
    status: boolean;
    message: string;
};

// an object of validation errors identified by a string as key.
export type FormError = { [key: string]: ValidationError };
