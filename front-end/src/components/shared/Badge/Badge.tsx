import { memo } from 'react';
import { BadgeColors } from '.';

interface BadgeProps {
    label: string;
    color: BadgeColors;
}

const Badge = memo(({ label, color }: BadgeProps) => {
    const getStyleByColor = (color: BadgeColors) => {
        if (color === 'primary') {
            return 'bg-app-primary text-white';
        } else if (color === 'danger') {
            return 'bg-red-800 text-white';
        } else if (color === 'general') {
            return 'bg-blue-900 text-white';
        } else if (color === 'neutral') {
            return 'bg-gray-400 text-white';
        } else if (color === 'success') {
            return 'bg-green-900 text-white';
        } else if (color === 'warning') {
            return 'bg-orange-600 text-white';
        } else {
            return '';
        }
    };

    return (
        <span
            className={`flex justify-center items-center text-xs font-medium px-2.5 py-1 rounded-lg ${getStyleByColor(color)}`}
        >
            {label}
        </span>
    );
});

export default Badge;
