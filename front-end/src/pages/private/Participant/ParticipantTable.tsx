import { Eye, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Participant } from '.';
import Loader from '../../../components/Loader/Loader';
import { ModalRef } from '../../../components/shared/Modal';
import { TableColumn } from '../../../components/shared/Table';
import Pagination from '../../../components/shared/Table/Pagination/Pagination';
import Table from '../../../components/shared/Table/Table';
import { useAppSelector } from '../../../hooks/appHooks';
import { SliceIdentifier } from '../../../redux/slices';
import { CustomResponseSchema, GetApiResponseSchema } from '../../../utils/types/apiTypes';
import { AppFilter } from '../../../utils/types/apiTypes';
import ViewParticipant from './ViewParticipant';

interface ParticipantTableProps {
    data: CustomResponseSchema<GetApiResponseSchema<Participant>>;
    filter: AppFilter;
    updateFilter: (filter: AppFilter) => void;
    fetchData: () => void;
}

interface IParticipantTable extends Participant {
    actions: JSX.Element;
    activityName: string;
}

const ParticipantTable = ({ data: dataFromProps, filter, updateFilter, fetchData }: ParticipantTableProps) => {
    /* constants */

    const viewParticipantRef = useRef<ModalRef>(null);

    // table columns
    const columns: TableColumn<IParticipantTable>[] = useMemo(
        () => [
            { label: 'Name', identifier: 'name', sortable: true, primary: true },
            { label: 'Phone Number', identifier: 'phoneNumber' },
            { label: 'Activity', identifier: 'activityName'},
            { label: 'Category', identifier: 'category', sortable: true },
            { label: 'Status', identifier: 'status', sortable: true },
            { label: 'Date Added', identifier: 'createdAt', sortable: true, isDate: true },
            { label: 'Actions', identifier: 'actions' },
        ],
        [],
    );

    /* STATES */

    const { fetchLoading } = useAppSelector((state) => state[SliceIdentifier.APP]);
    const [participantTableData, setParticipantTableData] = useState<IParticipantTable[]>([]);
    const [totalCount, setTotalCount] = useState(0);
    const [viewData, setViewData] = useState<Participant>({} as Participant);

    /* UTILITY FUNCTIONS */

    const handleViewOnClick = (participant: Participant) => {
        // set the data that is to be sent to the view modal.
        setViewData(participant);
        viewParticipantRef.current?.openModal?.();
    };

    const handleDeleteOnClick = (participant: Participant) => {
        console.log(participant);
    };

    /* USE-EFFECT HOOKS */

    // add action buttons to each item in the array for the table.
    useEffect(() => {
        const { data } = dataFromProps;
        const modifiedTableData: IParticipantTable[] =
            data?.items?.map((item) => {
                const actions = (
                    <div className="flex gap-2">
                        <button className="focus:outline-none" onClick={() => handleViewOnClick(item)}>
                            <Eye className="app-table-icon" />
                        </button>
                        <button className="focus:outline-none" onClick={() => handleDeleteOnClick(item)}>
                            <Trash2 className="app-table-icon" />
                        </button>
                    </div>
                );

                return { ...item, activityName: item.activity.name, actions };
            }) || [];

        // update local states
        setParticipantTableData(modifiedTableData);
        setTotalCount(data?.totalCount || 0);
    }, [dataFromProps]);

    return (
        <>
            {fetchLoading ? (
                <div className="flex justify-center mt-2">
                    <Loader />
                </div>
            ) : (
                <>
                    <Table<IParticipantTable>
                        updateSortFilter={updateFilter}
                        data={participantTableData}
                        columns={columns}
                    />

                    <div className="mt-2">
                        <Pagination filter={filter} totalCount={totalCount} handlePageChange={updateFilter} />
                    </div>

                    <ViewParticipant ref={viewParticipantRef} handleUpdateSuccess={fetchData} initialDetails={viewData} />
                </>
            )}
        </>
    );
};

export default ParticipantTable;
