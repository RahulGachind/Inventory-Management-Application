import { Service } from 'typedi';
import CustomLogger from '../configs/logger-config';
import { CommentEntity } from '../entities/comment-entity';
import { CommentModel } from '../models/request-models';

@Service()
export default class CommentService {
    private readonly _logger!: CustomLogger;

    constructor() {
        this._logger = new CustomLogger('COMMENT-SERVICE');
    }

    parseComments(comments: CommentEntity | undefined | null): CommentModel[] {
        this._logger.logInfo('Parsing comments', comments);

        try {
            let parsedComment = [];
            if (comments) {
                parsedComment = JSON.parse(comments.data);
            }
            return parsedComment;
        } catch (error) {
            return [];
        }
    }
}
