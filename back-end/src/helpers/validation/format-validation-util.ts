import { dateRegex, fileNameRegex } from "./regex-util";

/**
 * Checks if the file name is of the correct format as per the business requirements.
 *
 * @param filename - the file name to be validated
 * @returns true if the file name is valid, otherwise false
 */
export function validateFilename(filename: string): boolean {
    return fileNameRegex.test(filename);
}

/**
 * Checks if the date is of the correct format as per the business requirements.
 * This also checks for valid calendar date.
 *
 * @param date - the date to be validated
 * @returns true if teh date is valid, otherwise false
 */
export function isValidDate(date: string): boolean {
    // Regex test.
    if (!dateRegex.test(date)) return false;

    // get the day, month and year as number
    const [yearStr, monthStr, dayStr] = date.split('-');
    const day = parseInt(dayStr, 10);
    const month = parseInt(monthStr, 10);
    const year = parseInt(yearStr, 10);

    // Check if they are numbers
    if (isNaN(day) || isNaN(month) || isNaN(year)) return false;

    // validate the month
    if (month < 1 || month > 12) return false;

    // validate if the date provided falls within the correct number of days in a month
    const maxDaysInMonth = new Date(year, month, 0).getDate();
    if (day < 1 || day > maxDaysInMonth) return false;
    if (year <= 0) return false;

    return true;
}
