import { ProductDefinition } from './productDefType';
import { RawMaterial } from './rawMaterialTypes';

export type Formula = {
    productDefinition: ProductDefinition;
    rawMaterial: RawMaterial;
    quantity: number;
    formulaCode: string;
};
export type PartialFormula = Omit<Formula, 'productDefinition'>;

export type UpsertFormulaItem = {
    rawMaterial: string;
    quantity: number;
};
export type UpsertFormula = {
    formulaPrefix?: string;
    formulaItems?: UpsertFormulaItem[];
    productDefinitionId: string;
};
