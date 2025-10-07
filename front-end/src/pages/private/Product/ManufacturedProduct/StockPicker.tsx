import { ChangeEvent, forwardRef, memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PickedStock, SelectedStockPickerItem } from '.';
import { SearchBox } from '../../../../components/Filter';
import Loader from '../../../../components/Loader/Loader';
import { PrimaryButton, SecondaryButton } from '../../../../components/shared/Buttons';
import { Checkbox } from '../../../../components/shared/Inputs';
import { AppModal, ModalRef } from '../../../../components/shared/Modal';
import { TableColumn } from '../../../../components/shared/Table';
import Table from '../../../../components/shared/Table/Table';
import { useAppSelector } from '../../../../hooks/appHooks';
import { SliceIdentifier } from '../../../../redux/slices';
import { getMultipleStocks } from '../../../../services/stockService';
import { filterArray } from '../../../../utils/filterUtil';
import { isObjectNull } from '../../../../utils/objectUtil';
import { AppFilter } from '../../../../utils/types/apiTypes';
import { GetStockType, Stock } from '../../../../utils/types/entityTypes/stockTypes';

interface StockPickerProps {
    stockPickerItem: SelectedStockPickerItem;
    handlePickedStocks: (pickedStocks: PickedStock[]) => void;
}

interface StockPickerTable extends Stock {
    checkBox: JSX.Element;
    selectedQuantity: JSX.Element;
    supplierName: string;
    errorMessage?: string;
}

