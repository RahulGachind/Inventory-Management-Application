import { constructFormErrorObject } from '../../../../utils/transformerUtil';
import { UpsertRawMaterial } from '../../../../utils/types/entityTypes/rawMaterialTypes';
import { ValidationError } from '../../../../utils/types/validationTypes';

export { default as RawMaterialHome } from './RawMaterialHome';

// add/edit raw material types for forms
export type UpsertRawMaterialError = Record<
    'name' | 'maxStockLevel' | 'minStockLevel' | 'metricUnit' | 'description',
    ValidationError
>;
export const initialRawMaterialErrorDetails = constructFormErrorObject([
    'name',
    'description',
    'maxStockLevel',
    'minStockLevel',
    'metricUnit',
]) as UpsertRawMaterialError;

export const initialRawMaterialDetails: UpsertRawMaterial = {
    name: '',
    description: '',
    metricUnit: '',
    comment: [{ key: '', value: '' }],
};

/* raw material specific validation */

export function validateMinStockLevel(minStockLevel: number, maxStockLevel?: number): ValidationError {
    if (maxStockLevel && parseFloat(minStockLevel.toString()) > parseFloat(maxStockLevel.toString())) {
        return { status: false, message: 'Minimum stock level must be lower than the maximum stock level' };
    } else {
        return { status: true, message: '' };
    }
}
