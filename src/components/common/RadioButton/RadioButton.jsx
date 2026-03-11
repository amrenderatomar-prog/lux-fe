import React from 'react';

const RadioButton = (props) => {
    const { id, checked, value, onSelect = () => {}, variant = 'primary' } = props;

    const handleRadio = (e) => {
        const { value } = e.target;
        onSelect(value);
    };

    const customClassName = `CustomRadio w-[16px] h-[16px] rounded-full border-[1px] !border-black-500 bg-white appearance-none  checked:border-0 `;

    return (
        <input
            id={id}
            name="radio"
            type="radio"
            checked={checked}
            onChange={handleRadio}
            value={value}
            className={customClassName}
        />
    );
};

export { RadioButton };
