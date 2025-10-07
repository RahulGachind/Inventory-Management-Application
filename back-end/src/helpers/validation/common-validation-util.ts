/**
 * Checks if a given date is older than a specified number of years from the current date.
 *
 * @param  date - The date to be checked.
 * @param year - The number of years to check against. Default is 0 year.
 * @param months - The number of months to check against. Default is 0 months.
 *
 * @returns - Returns true if the given date is older than the specified number of years, otherwise false.
 */
export function isOldDate(date: Date, year: number = 0, months: number = 0) {
    const mentionedYearInMs = year * 365 * 24 * 60 * 60 * 1000;
    const mentionedMonthInMs = months * 30 * 24 * 60 * 60 * 1000;
    const currentDate = new Date();
    const conditionalDate = new Date(currentDate.getTime() - mentionedYearInMs - mentionedMonthInMs);

    return date < conditionalDate;
}
