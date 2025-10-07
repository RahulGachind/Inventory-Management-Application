export type MetricUnit = {
    refId: string;
    name: string;
};

export type PartialMetricUnit = Partial<MetricUnit>;

export type UpsertMetricUnit = {
    refId?: string;
    name: string;
};
