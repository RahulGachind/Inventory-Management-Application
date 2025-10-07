export const DefaultSubTitle = 'HOME';

export const MaxPaginationTiles = 5;

// If the error response contains one of these error codes, the error messages can be displayed directly to the user.
export const ClientResponsibleErrorCodes = [400, 406, 409];

// some of the common column names in the database table
export const CommonTableColumns = Object.freeze({
    CREATED_DATE: 'createdAt',
    UPDATED_DATE: 'lastUpdated',
});
