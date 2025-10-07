import { constructFormErrorObject } from '../../../../utils/transformerUtil';
import { UpsertMetricUnit } from '../../../../utils/types/entityTypes/metricUnitTypes';
import { ValidationError } from '../../../../utils/types/validationTypes';

export { default as MetricUnitModal } from './MetricUnitModal';

// add/edit metric unit error types
export type UpsertMetricUnitError = Record<'name', ValidationError>;
export const initialMetricUnitErrorDetails = constructFormErrorObject(['name']) as UpsertMetricUnitError;

export const initialMetricUnitDetails: UpsertMetricUnit = { name: '' };
