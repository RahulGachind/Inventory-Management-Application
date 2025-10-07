import { CustomComment } from './commentType';
import { CommonTableColumns } from '../../constants/appConstants';

export type Supplier = {
    refId: string;
    name: string;
    description?: string;
    contactPerson?: string;
    phoneNumber?: string;
    email?: string;
    address?: string;
    postalCode?: string;
    [CommonTableColumns.CREATED_DATE]: string;
    comment?: CustomComment[];
};

export type PartialSupplier = Partial<Supplier>;

export type UpsertSupplier = Partial<Omit<Supplier, 'createdAt'>>;
