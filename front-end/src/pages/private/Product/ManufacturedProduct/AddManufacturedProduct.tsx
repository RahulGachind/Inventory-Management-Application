import axios from 'axios';
import { Factory } from 'lucide-react';
import { ChangeEvent, useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PickedStock, SelectStockTableRef, UpsertManuProductError, initialManuProductErrorDetails } from '.';
import Loader from '../../../../components/Loader/Loader';
import { PrimaryButton, SecondaryButton } from '../../../../components/shared/Buttons';
import { Input } from '../../../../components/shared/Inputs';
import SearchableDropdown from '../../../../components/shared/Inputs/SearchableDropdown';
import { CommentBox } from '../../../../components/shared/List';
import { useAppDispatch, useAppSelector } from '../../../../hooks/appHooks';
import { SliceIdentifier } from '../../../../redux/slices';
import { setProductDefListRedux } from '../../../../redux/slices/productDefinitionSlice';
import { addManufacturedProduct } from '../../../../services/manufacturedProductService';
import { getMultipleProductDefinitions } from '../../../../services/productDefService';
import { ManufacturedProductRoutes } from '../../../../utils/constants/routeConstants';
import { filterComment } from '../../../../utils/filterUtil';
import { fixToDecimals, mapErrorResponseToFormError } from '../../../../utils/transformerUtil';
import { CustomComment } from '../../../../utils/types/entityTypes/commentType';
import { UpsertManuProduct } from '../../../../utils/types/entityTypes/manufacturedProdType';
import { ProductDefinition } from '../../../../utils/types/entityTypes/productDefType';
import { isFormInvalid } from '../../../../utils/validation';
import { isValidDate, isValidDecimal, isValidSelection } from '../../../../utils/validation/formatValidation';
import SelectStockTable from './SelectStockTable';

