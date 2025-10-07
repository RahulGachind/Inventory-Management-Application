import { Service } from 'typedi';
import CustomLogger from '../configs/logger-config';
import { ProductDefinitionEntity } from '../entities/product-definition-entity';
import ProductDefinitionRepository from '../repositories/product-definition-repository';
import CommentService from './comment-service';
import FormulaService from './formula-service';

@Service()
export default class ProductDefinitionService {
    private readonly _logger!: CustomLogger;

    constructor(
        private readonly _commentService: CommentService,
        private readonly _productDefRepository: ProductDefinitionRepository,
        private readonly _formulaService: FormulaService,
    ) {
        this._logger = new CustomLogger('PRODUCT-DEFINITION-SERVICE');
    }

    async constructProductDef(productDef: ProductDefinitionEntity) {
        this._logger.logInfo('Constructing product definition details', productDef);

        // destructure data.
        const { id, comment, formula, ...rest } = productDef;

        // parse comments
        const parsedComment = this._commentService.parseComments(comment);

        // construct formula.
        const modifiedFormula = await this._formulaService.getFormulaByCode(formula);

        return { ...rest, formula: modifiedFormula, comment: parsedComment };
    }

    async getNextProductTag(category: string): Promise<string> {
        this._logger.logInfo('Generating new product tag', category);

        const prefix = `PROD`;

        // get the last product based on the category from the database
        const lastProductDef = await this._productDefRepository.findAll({ where: { category }, take: 1, order: { id: 'DESC' } });

        // update based on the last product on the database if exists.
        let count = 1;
        if (lastProductDef.length) {
            const { productTag } = lastProductDef[0];
            count = parseInt(productTag.split('_').at(-1) || '0') + 1;
        }

        // construct and return the tag.
        return [prefix, category, String(count).padStart(4, '0')].join('_');
    }
}
