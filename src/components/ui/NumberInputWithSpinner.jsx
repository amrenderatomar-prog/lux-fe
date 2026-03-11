import React from 'react';
import { Input } from 'antd';
import { UpOutlined, DownOutlined } from '@ant-design/icons';

const NumberInputWithSpinner = ({ value, onChange, placeholder, name }) => {
    const handleIncrement = () => {
        const newValue = Number(value || 0) + 1;
        onChange({ target: { value: newValue.toString() } });
    };

    const handleDecrement = () => {
        const newValue = Math.max(0, Number(value || 0) - 1);
        onChange({ target: { value: newValue.toString() } });
    };

    return (
        <div className="relative">
            <Input
                type="number"
                value={value}
                onWheel={(e) => e.target.blur()}
                onChange={onChange}
                placeholder={placeholder}
                name={name}
                className="text-base text-primaryDark !placeholder-gray-800 font-medium !bg-bg !border-none !p-4 !outline-none !pr-12"
            />
            <div className="absolute right-7 top-1/3 -translate-y-1/2 flex flex-col gap-1 pt-2 max-sm:hidden">
                <button
                    type="button"
                    onClick={handleIncrement}
                    className=" hover:text-primaryDark w-[8.75px] h-[8.125px]"
                >
                    <UpOutlined className='size-2' />
                </button>
                <button
                    type="button"
                    onClick={handleDecrement}
                    className=" hover:text-primaryDark w-[8.75px] h-[8.125px]"
                >
                    <DownOutlined  className='size-2'/>
                </button>
            </div>
        </div>
    );
};

export default NumberInputWithSpinner;