const AddManufacturedProduct = () => {
    /* constants */

    const abortControllerRef = useRef<AbortController | null>(null);
    const stockPickerRef = useRef<SelectStockTableRef>(null);
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    /* states */
    const { fetchLoading, isLoading } = useAppSelector((state) => state[SliceIdentifier.APP]);
    const { productDefinitionList } = useAppSelector((state) => state[SliceIdentifier.PRODUCT_DEFINITION]);

    const [manuProductDetails, setManuProductDetails] = useState<UpsertManuProduct>({});
    const [errorDetails, setErrorDetails] = useState<UpsertManuProductError>({ ...initialManuProductErrorDetails });

    /* event handlers */

    function handleInputValueChange(event: ChangeEvent<HTMLInputElement>) {
        const { name, value } = event.target;

        // update the total cost as the quantity changes
        if (name === 'quantityProduced') {
            const numValue = Number(value);
            setManuProductDetails((prevData) => ({
                ...prevData,
                [name]: numValue,
                totalCost: fixToDecimals(((prevData.rawMaterialCost ?? 0) + (prevData.manufacturingCost ?? 0)) * numValue),
            }));
        }

        // update the total and uni cost as the manufacturing cost changes
        else if (name === 'manufacturingCost') {
            const numValue = Number(value);
            setManuProductDetails((prevData) => ({
                ...prevData,
                [name]: numValue,
                totalCost: fixToDecimals(((prevData.rawMaterialCost ?? 0) + numValue) * (prevData.quantityProduced ?? 0)),
                unitCost: fixToDecimals((prevData.rawMaterialCost ?? 0) + numValue),
            }));
        }

        // update the total and uni cost as the raw material cost changes
        else if (name === 'rawMaterialCost') {
            const numValue = Number(value);
            setManuProductDetails((prevData) => ({
                ...prevData,
                [name]: numValue,
                totalCost: fixToDecimals(((prevData.manufacturingCost ?? 0) + numValue) * (prevData.quantityProduced ?? 0)),
                unitCost: fixToDecimals((prevData.manufacturingCost ?? 0) + numValue),
            }));
        } else {
            setManuProductDetails((prevData) => ({ ...prevData, [name]: value }));
        }
    }

    function updateProductDefinition(productDefinition: ProductDefinition) {
        setManuProductDetails((prevData) => ({ ...prevData, productDefinition: productDefinition.refId }));
    }

    function updateComments(comment: CustomComment[]) {
        setManuProductDetails((prevData) => ({ ...prevData, comment }));
    }

    // updates the raw material cost whenever the stocks has been picked from the table.
    const updateRawMaterialCost = useCallback((pickedStocks: PickedStock[]) => {
        const rawMaterialCost = pickedStocks.reduce((cost: number, item) => {
            return cost + item.quantity * item.stock.costPerUnit;
        }, 0);

        // update raw material and unit cost.
        setManuProductDetails((prev) => ({
            ...prev,
            rawMaterialCost: fixToDecimals(rawMaterialCost),
            unitCost: fixToDecimals(rawMaterialCost + (prev.manufacturingCost ?? 0)),
        }));
    }, []);

    // resets the raw material cost to the corresponding picked stocks overriding manual changes
    function reCalculateRawMaterialCost() {
        updateRawMaterialCost(stockPickerRef.current?.getPickedStocks?.() ?? []);
    }

    function handleCancelOnClick() {
        // navigate to product definition home page.
        navigate(ManufacturedProductRoutes.HOME);

        // reset all details
        setManuProductDetails({});
        setErrorDetails({ ...initialManuProductErrorDetails });
    }

    function validate() {
        // validate necessary fields
        const validationDetails = { ...initialManuProductErrorDetails };
        validationDetails.productDefinition = isValidSelection<ProductDefinition>(
            productDefinitionList,
            'refId',
            manuProductDetails.productDefinition,
            true,
            'Product Definition',
        );
        validationDetails.selectedStocks = stockPickerRef.current?.validate?.() || { status: true, message: '' };
        validationDetails.quantityProduced = isValidDecimal(manuProductDetails.quantityProduced, 3, true, 'Quantity');
        validationDetails.expiryDate = isValidDate(manuProductDetails.expiryDate, true, 'Expiry Date');
        validationDetails.manufacturingCost = isValidDecimal(
            manuProductDetails.manufacturingCost,
            2,
            false,
            'Manufacturing cost',
        );
        validationDetails.rawMaterialCost = isValidDecimal(
            manuProductDetails.rawMaterialCost,
            2,
            false,
            'Raw material cost',
        );
        validationDetails.totalCost = isValidDecimal(manuProductDetails.totalCost, 2, false, 'Total cost');
        validationDetails.unitCost = isValidDecimal(manuProductDetails.unitCost, 2, false, 'Unit cost');

        // update local state
        setErrorDetails(validationDetails);

        // trigger add action only if all the fields are valid.
        !isFormInvalid(validationDetails) && addToServer();
    }

    /* utility functions */

    // gets the formula based on the selected product definition
    const getFormulaByProductDef = useCallback(
        (productDefID: string) => {
            return productDefinitionList.find((product) => product.refId === productDefID)?.formula ?? [];
        },
        [productDefinitionList],
    );

    async function addToServer() {
        const manufacturedProduct: UpsertManuProduct = { ...manuProductDetails };

        // filter out empty comments
        manufacturedProduct.comment = filterComment(manufacturedProduct.comment);

        // construct selected stocks for the API
        manufacturedProduct.selectedStocks = (stockPickerRef.current?.getPickedStocks?.() ?? []).map((item) => ({
            stock: item.stock.refId,
            quantity: item.quantity,
        }));

        // hit the API
        const response = await addManufacturedProduct(manufacturedProduct);

        // handle response
        if (response.isSuccess) {
            navigate(ManufacturedProductRoutes.HOME);
        } else {
            // update error details from the server in the local.
            setErrorDetails((prev) => ({
                ...(mapErrorResponseToFormError(response.errors!, prev) as UpsertManuProductError),
            }));
        }
    }

    /* use-effect hooks */

    // fetches product definition list if the data is not available in the store.
    useEffect(() => {
        const fetchProductDefinitions = async () => {
            try {
                abortControllerRef.current = new AbortController();
                const response = await getMultipleProductDefinitions({}, abortControllerRef.current.signal);

                // update the states
                const items = response.data?.items ?? [];
                if (response.isSuccess) {
                    dispatch(setProductDefListRedux(items));
                }
            } catch (error) {
                if (axios.isCancel(error)) {
                    return;
                }
                console.error(error);
            }
        };

        if (!productDefinitionList?.length) {
            fetchProductDefinitions();
        }

        // abort the api on unmount.
        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
    }, [dispatch, productDefinitionList]);

    return (
        <div className="page-container">
            <div className="app-title-container">
                <Factory className="app-title-icon" />
                <span className="app-title">New Manufactured Product</span>
            </div>

            <div className="upsert-page-container">
                <div className="grid grid-cols-2 gap-x-3">
                    <SearchableDropdown<ProductDefinition>
                        id="add_manu_product_product_definition"
                        label="Product Definition"
                        name="productDefinition"
                        placeholder="Select any product definition from the list"
                        value={manuProductDetails.productDefinition ?? ''}
                        data={productDefinitionList}
                        keyProperty="refId"
                        displayProperty="name"
                        handleValueChange={updateProductDefinition}
                        errorMessage={errorDetails.productDefinition.message}
                        isRequired
                        isDisabled={fetchLoading}
                    />

                    <Input
                        id="add_manu_product_quantity"
                        name="quantityProduced"
                        label="Quantity Produced"
                        type="number"
                        value={manuProductDetails.quantityProduced ?? ''}
                        errorMessage={errorDetails.quantityProduced.message}
                        handleOnChange={handleInputValueChange}
                        isRequired
                    />

                    <div className="mb-4 col-span-2">
                        <SelectStockTable
                            ref={stockPickerRef}
                            formulae={getFormulaByProductDef(manuProductDetails.productDefinition ?? '')}
                            quantityProduced={manuProductDetails.quantityProduced ?? 0}
                            handlePickedStocksChange={updateRawMaterialCost}
                        />

                        {errorDetails.selectedStocks.message && (
                            <span className="app-error-message ml-1">{errorDetails.selectedStocks.message}</span>
                        )}
                    </div>

                    <Input
                        id="add_manu_product_manufacturing_cost"
                        name="manufacturingCost"
                        label="Manufacturing cost"
                        type="number"
                        value={manuProductDetails.manufacturingCost ?? ''}
                        errorMessage={errorDetails.manufacturingCost.message}
                        handleOnChange={handleInputValueChange}
                        attributes={{ min: '0.01', step: '0.01' }}
                    />

                    <div className="app-centered-container gap-2">
                        <div className="w-3/4">
                            <Input
                                id="add_manu_product_raw_material_cost"
                                name="rawMaterialCost"
                                label="Raw material cost"
                                type="number"
                                value={manuProductDetails.rawMaterialCost ?? ''}
                                errorMessage={errorDetails.rawMaterialCost.message}
                                handleOnChange={handleInputValueChange}
                                attributes={{ min: '0.01', step: '0.01' }}
                            />
                        </div>
                        <span className="app-hyperlink w-1/4 mb-4" onClick={reCalculateRawMaterialCost}>
                            Re-calculate
                        </span>
                    </div>

                    <Input
                        id="add_manu_product_total_cost"
                        name="totalCost"
                        label="Total cost"
                        type="number"
                        placeholder="Total cost of this batch"
                        value={manuProductDetails.totalCost ?? ''}
                        errorMessage={errorDetails.totalCost.message}
                        handleOnChange={handleInputValueChange}
                        attributes={{ min: '0.01', step: '0.01' }}
                    />
                    <Input
                        id="add_manu_product_unit_cost"
                        name="unitCost"
                        label="Unit cost"
                        type="number"
                        placeholder="Sum of raw material cost and manufacturing cost"
                        value={manuProductDetails.unitCost ?? ''}
                        errorMessage={errorDetails.unitCost.message}
                        handleOnChange={handleInputValueChange}
                        attributes={{ min: '0.01', step: '0.01' }}
                    />

                    <Input
                        id="add_manu_product_expiry_date"
                        name="expiryDate"
                        label="Expiry Date"
                        type="date"
                        value={manuProductDetails.expiryDate ?? ''}
                        errorMessage={errorDetails.expiryDate.message}
                        handleOnChange={handleInputValueChange}
                        isRequired
                    />
                </div>
                <CommentBox title="Comments" items={manuProductDetails.comment ?? []} handleItemsChange={updateComments} />
            </div>

            <hr className="app-divider mt-6" />

            <div className="app-end-container gap-2 mt-2">
                <SecondaryButton handleOnClick={handleCancelOnClick} isDisabled={fetchLoading || isLoading}>
                    Cancel
                </SecondaryButton>
                <PrimaryButton handleOnClick={validate} isDisabled={fetchLoading || isLoading}>
                    {fetchLoading || isLoading ? (
                        <Loader additionalCss="text-xs" message={`${isLoading ? 'Adding' : ''}...`} />
                    ) : (
                        <span>Add</span>
                    )}
                </PrimaryButton>
            </div>
        </div>
    );
};

export default AddManufacturedProduct;
