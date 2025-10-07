import { CommonTableColumns } from '../../constants/appConstants';
import { ProductCategoryType } from '../commonTypes';
import { CustomComment } from './commentType';
import { PartialFormula, UpsertFormulaItem } from './formulaType';

export type ProductDefinitionFilter = {
    category?: ProductCategoryType[];
};

export type ProductDefinition = {
    refId: string;
    productTag: string;
    name: string;
    description?: string;
    category: ProductCategoryType;
    formula: PartialFormula[];
    comment?: CustomComment[];
    [CommonTableColumns.CREATED_DATE]: string;
    [CommonTableColumns.UPDATED_DATE]: string;
};
export type PartialProductDefinition = Partial<ProductDefinition>;

export type UpsertProductDefinition = Partial<
    Omit<ProductDefinition, 'refId' | 'formula' | 'createdAt' | 'lastUpdated' | 'productTag'>
> & {
    formulaPrefix?: string;
    formulaItems?: UpsertFormulaItem[];
};
