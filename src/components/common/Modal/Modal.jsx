'use client';
import React from 'react';
import { Box } from '../box/box';

const Modal = (props) => {
    const { className, isOpen = true, onClose, children, style } = props;

    const customizeClassName = `Modal  w-[100%] h-[100vh] fixed top-0 left-0 right-0 bottom-0 flex items-center justify-center z-[60] `;

    const handleModalClose = () => {
        if (isOpen) {
            onClose(false);
        }
    };

    return (
        <React.Fragment>
            {isOpen && (
                <div
                    className={customizeClassName}
                    style={style}
                >
                    <div
                        className="Modal--backdrop w-[100%] h-[100vh] fixed top-0 left-0 right-0 bottom-0  z-20   bg-neutral-800 opacity-[0.3]"
                        onClick={handleModalClose}
                    ></div>
                    <div className={`w-[556px] h-[400px] relative z-50 rounded-[6px] ${className}`}>
                        {children}
                    </div>
                </div>
            )}
        </React.Fragment>
    );
};

export { Modal };
