export function isObjectNull(obj: object) {
    return Object.keys(obj).length ? false : true;
}

export function pickKeys(obj: Record<string, any>, keys: string[]) {
    return keys.reduce((modObject: Record<string, any>, key) => {
        if (obj && Object.prototype.hasOwnProperty.call(obj, key)) {
            modObject[key] = obj[key];
        }

        return modObject;
    }, {});
}

export function neglectKeys(obj: Record<string, any>, keys: string[]) {
    return Object.keys(obj).reduce((modObject: Record<string, any>, key) => {
        if (!keys.includes(key)) {
            modObject[key] = obj[key];
        }

        return modObject;
    }, {});
}
