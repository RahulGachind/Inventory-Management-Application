import { constructFormErrorObject } from '../../../../utils/transformerUtil';
import { RawMaterial } from '../../../../utils/types/entityTypes/rawMaterialTypes';
import { Stock } from '../../../../utils/types/entityTypes/stockTypes';
import { ValidationError } from '../../../../utils/types/validationTypes';

export { default as ManufacturedProductHome } from './ManufacturedProductHome';
export { default as AddManufacturedProduct } from './AddManufacturedProduct';
export { default as ViewManufacturedProduct } from './ViewManufacturedProduct';

export type UpsertManuProductError = Record<
    | 'productDefinition'
    | 'quantityProduced'
    | 'rawMaterialCost'
    | 'manufacturingCost'
    | 'totalCost'
    | 'unitCost'
    | 'expiryDate'
    | 'selectedStocks',
    ValidationError
>;

export const initialManuProductErrorDetails = constructFormErrorObject([
    'expiryDate',
    'productDefinition',
    'quantityProduced',
    'rawMaterialCost',
    'manufacturingCost',
    'totalCost',
    'unitCost',
    'selectedStocks',
]) as UpsertManuProductError;

export type PickedStock = {
    stock: Stock;
    quantity: number;
};

export type PickedRawMaterial = {
    rawMaterial: RawMaterial;
    requiredQuantity: number;
    pickedStocks: PickedStock[];
};

export type SelectStockTableRef = {
    validate(): ValidationError;
    getPickedStocks(): PickedStock[];
};

export type RecommendedStocks = {
    recommendedStocks: PickedStock[];
};

export type SelectedStockPickerItem = PickedRawMaterial & RecommendedStocks;
