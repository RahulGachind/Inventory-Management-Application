import { Service } from 'typedi';
import CustomLogger from '../configs/logger-config';
import { UserEntity } from '../entities/user-entity';
import { NotFoundError } from '../helpers/customErrors/throwable-errors';
import UserRepository from '../repositories/user-repository';

@Service()
export default class UserService {
     private readonly _logger!: CustomLogger;

    constructor( private readonly _userRepository: UserRepository) {
        this._logger = new CustomLogger('USER-SERVICE');
    }

    async validateUserByEmail(email: string): Promise<UserEntity> {
        this._logger.logInfo('Validating user by email', email);

        const user = await this._userRepository.findOne({ where: { email } });
        if (!user) {
            throw new NotFoundError('No such user found with this email address', {
                email: 'Invalid email address!',
            });
        }

        return user;
    }
}
