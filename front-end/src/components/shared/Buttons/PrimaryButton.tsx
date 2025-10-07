import { memo } from 'react';
import { ButtonProps, ButtonStyle } from '.';

// PRIMARY BUTTON OF THE APPLICATION. IT HAS SOLID BACKGROUND.
const PrimaryButton = memo(
    ({ children, buttonStyle = 'Primary', isDisabled = false, additionalCss = '', handleOnClick, tooltip }: ButtonProps) => {
        // Gets the css based on the button style.
        function getStyleCss(style: ButtonStyle) {
            const disabledCss =
                'text-gray-900 bg-gray-100 hover:bg-gray-200 focus:ring-4 focus:outline-none focus:ring-gray-100 cursor-not-allowed';

            let styleCss: string = '';
            if (style === 'Danger')
                styleCss = 'text-white bg-red-700 hover:bg-red-800 focus:ring-2 focus:outline-none focus:ring-red-500';
            else if (style === 'Success')
                styleCss =
                    'text-white bg-[#0d5126] hover:bg-[#0d5126]/80 focus:ring-2 focus:outline-none focus:ring-[#0d5126]/50';
            else
                styleCss =
                    'text-white bg-app-primary hover:bg-app-primary/90 focus:ring-2 focus:ring-app-primary/50 focus:outline-none';

            return `${additionalCss} ${isDisabled ? disabledCss : styleCss}`;
        }

        return (
            <button
                type="button"
                className={`flex justify-center items-center font-normal text-sm rounded-lg px-3 py-1 ${getStyleCss(
                    buttonStyle,
                )}`}
                onClick={handleOnClick}
                title={tooltip}
                disabled={isDisabled}
            >
                {children}
            </button>
        );
    },
);

export default PrimaryButton;
