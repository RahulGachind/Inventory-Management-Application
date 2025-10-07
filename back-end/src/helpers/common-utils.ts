import { promises } from 'fs';
import path from 'path';

export function createDate(date?: string, addedYear: number = 0, addedMonth: number = 0, addedDay: number = 0): Date {
    let newDate: Date;
    if (date) newDate = new Date(date);
    else newDate = new Date();

    newDate.setFullYear(newDate.getFullYear() + addedYear);
    newDate.setMonth(newDate.getMonth() + addedMonth);
    newDate.setDate(newDate.getDate() + addedDay);

    // const day = currentDate.getDate();
    // const month = currentDate.getMonth() + 1;
    // const year = currentDate.getFullYear();

    // const newDate: string = `${year}-${month < 10 ? "0" : ""}${month}-${
    //   day < 10 ? "0" : ""
    // }${day}`;

    return newDate;
}

export async function removeFile(...fileLocation: string[]): Promise<void> {
    await promises.unlink(path.join(...fileLocation));
}

export function buildFileName(originalname: string, additionalName: string = '') {
    const originalFilename = originalname;
    const addedName = additionalName.substring(0, 10);
    const fileName = `${new Date().toISOString().split('T')[0].replaceAll('-', '')}-${addedName}-${originalFilename}`;
    return fileName;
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