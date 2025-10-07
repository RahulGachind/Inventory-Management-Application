export type TableColumn<T> = {
    label: string;
    identifier: keyof T;
    show?: boolean;
    sortable?: boolean;
    primary?: boolean;
    isDate?: boolean;
};

export { default as CustomTable } from './Table';
