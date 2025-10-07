import { sign } from 'jsonwebtoken';
import envConfig from '../configs/env-config';
import { PartialUser } from '../models/request-models';

export function generateToken(payload: object): string {
    const token = sign(payload, envConfig.jwt.SECRET_KEY!, {
        expiresIn: '8h',
        algorithm: 'HS256',
        issuer: envConfig.jwt.ISSUER,
    });

    return token;
}
