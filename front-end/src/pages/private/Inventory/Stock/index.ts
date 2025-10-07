import { BadgeColors } from '../../../../components/shared/Badge';
import { StockStatus } from '../../../../utils/constants/typeConstants';
import { constructFormErrorObject } from '../../../../utils/transformerUtil';
import { UpsertStock } from '../../../../utils/types/entityTypes/stockTypes';
import { ValidationError } from '../../../../utils/types/validationTypes';

export { default as StockHome } from './StockHome';

export const StockStatusBadgeMapper: Readonly<Record<keyof typeof StockStatus, BadgeColors>> = Object.freeze({
    [StockStatus.AVAILABLE]: 'general',
    [StockStatus.DEFICIT]: 'danger',
    [StockStatus.SURPLUS]: 'success',
});

// add/edit raw material types for forms
export type UpsertStockError = Record<
    'stockQuantity' | 'costPerUnit' | 'purchaseCost' | 'supplier' | 'rawMaterial' | 'expiryDate',
    ValidationError
>;
export const initialStockErrorDetails = constructFormErrorObject([
    'stockQuantity',
    'rawMaterial',
    'supplier',
    'costPerUnit',
    'purchaseCost',
    'expiryDate',
]) as UpsertStockError;

export const initialStockDetails: UpsertStock = {
    supplier: '',
    rawMaterial: '',
    expiryDate: '',
    comment: [{ key: '', value: '' }],
};