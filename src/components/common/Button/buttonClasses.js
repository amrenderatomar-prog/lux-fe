import { typographyClasses } from '../Typography/typographyClasses';

export const buttonClassName = {
    primary: `bg-black-500 border-none ${typographyClasses.b3} !font-medium !text-white cursor-pointer`,
    primary_disabled: `!bg-gray-100 cursor-not-allowed !text-gray-800 ${typographyClasses.b3}`,
    primary_hover: '!bg-gray-900',

    secondary: `border border-gray-50 text-black-500 bg-white ${typographyClasses.b3} !font-medium cursor-pointer`,
    secondary_disabled: `!border-gray-50 border-[1px] !text-gray-800 cursor-not-allowed ${typographyClasses.b3}`,
    secondary_hover: '!border-gray-900 !text-black-500',
};
