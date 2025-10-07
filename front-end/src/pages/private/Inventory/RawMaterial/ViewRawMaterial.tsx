import { ChangeEvent, forwardRef, useCallback, useEffect, useMemo, useState } from 'react';
import { UpsertRawMaterialError, initialRawMaterialDetails, initialRawMaterialErrorDetails, validateMinStockLevel } from '.';
import Loader from '../../../../components/Loader/Loader';
import { PrimaryButton, SecondaryButton } from '../../../../components/shared/Buttons';
import { Input, TextArea } from '../../../../components/shared/Inputs';
import SearchableDropdown from '../../../../components/shared/Inputs/SearchableDropdown';
import { CommentBox } from '../../../../components/shared/List';
import { AppModal, ModalRef } from '../../../../components/shared/Modal';
import { useAppSelector } from '../../../../hooks/appHooks';
import { SliceIdentifier } from '../../../../redux/slices';
import { updateRawMaterial } from '../../../../services/rawMaterialService';
import { filterComment } from '../../../../utils/filterUtil';
import { compareAndConstructChanges, isObjectNull, neglectKeys } from '../../../../utils/objectUtil';
import { mapErrorResponseToFormError } from '../../../../utils/transformerUtil';
import { CustomComment } from '../../../../utils/types/entityTypes/commentType';
import { MetricUnit } from '../../../../utils/types/entityTypes/metricUnitTypes';
import { RawMaterial, UpsertRawMaterial } from '../../../../utils/types/entityTypes/rawMaterialTypes';
import { isFormInvalid } from '../../../../utils/validation';
import { isValidDecimal, isValidName, isValidSelection } from '../../../../utils/validation/formatValidation';

interface ViewRawMaterialProps {
    initialDetails: RawMaterial;
    handleUpdateSuccess: () => void;
}

