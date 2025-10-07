import { Service } from 'typedi';
import CustomLogger from '../configs/logger-config';
import { RawMaterialEntity } from '../entities/raw-material-entity';
import { neglectKeys } from '../helpers/validation/object-util';
import RawMaterialRepository from '../repositories/raw-material-repository';
import CommentService from './comment-service';

@Service()
export default class RawMaterialService {
    private readonly _logger!: CustomLogger;

    constructor(private readonly _commentService: CommentService, private readonly _rawMaterialRepository: RawMaterialRepository) {
        this._logger = new CustomLogger('SUPPLIER-SERVICE');
    }

    constructRawMaterial(rawMaterial: RawMaterialEntity) {
        this._logger.logInfo('Constructing raw material details', rawMaterial);

        // destructure data.
        const { id, comment, metricUnit, ...rest } = rawMaterial;

        // parse comments
        const parsedComment = this._commentService.parseComments(comment);

        // construct metric unit details
        const modifiedMetricUnit = neglectKeys(metricUnit || {}, ['id']);

        return { ...rest, comment: parsedComment, metricUnit: modifiedMetricUnit };
    }
}
