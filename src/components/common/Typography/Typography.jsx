import React from 'react';
import PropTypes from 'prop-types';
import { typographyClasses } from './typographyClasses';

const Typography = ({
    variant = 'p',
    children = '',
    className = '',
    type = 'h4',
    style,
    onClick,
    id,
}) => {
    const Component = variant;
    const typographyStyle = typographyClasses[type] || typographyClasses['b1'];
    const customClassName = `${typographyStyle} ${className}`;

    return (
        <Component
            className={customClassName}
            style={style}
            onClick={onClick}
            {...(id ? { id } : {})}
        >
            {children}
        </Component>
    );
};

Typography.propTypes = {
    variant: PropTypes.elementType,
    children: PropTypes.node,
    className: PropTypes.string,
    type: PropTypes.string,
    style: PropTypes.object,
    onClick: PropTypes.func,
    id: PropTypes.string,
};

export { Typography };
