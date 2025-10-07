import { Eye } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import Loader from '../../../../components/Loader/Loader';
import { ModalRef } from '../../../../components/shared/Modal';
import { TableColumn } from '../../../../components/shared/Table';
import Pagination from '../../../../components/shared/Table/Pagination/Pagination';
import Table from '../../../../components/shared/Table/Table';
import { useAppSelector } from '../../../../hooks/appHooks';
import { SliceIdentifier } from '../../../../redux/slices';
import { AppFilter, CustomResponseSchema, GetApiResponseSchema } from '../../../../utils/types/apiTypes';
import { RawMaterial } from '../../../../utils/types/entityTypes/rawMaterialTypes';
import ViewRawMaterial from './ViewRawMaterial';

interface RawMaterialTableProps {
    data: CustomResponseSchema<GetApiResponseSchema<RawMaterial>>;
    filter: AppFilter;
    updateFilter: (filter: AppFilter) => void;
    fetchData: () => void;
}

interface IRawMaterialTable extends RawMaterial {
    actions: JSX.Element;
    metricUnitName: string;
}

const RawMaterialTable = ({ data: dataFromProps, filter, updateFilter, fetchData }: RawMaterialTableProps) => {
    /* constants */

    const viewRawMaterialRef = useRef<ModalRef>(null);

    // table columns
    const columns: TableColumn<IRawMaterialTable>[] = useMemo(
        () => [
            { label: 'Name', identifier: 'name', sortable: true, primary: true },
            { label: 'Min stock level', identifier: 'minStockLevel' },
            { label: 'Metric Unit', identifier: 'metricUnitName' },
            { label: 'Date Added', identifier: 'createdAt', sortable: true, isDate: true },
            { label: 'Actions', identifier: 'actions' },
        ],
        [],
    );

    /* STATES */

    const { fetchLoading } = useAppSelector((state) => state[SliceIdentifier.APP]);
    const [rawMaterialTableData, setRawMaterialTableData] = useState<IRawMaterialTable[]>([]);
    const [totalCount, setTotalCount] = useState(0);
    const [viewData, setViewData] = useState<RawMaterial>({} as RawMaterial);

    /* UTILITY FUNCTIONS */

    const handleViewOnClick = (rawMaterial: RawMaterial) => {
        // set the data that is to be sent to the view modal.
        setViewData(rawMaterial);
        viewRawMaterialRef.current?.openModal?.();
    };

    // const handleDeleteOnClick = (rawMaterial: RawMaterial) => {
    //     console.log(rawMaterial);
    // };

    /* USE-EFFECT HOOKS */

    // add action buttons to each item in the array for the table.
    useEffect(() => {
        const { data } = dataFromProps;
        const modifiedTableData: IRawMaterialTable[] =
            data?.items?.map((item) => {
                const actions = (
                    <div className="flex gap-2">
                        <button className="focus:outline-none" onClick={() => handleViewOnClick(item)}>
                            <Eye className="app-table-icon" />
                        </button>
                        {/* <button className="focus:outline-none" onClick={() => handleDeleteOnClick(item)}>
                            <Trash2 className="app-table-icon" />
                        </button> */}
                    </div>
                );

                return { ...item, metricUnitName: item.metricUnit.name, actions };
            }) || [];

        // update local states
        setRawMaterialTableData(modifiedTableData);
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
                    <Table<IRawMaterialTable> updateSortFilter={updateFilter} data={rawMaterialTableData} columns={columns} />

                    <div className="mt-2">
                        <Pagination filter={filter} totalCount={totalCount} handlePageChange={updateFilter} />
                    </div>

                    <ViewRawMaterial ref={viewRawMaterialRef} handleUpdateSuccess={fetchData} initialDetails={viewData} />
                </>
            )}
        </>
    );
};

export default RawMaterialTable;