const StockPicker = memo(
    forwardRef<ModalRef, StockPickerProps>(({ stockPickerItem, handlePickedStocks }, ref) => {
        /* constants */

        // table columns
        const columns: TableColumn<StockPickerTable>[] = useMemo(
            () => [
                { label: '', identifier: 'checkBox' },
                { label: 'Code', identifier: 'stockCode', sortable: true, primary: true },
                { label: 'Available Quantity', identifier: 'stockQuantity' },
                { label: 'cost per Unit', identifier: 'costPerUnit' },
                { label: 'expiry date', identifier: 'expiryDate', sortable: true, isDate: true },
                { label: 'supplier', identifier: 'supplierName', sortable: true },
                { label: '', identifier: 'selectedQuantity' },
            ],
            [],
        );
        const prevOrderColumn = useRef<AppFilter>({});

        /* states */

        const { fetchLoading } = useAppSelector((state) => state[SliceIdentifier.APP]);
        const { stockList: stockListFromStore } = useAppSelector((state) => state[SliceIdentifier.STOCK]);
        const [tableData, setTableData] = useState<StockPickerTable[]>([]);
        const [pickedStocks, setPickedStocks] = useState<(PickedStock & { errorMessage?: string })[]>([]);
        const [selectedQuantity, setSelectedQuantity] = useState(0);
        const [validationDetails, setValidationDetails] = useState('');
        const [stockList, setStockList] = useState<Stock[]>([]);

        /* event handlers */

        // handles table search
        function handleSearch(value: string) {
            // reset table if search is cleared else filter and construct table data accordingly
            if (!value) {
                constructTableData(stockListFromStore);
            } else {
                constructTableData(filterArray<Stock>(stockListFromStore, value, 'stockCode'));
            }
        }

        // handles table sort
        const handleSort = async (filter: AppFilter) => {
            // compares last applied filter to construct new one.
            const reqFilter: AppFilter & GetStockType = { rawMaterial: stockPickerItem.rawMaterial.refId };
            let currentOrderColumn = filter.orderColumn;
            currentOrderColumn === 'supplierName' && (currentOrderColumn = 'supplier');

            // construct filter and hit the API
            reqFilter.orderColumn = currentOrderColumn;
            reqFilter.isAscOrder =
                prevOrderColumn.current.orderColumn === currentOrderColumn ? !prevOrderColumn.current.isAscOrder : true;

            const response = await getMultipleStocks(reqFilter);
            if (response.isSuccess) {
                setStockList(response.data?.items ?? []);
            }

            // store current applied filter
            prevOrderColumn.current.orderColumn = reqFilter.orderColumn;
            prevOrderColumn.current.isAscOrder = reqFilter.isAscOrder;
        };

        // handles stock checking in the table.
        function handleStockSelection(stock: Stock) {
            // add it to the picked stock if already exists, else remove.
            setPickedStocks((prev) => {
                const fetchedIndex = prev.findIndex((item) => item.stock.refId === stock.refId);
                if (fetchedIndex === -1) {
                    return [...prev, { stock, quantity: 0 }];
                } else {
                    return prev.toSpliced(fetchedIndex, 1);
                }
            });
        }

        // handles quantity input change of the picked stock.
        function handleQuantityChange(event: ChangeEvent<HTMLInputElement>, activeStock: PickedStock) {
            setPickedStocks((prev) =>
                prev.map((item) => {
                    if (item.stock.refId === activeStock.stock.refId) {
                        return { ...item, quantity: Number(event.target.value) };
                    } else {
                        return item;
                    }
                }),
            );
        }

        const handleSaveOnClick = useCallback(() => {
            // validate picked stocks
            let isValid = true;
            setPickedStocks((prev) =>
                prev.map((item) => {
                    if (item.quantity > item.stock.stockQuantity) {
                        isValid = false;
                        return { ...item, errorMessage: 'Exceeds available limit!' };
                    } else {
                        return { ...item, errorMessage: '' };
                    }
                }),
            );

            if (isValid) {
                // check if the selected quantity matches required quantity.
                const errorMessage =
                    selectedQuantity !== stockPickerItem.requiredQuantity
                        ? 'Selected quantity does not meet the required quantity!'
                        : '';
                setValidationDetails(errorMessage);

                // send the picked stocks to the parent.
                if (!errorMessage) {
                    const filteredPickedStocks = pickedStocks
                        .map((item) => ({
                            stock: item.stock,
                            quantity: item.quantity,
                        }))
                        .filter((item) => item.quantity);

                    handlePickedStocks(filteredPickedStocks);
                    typeof ref === 'object' && ref?.current?.closeModal?.();
                }
            } else {
                setValidationDetails('');
            }
        }, [selectedQuantity, stockPickerItem, handlePickedStocks, pickedStocks, ref]);

        /* UTILITY FUNCTIONS */

        // resets all the states.
        const clearAll = useCallback(() => {
            setPickedStocks([]);
            setValidationDetails('');
            setSelectedQuantity(0);
        }, []);

        const constructTableData = useCallback(
            (stocks: Stock[]) => {
                // to calculate total selected quantity
                let totalCount = 0;

                // construct table data.
                const modifiedTableData: StockPickerTable[] = stocks.map((stock, index) => {
                    const selectedItem = pickedStocks.find((item) => item.stock.refId === stock.refId);
                    const isChecked = !!selectedItem;

                    // update total selected quantity 
                    totalCount += selectedItem?.quantity ?? 0;

                    const checkBox = (
                        <Checkbox
                            id={`stock_picker_radio_${index}`}
                            isChecked={isChecked}
                            handleOnChange={() => handleStockSelection(stock)}
                            additionalCss="mb-0"
                        />
                    );

                    const quantityInput = (
                        <div className="flex items-center h-10 w-28">
                            {isChecked ? (
                                <div className="flex flex-col w-full">
                                    <input
                                        className="p-1 rounded-md"
                                        type="number"
                                        name="quantity"
                                        id={`stock_picker_selected_quantity${stock.refId}`}
                                        value={selectedItem.quantity}
                                        onChange={(e) => handleQuantityChange(e, selectedItem)}
                                    />
                                    {selectedItem.errorMessage && (
                                        <span className="app-error-message mt-2">{selectedItem.errorMessage}</span>
                                    )}
                                </div>
                            ) : (
                                ''
                            )}
                        </div>
                    );

                    return { ...stock, checkBox, supplierName: stock.supplier.name, selectedQuantity: quantityInput };
                });

                // update states
                setTableData(modifiedTableData);
                setSelectedQuantity(totalCount);
            },
            [pickedStocks],
        );

        // overrides the picked stocks to set the recommended stocks
        const resetToRecommendedStocks = useCallback(() => {
            setPickedStocks([...stockPickerItem.recommendedStocks]);
        }, [stockPickerItem]);

        // modal's footer JSX
        const footer = useMemo(
            () => (
                <div className="app-modal-footer-container app-between-container py-2">
                    <SecondaryButton
                        handleOnClick={resetToRecommendedStocks}
                        additionalCss="h-9"
                        buttonStyle="Primary"
                        isDisabled={fetchLoading}
                    >
                        Reset to recommended stocks
                    </SecondaryButton>
                    <div className="flex items-center gap-2">
                        <SecondaryButton
                            handleOnClick={clearAll}
                            additionalCss="w-24 h-9"
                            buttonStyle="Primary"
                            isDisabled={fetchLoading}
                        >
                            Clear
                        </SecondaryButton>

                        <PrimaryButton handleOnClick={handleSaveOnClick} additionalCss="w-24 h-9" isDisabled={fetchLoading}>
                            Save
                        </PrimaryButton>
                    </div>
                </div>
            ),
            [resetToRecommendedStocks, fetchLoading, clearAll, handleSaveOnClick],
        );

        /* use-effect hooks */

        useEffect(() => {
            if (!isObjectNull(stockPickerItem)) {
                // filter stocks based on the raw material.
                const filteredStocks = stockListFromStore.filter(
                    (item) => item.rawMaterial.refId === stockPickerItem.rawMaterial.refId,
                );
                setStockList(filteredStocks);

                // use recommended stocks initially
                resetToRecommendedStocks();
            }
        }, [stockPickerItem, stockListFromStore, resetToRecommendedStocks]);

        // constructs table data.
        useEffect(() => {
            if (stockList.length) {
                constructTableData(stockList);
            }
        }, [constructTableData, stockList]);

        return (
            <AppModal ref={ref} title="Pick Stocks" width={75} footer={footer} handleModalHide={clearAll}>
                <>
                    {fetchLoading ? (
                        <div className="app-centered-container h-screen">
                            <Loader />
                        </div>
                    ) : (
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-2 items-center">
                                <div className="flex gap-2">
                                    <span className="font-medium">{stockPickerItem?.rawMaterial?.name.toUpperCase()}</span>
                                    <span> - </span>
                                    <span>
                                        {stockPickerItem?.requiredQuantity}
                                        &nbsp;
                                        {stockPickerItem?.rawMaterial?.metricUnit?.name}
                                        (required quantity)
                                    </span>
                                    <span></span>
                                </div>

                                <div className="w-3/5">
                                    <SearchBox
                                        id="stock_picker_search"
                                        placeholder="Search in stocks..."
                                        handleSearch={(filter: AppFilter) => handleSearch(filter.pattern ?? '')}
                                    />
                                </div>

                                <div className="w-full overflow-y-auto" style={{ maxHeight: '55vh' }}>
                                    <Table<StockPickerTable>
                                        columns={columns}
                                        data={tableData}
                                        updateSortFilter={handleSort}
                                    />
                                </div>
                            </div>

                            <div className="mt-2 app-end-container gap-2">
                                {validationDetails && <span className="app-error-message">{validationDetails}</span>}
                                <span className="font-medium">Selected Quantity - </span>
                                <span>
                                    {selectedQuantity}&nbsp;{stockPickerItem?.rawMaterial?.metricUnit?.name}
                                </span>
                            </div>
                        </div>
                    )}
                </>
            </AppModal>
        );
    }),
);

export default StockPicker;
