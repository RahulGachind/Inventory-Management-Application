import { LucideProps } from 'lucide-react';

export { default as Sidebar } from './Sidebar';

export interface ISidebarItem {
    name: string;
    icon: React.ForwardRefExoticComponent<Omit<LucideProps, 'ref'> & React.RefAttributes<SVGSVGElement>>;
    to?: string;
    children?: ISidebarItem[];
}
