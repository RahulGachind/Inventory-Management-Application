import { number } from 'joi';
import { StockEntity } from '../entities/stock-entity';
import { RawMaterialEntity } from '../entities/raw-material-entity';

export interface SelectedStockModel {
    stock: string;
    quantity: number;
}

export interface ValidatedStockModel {
    stock: StockEntity;
    rawMaterial: RawMaterialEntity;
    quantity: number;
}
