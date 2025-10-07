import { CommonTableColumns } from '../../constants/appConstants';
import { StockStatusType } from '../commonTypes';
import { CustomComment } from './commentType';
import { RawMaterial } from './rawMaterialTypes';
import { Supplier } from './supplierTypes';

export type Stock = {
    refId: string;
    stockCode: string;
    stockQuantity: number;
    costPerUnit: number;
    purchaseCost: number;
    expiryDate: string;
    supplier: Supplier;
    rawMaterial: RawMaterial;
    comment?: CustomComment[];
    status: StockStatusType;
    [CommonTableColumns.CREATED_DATE]: string;
    [CommonTableColumns.UPDATED_DATE]: string;
};

export type PartialStock = Partial<Stock>;

export type UpsertStock = Partial<Omit<Stock, 'createdAt' | 'lastUpdated' | 'supplier' | 'rawMaterial' | 'status'>> & {
    supplier?: string;
    rawMaterial?: string;
};

export type GetStockType = {
    rawMaterial?: string;
    supplier?: string;
};
