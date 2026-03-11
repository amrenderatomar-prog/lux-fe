import React from 'react';
import { Modal as AntdModal } from 'antd';

/**
 * Reusable Modal component wrapping Ant Design's Modal.
 * Accepts all Antd Modal props and forwards them.
 * Usage:
 * <Modal open={open} onCancel={onCancel} title="Title">Content</Modal>
 */
const Modal = ({ children, ...props }) => {
    return (
        <AntdModal
            {...props}
            className={`custom-modal ${props.className}`}
        >
            {children}
        </AntdModal>
    );
};

export default Modal;
