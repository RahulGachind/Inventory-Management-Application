import axios from 'axios';
import { Gamepad2, Plus, Users } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Participant } from '.';
import { SearchBox } from '../../../components/Filter';
import Loader from '../../../components/Loader/Loader';
import { SecondaryButton } from '../../../components/shared/Buttons';
import { ModalRef } from '../../../components/shared/Modal';
import { useAppDispatch, useAppSelector } from '../../../hooks/appHooks';
import { SliceIdentifier } from '../../../redux/slices';
import { setMetricUnitListReducer } from '../../../redux/slices/metricUnitSlice';
import { getMultipleMetricUnits } from '../../../services/metricUnitService';
import { CommonTableColumns } from '../../../utils/constants/appConstants';
import { CustomResponseSchema, GetApiResponseSchema } from '../../../utils/types/apiTypes';
import { AppFilter } from '../../../utils/types/apiTypes';
import { MetricUnitModal } from '../Inventory/MetricUnit';
import AddParticipant from './AddParticipant';
import ParticipantTable from './ParticipantTable';
import { getMultipleParticipants } from './participantService';

const ParticipantHome = () => {
    /* CONSTANTS */

    const addParticipantRef = useRef<ModalRef>(null);
    const activityModal = useRef<ModalRef>(null);
    const abortControllerRef = useRef<AbortController | null>(null);

    /* states */

    const { fetchLoading } = useAppSelector((state) => state[SliceIdentifier.APP]);
    const dispatch = useAppDispatch();
    const [filter, setFilter] = useState<AppFilter>({
        count: 10,
        page: 1,
        orderColumn: CommonTableColumns.CREATED_DATE,
        isAscOrder: true,
    });
    const [data, setData] = useState<CustomResponseSchema<GetApiResponseSchema<Participant>>>({});

    /* UTILITY FUNCTIONS */

    // opens add raw material modal
    const handleAddOnClick = () => {
        addParticipantRef.current?.openModal?.();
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
                    modifiedFilter.orderColumn =
                        newFilter.orderColumn === 'activityName' ? 'activity' : newFilter.orderColumn;
                }
            }
            return { ...prev, ...modifiedFilter };
        });
    }, []);

    // fetches raw material details from the server using filters.
    // this method is exposed to the component's children
    const fetchParticipants = useCallback(async () => {
        abortControllerRef.current = new AbortController();
        const signal = abortControllerRef.current.signal;

        try {
            const response = await getMultipleParticipants(filter, signal);
            setData(response);
        } catch (error) {
            if (axios.isCancel(error)) {
                return;
            }
            console.error(error);
        }
    }, [filter]);

    /* USE-EFFECT HOOKS */

    // fetches data on the initial render
    useEffect(() => {
        fetchParticipants();

        // abort the api on unmount.
        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
    }, [fetchParticipants]);

    // fetches the list of metric units required for add/edit operations
    useEffect(() => {
        const abortController = new AbortController();

        const fetchMetricUnits = async () => {
            try {
                const response = await getMultipleMetricUnits({}, abortController.signal);

                // update the store.
                response.isSuccess && dispatch(setMetricUnitListReducer(response.data?.items ?? []));
            } catch (error) {
                if (axios.isCancel(error)) {
                    return;
                }
                console.error(error);
            }
        };

        fetchMetricUnits();

        return () => abortController.abort();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className="page-container">
            <div className="page-header-container">
                <div className="app-title-container">
                    <Users className="app-title-icon" />
                    <span className="app-title">Participants</span>
                </div>
                <SecondaryButton
                    handleOnClick={handleAddOnClick}
                    buttonStyle="Primary"
                    additionalCss="mr-1"
                    isDisabled={fetchLoading}
                >
                    {fetchLoading ? (
                        <Loader additionalCss="text-xs" message="Loading..." />
                    ) : (
                        <div className="app-centered-container gap-1">
                            <Plus strokeWidth={1.5} size={15} />
                            <span className="font-normal">Add Participant</span>
                        </div>
                    )}
                </SecondaryButton>
            </div>

            <hr className="app-divider" />

            <div className="page-filter-container">
                <div className="flex items-center gap-2 cursor-pointer" onClick={() => activityModal.current?.openModal()}>
                    <Gamepad2 className="app-button-link-icon" />
                    <button className="app-button-link" title="Click here to see the list of metric units">
                        Activities
                    </button>
                </div>
                <div className="w-1/4">
                    <SearchBox id="participant_search" placeholder="Search in participants..." handleSearch={updateFilter} />
                </div>
            </div>

            <ParticipantTable data={data} filter={filter} updateFilter={updateFilter} fetchData={fetchParticipants} />

            <AddParticipant ref={addParticipantRef} handleAddSuccess={fetchParticipants} />

            <MetricUnitModal ref={activityModal} handleDataChange={fetchParticipants} />
        </div>
    );
};

export default ParticipantHome;
