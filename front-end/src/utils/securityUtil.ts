// import crypto from 'crypto';
// import { getMimeTypeFromExtension } from './commonUtil';

// export function decryptFile(file: ArrayBuffer, fileName: string): File {
//     const encryptedFile = new Uint8Array(file);

//     const decipher = crypto.createDecipheriv(
//         'aes-256-cbc',
//         Buffer.from(import.meta.env.VITE_FILE_ENCRYPTION_KEY, 'hex'),
//         Buffer.from(import.meta.env.VITE_FILE_ENCRYPTION_IV, 'hex'),
//     );

//     const decrypted = Buffer.concat([decipher.update(Buffer.from(encryptedFile)), decipher.final()]);

//     // Convert decrypted binary data to a Blob and then to a File
//     const blob = new Blob([decrypted]);
//     return new File([blob], fileName, { type: getMimeTypeFromExtension(fileName) });
// }
