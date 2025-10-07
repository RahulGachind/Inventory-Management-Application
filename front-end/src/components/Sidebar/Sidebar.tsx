import {
    ChevronLeft,
    ChevronRight,
    ClipboardList,
    Factory,
    FlaskConical,
    House,
    Package,
    Tag,
    UserCog,
    Warehouse,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ISidebarItem } from '.';
import { ManufacturedProductRoutes, PrivateRoutes, ProductDefRoutes } from '../../utils/constants/routeConstants';
import './Sidebar.css';
import SidebarItem from './SidebarItem';

// APP SIDEBAR.
const Sidebar = () => {
    /* CONSTANTS */
    const contentList = useMemo<ISidebarItem[]>(
        () => [
            {
                name: 'Home',
                icon: House,
                to: PrivateRoutes.HOME,
            },
            {
                name: 'Supplier',
                icon: UserCog,
                to: PrivateRoutes.SUPPLIER,
            },
            {
                name: 'Inventory',
                icon: Warehouse,
                children: [
                    {
                        name: 'Raw Material',
                        icon: FlaskConical,
                        to: PrivateRoutes.RAW_MATERIAl,
                    },
                    {
                        name: 'Stock',
                        icon: ClipboardList,
                        to: PrivateRoutes.STOCK,
                    },
                ],
            },
            {
                name: 'Product',
                icon: Tag,
                children: [
                    {
                        name: 'Product Definition',
                        icon: Package,
                        to: ProductDefRoutes.HOME,
                    },
                    {
                        name: 'Manufactured Product',
                        icon: Factory,
                        to: ManufacturedProductRoutes.HOME,
                    },
                ],
            },
        ],
        [],
    );

    /* STATES */
    const [isOpen, setIsOpen] = useState(true);

    return (
        <div
            className={`sidebar-container transition-all duration-500 sidebar-container-${isOpen ? 'open' : 'close'}-border`}
            style={{ width: isOpen ? '35%' : '5%' }}
        >
            <div className={`flex items-center mt-4 mb-2 ${isOpen ? 'ml-3' : 'ml-1'}`}>
                <button onClick={() => setIsOpen((curr) => !curr)}>
                    {isOpen ? (
                        <ChevronRight className="sidebar-heading-icon app-hoverable-icon" />
                    ) : (
                        <ChevronLeft className="sidebar-heading-icon app-hoverable-icon" />
                    )}
                </button>

                <span className={`${isOpen ? 'ml-2' : 'ml-1'} sidebar-heading font-comic`}>{isOpen ? "Inventory" : 'I'}</span>
            </div>

            <hr className="border-1 border-app-primary mx-2" />

            <ul className="mt-2 flex-grow">
                {contentList.map((item, index) => (
                    <SidebarItem key={`sidebar_item_${index}`} isOpen={isOpen} item={item} />
                ))}
            </ul>

            {isOpen && (
                <div className="text-center">
                    <span className="font-thin tracking-widest" style={{ fontSize: '0.6rem' }}>
                        Version 1.0.0
                    </span>
                </div>
            )}
        </div>
    );
};

export default Sidebar;
