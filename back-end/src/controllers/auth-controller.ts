import { NextFunction, Request, Response } from 'express';
import { Service } from 'typedi';
import CustomLogger from '../configs/logger-config';
import { HttpStatusCode } from '../constants/http-constants';
import { logEntry, sendResponse } from '../helpers/api-util';
import { AuthorizationError, ConflictError } from '../helpers/customErrors/throwable-errors';
import { generateToken } from '../helpers/jwt-util';
import { comparedHashedText, hashText } from '../helpers/security-utils';
import { neglectKeys } from '../helpers/validation/object-util';
import { UserDto, LoginDto } from '../models/request-models';
import UserRepository from '../repositories/user-repository';
import UserService from '../services/user-service';

@Service()
export default class AuthController {
    private readonly _logger!: CustomLogger;

    constructor(private readonly _userService: UserService, private readonly _userRepository: UserRepository) {
        this._logger = new CustomLogger('AUTH-CONTROLLER');
    }

    // handles sign-up request(adding new user to the database)
    signUp = async (request: Request, response: Response, next: NextFunction) => {
        // get details from the request body
        const payload: UserDto = request.body;
        logEntry(this._logger, request, payload);
        const { password = '' } = payload;
        
        // hash the password
        const hashedPassword = await hashText(password);

        // add the user to the database.
        const savedUser = await this._userRepository.save({ ...payload, password: hashedPassword }).catch((error) => {
            // handle duplicate user email address
            if (error.code === 'ER_DUP_ENTRY') {
                throw new ConflictError('Email address already exists', { email: 'Email address already in use' });
            }
        });
        const modifiedUser = neglectKeys(savedUser || {}, ['id', 'password']);

        // send the response
        sendResponse(this._logger, request, response, HttpStatusCode.OK, 'Sign-up successful', modifiedUser);
    };

    // a request which checks if the user with the sent email address exists in the database.
    validateUser = async (request: Request, response: Response, next: NextFunction) => {
        // get details from the request body
        const payload: LoginDto = request.body;
        logEntry(this._logger, request, payload);
        const { email = '' } = payload;

        // validate user details
        await this._userService.validateUserByEmail(email);

        // send the success response.
        sendResponse(this._logger, request, response, HttpStatusCode.NO_CONTENT);
    };

    // handles login request
    login = async (request: Request, response: Response, next: NextFunction) => {
        // get details from the request body
        const payload: LoginDto = request.body;
        logEntry(this._logger, request, payload);
        const { email, password } = payload;

        // validate user details
        const validUser = await this._userService.validateUserByEmail(email);
        const { password: passwordFromDb } = validUser;

        // validate password
        const isValid = await comparedHashedText(password!, passwordFromDb);
        if (!isValid) {
            throw new AuthorizationError('Invalid password', {
                password: 'Invalid password',
            });
        }

        // generate token
        const generatedToken = generateToken(neglectKeys(validUser, ['id', 'password']));

        // send the success response
        sendResponse(this._logger, request, response, HttpStatusCode.OK, 'Logged in and token has been generated successfully!', {
            token: generatedToken,
        });
    };
}
