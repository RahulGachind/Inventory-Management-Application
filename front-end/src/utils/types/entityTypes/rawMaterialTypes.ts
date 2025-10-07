import { CustomComment } from './commentType';
import { CommonTableColumns } from '../../constants/appConstants';
import { MetricUnit } from './metricUnitTypes';

export type RawMaterial = {
    refId: string;
    name: string;
    description?: string;
    metricUnit: MetricUnit;
    minStockLevel: number;
    maxStockLevel?: number;
    [CommonTableColumns.CREATED_DATE]: string;
    comment?: CustomComment[];
};

export type PartialRawMaterial = Partial<RawMaterial>;

export type UpsertRawMaterial = Partial<Omit<RawMaterial, 'createdAt' | 'metricUnit'>> & {
    metricUnit?: string;
};