const ViewRawMaterial = forwardRef<ModalRef, ViewRawMaterialProps>(({ initialDetails, handleUpdateSuccess }, ref) => {
    /* states */

    const { isLoading } = useAppSelector((state) => state[SliceIdentifier.APP]);
    const { metricUnitList } = useAppSelector((state) => state[SliceIdentifier.METRIC_UNIT]);
    const [rawMaterialDetails, setRawMaterialDetails] = useState<UpsertRawMaterial>(initialRawMaterialDetails);
    const [errorDetails, setErrorDetails] = useState<UpsertRawMaterialError>(initialRawMaterialErrorDetails);
    const [isEditMode, setIsEditMode] = useState(false);

    /* event handlers */

    function handleInputValueChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
        const { name, value } = event.target;
        setRawMaterialDetails((prevData) => ({ ...prevData, [name]: value }));
    }

    function updateMetricUnit(metricUnit: MetricUnit) {
        // set the ref ID of the metric to the state
        setRawMaterialDetails((prevData) => ({ ...prevData, metricUnit: metricUnit.refId ?? '' }));
    }

    function updateComments(comment: CustomComment[]) {
        setRawMaterialDetails((prevData) => ({ ...prevData, comment }));
    }

    /* utility functions */

    const updateInServer = useCallback(async () => {
        // construct raw material details.
        const rawMaterial = { ...rawMaterialDetails };

        // filter out empty comments
        rawMaterial.comment = filterComment(rawMaterial.comment);

        // construct changes
        const changes = compareAndConstructChanges<UpsertRawMaterial>(
            neglectKeys<RawMaterial>(initialDetails, ['metricUnit']) as UpsertRawMaterial,
            rawMaterial,
            'metricUnit',
        );
        const isMetricUnitUnchanged = initialDetails.metricUnit.refId === rawMaterial.metricUnit;
        !isMetricUnitUnchanged && (changes.metricUnit = rawMaterial.metricUnit);

        // if there are no changes, close the modal else hit the API
        if (isObjectNull(changes) && isMetricUnitUnchanged) {
            setIsEditMode(false);
        } else {
            // hit the API
            const response = await updateRawMaterial({ ...changes, refId: initialDetails.refId });

            // handle response
            if (response.isSuccess) {
                // close the modal
                typeof ref === 'object' && ref?.current?.closeModal();

                // get the list of raw materials again.
                handleUpdateSuccess();
            } else {
                // update error details from the server in the local.
                setErrorDetails((prev) => ({
                    ...(mapErrorResponseToFormError(response.errors!, prev) as UpsertRawMaterialError),
                }));
            }
        }
    }, [rawMaterialDetails, initialDetails, ref, handleUpdateSuccess]);

    const validateForm = useCallback(() => {
        // validate necessary fields
        const validationDetails = { ...initialRawMaterialErrorDetails };
        validationDetails.name = isValidName(rawMaterialDetails.name, true);
        validationDetails.minStockLevel = isValidDecimal(rawMaterialDetails.minStockLevel, 3, true, 'Minimum Stock Level');
        validationDetails.maxStockLevel = isValidDecimal(rawMaterialDetails.maxStockLevel, 3, false, 'Maximum Stock Level');
        validationDetails.metricUnit = isValidSelection<MetricUnit>(
            metricUnitList,
            'refId',
            rawMaterialDetails.metricUnit,
            true,
            'Metric unit',
        );

        // validate min stock level against max level
        validationDetails.minStockLevel.status &&
            validationDetails.maxStockLevel.status &&
            (validationDetails.minStockLevel = validateMinStockLevel(
                rawMaterialDetails.minStockLevel!,
                rawMaterialDetails.maxStockLevel,
            ));

        // update local state
        setErrorDetails(validationDetails);

        // trigger add action only if all the fields are valid.
        !isFormInvalid(validationDetails) && updateInServer();
    }, [updateInServer, rawMaterialDetails, metricUnitList]);

    // resets all the fields and validation errors
    const resetFields = useCallback(() => {
        if (!isObjectNull(initialDetails)) {
            // set metric unit ref ID instead of the entire object
            const rawMaterialDetailsFromServer: UpsertRawMaterial = neglectKeys<RawMaterial>(initialDetails, [
                'metricUnit',
                'refId',
            ]) as UpsertRawMaterial;
            rawMaterialDetailsFromServer.metricUnit = initialDetails.metricUnit.refId;

            setRawMaterialDetails(rawMaterialDetailsFromServer);
            setErrorDetails(initialRawMaterialErrorDetails);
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
        <AppModal ref={ref} title="View Raw Material" width={50} handleModalHide={resetFields} footer={footer}>
            <div className="grid grid-cols-4 gap-x-3">
                <div className="col-span-2">
                    <Input
                        id="add_raw_material_name"
                        name="name"
                        label="Name"
                        type="text"
                        placeholder="Name must be minimum 3 and maximum 150 characters long. It must contain alphabets, numbers and underscore only"
                        value={rawMaterialDetails.name ?? ''}
                        errorMessage={errorDetails.name.message}
                        handleOnChange={handleInputValueChange}
                        isRequired
                        isDisabled={!isEditMode}
                    />
                </div>
                <div className="col-span-2">
                    <SearchableDropdown<MetricUnit>
                        id="add_raw_material_metric_unit"
                        label="Metric Unit"
                        name="metricUnit"
                        placeholder="Select any metric unit from the list"
                        value={rawMaterialDetails.metricUnit ?? ''}
                        data={metricUnitList}
                        keyProperty="refId"
                        displayProperty="name"
                        handleValueChange={updateMetricUnit}
                        errorMessage={errorDetails.metricUnit.message}
                        isRequired
                        isDisabled={!isEditMode}
                    />
                </div>

                <div className="col-span-3">
                    <TextArea
                        id="add_raw_material_description"
                        name="description"
                        label="Description"
                        value={rawMaterialDetails.description ?? ''}
                        errorMessage={errorDetails.description.message}
                        handleOnChange={handleInputValueChange}
                        isDisabled={!isEditMode}
                    />
                </div>

                <div className="col-span-2">
                    <Input
                        id="add_raw_material_min_stock_level"
                        name="minStockLevel"
                        type="number"
                        label="Minimum Stock Level"
                        value={rawMaterialDetails.minStockLevel ?? ''}
                        errorMessage={errorDetails.minStockLevel.message}
                        handleOnChange={handleInputValueChange}
                        attributes={{ min: '0.001', step: '0.001' }}
                        isRequired
                        isDisabled={!isEditMode}
                    />
                </div>
                <div className="col-span-2">
                    <Input
                        id="add_raw_material_max_stock_level"
                        name="maxStockLevel"
                        type="number"
                        label="Maximum Stock Level"
                        value={rawMaterialDetails.maxStockLevel ?? ''}
                        errorMessage={errorDetails.maxStockLevel.message}
                        handleOnChange={handleInputValueChange}
                        attributes={{ min: '0.001', step: '0.001' }}
                        isDisabled={!isEditMode}
                    />
                </div>

                <div className="col-span-3 mb-3">
                    <CommentBox
                        title="Comments"
                        items={rawMaterialDetails.comment ?? [{ key: '', value: '' }]}
                        handleItemsChange={updateComments}
                        isDisabled={!isEditMode}
                    />
                </div>
            </div>
        </AppModal>
    );
});

export default ViewRawMaterial;
