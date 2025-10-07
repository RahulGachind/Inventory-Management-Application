import { Eye } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Loader from '../../../../components/Loader/Loader';
import { TableColumn } from '../../../../components/shared/Table';
import Pagination from '../../../../components/shared/Table/Pagination/Pagination';
import Table from '../../../../components/shared/Table/Table';
import { useAppSelector } from '../../../../hooks/appHooks';
import { SliceIdentifier } from '../../../../redux/slices';
import { ProductDefRoutes, UrlParams } from '../../../../utils/constants/routeConstants';
import { AppFilter, CustomResponseSchema, GetApiResponseSchema } from '../../../../utils/types/apiTypes';
import { ProductDefinition } from '../../../../utils/types/entityTypes/productDefType';

interface ProductDefinitionTableProps {
    data: CustomResponseSchema<GetApiResponseSchema<ProductDefinition>>;
    filter: AppFilter;
    updateFilter: (filter: AppFilter) => void;
    canShowCategoryColumn: boolean;
}

interface IProductDefinitionTable extends ProductDefinition {
    actions: JSX.Element;
}

const ProductDefinitionTable = ({ data: dataFromProps, filter, updateFilter }: ProductDefinitionTableProps) => {
    /* constants */

    // table columns
    const columns: TableColumn<IProductDefinitionTable>[] = useMemo(
        () => [
            { label: 'Tag', identifier: 'productTag', sortable: true, primary: true },
            { label: 'Name', identifier: 'name', sortable: true },
            { label: 'Category', identifier: 'category', sortable: true },
            { label: 'Date Added', identifier: 'createdAt', sortable: true, isDate: true },
            { label: 'Actions', identifier: 'actions' },
        ],
        [],
    );

    const navigate = useNavigate();

    /* STATES */

    const { fetchLoading } = useAppSelector((state) => state[SliceIdentifier.APP]);
    const [productDefinitionTableData, setProductDefinitionTableData] = useState<IProductDefinitionTable[]>([]);
    const [totalCount, setTotalCount] = useState(0);

    /* UTILITY FUNCTIONS */

    const handleViewOnClick = (productDefinition: ProductDefinition) => {
        navigate(ProductDefRoutes.VIEW.replace(`:${UrlParams.PRODUCT_DEFINITION_ID}`, productDefinition.refId), {
            state: { initialDetails: productDefinition },
        });
    };

    // const handleDeleteOnClick = (productDefinition: ProductDefinition) => {
    //     console.log(productDefinition);
    // };

    /* USE-EFFECT HOOKS */

    // add action buttons to each item in the array for the table.
    useEffect(() => {
        const { data } = dataFromProps;
        const modifiedTableData: IProductDefinitionTable[] =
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

                return { ...item, actions };
            }) || [];

        // update local states
        setProductDefinitionTableData(modifiedTableData);
        setTotalCount(data?.totalCount || 0);
        
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dataFromProps]);

    return (
        <>
            {fetchLoading ? (
                <div className="flex justify-center mt-2">
                    <Loader />
                </div>
            ) : (
                <>
                    <Table<IProductDefinitionTable>
                        updateSortFilter={updateFilter}
                        data={productDefinitionTableData}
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

export default ProductDefinitionTable;
