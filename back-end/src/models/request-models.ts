import { UserEntity } from '../entities/user-entity';
import { SelectedStockModel } from './entity-models';

export interface LoginDto {
    email: string;
    password?: string;
}

export interface FilterDto {
    count?: number;
    page?: number;
    orderColumn?: string;
    isAscOrder?: boolean;
    pattern?: string;
    searchColumns?: string[];
}

export interface UserDto {
    refId?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    password?: string;
}
export type PartialUser = Omit<UserEntity, 'id' | 'password'>;

export interface CommentModel {
    key: string;
    value: any;
}

export interface SupplierDto {
    refId?: string;
    name?: string;
    description?: string;
    contactPerson?: string;
    phoneNumber?: string;
    email?: string;
    address?: string;
    postalCode?: string;
    comment?: CommentModel[];
}

export interface MetricUnitDto {
    refId?: string;
    name?: string;
}

export interface RawMaterialDto {
    refId?: string;
    name?: string;
    description?: string;
    metricUnit?: string;
    minStockLevel?: number;
    maxStockLevel?: number;
    comment?: CommentModel[];
}

export interface StockDto {
    refId?: string;
    supplier?: string;
    rawMaterial?: string;
    stockQuantity?: number;
    costPerUnit?: number;
    purchaseCost?: number;
    expiryDate?: string;
    status?: string;
    comment?: CommentModel[];
}

export interface FormulaDto {
    productDefinitionId?: string;
    formulaPrefix?: string;
    formulaItems?: {
        rawMaterial: string;
        quantity: number;
    }[];
}

export interface ProductDefinitionDto {
    refId?: string;
    name?: string;
    description?: string;
    category?: string;
    comment?: CommentModel[];
}

export interface GetProductDefinitionDto {
    category?: string[];
}

export interface ManufacturedProductDto {
    refId?: string;
    productDefinition?: string;
    quantityProduced?: number;
    rawMaterialCost?: number;
    manufacturingCost?: number;
    totalCost?: number;
    unitCost?: number;
    expiryDate?: string;
    selectedStocks?: SelectedStockModel[];
    comment?: CommentModel[];
}

export interface GetManufacturedProductDto {
    category?: string[];
}
