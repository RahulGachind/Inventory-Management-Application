import { LucideProps } from 'lucide-react';
import { ReactNode } from 'react';

export { default as AppModal } from './AppModal';
export { default as WarningModal } from './WarningModal';

export type ModalProps = {
    children: ReactNode;
    title?: string;
    icon?: React.ForwardRefExoticComponent<Omit<LucideProps, 'ref'> & React.RefAttributes<SVGSVGElement>>;
    positiveButtonName?: string;
    negativeButtonName?: string;
    handlePositiveOnClick?: () => void;
    handleNegativeOnClick?: () => void;
    handleModalHide?: () => void;
    width?: number;
    footer?: JSX.Element;
};

export type ModalRef = {
    openModal(): void;
    closeModal(): void;
};
