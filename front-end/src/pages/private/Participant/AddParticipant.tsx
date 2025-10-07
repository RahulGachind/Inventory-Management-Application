import { ChangeEvent, forwardRef, useCallback, useMemo, useState } from 'react';
import {
    ParticipantCategory,
    ParticipantStatus,
    UpsertParticipant,
    UpsertParticipantError,
    initialParticipantDetails,
    initialParticipantErrorDetails,
} from '.';
import Loader from '../../../components/Loader/Loader';
import { PrimaryButton, SecondaryButton } from '../../../components/shared/Buttons';
import { Input, TextArea } from '../../../components/shared/Inputs';
import SearchableDropdown from '../../../components/shared/Inputs/SearchableDropdown';
import { CommentBox } from '../../../components/shared/List';
import { AppModal, ModalRef } from '../../../components/shared/Modal';
import { useAppSelector } from '../../../hooks/appHooks';
import { SliceIdentifier } from '../../../redux/slices';
import { filterComment } from '../../../utils/filterUtil';
import { mapErrorResponseToFormError } from '../../../utils/transformerUtil';
import { CustomComment } from '../../../utils/types/entityTypes/commentType';
import { MetricUnit } from '../../../utils/types/entityTypes/metricUnitTypes';
import { isFormInvalid } from '../../../utils/validation';
import {
    isNotEmpty,
    isValidEmail,
    isValidName,
    isValidPhoneNumber,
    isValidSelection,
} from '../../../utils/validation/formatValidation';
import { addParticipant } from './participantService';

interface AddParticipantProps {
    handleAddSuccess: () => void;
}

