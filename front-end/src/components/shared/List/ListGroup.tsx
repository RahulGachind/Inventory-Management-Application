import { ReactNode } from 'react';

type ListGroupProps<T extends object | string> = {
    id: string;
    items: Array<T>;
    renderItem: (item: T) => ReactNode;
    handleItemOnClick: (item: T) => void;
};

// LIST GROUP COMPONENT FOR SHOWING LIST OF ITEMS ONE BY ONE.
const ListGroup = <T extends object | string>({ id, items, renderItem, handleItemOnClick }: ListGroupProps<T>) => {
    return (
        <div className="w-full">
            {items.length ? (
                <>
                    {items.map((item, index) => (
                        <div
                            key={`${id}_${index}`}
                            className="text-gray-900 bg-white border border-gray-200 rounded-lg"
                            onClick={() => handleItemOnClick(item)}
                        >
                            <button
                                type="button"
                                className="w-full flex justify-center items-center py-2  border-b border-gray-200 rounded-t-lg hover:bg-gray-100 hover:text-app-brown focus:z-10 focus:text-app-brown focus:ring-2 focus:ring-app-brown"
                            >
                                {/* render the html from the parent component's function */}
                                {renderItem(item)}
                            </button>
                        </div>
                    ))}
                </>
            ) : (
                <div className="text-gray-900 bg-white border border-gray-200 rounded-lg">
                    <span className="w-full flex justify-center items-center py-2  border-b border-gray-200 rounded-t-lg hover:bg-gray-100 hover:text-app-brown focus:z-10 focus:text-app-brown focus:ring-2 focus:ring-app-brown">
                        No Results
                    </span>
                </div>
            )}
        </div>
    );
};

export default ListGroup;
