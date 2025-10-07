import { CommentModel } from "../models/request-models";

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

export interface ParticipantDto {
    refId?: string;
    name?: string;
    description?: string;
    activity?: string;
    otherActivity?: string;
    category?: string;
    otherCategory?: string;
    status?: string;
    otherStatus?: string;
    phoneNumber?: string;
    email?: string;
    comment?: CommentModel[];
}
