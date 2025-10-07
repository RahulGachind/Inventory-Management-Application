import { Eye, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import Loader from '../../../components/Loader/Loader';
import { ModalRef } from '../../../components/shared/Modal';
import { TableColumn } from '../../../components/shared/Table';
import Pagination from '../../../components/shared/Table/Pagination/Pagination';
import Table from '../../../components/shared/Table/Table';
import { useAppSelector } from '../../../hooks/appHooks';
import { SliceIdentifier } from '../../../redux/slices';
import { deleteSupplier } from '../../../services/supplierService';
import { AppFilter, CustomResponseSchema, GetApiResponseSchema } from '../../../utils/types/apiTypes';
import { Supplier } from '../../../utils/types/entityTypes/supplierTypes';
import ViewSupplier from './ViewSupplier';

interface SupplierTableProps {
    data: CustomResponseSchema<GetApiResponseSchema<Supplier>>;
    filter: AppFilter;
    updateFilter: (filter: AppFilter) => void;
    fetchData: () => void;
}

interface ISupplierTable extends Supplier {
    actions: JSX.Element;
}

const SupplierTable = ({ data: dataFromProps, filter, updateFilter, fetchData }: SupplierTableProps) => {
    /* constants */

    const viewSupplierRef = useRef<ModalRef>(null);

    // table columns
    const columns: TableColumn<ISupplierTable>[] = useMemo(
        () => [
            { label: 'Name', identifier: 'name', sortable: true, primary: true },
            { label: 'Contact Person', identifier: 'contactPerson' },
            { label: 'Phone Number', identifier: 'phoneNumber' },
            { label: 'Email', identifier: 'email' },
            { label: 'Date Added', identifier: 'createdAt', sortable: true, isDate: true },
            { label: 'Actions', identifier: 'actions' },
        ],
        [],
    );

    /* STATES */

    const { fetchLoading, isLoading } = useAppSelector((state) => state[SliceIdentifier.APP]);
    const [supplierTableData, setSupplierTableData] = useState<ISupplierTable[]>([]);
    const [totalCount, setTotalCount] = useState(0);
    const [viewData, setViewData] = useState<Supplier>({ refId: '', createdAt: '', name: '' });

    /* UTILITY FUNCTIONS */

    const handleViewOnClick = (supplier: Supplier) => {
        // set the data that is to be sent to the view modal.
        setViewData(supplier);
        viewSupplierRef.current?.openModal?.();
    };

    const handleDeleteOnClick = async (supplier: Supplier) => {
        const response = await deleteSupplier({ refId: supplier.refId });
        if (response.isSuccess) {
            fetchData();
        }
    };

    /* USE-EFFECT HOOKS */

    // add action buttons to each item in the array for the table.
    useEffect(() => {
        const { data } = dataFromProps;
        const modifiedTableData: ISupplierTable[] =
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

                return { ...item, actions };
            }) || [];

        // update local states
        setSupplierTableData(modifiedTableData);
        setTotalCount(data?.totalCount || 0);

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dataFromProps]);

    return (
        <>
            {fetchLoading || isLoading ? (
                <div className="flex justify-center mt-2">
                    <Loader />
                </div>
            ) : (
                <>
                    <Table<ISupplierTable> updateSortFilter={updateFilter} data={supplierTableData} columns={columns} />

                    <div className="mt-2">
                        <Pagination filter={filter} totalCount={totalCount} handlePageChange={updateFilter} />
                    </div>

                    <ViewSupplier handleUpdateSuccess={fetchData} initialDetails={viewData} ref={viewSupplierRef} />
                </>
            )}
        </>
    );
};

export default SupplierTable;
