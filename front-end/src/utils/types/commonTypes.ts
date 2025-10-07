import { ProductCategory, StockStatus } from '../constants/typeConstants';

export type ProductCategoryType = (typeof ProductCategory)[keyof typeof ProductCategory];
export type StockStatusType = (typeof StockStatus)[keyof typeof StockStatus];
