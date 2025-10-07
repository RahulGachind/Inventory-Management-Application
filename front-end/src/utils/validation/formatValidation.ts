import {
    dateRegex,
    decimalRegex,
    emailRegex,
    fileNameRegex,
    nameRegexV2,
    passwordRegex,
    phoneNumberRegex,
    usernameRegex,
} from '../constants/app-regex';
import { ValidationError } from '../types/validationTypes';

/* string validation functions */

export function isValidEmail(email?: string, isRequired: boolean = false, labelName: string = 'Email'): ValidationError {
    if (!isRequired && (!email || !email.trim())) {
        return { status: true, message: '' };
    } else if (isRequired && (!email || !email.trim())) {
        return { status: false, message: `${labelName} is required and cannot be empty!` };
    } else if (emailRegex.test(email!)) {
        return { status: true, message: '' };
    } else {
        return { status: false, message: `Invalid ${labelName} format!` };
    }
}

export function isValidUsername(
    username: string,
    isRequired: boolean = false,
    labelName: string = 'Username',
): ValidationError {
    if (!isRequired && !username.trim()) {
        return { status: true, message: '' };
    } else if (!username.trim()) {
        return { status: false, message: `${labelName} is required and cannot be empty!` };
    } else if (usernameRegex.test(username)) {
        return { status: true, message: '' };
    } else {
        return {
            status: false,
            message: `Invalid ${labelName} format! ${labelName} can contain alphabets, numbers and underscore`,
        };
    }
}

export function isValidName(name?: string, isRequired: boolean = false, labelName: string = 'Name'): ValidationError {
    if (!isRequired && (!name || !name.trim())) {
        return { status: true, message: '' };
    } else if (isRequired && (!name || !name.trim())) {
        return { status: false, message: `${labelName} is required and cannot be empty!` };
    } else if (nameRegexV2.test(name!)) {
        return { status: true, message: '' };
    } else {
        return {
            status: false,
            message: `Invalid ${labelName} format! ${labelName} can contain only alphabets, numbers and underscore with a minimum of 3 and maximum of 150 characters`,
        };
    }
}

export function isValidPassword(
    password: string,
    isRequired: boolean = false,
    labelName: string = 'Password',
): ValidationError {
    if (!isRequired && !password.trim()) {
        return { status: true, message: '' };
    } else if (!password.trim()) {
        return { status: false, message: `${labelName} is required and cannot be empty!` };
    } else if (passwordRegex.test(password)) {
        return { status: true, message: '' };
    } else {
        return {
            status: false,
            message: `Invalid ${labelName} format! ${labelName} can contain only numbers and a four digit number is required`,
        };
    }
}

export function isValidFileName(
    filename: string,
    isRequired: boolean = false,
    labelName: string = 'File Name',
): ValidationError {
    if (!isRequired && !filename.trim()) {
        return { status: true, message: '' };
    } else if (!filename.trim()) {
        return { status: false, message: `${labelName} is required and cannot be empty!` };
    } else if (fileNameRegex.test(filename)) {
        return { status: true, message: '' };
    } else {
        return {
            status: false,
            message: `Invalid ${labelName} format! ${labelName} can contain only alphabets, numbers, hyphen and underscore`,
        };
    }
}

/* number validation functions */

export function isValidPhoneNumber(
    phoneNumber?: string,
    isRequired: boolean = false,
    labelName: string = 'Phone number',
): ValidationError {
    if (!isRequired && (!phoneNumber || !phoneNumber.trim())) {
        return { status: true, message: '' };
    } else if (isRequired && (!phoneNumber || !phoneNumber.trim())) {
        return { status: false, message: `${labelName} is required and cannot be empty!` };
    } else if (phoneNumberRegex.test(phoneNumber!)) {
        return { status: true, message: '' };
    } else {
        return {
            status: false,
            message: `Invalid ${labelName} format! ${labelName} can contain only numbers and plus symbol`,
        };
    }
}

export function isValidDecimal(
    decimal?: number,
    precision: number = 2,
    isRequired: boolean = false,
    labelName: string = 'Decimal',
    minimum = 0.001,
): ValidationError {
    if (!isRequired && !decimal) {
        return { status: true, message: '' };
    } else if (isRequired && !decimal) {
        return { status: false, message: `${labelName} is required and cannot be empty!` };
    } else if (decimalRegex(precision).test(String(decimal))) {
        return { status: true, message: '' };
    } else if (decimal! < minimum) {
        return {
            status: false,
            message: `Invalid ${labelName}! ${labelName} must be greater than ${minimum}`,
        };
    } else {
        return {
            status: false,
            message: `Invalid ${labelName} format! ${labelName} can contain only numbers and upto ${precision} places are allowed`,
        };
    }
}

/* date validation functions */

export function isValidDate(date?: string, isRequired = false, labelName = 'Date'): ValidationError {
    if (!isRequired && !date) {
        return { status: true, message: '' };
    } else if (!date) {
        return { status: false, message: `${labelName} is required and cannot be empty!` };
    } else if (dateRegex.test(date)) {
        return { status: true, message: '' };
    } else {
        return { status: false, message: `Invalid format of ${labelName}! Date must be in YYYY-MM-DD` };
    }
}

/* other validation functions */

export function isNotEmpty(value?: unknown, labelName: string = 'Field'): ValidationError {
    let validationResult: ValidationError = { status: false, message: `${labelName} is required and cannot be empty!` };

    if (Array.isArray(value)) {
        if (value.length) {
            validationResult = { status: true, message: '' };
        }
    } else if (value) {
        validationResult = { status: true, message: '' };
    }

    return validationResult;
}

// Checks if the selected value exists in the given object
// Used in select dropdowns.
export function isValidSelection<T>(
    items: T[],
    property: keyof T | undefined,
    value?: T extends string ? string : T[keyof T],
    isRequired = false,
    labelName = 'Field',
): ValidationError {
    let validationResult: ValidationError = { status: false, message: `Invalid selection` };

    if (!isRequired && !value) {
        validationResult = { status: true, message: '' };
    } else if (isRequired && !value) {
        validationResult = { status: false, message: `${labelName} is required and cannot be empty!` };
    } else if (property && items.some((item) => item[property] === value)) {
        validationResult = { status: true, message: '' };
    } else if (typeof items[0] === 'string') {
        const stringItems = items as unknown as string[];
        if (stringItems.includes(value as string)) {
            validationResult = { status: true, message: '' };
        }
    }

    return validationResult;
}
