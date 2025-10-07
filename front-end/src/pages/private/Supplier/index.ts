import { constructFormErrorObject } from '../../../utils/transformerUtil';
import { UpsertSupplier } from '../../../utils/types/entityTypes/supplierTypes';
import { ValidationError } from '../../../utils/types/validationTypes';

export { default as SupplierHome } from './SupplierHome';

// add/edit supplier error types
export type UpsertSupplierError = Record<
    'name' | 'address' | 'email' | 'postalCode' | 'phoneNumber' | 'description' | 'contactPerson',
    ValidationError
>;
export const initialSupplierErrorDetails = constructFormErrorObject([
    'name',
    'address',
    'email',
    'postalCode',
    'description',
    'phoneNumber',
    'contactPerson',
]) as UpsertSupplierError;

export const initialSupplierDetails: UpsertSupplier = {
    name: '',
    contactPerson: '',
    description: '',
    address: '',
    postalCode: '',
    email: '',
    phoneNumber: '',
    comment: [{ key: '', value: '' }],
};
