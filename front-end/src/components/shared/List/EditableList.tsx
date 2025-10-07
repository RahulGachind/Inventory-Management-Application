import { Pencil, Save, Trash2, X } from 'lucide-react';
import { ChangeEvent, useRef, useState } from 'react';

interface EditableListProps<T> {
    data: T[];
    displayProperty: keyof T;
    keyProperty: keyof T;
    handleItemEdit: (item: T) => void;
}

const EditableList = <T,>({ data, displayProperty, keyProperty, handleItemEdit }: EditableListProps<T>) => {
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
    const [editingRow, setEditingRow] = useState<T>({} as T);

    function handleValueChange(event: ChangeEvent<HTMLInputElement>) {
        setEditingRow((prev) => ({ ...prev, [displayProperty]: event.target.value }));
    }

    function handleEditOnClick(datum: T, index: number) {
        setEditingRow(datum);
        setTimeout(() => inputRefs.current[index]?.focus(), 0);
    }

    return (
        <div className={`w-full border border-app-primary rounded-md`}>
            {data.map((datum, index) => {
                const { [keyProperty]: keyValue, [displayProperty]: displayValue } = datum;
                const isEditingRow = keyValue === editingRow?.[keyProperty];

                return (
                    <div
                        key={`${keyValue}_${index}`}
                        className={`w-full flex justify-between gap-2 px-2 py-1 ${
                            index !== data.length - 1 ? 'border-b border-app-highlight' : ''
                        }`}
                    >
                        {isEditingRow ? (
                            <>
                                <button className="focus:outline-none">
                                    <Trash2 className="app-table-icon" />
                                </button>

                                <input
                                    className="w-full focus:outline-none"
                                    name={String(displayProperty)}
                                    type="text"
                                    value={String(editingRow[displayProperty])}
                                    onChange={handleValueChange}
                                    ref={(element) => (inputRefs.current[index] = element)}
                                />

                                <div className="flex gap-2">
                                    <button className="focus:outline-none" onClick={() => setEditingRow({} as T)}>
                                        <X className="app-table-icon" />
                                    </button>
                                    <button className="focus:outline-none" onClick={() => handleItemEdit(editingRow)}>
                                        <Save className="app-table-icon" />
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <span className="flex-grow">{String(displayValue)}</span>

                                <button className="focus:outline-none" onClick={() => handleEditOnClick(datum, index)}>
                                    <Pencil className="app-table-icon" />
                                </button>
                            </>
                        )}
                    </div>
                );
            })}
        </div>
    );
};

export default EditableList;
