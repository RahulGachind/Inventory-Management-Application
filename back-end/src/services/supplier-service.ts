import { Service } from 'typedi';
import CustomLogger from '../configs/logger-config';
import { SupplierEntity } from '../entities/supplier-entity';
import SupplierRepository from '../repositories/supplier-repository';
import CommentService from './comment-service';

@Service()
export default class SupplierService {
     private readonly _logger!: CustomLogger;

    constructor( private readonly _commentService: CommentService,  private readonly _supplierRepository: SupplierRepository) {
        this._logger = new CustomLogger('SUPPLIER-SERVICE');
    }

    constructSupplier(supplier: SupplierEntity) {
        this._logger.logInfo('Constructing supplier details', supplier);

        // destructure data.
        const { id, comment, ...rest } = supplier;

        // parse comments
        const parsedComment = this._commentService.parseComments(comment);

        return { ...rest, comment: parsedComment };
    }
}