const AddParticipant = forwardRef<ModalRef, AddParticipantProps>(({ handleAddSuccess }, ref) => {
    /* states */

    const { isLoading } = useAppSelector((state) => state[SliceIdentifier.APP]);
    const [participantDetails, setParticipantDetails] = useState<UpsertParticipant>(initialParticipantDetails);
    const [errorDetails, setErrorDetails] = useState<UpsertParticipantError>(initialParticipantErrorDetails);
    const { metricUnitList } = useAppSelector((state) => state[SliceIdentifier.METRIC_UNIT]);

    /* event handlers */

    function handleInputValueChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
        const { name, value } = event.target;
        setParticipantDetails((prevData) => ({ ...prevData, [name]: value }));
    }

    function updateMetricUnit(activity: MetricUnit) {
        setParticipantDetails((prevData) => ({ ...prevData, activity: activity.refId ?? '' }));
    }

    function updateCategory(category: string) {
        setParticipantDetails((prevData) => ({ ...prevData, category }));
    }

    function updateStatus(status: string) {
        setParticipantDetails((prevData) => ({ ...prevData, status }));
    }

    function updateComments(comment: CustomComment[]) {
        setParticipantDetails((prevData) => ({ ...prevData, comment }));
    }

    /* utility functions */

    const addToServer = useCallback(async () => {
        // construct participant details.
        const participant = { ...participantDetails };

        // filter out empty comments
        participant.comment = filterComment(participant.comment);

        // hit the API
        const response = await addParticipant(participant);

        // handle response
        if (response.isSuccess) {
            // close the modal
            typeof ref === 'object' && ref?.current?.closeModal();

            // get the list of participants again.
            handleAddSuccess();
        } else {
            // update error details from the server in the local.
            setErrorDetails((prev) => ({
                ...(mapErrorResponseToFormError(response.errors!, prev) as UpsertParticipantError),
            }));
        }
    }, [ref, participantDetails, handleAddSuccess]);

    const validateForm = useCallback(() => {
        // validate necessary fields
        const validationDetails = { ...initialParticipantErrorDetails };
        validationDetails.name = isValidName(participantDetails.name, true);
        validationDetails.email = isValidEmail(participantDetails.email, false);
        validationDetails.phoneNumber = isValidPhoneNumber(participantDetails.phoneNumber, true);
        validationDetails.category = isNotEmpty(participantDetails.category, 'Category');
        validationDetails.status = isNotEmpty(participantDetails.status, 'Status');
        validationDetails.activity = isValidSelection<MetricUnit>(
            metricUnitList,
            'refId',
            participantDetails.activity,
            true,
            'Activity',
        );

        // update local state
        setErrorDetails(validationDetails);

        // trigger add action only if all the fields are valid.
        !isFormInvalid(validationDetails) && addToServer();
    }, [addToServer, participantDetails, metricUnitList]);

    // resets all the fields and validation errors
    const resetFields = useCallback(() => {
        setParticipantDetails(initialParticipantDetails);
        setErrorDetails(initialParticipantErrorDetails);
    }, []);

    // modal's footer JSX
    const footer = useMemo(
        () => (
            <div className="app-modal-footer">
                <SecondaryButton
                    handleOnClick={resetFields}
                    additionalCss="w-24 h-9"
                    buttonStyle="Primary"
                    isDisabled={isLoading}
                >
                    Reset
                </SecondaryButton>

                <PrimaryButton handleOnClick={validateForm} additionalCss="w-24 h-9" isDisabled={isLoading}>
                    {isLoading ? <Loader additionalCss="text-xs" message="Adding..." /> : <span>Add</span>}
                </PrimaryButton>
            </div>
        ),
        [resetFields, validateForm, isLoading],
    );

    return (
        <AppModal ref={ref} title="Add Participant" width={70} handleModalHide={resetFields} footer={footer}>
            <div className="grid grid-cols-4 gap-x-3">
                <div className="col-span-2">
                    <Input
                        id="add_participant_name"
                        name="name"
                        label="Name"
                        type="text"
                        placeholder="Name must be minimum 3 and maximum 150 characters long. It must contain alphabets, numbers and underscore only"
                        value={participantDetails.name ?? ''}
                        errorMessage={errorDetails.name.message}
                        handleOnChange={handleInputValueChange}
                        isRequired
                    />
                </div>

                <div className="col-span-3">
                    <TextArea
                        id="add_participant_description"
                        name="description"
                        label="Description"
                        value={participantDetails.description ?? ''}
                        errorMessage={errorDetails.description.message}
                        handleOnChange={handleInputValueChange}
                    />
                </div>

                <div className="col-span-2">
                    <Input
                        id="add_participant_phone_number"
                        name="phoneNumber"
                        label="Phone Number"
                        type="text"
                        value={participantDetails.phoneNumber ?? ''}
                        errorMessage={errorDetails.phoneNumber.message}
                        handleOnChange={handleInputValueChange}
                        isRequired
                    />
                </div>
                <div className="col-span-2">
                    <Input
                        id="add_participant_email"
                        name="email"
                        label="Email"
                        type="email"
                        value={participantDetails.email ?? ''}
                        errorMessage={errorDetails.email.message}
                        handleOnChange={handleInputValueChange}
                    />
                </div>

                <div className="col-span-2">
                    <SearchableDropdown<MetricUnit>
                        id="add_participant_metric_unit"
                        label="Activity"
                        name="activity"
                        placeholder="Select any activity from the list"
                        value={participantDetails.activity ?? ''}
                        data={metricUnitList}
                        keyProperty="refId"
                        displayProperty="name"
                        handleValueChange={updateMetricUnit}
                        errorMessage={errorDetails.activity.message}
                        isRequired
                    />
                </div>
                <div className="col-span-2">
                    <Input
                        id="add_participant_otherActivity"
                        name="otherActivity"
                        label="Other Activity"
                        type="text"
                        value={participantDetails.otherActivity ?? ''}
                        errorMessage={errorDetails.otherActivity.message}
                        handleOnChange={handleInputValueChange}
                    />
                </div>

                <div className="col-span-2">
                    <SearchableDropdown<string>
                        id="add_participant_category"
                        label="Category"
                        name="category"
                        placeholder="Select any category from the list"
                        value={participantDetails.category ?? ''}
                        data={Object.values(ParticipantCategory)}
                        handleValueChange={updateCategory}
                        errorMessage={errorDetails.category.message}
                        isRequired
                    />
                </div>
                <div className="col-span-2">
                    <Input
                        id="add_participant_otherCategory"
                        name="otherCategory"
                        label="Other Category"
                        type="text"
                        value={participantDetails.otherCategory ?? ''}
                        errorMessage={errorDetails.otherCategory.message}
                        handleOnChange={handleInputValueChange}
                    />
                </div>

                <div className="col-span-2">
                    <SearchableDropdown<string>
                        id="add_participant_status"
                        label="Status"
                        name="status"
                        placeholder="Select any status from the list"
                        value={participantDetails.status ?? ''}
                        data={Object.values(ParticipantStatus)}
                        handleValueChange={updateStatus}
                        errorMessage={errorDetails.status.message}
                        isRequired
                    />
                </div>
                <div className="col-span-2">
                    <Input
                        id="add_participant_otherStatus"
                        name="otherStatus"
                        label="Other Status"
                        type="text"
                        value={participantDetails.otherStatus ?? ''}
                        errorMessage={errorDetails.otherStatus.message}
                        handleOnChange={handleInputValueChange}
                    />
                </div>

                <div className="col-span-3 mb-3">
                    <CommentBox
                        title="Comments"
                        items={participantDetails.comment ?? []}
                        handleItemsChange={updateComments}
                    />
                </div>
            </div>
        </AppModal>
    );
});

export default AddParticipant;
