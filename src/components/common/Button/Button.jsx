'use client';
import React, { useState } from 'react';
import { buttonClassName } from './buttonClasses';
import { Spinner } from '../../../assets';

const Button = (props) => {
    const {
        className = '',
        children = '',
        onClick = () => {},
        disabled = false,
        type = '', // primary or secondary
        variant = '', // default or red
        isLoading = false,
        buttonType = 'button',
    } = props;

    const [isHovered, setIsHovered] = useState(false);

    const customizeButton = () => {
        if (disabled) {
            const buttonType = `${type}_disabled`;
            return `${
                buttonClassName[buttonType] || buttonClassName['primary_disabled']
            } button-disabled`;
        }

        if (variant && type === 'primary') {
            const buttonType = `${type}_${variant}`;
            return buttonClassName[buttonType] || buttonClassName['primary_red'];
        }

        let baseClass = `${buttonClassName[type] || buttonClassName['primary']} button-${type}`;

        if (type === 'primary' && isHovered && !disabled && !isLoading) {
            baseClass += ` ${buttonClassName.primary_hover}`;
        }

        if (type === 'secondary' && isHovered && !disabled && !isLoading) {
            baseClass += ` ${buttonClassName.secondary_hover}`;
        }
        return baseClass;
    };

    const buttonStyle = customizeButton();
    const defaultButtonStyle =
        'rounded-[8px] p-[12px] outline-none flex items-center justify-center gap-[4px] text-center ';
    const customClassName = `${defaultButtonStyle} ${buttonStyle} ${className}`;

    return (
        <button
            {...props}
            onClick={onClick}
            className={customClassName}
            disabled={disabled}
            type={buttonType}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {children}
            {isLoading && (
                <Spinner
                    className="w-[20px] h-[20px]"
                    strokeWidth="8px"
                />
            )}
        </button>
    );
};

export { Button };
