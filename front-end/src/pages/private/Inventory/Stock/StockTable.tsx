import { Eye, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { StockStatusBadgeMapper } from '.';
import Loader from '../../../../components/Loader/Loader';
import { Badge } from '../../../../components/shared/Badge';
import { ModalRef } from '../../../../components/shared/Modal';
import { TableColumn } from '../../../../components/shared/Table';
import Pagination from '../../../../components/shared/Table/Pagination/Pagination';
import Table from '../../../../components/shared/Table/Table';
import { useAppSelector } from '../../../../hooks/appHooks';
import { SliceIdentifier } from '../../../../redux/slices';
import { deleteStock } from '../../../../services/stockService';
import { AppFilter, CustomResponseSchema, GetApiResponseSchema } from '../../../../utils/types/apiTypes';
import { Stock } from '../../../../utils/types/entityTypes/stockTypes';
import ViewStock from './ViewStock';

interface StockTableProps {
    data: CustomResponseSchema<GetApiResponseSchema<Stock>>;
    filter: AppFilter;
    updateFilter: (filter: AppFilter) => void;
    fetchData: () => void;
}

interface IStockTable extends Stock {
    actions: JSX.Element;
    statusBadge: JSX.Element;
    rawMaterialName: string;
    supplierName: string;
}

const StockTable = ({ data: dataFromProps, filter, updateFilter, fetchData }: StockTableProps) => {
    /* constants */

    const viewStockRef = useRef<ModalRef>(null);

    // table columns
    const columns: TableColumn<IStockTable>[] = useMemo(
        () => [
            { label: 'Code', identifier: 'stockCode', sortable: true, primary: true },
            { label: 'Raw material', identifier: 'rawMaterialName', sortable: true },
            { label: 'Quantity', identifier: 'stockQuantity' },
            { label: 'cost per Unit', identifier: 'costPerUnit' },
            { label: 'expiry date', identifier: 'expiryDate', sortable: true, isDate: true },
            { label: 'supplier', identifier: 'supplierName', sortable: true },
            { label: 'status', identifier: 'statusBadge', sortable: true },
            { label: 'date added', identifier: 'createdAt', sortable: true, isDate: true },
            { label: 'Actions', identifier: 'actions' },
        ],
        [],
    );

    /* STATES */

    const { fetchLoading, isLoading } = useAppSelector((state) => state[SliceIdentifier.APP]);
    const [stockTableData, setStockTableData] = useState<IStockTable[]>([]);
    const [totalCount, setTotalCount] = useState(0);
    const [viewData, setViewData] = useState<Stock>({} as Stock);

    /* UTILITY FUNCTIONS */

    const handleViewOnClick = (stock: Stock) => {
        // set the data that is to be sent to the view modal.
        setViewData(stock);
        viewStockRef.current?.openModal?.();
    };

    const handleDeleteOnClick = async (stock: Stock) => {
        const response = await deleteStock({ refId: stock.refId });
        if (response.isSuccess) {
            fetchData();
        }
    };

    /* USE-EFFECT HOOKS */

    // add action buttons to each item in the array for the table.
    useEffect(() => {
        const { data } = dataFromProps;
        const modifiedTableData: IStockTable[] =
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

                const statusBadge = (
                    <div className="w-20">
                        <Badge label={item.status} color={StockStatusBadgeMapper[item.status]} />
                    </div>
                );

                return {
                    ...item,
                    statusBadge,
                    rawMaterialName: item.rawMaterial.name,
                    supplierName: item.supplier.name,
                    actions,
                };
            }) || [];

        // update local states
        setStockTableData(modifiedTableData);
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
                    <Table<IStockTable> updateSortFilter={updateFilter} data={stockTableData} columns={columns} />

                    <div className="mt-2">
                        <Pagination filter={filter} totalCount={totalCount} handlePageChange={updateFilter} />
                    </div>

                    <ViewStock ref={viewStockRef} handleUpdateSuccess={fetchData} initialDetails={viewData} />
                </>
            )}
        </>
    );
};

export default StockTable;
