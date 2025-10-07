import axios from 'axios';
import { FlaskConical, Plus, Ruler } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { SearchBox } from '../../../../components/Filter';
import Loader from '../../../../components/Loader/Loader';
import { PrimaryButton, SecondaryButton } from '../../../../components/shared/Buttons';
import { ModalRef } from '../../../../components/shared/Modal';
import { useAppDispatch, useAppSelector } from '../../../../hooks/appHooks';
import { SliceIdentifier } from '../../../../redux/slices';
import { setMetricUnitListReducer } from '../../../../redux/slices/metricUnitSlice';
import { getMultipleMetricUnits } from '../../../../services/metricUnitService';
import { getMultipleRawMaterials } from '../../../../services/rawMaterialService';
import { CommonTableColumns } from '../../../../utils/constants/appConstants';
import { CustomResponseSchema, GetApiResponseSchema } from '../../../../utils/types/apiTypes';
import { AppFilter } from '../../../../utils/types/apiTypes';
import { RawMaterial } from '../../../../utils/types/entityTypes/rawMaterialTypes';
import { MetricUnitModal } from '../MetricUnit';
import AddRawMaterial from './AddRawMaterial';
import RawMaterialTable from './RawMaterialTable';

const RawMaterialHome = () => {
    /* CONSTANTS */

    const addRawMaterialRef = useRef<ModalRef>(null);
    const metricUnitModal = useRef<ModalRef>(null);

    /* states */

    const { fetchLoading } = useAppSelector((state) => state[SliceIdentifier.APP]);
    const dispatch = useAppDispatch();
    const [filter, setFilter] = useState<AppFilter>({
        count: 10,
        page: 1,
        orderColumn: CommonTableColumns.CREATED_DATE,
        isAscOrder: true,
    });
    const [data, setData] = useState<CustomResponseSchema<GetApiResponseSchema<RawMaterial>>>({});

    /* UTILITY FUNCTIONS */

    // opens add raw material modal
    const handleAddOnClick = () => {
        addRawMaterialRef.current?.openModal?.();
    };

    // updates local filter state
    // this method is exposed to the component's children
    const updateFilter = useCallback((newFilter: AppFilter) => {
        setFilter((prev) => {
            const modifiedFilter: AppFilter = { ...newFilter };

            // handle sorting
            if ('orderColumn' in newFilter) {
                // if the order column is same, update the sorting order else update new order column with ascending order.
                if (newFilter.orderColumn === prev.orderColumn) {
                    modifiedFilter.isAscOrder = !prev.isAscOrder;
                } else {
                    modifiedFilter.isAscOrder = false;
                    modifiedFilter.orderColumn = newFilter.orderColumn;
                }
            }
            return { ...prev, ...modifiedFilter };
        });
    }, []);

    // fetches raw material details from the server using filters.
    // this method is exposed to the component's children
    const fetchRawMaterials = useCallback(
        async (signal?: AbortSignal) => {
            try {
                const response = await getMultipleRawMaterials(filter, signal);
                setData(response);
            } catch (error) {
                if (axios.isCancel(error)) {
                    return;
                }
                console.error(error);
            }
        },
        [filter],
    );

    // fetches the list of metric units from the database
    const fetchMetricUnits = useCallback(async (signal?: AbortSignal) => {
        try {
            const response = await getMultipleMetricUnits({}, signal);

            // update the store.
            response.isSuccess && dispatch(setMetricUnitListReducer(response.data?.items ?? []));
        } catch (error) {
            if (axios.isCancel(error)) {
                return;
            }
            console.error(error);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Updates metric unit and raw material list whenever metric units are updated or added
    const handleMetricUnitUpsert = useCallback(() => {
        fetchMetricUnits();
        fetchRawMaterials();
    }, [fetchRawMaterials, fetchMetricUnits]);

    /* USE-EFFECT HOOKS */

    // fetches data on the initial render
    useEffect(() => {
        const abortController = new AbortController();
        fetchRawMaterials(abortController.signal);

        // abort the api on unmount.
        return () => abortController.abort();
    }, [fetchRawMaterials]);

    // fetches the list of metric units required for add/edit operations
    useEffect(() => {
        const abortController = new AbortController();

        fetchMetricUnits(abortController.signal);

        return () => abortController.abort();
    }, [fetchMetricUnits]);

    return (
        <div className="page-container">
            <div className="page-header-container">
                <div className="app-title-container">
                    <FlaskConical className="app-title-icon" />
                    <span className="app-title">Raw Materials</span>
                </div>
                <div className="flex gap-3">
                    {/* <div className="w-52">
                        <SearchBox
                            id="raw_material_search"
                            placeholder="Search in raw materials..."
                            handleSearch={updateFilter}
                        />
                    </div> */}
                    <SecondaryButton
                        handleOnClick={() => metricUnitModal.current?.openModal()}
                        tooltip="Click here to see the list of metric units"
                    >
                        <div className="app-centered-container gap-1">
                            <Ruler className="app-button-link-icon" />
                            <span className="font-normal">Metric Units</span>
                        </div>
                    </SecondaryButton>

                    <PrimaryButton
                        handleOnClick={handleAddOnClick}
                        buttonStyle="Primary"
                        // additionalCss="mr-1"
                        isDisabled={fetchLoading}
                    >
                        {fetchLoading ? (
                            <Loader additionalCss="text-xs" message="Loading..." />
                        ) : (
                            <div className="app-centered-container gap-1">
                                <Plus className="app-button-link-icon" />
                                <span className="font-normal">Raw Material</span>
                            </div>
                        )}
                    </PrimaryButton>
                </div>
            </div>

            <hr className="app-divider" />

            <div className="page-filter-container">
                <div></div>
                <div className="w-1/4">
                    <SearchBox
                        id="raw_material_search"
                        placeholder="Search in raw materials..."
                        handleSearch={updateFilter}
                        isDisabled={fetchLoading}
                    />
                </div>
            </div>

            <>
                <RawMaterialTable data={data} filter={filter} updateFilter={updateFilter} fetchData={fetchRawMaterials} />

                <AddRawMaterial ref={addRawMaterialRef} handleAddSuccess={fetchRawMaterials} />

                <MetricUnitModal ref={metricUnitModal} handleDataChange={handleMetricUnitUpsert} />
            </>
        </div>
    );
};

export default RawMaterialHome;
