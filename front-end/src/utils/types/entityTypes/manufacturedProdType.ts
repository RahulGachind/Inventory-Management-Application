import { PickedStock } from '../../../pages/private/Product/ManufacturedProduct';
import { CommonTableColumns } from '../../constants/appConstants';
import { ProductCategoryType } from '../commonTypes';
import { CustomComment } from './commentType';
import { ProductDefinition } from './productDefType';

export type ManufacturedProductFilter = {
    category?: ProductCategoryType[];
};

export type ManufacturedProduct = {
    refId: string;
    batchNumber: string;
    quantityProduced: number;
    rawMaterialCost?: number;
    manufacturingCost?: number;
    totalCost?: number;
    unitCost?: number;
    expiryDate: string;
    formulaUsed: string;
    productDefinition: ProductDefinition;
    pickedStocks: PickedStock[];
    comment?: CustomComment[];
    [CommonTableColumns.CREATED_DATE]: string;
    // [CommonTableColumns.UPDATED_DATE]: string;
};

export type UpsertManuProduct = Partial<
    Omit<ManufacturedProduct, 'refId' | 'batchNumber' | 'formulaUsed' | 'productDefinition' | 'createdAt'>
> & {
    productDefinition?: string;
    selectedStocks?: {
        stock: string;
        quantity: number;
    }[];
};
