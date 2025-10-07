import { CommonTableColumns } from '../../../utils/constants/appConstants';
import { constructFormErrorObject } from '../../../utils/transformerUtil';
import { CustomComment } from '../../../utils/types/entityTypes/commentType';
import { MetricUnit } from '../../../utils/types/entityTypes/metricUnitTypes';
import { ValidationError } from '../../../utils/types/validationTypes';

export type Participant = {
    refId: string;
    name: string;
    description?: string;
    phoneNumber: string;
    email?: string;
    activity: MetricUnit;
    otherActivity?: string;
    category: string;
    otherCategory?: string;
    status: string;
    otherStatus?: string;
    [CommonTableColumns.CREATED_DATE]: string;
    comment?: CustomComment[];
};

export type PartialParticipant = Partial<Participant>;

export type UpsertParticipant = Partial<Omit<Participant, 'createdAt' | 'activity'>> & {
    activity?: string;
};
export const ParticipantCategory = Object.freeze({
    WINNER: 'WINNER',
    PARTICIPANT: 'PARTICIPANT',
    OTHER: 'OTHER',
});

export const ParticipantStatus = Object.freeze({
    NONE: 'NONE',
    OFFERED: 'OFFERED',
    YET_TO_OFFER: 'YET_TO_OFFER',
    OTHER: 'OTHER',
});

// add/edit raw material types for forms
export type UpsertParticipantError = Record<
    | 'name'
    | 'description'
    | 'phoneNumber'
    | 'email'
    | 'activity'
    | 'otherActivity'
    | 'category'
    | 'otherCategory'
    | 'status'
    | 'otherStatus',
    ValidationError
>;
export const initialParticipantErrorDetails = constructFormErrorObject([
    'name',
    'description',
    'phoneNumber',
    'email',
    'activity',
    'otherActivity',
    'category',
    'otherCategory',
    'status',
    'otherStatus',
]) as UpsertParticipantError;

export const initialParticipantDetails: UpsertParticipant = {
    name: '',
    phoneNumber: '',
    activity: '',
    category: ParticipantCategory.PARTICIPANT,
    status: ParticipantStatus.NONE,
    comment: [{ key: '', value: '' }],
};

export const ParticipantEndPoints = {
    GET: `participant/`,
    ADD: `participant/add`,
    UPDATE: `participant/update`,
};
