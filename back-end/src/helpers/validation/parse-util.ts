export function parseBoolean(bool: string): boolean | null {
    if (bool.toLowerCase() === 'true') return true;
    else if (bool.toLowerCase() === 'false') return false;
    else return null;
}
