import { Service } from 'typedi';
import { In } from 'typeorm';
import CustomLogger from '../configs/logger-config';
import { EntityNames } from '../constants/entityConstants';
import { FormulaEntity } from '../entities/formula-entity';
import { ClientError, NotFoundError } from '../helpers/customErrors/throwable-errors';
import { neglectKeys } from '../helpers/validation/object-util';
import { ValidatedStockModel } from '../models/entity-models';
import FormulaRepository from '../repositories/formula-repository';
import RawMaterialRepository from '../repositories/raw-material-repository';
import RawMaterialService from './raw-material-service';

@Service()
export default class FormulaService {
    private readonly _logger!: CustomLogger;

    constructor(
        private readonly _formulaRepository: FormulaRepository,
        private readonly _rawMaterialService: RawMaterialService,
        private readonly _rawMaterialRepository: RawMaterialRepository,
    ) {
        this._logger = new CustomLogger('FORMULA-SERVICE');
    }

    async validateAndConstructFormulaForUpsert(formulaCode: string, items: { rawMaterial: string; quantity: number }[]) {
        this._logger.logInfo('Validating formula with database and constructing it', { formulaCode, rawMaterials: items });

        // validate duplicate raw materials
        const rawMaterialIdList = items?.map(({ rawMaterial: rawMaterialId }) => rawMaterialId) || [];
        const filteredRawMaterialIdList = [...new Set(rawMaterialIdList)];
        if (rawMaterialIdList.length !== filteredRawMaterialIdList.length) {
            throw new ClientError('Duplicate raw materials', {
                rawMaterials: 'Duplicate raw materials',
            });
        }

        // fetch and validate every raw materials.
        const fetchedRawMaterialList = await this._rawMaterialRepository.findAll({ where: { refId: In(rawMaterialIdList) } });
        if (fetchedRawMaterialList.length !== items?.length)
            throw new NotFoundError('One of the raw material does not exist', { rawMaterials: 'One of the raw material is invalid' });

        // construct raw materials list suitable for product definition
        return items.map((rawMaterial) => {
            const { rawMaterial: rawMaterialId, quantity } = rawMaterial;
            const fetchedRawMaterial = fetchedRawMaterialList.find(({ refId }) => refId === rawMaterialId);
            return { formulaCode, quantity: parseFloat(quantity.toFixed(3)), rawMaterial: { id: fetchedRawMaterial?.id! } };
        });
    }

    constructFormula(formula: FormulaEntity) {
        this._logger.logInfo('Constructing formula details', formula);

        const { id, productDefinition, rawMaterial, ...rest } = formula;

        // construct raw material and  product definition
        const modifiedRawMaterial = this._rawMaterialService.constructRawMaterial(rawMaterial);
        const modifiedProductDef = neglectKeys(productDefinition || {}, ['id', 'lastUpdated', 'createdAt', EntityNames.COMMENT]);

        // return constructed formula
        return { ...rest, productDefinition: modifiedProductDef, rawMaterial: modifiedRawMaterial };
    }

    async getFormulaByCode(formulaCode: string) {
        // fetch formula details.
        const fetchedFormulae = await this._formulaRepository.findAll({
            where: { formulaCode },
            relations: {
                rawMaterial: {
                    metricUnit: true,
                },
            },
        });

        const constructedFormula =
            fetchedFormulae.map((formula) => {
                const { id, rawMaterial, ...rest } = formula;
                const modifiedRawMaterial = this._rawMaterialService.constructRawMaterial(rawMaterial);

                return { ...rest, rawMaterial: modifiedRawMaterial };
            }) || [];

        return constructedFormula;
    }

    async getNextFormulaCode(prefix?: string) {
        // use the requested prefix or default one.
        const finalPrefix = prefix ? prefix : 'FRML';

        this._logger.logInfo('Generating new formula code', finalPrefix);

        // get the last formula from the database
        const lastFormula = await this._formulaRepository.findAll({ take: 1, order: { id: 'DESC' } });

        // update based on the last formula on the database if exists.
        let count = 1;
        if (lastFormula.length) {
            const { formulaCode } = lastFormula[0];
            let splitArray = formulaCode.split('#');
            splitArray.length === 1 && formulaCode.split('_');
            count = parseInt(splitArray.at(-1) || '0') + 1;
        }

        // construct and return the tag.
        return [finalPrefix, String(count).padStart(4, '#')].join('_');
    }

    validateFormulaAgainstSelectedStocks(formula: FormulaEntity[], validatedStocks: ValidatedStockModel[], quantityProduced: number): boolean {
        // check if each formula item's quantity is satisfied by the stocks for the manufacturing quantity.
        const stockValidation = formula.reduce<Record<number, boolean>>((obj, formulaItem) => {
            const formulaRawMaterial = formulaItem[EntityNames.RAW_MATERIAL];
            const requiredQuantity = formulaItem.quantity * quantityProduced;

            // validate stocks of the current raw material.
            const selectedQuantity = validatedStocks.reduce<number>((totalQuantity, stockItem) => {
                if (stockItem.rawMaterial.id === formulaRawMaterial.id) {
                    totalQuantity += stockItem.quantity;
                }
                return totalQuantity;
            }, 0);

            // store the results in a mapper object.
            obj[formulaRawMaterial.id] = requiredQuantity === selectedQuantity;
            return obj;
        }, {});

        // return the validation result
        return Object.values(stockValidation).every((item) => item);
    }
}
