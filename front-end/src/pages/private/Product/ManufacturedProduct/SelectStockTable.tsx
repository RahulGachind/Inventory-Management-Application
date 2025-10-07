import axios from 'axios';
import { ChevronDown, ChevronUp, CircleCheck, CircleX, Pencil } from 'lucide-react';
import { Fragment, forwardRef, memo, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { PickedStock, RecommendedStocks, SelectStockTableRef, SelectedStockPickerItem } from '.';
import { ModalRef } from '../../../../components/shared/Modal';
import { useAppDispatch, useAppSelector } from '../../../../hooks/appHooks';
import { SliceIdentifier } from '../../../../redux/slices';
import { setStockListRedux } from '../../../../redux/slices/stockSlice';
import { getMultipleStocks } from '../../../../services/stockService';
import { PartialFormula } from '../../../../utils/types/entityTypes/formulaType';
import { Stock } from '../../../../utils/types/entityTypes/stockTypes';
import { ValidationError } from '../../../../utils/types/validationTypes';
import StockPicker from './StockPicker';

interface SelectStockTableProps {
    formulae: PartialFormula[];
    quantityProduced: number;
    handlePickedStocksChange?: (pickedStocks: PickedStock[]) => void;
    isDisabled?: boolean;
    initialDetails?: PickedStock[];
}

interface ISelectStockTable extends PartialFormula, RecommendedStocks {
    pickedStocks: PickedStock[];
    requiredQuantity: number;
    isSatisfied: boolean;
}

const SelectStockTable = forwardRef<SelectStockTableRef, SelectStockTableProps>(
    ({ formulae, quantityProduced, handlePickedStocksChange, initialDetails = null, isDisabled = false }, ref) => {
        /* constants */

        const abortControllerRef = useRef<AbortController | null>(null);
        const stockPickerRef = useRef<ModalRef>(null);
        const dispatch = useAppDispatch();
        const tableColumns: string[] = useMemo(() => ['', 'raw material', 'formula quantity', 'required quantity', ''], []);

        /* states */

        const { stockList } = useAppSelector((state) => state[SliceIdentifier.STOCK]);
        const [openedItems, setOpenedItems] = useState<string[]>([]);
        const [tableData, setTableData] = useState<ISelectStockTable[]>([]);
        const [selectedItem, setSelectedItem] = useState<SelectedStockPickerItem>({} as SelectedStockPickerItem);

        /* utility-functions */

        // gets a set of stocks for the specified raw material by taking 'to be expired soon' items first
        // and selecting maximum possible quantity from that one.
        function getRecommendedStocks(stocks: Stock[], rawMaterialID: string, requiredQuantity: number) {
            // take the stocks for the specified raw material.
            const filteredStocks = stocks.filter((item) => item.rawMaterial.refId === rawMaterialID);

            const recommendedStocks: PickedStock[] = [];
            let satisfiedQuantity: number = 0;

            for (const item of filteredStocks) {
                const availableQuantity = item.stockQuantity;

                // quantity yet to be satisfied.
                const quantityLeft = requiredQuantity - satisfiedQuantity;

                // if the quantity is satisfied, break the loop.
                if (satisfiedQuantity === requiredQuantity) {
                    break;
                }

                // neglect empty stocks
                else if (availableQuantity === 0) {
                    continue;
                }

                // use all the available quantity if it is less that what is yet to be filled, else take only what is left out
                else if (availableQuantity <= quantityLeft) {
                    satisfiedQuantity += availableQuantity;
                    recommendedStocks.push({ stock: item, quantity: availableQuantity });
                } else {
                    satisfiedQuantity += quantityLeft;
                    recommendedStocks.push({ stock: item, quantity: quantityLeft });
                }
            }

            return { recommendedStocks, isSatisfied: satisfiedQuantity === requiredQuantity };
        }

        // open or close the information of the selected stocks
        function toggleTableItem(rawMaterialID: string) {
            setOpenedItems((prev) => {
                if (prev.includes(rawMaterialID)) {
                    return prev.toSpliced(prev.indexOf(rawMaterialID), 1);
                } else {
                    return [...prev, rawMaterialID];
                }
            });
        }

        // indicates the parent the stocks has been picked.
        const handlePickedStocks = useCallback(
            (pickedStocks: PickedStock[]) => {
                // to send all the picked stocks to the parent.
                const combinedPickedStocks: PickedStock[] = [];

                setTableData((prev) =>
                    prev.map((item) => {
                        // update the selected raw material's stocks.
                        if (item.rawMaterial.refId === selectedItem.rawMaterial.refId) {
                            combinedPickedStocks.push(...pickedStocks);
                            return { ...item, pickedStocks, isSatisfied: true };
                        } else {
                            combinedPickedStocks.push(...item.pickedStocks);
                            return item;
                        }
                    }),
                );

                handlePickedStocksChange?.(combinedPickedStocks);
            },
            [handlePickedStocksChange, selectedItem],
        );

        // validate the picked stocks
        const validate = (): ValidationError => {
            return tableData.every((item) => item.isSatisfied)
                ? { status: true, message: '' }
                : { status: false, message: 'Picked stocks did not match the formula' };
        };

        // constructs the picked stocks of every item
        const getDetails = (): PickedStock[] => {
            return tableData.map((item) => item.pickedStocks).flat();
        };

        /* event handlers */

        // sets the clicked item as the selected item to send it to the stock picker modal.
        function handleEditOnClick(formula: ISelectStockTable) {
            setSelectedItem({
                rawMaterial: formula.rawMaterial,
                requiredQuantity: formula.requiredQuantity,
                pickedStocks: formula.pickedStocks,
                recommendedStocks: formula.recommendedStocks,
            });

            stockPickerRef.current?.openModal?.();
        }

        /* use-effect hooks */

        // fetches stock list if the data is not available in the store.
        useEffect(() => {
            const fetchStocks = async () => {
                try {
                    abortControllerRef.current = new AbortController();
                    const response = await getMultipleStocks(
                        { orderColumn: 'expiryDate', isAscOrder: true },
                        abortControllerRef.current.signal,
                    );

                    // update the states
                    if (response.isSuccess) {
                        dispatch(setStockListRedux(response.data?.items ?? []));
                    }
                } catch (error) {
                    if (axios.isCancel(error)) {
                        return;
                    }
                    console.error(error);
                }
            };

            if (!stockList?.length) {
                fetchStocks();
            }

            // abort the api on unmount.
            return () => {
                if (abortControllerRef.current) {
                    abortControllerRef.current.abort();
                }
            };

            // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [stockList]);

        // constructs the table data
        useEffect(() => {
            if (formulae.length && stockList.length) {
                const modifiedTableData: ISelectStockTable[] = formulae.map((formula) => {
                    const requiredQuantity = formula.quantity * quantityProduced;
                    
                    // gets the recommended stocks for the raw material
                    const { recommendedStocks, isSatisfied } = getRecommendedStocks(
                        stockList,
                        formula.rawMaterial.refId,
                        requiredQuantity,
                    );

                    // use the initial data if available, else recommended stocks
                    return {
                        ...formula,
                        pickedStocks: initialDetails ? initialDetails : recommendedStocks,
                        recommendedStocks: initialDetails ? [] : recommendedStocks,
                        isSatisfied: initialDetails ? true : isSatisfied,
                        requiredQuantity,
                    };
                });
                setTableData(modifiedTableData);
            }
        }, [formulae, initialDetails, stockList, quantityProduced]);

        useImperativeHandle(
            ref,
            () => ({
                validate,
                getPickedStocks: getDetails,
            }),

            // eslint-disable-next-line react-hooks/exhaustive-deps
            [tableData],
        );

        return (
            <>
                <StockPicker ref={stockPickerRef} stockPickerItem={selectedItem} handlePickedStocks={handlePickedStocks} />

                <div className="d-flex flex-col">
                    <span className="app-label">
                        Stocks
                        {!isDisabled && <span className="app-required">*</span>}
                    </span>

                    <table className="app-table">
                        <thead>
                            <tr>
                                {tableColumns.map((column, index) => {
                                    return (
                                        <th key={`${column}_${index}`} scope="col">
                                            <span className="app-table-header-item">{column}</span>
                                        </th>
                                    );
                                })}
                            </tr>
                        </thead>

                        <tbody>
                            {tableData.length ? (
                                <>
                                    {tableData.map((datum, dataIndex) => {
                                        const isOpen = openedItems.includes(datum.rawMaterial.refId);
                                        const isSatisfied = datum.isSatisfied;

                                        // add border bottom to all the rows except last row when closed.
                                        const dataCss =
                                            dataIndex !== tableData.length - 1 && !isOpen ? 'app-table-bottom-border' : '';
                                        const stockInfoCss =
                                            dataIndex !== tableData.length - 1 && isOpen ? 'app-table-bottom-border' : '';

                                        return (
                                            <Fragment key={`stock_table_data_${dataIndex}`}>
                                                <tr>
                                                    <td className={dataCss}>
                                                        {isSatisfied ? (
                                                            <CircleCheck className="app-button-link-icon" stroke="#166534" />
                                                        ) : (
                                                            <CircleX className="app-button-link-icon" stroke="#92400e" />
                                                        )}
                                                    </td>

                                                    <td className={dataCss}>{datum.rawMaterial.name ?? '-'}</td>
                                                    <td className={dataCss}>{datum.quantity ?? '-'}</td>
                                                    <td className={dataCss}>{datum.requiredQuantity ?? '-'}</td>

                                                    <td className={dataCss}>
                                                        <button onClick={() => toggleTableItem(datum.rawMaterial.refId)}>
                                                            {isOpen ? (
                                                                <ChevronUp className="app-button-link-icon" />
                                                            ) : (
                                                                <ChevronDown className="app-button-link-icon" />
                                                            )}
                                                        </button>
                                                    </td>
                                                </tr>

                                                {isOpen && (
                                                    <tr>
                                                        <td colSpan={tableColumns.length} className={stockInfoCss}>
                                                            <div className="app-between-container px-4">
                                                                <div className="flex flex-col gap-2">
                                                                    {datum.pickedStocks.length ? (
                                                                        <>
                                                                            {datum.pickedStocks.map((item) => (
                                                                                <div
                                                                                    key={`${item.stock.refId}`}
                                                                                    className="flex gap-2"
                                                                                >
                                                                                    <span className="font-normal">
                                                                                        {item.stock?.stockCode ?? ''}
                                                                                    </span>
                                                                                    <span className=""> - </span>
                                                                                    <span className="font-normal">
                                                                                        {item.quantity}
                                                                                        &nbsp;
                                                                                        {item.stock?.rawMaterial?.metricUnit
                                                                                            ?.name ?? ''}
                                                                                    </span>
                                                                                </div>
                                                                            ))}
                                                                        </>
                                                                    ) : (
                                                                        <span>No data</span>
                                                                    )}
                                                                </div>

                                                                {!isDisabled && (
                                                                    <button
                                                                        className="focus:outline-none"
                                                                        onClick={() => handleEditOnClick(datum)}
                                                                    >
                                                                        <Pencil className={`app-table-icon`} />
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </td>
                                                    </tr>
                                                )}
                                            </Fragment>
                                        );
                                    })}
                                </>
                            ) : (
                                <tr>
                                    <td colSpan={tableColumns.length} className="text-center">
                                        Select product definition from the list
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </>
        );
    },
);

export default memo(SelectStockTable);
