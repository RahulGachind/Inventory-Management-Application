export type LoginUser = {
    email: string;
    password: string;
};

export type User = {
    refId?: string;
    firstName: string;
    lastName: string;
    email: string;
    password: string;
};

export type PartialUser = Partial<User>;