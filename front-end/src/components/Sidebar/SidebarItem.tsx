import React, { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ISidebarItem } from '.';
import { ChevronDown, ChevronUp, Dot } from 'lucide-react';

interface SidebarItemProps {
    item: ISidebarItem;
    isOpen: boolean;
}

const SidebarItem = ({ item, isOpen }: SidebarItemProps) => {
    const { icon: Icon, name, to, children } = item;

    const location = useLocation();
    const [isExpanded, setIsExpanded] = useState(false);
    const [isChildActive, setIsChildActive] = useState(false);

    useEffect(() => {
        const isChildActive = (children && children.some(({ to }) => to && location.pathname.includes(to))) ?? false;
        setIsChildActive(isChildActive);
        isChildActive && setIsExpanded(true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [item, location]);

    return (
        <>
            {children ? (
                <>
                    <div
                        className={`flex ${isOpen ? 'justify-between' : 'justify-center'}`}
                        onClick={() => setIsExpanded((curr) => !curr)}
                    >
                        <div
                            className={`relative sidebar-item ${isOpen ? 'pl-4 mr-4' : 'justify-center'} `}
                            style={{ '--scale-value': '1', cursor: 'default', userSelect: 'none' } as React.CSSProperties}
                        >
                            <Icon className={`sidebar-parent-icon`} />
                            {isOpen && name}
                            {isChildActive && !isExpanded && (
                                <div className="sidebar-active-indicator">
                                    <Dot />
                                </div>
                            )}
                        </div>

                        {isOpen && (
                            <button className="mr-2">
                                {isExpanded ? (
                                    <ChevronUp className="sidebar-icon mr-2" />
                                ) : (
                                    <ChevronDown className="sidebar-icon mr-2" />
                                )}
                            </button>
                        )}
                    </div>

                    {children.length > 0 && isExpanded && (
                        <div className={`${isOpen ? 'ml-4' : ''}`}>
                            {children.map((child, index) => (
                                <SidebarItem key={`${child.name}_${index}`} isOpen={isOpen} item={child} />
                            ))}
                        </div>
                    )}
                </>
            ) : (
                <NavLink
                    className={`sidebar-item ${isOpen ? 'pl-4 mr-2' : 'justify-center'} `}
                    to={to ?? ''}
                    style={{ '--scale-value': `${isOpen ? '1.07' : '1.15'}` } as React.CSSProperties}
                >
                    <Icon className={`sidebar-icon`} />
                    {isOpen && name}
                </NavLink>
            )}
        </>
    );
};

export default SidebarItem;
