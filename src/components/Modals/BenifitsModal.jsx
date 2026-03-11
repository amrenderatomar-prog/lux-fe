// src/components/Modals/BenefitsModal.jsx

import React, { useState } from 'react';
import { Modal, Card, Typography, Space } from 'antd';

const { Text } = Typography;

const BenefitsModal = ({
    isModalOpen,
    handleOk,
    handleCancel,

    title = 'Benefits',
}) => {
    const benefitRows = [
        '20% Discount on Shipping',
        'Multiple Pictures/Inspection as Requested by the User',
        'Extra Padding',
        'Free Address Correction',
        '60 days Free Storage',
        'Discounted Fee',
        'Priority Processing and Dispatch',
        'Free Return Assistance',
        'Priority Support',
    ];
    return (
        <Modal
            title={title}
            open={isModalOpen}
            onOk={handleOk}
            onCancel={handleCancel}
            footer={null}
        >
            <div
                className='grid grid-cols-2 gap-2'
                direction="vertical"
                style={{ width: '100%' }}
            >
                {benefitRows.map((benefit, idx) => (
                    <Card
                        key={idx}
                        style={{
                            backgroundColor: '#f3f4f6',
                            borderColor: '#f3f4f6',
                            flex: 1,
                        }}
                        bodyStyle={{
                            padding: '4px 10px',
                        }}
                    >
                        <Text>{benefit}</Text>
                    </Card>
                ))}
            </div>
        </Modal>
    );
};

export default BenefitsModal;
