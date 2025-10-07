import { memo } from 'react';
import { ButtonProps, ButtonStyle } from '.';

// SECONDARY BUTTON OF THE APPLICATION. IT HAS TRANSPARENT BACKGROUND WITH COLORED BORDER.
const SecondaryButton = memo(
    ({ children, buttonStyle = 'Primary', isDisabled = false, additionalCss = '', handleOnClick }: ButtonProps) => {
        // Gets the css based on the button style.
        function getStyleCss(style: ButtonStyle) {
            const disabledCss =
                'text-gray-300 hover:text-white border border-gray-300 hover:bg-gray-300 focus:ring-2 focus:outline-none focus:ring-gray-300 dark:border-gray-300 dark:text-gray-300 dark:hover:text-white dark:hover:bg-gray-300 dark:focus:ring-gray-300 cursor-not-allowed';

            let styleCss: string = '';
            if (style === 'Danger')
                styleCss =
                    'text-red-700 hover:text-white border border-red-700 hover:bg-red-800 focus:ring-2 focus:outline-none focus:ring-red-300 dark:border-red-500 dark:text-red-500 dark:hover:text-white dark:hover:bg-red-600 dark:focus:ring-red-900';
            else if (style === 'Success')
                styleCss =
                    'text-[#0d5126] hover:text-white border border-[#0d5126] hover:bg-[#0d5126] focus:ring-2 focus:outline-none focus:ring-[#0d5126]';
            else
                styleCss =
                    'text-app-primary hover:text-app-primary border border-app-primary hover:bg-app-highlight focus:ring-1 focus:outline-none focus:ring-app-primary/80 dark:border-app-primary/70 dark:text-app-primary/70 dark:hover:text-white dark:hover:bg-app-primary/50 dark:focus:ring-app-primary/90';

            return `${additionalCss} ${isDisabled ? disabledCss : styleCss}`;
        }

        return (
            <button
                type="button"
                className={`flex justify-center items-center font-medium text-sm rounded-lg px-3 py-1 ${getStyleCss(buttonStyle)}`}
                onClick={handleOnClick}
                disabled={isDisabled}
            >
                {children}
            </button>
        );
    },
);

export default SecondaryButton;
