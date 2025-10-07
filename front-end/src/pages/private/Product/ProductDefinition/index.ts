import { ProductCategory } from '../../../../utils/constants/typeConstants';
import { constructFormErrorObject } from '../../../../utils/transformerUtil';
import { UpsertProductDefinition } from '../../../../utils/types/entityTypes/productDefType';
import { ValidationError } from '../../../../utils/types/validationTypes';

export { default as AddProductDefinition } from './AddProductDefinition';
export { default as ProductDefinitionHome } from './ProductDefinitionHome';
export { default as ViewProductDefinition } from './ViewProductDefinition';

export type UpsertProductDefError = Record<
    'name' | 'category' | 'formulaPrefix' | 'formulaItems' | 'description',
    ValidationError
>;

export const initialProductDefDetails: UpsertProductDefinition = {
    category: ProductCategory.BODY,
    formulaItems: [],
    formulaPrefix: '',
    name: '',
};

export const initialProductDefErrorDetails = constructFormErrorObject([
    'name',
    'category',
    'formulaPrefix',
    'formulaItems',
    'description',
]) as UpsertProductDefError;
