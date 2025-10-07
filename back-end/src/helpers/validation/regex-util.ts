export const indianPhoneWithCodeRegex = /^(\+91[\s]?)?[6789]\d{9}$/;

export const phoneNumberRegex = /^\+?\d+$/;

export const fileNameRegex: RegExp = /^\S+(?: [a-zA-Z0-9_-]+\s?)*$/;

export const nameRegex: RegExp = /^[a-zA-Z']{1,49}$/;

export const nameRegexV2: RegExp = /^[a-zA-Z][a-zA-Z0-9_]{3,150}$/;

export const passwordRegex: RegExp = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@#$%^&*!])[a-zA-Z\d@#$%^&*!]{8,16}$/;

export const dateRegex: RegExp = /^(\d{4})-(\d{2})-(\d{2})$/;
