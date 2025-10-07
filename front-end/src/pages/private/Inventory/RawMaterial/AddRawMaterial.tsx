import { ChangeEvent, forwardRef, useCallback, useMemo, useState } from 'react';
import { UpsertRawMaterialError, initialRawMaterialDetails, initialRawMaterialErrorDetails, validateMinStockLevel } from '.';
import Loader from '../../../../components/Loader/Loader';
import { PrimaryButton, SecondaryButton } from '../../../../components/shared/Buttons';
import { Input, TextArea } from '../../../../components/shared/Inputs';
import { CommentBox } from '../../../../components/shared/List';
import { AppModal, ModalRef } from '../../../../components/shared/Modal';
import { useAppSelector } from '../../../../hooks/appHooks';
import { SliceIdentifier } from '../../../../redux/slices';
import { addRawMaterial } from '../../../../services/rawMaterialService';
import { filterComment } from '../../../../utils/filterUtil';
import { mapErrorResponseToFormError } from '../../../../utils/transformerUtil';
import { CustomComment } from '../../../../utils/types/entityTypes/commentType';
import { MetricUnit } from '../../../../utils/types/entityTypes/metricUnitTypes';
import { UpsertRawMaterial } from '../../../../utils/types/entityTypes/rawMaterialTypes';
import { isFormInvalid } from '../../../../utils/validation';
import { isValidDecimal, isValidName, isValidSelection } from '../../../../utils/validation/formatValidation';
import SearchableDropdown from '../../../../components/shared/Inputs/SearchableDropdown';

interface AddRawMaterialProps {
    handleAddSuccess: () => void;
}

const AddRawMaterial = forwardRef<ModalRef, AddRawMaterialProps>(({ handleAddSuccess }, ref) => {
    /* states */

    const { isLoading } = useAppSelector((state) => state[SliceIdentifier.APP]);
    const [rawMaterialDetails, setRawMaterialDetails] = useState<UpsertRawMaterial>(initialRawMaterialDetails);
    const [errorDetails, setErrorDetails] = useState<UpsertRawMaterialError>(initialRawMaterialErrorDetails);
    const { metricUnitList } = useAppSelector((state) => state[SliceIdentifier.METRIC_UNIT]);

    /* event handlers */

    function handleInputValueChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
        const { name, value } = event.target;
        setRawMaterialDetails((prevData) => ({ ...prevData, [name]: value }));
    }

    function updateMetricUnit(metricUnit: MetricUnit) {
        setRawMaterialDetails((prevData) => ({ ...prevData, metricUnit: metricUnit.refId ?? '' }));
    }

    function updateComments(comment: CustomComment[]) {
        setRawMaterialDetails((prevData) => ({ ...prevData, comment }));
    }

    /* utility functions */

    const addToServer = useCallback(async () => {
        // construct rawMaterial details.
        const rawMaterial = { ...rawMaterialDetails };

        // filter out empty comments
        rawMaterial.comment = filterComment(rawMaterial.comment);

        // hit the API
        const response = await addRawMaterial(rawMaterial);

        // handle response
        if (response.isSuccess) {
            // close the modal
            typeof ref === 'object' && ref?.current?.closeModal();

            // get the list of rawMaterials again.
            handleAddSuccess();
        } else {
            // update error details from the server in the local.
            setErrorDetails((prev) => ({
                ...(mapErrorResponseToFormError(response.errors!, prev) as UpsertRawMaterialError),
            }));
        }
    }, [ref, rawMaterialDetails, handleAddSuccess]);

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
        !isFormInvalid(validationDetails) && addToServer();
    }, [addToServer, rawMaterialDetails, metricUnitList]);

    // resets all the fields and validation errors
    const resetFields = useCallback(() => {
        setRawMaterialDetails(initialRawMaterialDetails);
        setErrorDetails(initialRawMaterialErrorDetails);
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
        <AppModal ref={ref} title="Add Raw Material" width={50} handleModalHide={resetFields} footer={footer}>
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
                    />
                </div>

                <div className="col-span-2">
                    <Input
                        id="add_raw_material_min_stock_level"
                        name="minStockLevel"
                        type="number"
                        label="Minimum Stock Level"
                        value={rawMaterialDetails.minStockLevel ?? ''}
                        isRequired
                        errorMessage={errorDetails.minStockLevel.message}
                        handleOnChange={handleInputValueChange}
                        attributes={{ min: '0.001', step: '0.001' }}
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
                    />
                </div>

                <div className="col-span-3 mb-3">
                    <CommentBox
                        title="Comments"
                        items={rawMaterialDetails.comment ?? []}
                        handleItemsChange={updateComments}
                    />
                </div>
            </div>
        </AppModal>
    );
});

export default AddRawMaterial;
