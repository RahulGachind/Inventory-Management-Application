import crypto from 'crypto';
import fs from 'fs';
import envConfig from '../configs/env-config';
import { hash, verify } from 'argon2';

/* Hashing */
export async function hashText(text: string) {
    return await hash(text, { salt: envConfig.hash.salt });
}

export async function comparedHashedText(originalText: string, hashedText: string) {
    return await verify(hashedText, originalText);
}

/* Encryption */

export function encryptFile(originalFilePath: string, encryptedFilePath: string) {
    return new Promise((resolve, reject) => {
        const decipher = crypto.createDecipheriv('aes-256-cbc', envConfig.fileEncryption.KEY, envConfig.fileEncryption.IV);
        const input = fs.createReadStream(originalFilePath);
        const output = fs.createWriteStream(encryptedFilePath);

        input.pipe(decipher).pipe(output);

        output.on('finish', () => resolve(encryptedFilePath));
        output.on('error', () => reject);
    });
}
