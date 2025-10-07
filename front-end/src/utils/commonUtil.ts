import Crypto from 'crypto-js';

// environment constants.
const SECRET_KEY = import.meta.env.VITE_ENCRYPTION_KEY;

/* COMMON HELPER FUNCTIONS */

// gets the expiry status based on the data which is compared with the current date.
// export function getExpiryStatus(date: Date): ExpiryStatus {
//     // current date
//     const validationDate = new Date();

//     if (date < validationDate) {
//         return 'Expired';
//     }

//     validationDate.setMonth(validationDate.getMonth() + 1);
//     if (date <= validationDate) {
//         return 'Expiring Soon';
//     } else {
//         return 'Expired';
//     }
// }

// encrypts the data.
export function encryptData(data: unknown) {
    return Crypto.AES.encrypt(JSON.stringify(data), SECRET_KEY).toString();
}

// decrypts the data
export function decryptData(data: string) {
    const bytes = Crypto.AES.decrypt(data, SECRET_KEY);
    const decryptedData = bytes.toString(Crypto.enc.Utf8);
    return decryptedData ? JSON.parse(decryptedData) : null;
}

// capitalizes the first letter each word in a sentence
export function capitalizeFirstLetter(sentence: string): string {
    if (!sentence) return '';

    return sentence
        .split(' ')
        .map((word) => {
            const firstLetter = word.charAt(0).toUpperCase();
            const rest = word.slice(1).toLowerCase();
            return firstLetter + rest;
        })
        .join(' ');
}

export function getMimeTypeFromExtension(fileName: string): string {
    const extensionToMimeTypeMap: Record<string, string> = {
        txt: 'text/plain',
        json: 'application/json',
        html: 'text/html',
        css: 'text/css',
        js: 'application/javascript',
        png: 'image/png',
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        gif: 'image/gif',
        svg: 'image/svg+xml',
        pdf: 'application/pdf',
        doc: 'application/msword',
        docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        xls: 'application/vnd.ms-excel',
        xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        csv: 'text/csv',
        mp4: 'video/mp4',
        mp3: 'audio/mpeg',
        zip: 'application/zip',
        rar: 'application/vnd.rar',
        tar: 'application/x-tar',
        avi: 'video/x-msvideo',
        mov: 'video/quicktime',
    };

    const extension = fileName.split('.').pop()?.toLowerCase(); // Extract the file extension
    return extension && extensionToMimeTypeMap[extension] ? extensionToMimeTypeMap[extension] : 'application/octet-stream'; // Default for unknown types
}
