// type of response from the APIs for every request except GET
export type ResponseSchema = {
    message: string;
    data: unknown;
    errors: Record<string, string>;
};

// get api response schema
export type GetApiResponseSchema<T> = {
    items: T[];
    totalCount: number;
};

// This is a schema which is used by service methods.
// This is used to maintain consistency among the services's response type returned by them.
// the errors are shown directly to the users under the html element itself
export type CustomResponseSchema<T> = {
    isSuccess?: boolean;
    message?: string;
    data?: T;
    errors?: Record<string, string>;
};

export interface AppFilter {
    count?: number;
    page?: number;
    orderColumn?: string;
    isAscOrder?: boolean;
    pattern?: string;
    searchColumns?: string[];
}

export type IndividualEntityRequestType = {
    refId: string;
};
