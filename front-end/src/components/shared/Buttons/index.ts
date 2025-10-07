import { ReactNode } from 'react';

export { default as PrimaryButton } from './PrimaryButton';
export { default as SecondaryButton } from './SecondaryButton';

export type ButtonStyle = 'Primary' | 'Danger' | 'Success';

export type ButtonProps = {
    children: ReactNode;
    buttonStyle?: ButtonStyle;
    additionalCss?: string;
    tooltip?:string;
    isDisabled?: boolean;
    handleOnClick: () => unknown;
};
