import { ChangeEvent, forwardRef, useCallback, useEffect, useMemo, useState } from "react";
import { Participant, ParticipantCategory, ParticipantStatus, UpsertParticipant, UpsertParticipantError, initialParticipantDetails, initialParticipantErrorDetails } from ".";
import { PrimaryButton, SecondaryButton } from "../../../components/shared/Buttons";
import { Input, TextArea } from "../../../components/shared/Inputs";
import SearchableDropdown from "../../../components/shared/Inputs/SearchableDropdown";
import { CommentBox } from "../../../components/shared/List";
import { AppModal, ModalRef } from "../../../components/shared/Modal";
import { useAppSelector } from "../../../hooks/appHooks";
import { SliceIdentifier } from "../../../redux/slices";
import { filterComment } from "../../../utils/filterUtil";
import { compareAndConstructChanges, isObjectNull, neglectKeys } from "../../../utils/objectUtil";
import { mapErrorResponseToFormError } from "../../../utils/transformerUtil";
import { CustomComment } from "../../../utils/types/entityTypes/commentType";
import { MetricUnit } from "../../../utils/types/entityTypes/metricUnitTypes";
import { isFormInvalid } from "../../../utils/validation";
import { isNotEmpty, isValidEmail, isValidName, isValidPhoneNumber, isValidSelection } from "../../../utils/validation/formatValidation";
import { updateParticipant } from "./participantService";
import Loader from "../../../components/Loader/Loader";

interface ViewParticipantProps {
    initialDetails: Participant;
    handleUpdateSuccess: () => void;
}

const ViewParticipant =forwardRef<ModalRef, ViewParticipantProps>(({ initialDetails, handleUpdateSuccess }, ref) => {
    /* states */

    const { isLoading } = useAppSelector((state) => state[SliceIdentifier.APP]);
    const { metricUnitList } = useAppSelector((state) => state[SliceIdentifier.METRIC_UNIT]);
    const [participantDetails, setParticipantDetails] = useState<UpsertParticipant>(initialParticipantDetails);
    const [errorDetails, setErrorDetails] = useState<UpsertParticipantError>(initialParticipantErrorDetails);
    const [isEditMode, setIsEditMode] = useState(false);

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

    const updateInServer = useCallback(async () => {
        // construct raw material details.
        const participant = { ...participantDetails };

        // filter out empty comments
        participant.comment = filterComment(participant.comment);

        // construct changes
        const changes = compareAndConstructChanges<UpsertParticipant>(
            neglectKeys<Participant>(initialDetails, ['activity']) as UpsertParticipant,
            participant,
            'activity',
        );
        const isActivityUnchanged = initialDetails.activity.refId === participant.activity;
        !isActivityUnchanged && (changes.activity = participant.activity);

        // if there are no changes, close the modal else hit the API
        if (isObjectNull(changes) && isActivityUnchanged) {
            typeof ref === 'object' && ref?.current?.closeModal();
        } else {
            // hit the API
            const response = await updateParticipant({ ...changes, refId: initialDetails.refId });

            // handle response
            if (response.isSuccess) {
                // close the modal
                typeof ref === 'object' && ref?.current?.closeModal();

                // get the list of raw materials again.
                handleUpdateSuccess();
            } else {
                // update error details from the server in the local.
                setErrorDetails((prev) => ({
                    ...(mapErrorResponseToFormError(response.errors!, prev) as UpsertParticipantError),
                }));
            }
        }
    }, [participantDetails, initialDetails, ref, handleUpdateSuccess]);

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
        !isFormInvalid(validationDetails) && updateInServer();
    }, [updateInServer, participantDetails, metricUnitList]);

    // resets all the fields and validation errors
    const resetFields = useCallback(() => {
        if (!isObjectNull(initialDetails)) {
            // set metric unit ref ID instead of the entire object
            const participantDetailsFromServer: UpsertParticipant = neglectKeys<Participant>(initialDetails, [
                'activity',
                'refId',
            ]) as UpsertParticipant;
            participantDetailsFromServer.activity = initialDetails.activity.refId;

            setParticipantDetails(participantDetailsFromServer);
            setErrorDetails(initialParticipantErrorDetails);
            setIsEditMode(false);
        }
    }, [initialDetails]);

    // modal's footer JSX
    const footer = useMemo(
        () => (
            <div className="app-modal-footer">
                {isEditMode ? (
                    <>
                        <SecondaryButton
                            handleOnClick={resetFields}
                            additionalCss="w-24 h-9"
                            buttonStyle="Primary"
                            isDisabled={isLoading}
                        >
                            Cancel
                        </SecondaryButton>

                        <PrimaryButton handleOnClick={validateForm} additionalCss="w-24 h-9" isDisabled={isLoading}>
                            {isLoading ? <Loader additionalCss="text-xs" message="Updating..." /> : <span>Update</span>}
                        </PrimaryButton>
                    </>
                ) : (
                    <PrimaryButton handleOnClick={() => setIsEditMode(true)} additionalCss="w-24 h-9">
                        Edit
                    </PrimaryButton>
                )}
            </div>
        ),
        [validateForm, isLoading, isEditMode, resetFields],
    );

    useEffect(() => {
        resetFields();
    }, [resetFields]);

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
                        isDisabled={!isEditMode}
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
                        isDisabled={!isEditMode}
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
                        isDisabled={!isEditMode}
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
                        isDisabled={!isEditMode}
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
                        isDisabled={!isEditMode}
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
                        isDisabled={!isEditMode}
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
                        isDisabled={!isEditMode}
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
                        isDisabled={!isEditMode}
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
                        isDisabled={!isEditMode}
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
                        isDisabled={!isEditMode}
                    />
                </div>

                <div className="col-span-3 mb-3">
                    <CommentBox
                        title="Comments"
                        items={participantDetails.comment ?? []}
                        handleItemsChange={updateComments}
                        isDisabled={!isEditMode}
                    />
                </div>
            </div>
        </AppModal>
    );
});

export default ViewParticipant;
