import axios from 'axios';
import { ChangeEvent, forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { UpsertMetricUnitError, initialMetricUnitDetails, initialMetricUnitErrorDetails } from '.';
import { SearchBox } from '../../../../components/Filter';
import Loader from '../../../../components/Loader/Loader';
import { PrimaryButton, SecondaryButton } from '../../../../components/shared/Buttons';
import { Input } from '../../../../components/shared/Inputs';
import { EditableList } from '../../../../components/shared/List';
import { AppModal, ModalRef } from '../../../../components/shared/Modal';
import { useAppSelector } from '../../../../hooks/appHooks';
import { SliceIdentifier } from '../../../../redux/slices';
import { addMetricUnit, getMultipleMetricUnits, updateMetricUnit } from '../../../../services/metricUnitService';
import { mapErrorResponseToFormError } from '../../../../utils/transformerUtil';
import { AppFilter, CustomResponseSchema, GetApiResponseSchema } from '../../../../utils/types/apiTypes';
import { MetricUnit, UpsertMetricUnit } from '../../../../utils/types/entityTypes/metricUnitTypes';
import { isFormInvalid } from '../../../../utils/validation';
import { isValidName } from '../../../../utils/validation/formatValidation';

interface MetricUnitModalProps {
    handleDataChange: () => void;
}

const MetricUnitModal = forwardRef<ModalRef, MetricUnitModalProps>(({ handleDataChange }, ref) => {
    const abortControllerRef = useRef<AbortController | null>(null);

    /* states */

    const { fetchLoading, isLoading } = useAppSelector((state) => state[SliceIdentifier.APP]);
    const [filter, setFilter] = useState<AppFilter>({});
    const [data, setData] = useState<CustomResponseSchema<GetApiResponseSchema<MetricUnit>>>({});

    const [isAddMode, setIsAddMode] = useState(false);
    const [metricUnit, setMetricUnit] = useState<UpsertMetricUnit>(initialMetricUnitDetails);
    const [errorDetails, setErrorDetails] = useState<UpsertMetricUnitError>(initialMetricUnitErrorDetails);

    /* event handlers */

    function handleInputValueChange(event: ChangeEvent<HTMLInputElement>) {
        const { name, value } = event.target;
        setMetricUnit((prevData) => ({ ...prevData, [name]: value }));
    }

    /* utility functions */

    // checks if the metric unit details are valid.
    const validateForm = (details = metricUnit) => {
        // validate necessary fields
        const validationDetails = { ...initialMetricUnitErrorDetails };
        validationDetails.name = isValidName(details.name, true);

        // update local state
        setErrorDetails(validationDetails);

        return isFormInvalid(validationDetails);
    };

    // validates the details and hits the add API
    const addToServer = async () => {
        if (!validateForm()) {
            // hit the API
            const response = await addMetricUnit(metricUnit);

            // handle response
            if (response.isSuccess) {
                // get the list of metric unit again.
                fetchData();

                // reset all the states involved in add action.
                resetDetails();
                handleDataChange();
            } else {
                // update error details from the server in the local.
                setErrorDetails((prev) => ({
                    ...(mapErrorResponseToFormError(response.errors!, prev) as UpsertMetricUnitError),
                }));
            }
        }
    };

    // validates the details and hits the add API
    const updateInServer = async (details: MetricUnit) => {
        if (!validateForm(details)) {
            // hit the API
            const response = await updateMetricUnit(details);

            // handle response
            if (response.isSuccess) {
                // get the list of metric unit again.
                fetchData();

                // indicates the parent that the existing data has been altered
                handleDataChange();
            } else {
                // update error details from the server in the local.
                setErrorDetails((prev) => ({
                    ...(mapErrorResponseToFormError(response.errors!, prev) as UpsertMetricUnitError),
                }));
            }
        }
    };

    // updates local filter state
    // this method is exposed to the component's children
    const updateFilter = useCallback((newFilter: AppFilter) => {
        setFilter((prev) => ({ ...prev, ...newFilter }));
    }, []);

    // resets all the states involved in add action.
    const resetDetails = () => {
        setMetricUnit(initialMetricUnitDetails);
        setErrorDetails(initialMetricUnitErrorDetails);
        setIsAddMode(false);
    };

    // fetches metric unit details from the server using filters.
    // this method is exposed to the component's children
    const fetchData = useCallback(async () => {
        abortControllerRef.current = new AbortController();
        const signal = abortControllerRef.current.signal;

        try {
            const response = await getMultipleMetricUnits(filter, signal);
            setData(response);
        } catch (error) {
            if (axios.isCancel(error)) {
                return;
            }
            console.error(error);
        }
    }, [filter]);

    // modal's footer JSX
    const modalFooter = useMemo(
        () => (
            <div className="app-modal-footer-container app-between-container py-2">
                {isAddMode ? (
                    <>
                        <div className="w-2/5">
                            <Input
                                id="add_metric_unit_name"
                                type="text"
                                name="name"
                                label="Name"
                                value={metricUnit.name}
                                errorMessage={errorDetails.name.message}
                                handleOnChange={handleInputValueChange}
                                isRequired
                                additionalCss="m-0"
                                placeholder="Name must be minimum 3 and maximum 150 characters long. It must contain alphabets, numbers and underscore only"
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <SecondaryButton
                                handleOnClick={resetDetails}
                                buttonStyle="Primary"
                                additionalCss="w-16 h-7"
                                isDisabled={isLoading}
                            >
                                Cancel
                            </SecondaryButton>

                            <PrimaryButton handleOnClick={addToServer} isDisabled={isLoading} additionalCss="w-16 h-7">
                                {isLoading ? <Loader additionalCss="text-xs" message="Adding..." /> : <span>Add</span>}
                            </PrimaryButton>
                        </div>
                    </>
                ) : (
                    <>
                        <div></div>
                        <PrimaryButton handleOnClick={() => setIsAddMode(true)} additionalCss="h-7">
                            New Metric Unit
                        </PrimaryButton>
                    </>
                )}
            </div>
        ),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [ref, isAddMode, isLoading, metricUnit, errorDetails],
    );

    /* USE-EFFECT HOOKS */

    // fetches data on the initial render
    useEffect(() => {
        fetchData();

        // abort the api on unmount.
        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
    }, [fetchData]);

    return (
        <AppModal ref={ref} width={30} title="Metric Units" footer={modalFooter}>
            <div className="flex flex-col gap-2 items-center w-full">
                <div className="w-3/5">
                    <SearchBox
                        id="metric_unit_search"
                        placeholder="Search in metric units..."
                        handleSearch={updateFilter}
                        isDisabled={fetchLoading}
                    />
                </div>

                {!isAddMode && errorDetails.name.message && (
                    <span className="app-error-message">{errorDetails.name.message}</span>
                )}

                <div className="w-4/5">
                    {fetchLoading ? (
                        <Loader additionalCss="text-xs" message="Loading..." />
                    ) : (
                        <div className="overflow-y-auto" style={{ height: '38vh' }}>
                            <EditableList<MetricUnit>
                                data={data.data?.items ?? []}
                                displayProperty="name"
                                keyProperty="refId"
                                handleItemEdit={updateInServer}
                            />
                        </div>
                    )}
                </div>
            </div>
        </AppModal>
    );
});

export default MetricUnitModal;
