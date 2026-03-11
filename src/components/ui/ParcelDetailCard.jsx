import React from 'react';

const ParcelDetailCard = (props) => {
    const { children, className, ...rest } = props;

    return (
        <section
            className={`bg-gray-50 hover:border-gray-900 rounded-[8px] p-[16px] flex flex-col gap-[16px] w-full h-full col-span-1 border-2 border-transparent hover:bg-white-900 hover:border-1  transition  hover:shadow-sm cursor-pointer ${className}`}
            {...rest}
        >
            {children}
        </section>
    );
};

export default ParcelDetailCard;
