import { ArrowUpDown } from 'lucide-react';
import React, { Fragment } from 'react';
import { TableColumn } from '.';
import { convertDateToString } from '../../../utils/transformerUtil';
import { AppFilter } from '../../../utils/types/apiTypes';
import './Table.css';

interface TableProps<T> {
    columns: TableColumn<T>[];
    data: T[];
    updateSortFilter?: (filter: AppFilter) => void;
}

const Table = <T,>({ columns = [], data = [], updateSortFilter }: TableProps<T>) => {
    /* event handlers */

    function handleSortOnClick(column: TableColumn<T>) {
        updateSortFilter?.({ orderColumn: String(column.identifier) });
    }

    return (
        <>
            {columns.length > 0 && (
                <table className="app-table">
                    <thead>
                        <tr>
                            {columns.map((columnItem, index) => {
                                const { label, sortable = false, show = true } = columnItem;

                                return (
                                    <Fragment key={`${label}_${index}`}>
                                        {show ? (
                                            <th scope="col">
                                                {sortable ? (
                                                    <div
                                                        className="flex items-center gap-1 cursor-pointer"
                                                        onClick={() => data.length && handleSortOnClick(columnItem)}
                                                    >
                                                        <span className="app-table-header-item">{label}</span>
                                                        {data.length > 0 && (
                                                            <ArrowUpDown size={10} style={{ cursor: 'pointer' }} />
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="app-table-header-item">{label}</span>
                                                )}
                                            </th>
                                        ) : null}
                                    </Fragment>
                                );
                            })}
                        </tr>
                    </thead>

                    <tbody>
                        {data.length ? (
                            <>
                                {data.map((datum, dataIndex) => {
                                    // add border bottom to all the rows except last row.
                                    const itemCss = dataIndex !== data.length - 1 ? 'app-table-bottom-border' : '';

                                    return (
                                        <tr key={`table_data_${dataIndex}`} className="app-highlight-transition">
                                            {columns.map((columnItem, columnIndex) => {
                                                const {
                                                    label,
                                                    identifier,
                                                    primary = false,
                                                    isDate = false,
                                                    show = true,
                                                } = columnItem;

                                                // get proper cell value
                                                let cellValue = datum[identifier] || '-';

                                                // show date in readable format
                                                isDate &&
                                                    typeof cellValue === 'string' &&
                                                    (cellValue = convertDateToString(cellValue));

                                                return (
                                                    <Fragment key={`${String(identifier)}_${label}_${columnIndex}`}>
                                                        {show ? (
                                                            <>
                                                                {/* primary values are always string */}
                                                                {primary ? (
                                                                    <th scope="row" className={`font-medium ${itemCss}`}>
                                                                        {String(cellValue)}
                                                                    </th>
                                                                ) : (
                                                                    <td className={itemCss}>
                                                                        {/* render JSX directly, else as string */}
                                                                        {React.isValidElement(cellValue)
                                                                            ? cellValue
                                                                            : String(cellValue)}
                                                                    </td>
                                                                )}
                                                            </>
                                                        ) : null}
                                                    </Fragment>
                                                );
                                            })}
                                        </tr>
                                    );
                                })}
                            </>
                        ) : (
                            <tr>
                                <td colSpan={columns.length} className="text-center">
                                    No data
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            )}
        </>
    );
};

export default Table;
