import { CustomComment } from './types/entityTypes/commentType';

export function filterComment(comment?: CustomComment[]) {
    return comment?.filter((item) => item.key || item.value) || [];
}

// filters the array by searching for the specified value in the array
// case insensitive search
export function filterArray<T = string>(
    items: T[],
    value: string,
    searchProperty?: T extends object ? keyof T : never,
): T[] {
    return items.filter((item) => {
        if (searchProperty) {
            return String(item[searchProperty]).toLowerCase().includes(value.toLowerCase());
        } else {
            String(item).toLowerCase().includes(value.toLowerCase());
        }
    });
}

// finds the specific item in the array.
export function findItemInArray<T>(items: T[], searchProperty: keyof T, value: T[keyof T]): T | undefined {
    return items.find((item) => item[searchProperty] === value);
}
