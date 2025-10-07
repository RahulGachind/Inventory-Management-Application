import { Grid2x2Plus, PencilLine, X } from 'lucide-react';
import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { CustomComment } from '../../../utils/types/entityTypes/commentType';
import './List.css';

type EditableListProps = {
    title: string;
    items: CustomComment[];
    handleItemsChange: (comments: CustomComment[]) => void;
    isDisabled?: boolean;
};

// A COMMENT BOX LIST WITH TWO COLUMNS WHICH ACTS AS KEY-VALUE PAIR WITH ADD OPTION.
// HEIGHT RESIZES AS CONTENT INCREASES.
const CommentBox = ({ title, items, handleItemsChange, isDisabled = false }: EditableListProps) => {
    const disabledCss = `${
        isDisabled ? 'cursor-default text-app-highlight border-1 border-app-highlight border-opacity-35' : ''
    }`;

    // contains the refs of all cells of this list(table).
    const textAreaRefs = useRef<(HTMLTextAreaElement | null)[]>([]);
    const [isDeleteMode, setIsDeleteMode] = useState(false);

    /* EVENT HANDLERS */

    // handles list content change.
    function handleItemEdit(event: ChangeEvent<HTMLTextAreaElement>, position: number) {
        const { name, value } = event.target;

        const itemsCopy = [...items];
        itemsCopy[position][name as 'key' | 'value'] = value;
        handleItemsChange(itemsCopy);
    }

    // remove a row from the list.
    function removeItem(position: number) {
        const filteredItems = items.filter((_, index) => index !== position);
        handleItemsChange(filteredItems);
    }

    // used to set height to the cell based on the hidden scroll height.
    function autoResizeTextarea(textarea: HTMLTextAreaElement) {
        const scrollHeight = textarea.scrollHeight;

        // minimum scroll height.
        if (scrollHeight < 50) return;

        textarea.style.minHeight = `${scrollHeight}px`;
    }

    /* UTILITY FUNCTIONS */

    function addRow() {
        handleItemsChange([...items, { key: '', value: '' }]);
    }

    // assign ref to the specified element.
    function assignRefs(element: HTMLTextAreaElement | null, index: number) {
        textAreaRefs.current[index] = element;
    }

    /* USE-EFFECT HOOKS */

    // handles data from the props and populate the list.
    useEffect(() => {
        // add new row if there is no data.
        if (!items.length) {
            addRow();
        }

        // adjust height to the added list items's cells
        textAreaRefs.current.forEach((textarea) => {
            if (textarea) {
                autoResizeTextarea(textarea);
            }
        });

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [items]);

    return (
        <div className="flex flex-col">
            <div className="flex justify-between">
                <span className="app-label">{title}</span>

                {!isDisabled && (
                    <button onClick={() => setIsDeleteMode(!isDeleteMode)}>
                        <PencilLine className="app-table-icon" />
                    </button>
                )}
            </div>

            {items.map((item, index) => {
                const { key = '', value = '' } = item;

                return (
                    <div className="flex" key={index}>
                        {isDeleteMode && (
                            <button className="h-5 w-5 m-auto mr-1" onClick={() => removeItem(index)} disabled={isDisabled}>
                                <X className={`app-table-icon${isDisabled ? '-disabled' : ''}`} />
                            </button>
                        )}

                        <textarea
                            className={`list-item-left ${disabledCss}`}
                            name="key"
                            id="listKey"
                            onChange={(event) => {
                                handleItemEdit(event, index);
                                autoResizeTextarea(event.target);
                            }}
                            value={key}
                            rows={1}
                            ref={(el) => assignRefs(el, index)}
                            disabled={isDisabled}
                        />
                        <textarea
                            className={`list-item-right ${disabledCss}`}
                            name="value"
                            id="listValue"
                            onChange={(event) => {
                                handleItemEdit(event, index);
                                autoResizeTextarea(event.target);
                            }}
                            value={value}
                            rows={1}
                            ref={(el) => assignRefs(el, index)}
                            disabled={isDisabled}
                        />
                    </div>
                );
            })}

            {!isDisabled && (
                <div className="mt-1 flex justify-end">
                    <button onClick={addRow}>
                        <Grid2x2Plus className="app-table-icon" />
                    </button>
                </div>
            )}
        </div>
    );
};

export default CommentBox;
