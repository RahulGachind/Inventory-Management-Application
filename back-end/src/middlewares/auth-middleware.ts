import { NextFunction, Request, Response } from 'express';
import { JwtPayload, verify } from 'jsonwebtoken';
import { Service } from 'typedi';
import envConfig from '../configs/env-config';
import CustomLogger from '../configs/logger-config';
import { RoleTypes } from '../constants/type-constants';
import { AuthenticationError, AuthorizationError } from '../helpers/customErrors/throwable-errors';
import { PartialUser } from '../models/request-models';
import UserRepository from '../repositories/user-repository';

@Service()
export default class AuthMiddleware {
    private _logger: CustomLogger;

    constructor(private _userRepository: UserRepository) {
        this._logger = new CustomLogger('AUTH-MIDDLEWARE');
    }

    // validates the request token
    verifyToken = async (request: Request, response: Response, next: NextFunction) => {
        this._logger.logInfo('Verifying the token');
        const token = <string>request.headers['authorization'];

        try {
            const jwtPayload = verify(token?.split(' ')[1], envConfig.jwt.SECRET_KEY!, {
                complete: true,
                issuer: envConfig.jwt.ISSUER,
                algorithms: ['HS256'],
                clockTolerance: 0,
                ignoreExpiration: false,
            });

            // Ensure jwtPayload is an object(type safe check)
            if (typeof jwtPayload === 'object' && jwtPayload !== null && 'payload' in jwtPayload) {
                const { payload } = jwtPayload as unknown as { payload: JwtPayload & PartialUser };

                // validate user details
                const validUser = await this._userRepository.findOne({ where: { refId: payload.refId } });
                if (!validUser) {
                    this._logger.logInfo("User is not found using the data from the token's payload");
                    return next(new AuthorizationError('Invalid token'));
                }

                request.headers = { id: validUser.id.toString(), refId: validUser.refId, role: validUser.role };
            } else {
                return next(new AuthorizationError('Invalid token payload'));
            }

            // (request as CustomRequest).token = jwtPayload;
        } catch (error: any) {
            this._logger.logInfo('Error in validating token', error);

            if (error.name === 'TokenExpiredError') {
                return next(new AuthorizationError('Invalid Token. It has expired'));
            }

            return next(new AuthorizationError('Invalid token!'));
        }

        next();
    };

    verifyRole = (role: (typeof RoleTypes)[keyof typeof RoleTypes]) => (request: Request, response: Response, next: NextFunction) => {
        const { role: roleFromHeader } = request.headers;

        if (role !== roleFromHeader) {
            return next(new AuthenticationError('No access!'));
        }

        next();
    };
}
