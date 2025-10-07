import { Router } from 'express';
import { BaseRouter } from './base-router';
import AuthController from '../controllers/auth-controller';
import Container from 'typedi';
import { asyncHandler } from '../middlewares/async-handler-middleware';
import { validateRequest } from '../middlewares/validation-middleware';
import { loginSchema, signUpSchema, validateUserSchema } from '../schemas/user-schema';
import AuthMiddleware from '../middlewares/auth-middleware';
import { RoleTypes } from '../constants/type-constants';

export default class AuthRouter extends BaseRouter {
     private readonly _authController: AuthController;
     private readonly _authMiddleware: AuthMiddleware;

    constructor(router: Router) {
        super('/auth', router);
        this._authController = Container.get(AuthController);
        this._authMiddleware = Container.get(AuthMiddleware);
        this.handleRoutes();
    }

    protected handleRoutes(): void {
        this.router.post('/sign-up', [this._authMiddleware.verifyRole(RoleTypes.ADMIN)], asyncHandler(this._authController.signUp));
        this.router.post('/check-user', [validateRequest(validateUserSchema)], asyncHandler(this._authController.validateUser));
        this.router.post('/login', [validateRequest(loginSchema)], asyncHandler(this._authController.login));
    }
}
