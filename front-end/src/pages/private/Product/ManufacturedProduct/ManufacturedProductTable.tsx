import { Eye } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import Loader from '../../../../components/Loader/Loader';
import { TableColumn } from '../../../../components/shared/Table';
import Pagination from '../../../../components/shared/Table/Pagination/Pagination';
import Table from '../../../../components/shared/Table/Table';
import { useAppSelector } from '../../../../hooks/appHooks';
import { SliceIdentifier } from '../../../../redux/slices';
import { AppFilter, CustomResponseSchema, GetApiResponseSchema } from '../../../../utils/types/apiTypes';
import { ProductCategoryType } from '../../../../utils/types/commonTypes';
import { ManufacturedProduct } from '../../../../utils/types/entityTypes/manufacturedProdType';
import { useNavigate } from 'react-router-dom';
import { ManufacturedProductRoutes, UrlParams } from '../../../../utils/constants/routeConstants';

interface ManufacturedProductTableProps {
    data: CustomResponseSchema<GetApiResponseSchema<ManufacturedProduct>>;
    filter: AppFilter;
    updateFilter: (filter: AppFilter) => void;
}

interface IManufacturedProductTable extends ManufacturedProduct {
    actions: JSX.Element;
    productDefinitionName: string;
    productDefinitionCategory: ProductCategoryType;
}

const ManufacturedProductTable = ({ data: dataFromProps, filter, updateFilter }: ManufacturedProductTableProps) => {
    /* constants */
    const navigate = useNavigate();

    // table columns
    const columns: TableColumn<IManufacturedProductTable>[] = useMemo(
        () => [
            { label: 'Batch Number', identifier: 'batchNumber', sortable: true },
            { label: 'Product Definition', identifier: 'productDefinitionName', sortable: true },
            { label: 'Category', identifier: 'productDefinitionCategory', sortable: true },
            { label: 'Quantity', identifier: 'quantityProduced' },
            { label: 'manufacturing cost', identifier: 'manufacturingCost' },
            { label: 'Date Added', identifier: 'createdAt', sortable: true, isDate: true },
            { label: 'Actions', identifier: 'actions' },
        ],
        [],
    );

    /* STATES */

    const { fetchLoading } = useAppSelector((state) => state[SliceIdentifier.APP]);
    const [manufacturedProductTableData, setManufacturedProductTableData] = useState<IManufacturedProductTable[]>([]);
    const [totalCount, setTotalCount] = useState(0);

    /* UTILITY FUNCTIONS */

    const handleViewOnClick = (manufacturedProduct: ManufacturedProduct) => {
        navigate(ManufacturedProductRoutes.VIEW.replace(`:${UrlParams.MANUFACTURED_PRODUCT_ID}`, manufacturedProduct.refId));
    };

    // const handleDeleteOnClick = (manufacturedProduct: ManufacturedProduct) => {
    //     console.log(manufacturedProduct);
    // };

    /* USE-EFFECT HOOKS */

    // add action buttons to each item in the array for the table.
    useEffect(() => {
        const { data } = dataFromProps;
        const modifiedTableData: IManufacturedProductTable[] =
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

                return {
                    ...item,
                    actions,
                    productDefinitionCategory: item.productDefinition.category,
                    productDefinitionName: item.productDefinition.name,
                };
            }) || [];

        // update local states
        setManufacturedProductTableData(modifiedTableData);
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
                    <Table<IManufacturedProductTable>
                        updateSortFilter={updateFilter}
                        data={manufacturedProductTableData}
                        columns={columns}
                    />

                    <div className="mt-2">
                        <Pagination filter={filter} totalCount={totalCount} handlePageChange={updateFilter} />
                    </div>
                </>
            )}
        </>
    );
};

export default ManufacturedProductTable;
