import React from 'react';

const ParcelImage = (props) => {
    const { src, className } = props;
    const customClass = `w-[132px] h-[96px] object-contain bg-gray-100 rounded-[8px] ${className}`;
    return (
        <img
            {...props}
            src={src}
            alt="parcel-image"
            className={customClass}
        />
    );
};

export default ParcelImage;
