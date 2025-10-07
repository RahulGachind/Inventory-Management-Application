import { Factory } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { SelectStockTableRef } from '.';
import { Input } from '../../../../components/shared/Inputs';
import { CommentBox } from '../../../../components/shared/List';
import { getIndividualManuProduct } from '../../../../services/manufacturedProductService';
import { UrlParams } from '../../../../utils/constants/routeConstants';
import { ManufacturedProduct } from '../../../../utils/types/entityTypes/manufacturedProdType';
import SelectStockTable from './SelectStockTable';
import { useAppSelector } from '../../../../hooks/appHooks';
import { SliceIdentifier } from '../../../../redux/slices';
import Loader from '../../../../components/Loader/Loader';

const ViewManufacturedProduct = () => {
    /* constants */

    const { [UrlParams.MANUFACTURED_PRODUCT_ID]: manuProductDefID } = useParams();
    const abortControllerRef = useRef<AbortController | null>(null);
    const stockPickerRef = useRef<SelectStockTableRef>(null);

    /* states */

    const { fetchLoading } = useAppSelector((state) => state[SliceIdentifier.APP]);
    const [manuProductDetails, setManuProductDetails] = useState<ManufacturedProduct>({} as ManufacturedProduct);

    /* use-effect hooks */

    useEffect(() => {
        const getProductDefinition = async () => {
            if (manuProductDefID) {
                abortControllerRef.current = new AbortController();
                const signal = abortControllerRef.current.signal;

                const response = await getIndividualManuProduct({ refId: manuProductDefID }, signal);

                if (response.isSuccess) {
                    setManuProductDetails(response.data!);
                }
            }
        };

        getProductDefinition();

        // abort the api on unmount.
        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
    }, [manuProductDefID]);

    return (
        <div className="app-centered-container">
            {fetchLoading ? (
                <Loader />
            ) : (
                <div className="page-container">
                    <div className="app-title-container">
                        <Factory className="app-title-icon" />
                        <span className="app-title">View Manufactured Product</span>
                    </div>

                    <div className="upsert-page-container">
                        <Input
                            id="view_manu_product_product_definition"
                            name="productDefinition"
                            label="Product Definition"
                            type="text"
                            value={manuProductDetails.productDefinition?.name ?? ''}
                            handleOnChange={() => {}}
                            isDisabled
                        />

                        <div className="mb-4">
                            <SelectStockTable
                                ref={stockPickerRef}
                                formulae={manuProductDetails.productDefinition?.formula ?? []}
                                initialDetails={manuProductDetails.pickedStocks ?? []}
                                quantityProduced={manuProductDetails.quantityProduced ?? 0}
                                isDisabled
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-x-3">
                            <Input
                                id="view_manu_product_quantity"
                                name="quantityProduced"
                                label="Quantity Produced"
                                type="number"
                                value={manuProductDetails.quantityProduced ?? ''}
                                handleOnChange={() => {}}
                                isDisabled
                            />

                            <div className="col-start-1">
                                <Input
                                    id="view_manu_product_manufacturing_cost"
                                    name="manufacturingCost"
                                    label="Manufacturing cost"
                                    type="number"
                                    value={manuProductDetails.manufacturingCost ?? ''}
                                    handleOnChange={() => {}}
                                    isDisabled
                                />
                            </div>

                            <Input
                                id="view_manu_product_raw_material_cost"
                                name="rawMaterialCost"
                                label="Raw material cost"
                                type="number"
                                value={manuProductDetails.rawMaterialCost ?? ''}
                                handleOnChange={() => {}}
                                isDisabled
                            />
                            <Input
                                id="view_manu_product_total_cost"
                                name="totalCost"
                                label="Total cost"
                                type="number"
                                placeholder="Total cost of this batch"
                                value={manuProductDetails.totalCost ?? ''}
                                handleOnChange={() => {}}
                                isDisabled
                            />

                            <Input
                                id="view_manu_product_unit_cost"
                                name="unitCost"
                                label="Unit cost"
                                type="number"
                                placeholder="Sum of raw material cost and manufacturing cost"
                                value={manuProductDetails.unitCost ?? ''}
                                handleOnChange={() => {}}
                                isDisabled
                            />

                            <Input
                                id="view_manu_product_expiry_date"
                                name="expiryDate"
                                label="Expiry Date"
                                type="date"
                                value={manuProductDetails.expiryDate ?? ''}
                                handleOnChange={() => {}}
                                isDisabled
                            />
                        </div>

                        <CommentBox
                            title="Comments"
                            items={manuProductDetails.comment ?? []}
                            handleItemsChange={() => {}}
                            isDisabled
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default ViewManufacturedProduct;
