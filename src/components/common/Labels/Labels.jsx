import React from 'react';
import { Typography } from '../Typography/Typography';
import { STATUS_COLOR } from '../../../lib/tableConstent';

const Label = (props) => {
    const { status, children, className, variant = 'span' } = props;

    const Component = variant;

    return (
        <Component
            className={`w-fit font-medium text-sm rounded-[4px] py-[4px] px-[8px] ${
                STATUS_COLOR[status] || 'bg-gray-200'
            } w-auto flex items-center justify-center ${className}`}
        >
            <Typography
                variant={variant}
                type="l3"
                className="!text-black-500 !capitalize "
            >
                {children}
            </Typography>
        </Component>
    );
};

export default Label;
