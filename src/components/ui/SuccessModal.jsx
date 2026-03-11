import React from 'react';
import { Modal, Typography, Space } from 'antd';
import { CheckCircleFilled } from '@ant-design/icons';

const { Title, Text } = Typography;

const SuccessModal = ({
    open,
    onCancel,
    title = 'Payment Successful!',
    description = 'Redirecting you to the dashboard...',
    icon,
    ...modalProps
}) => {
    return (
        <Modal
            open={open}
            onCancel={onCancel}
            footer={null}
            centered
            width={400}
            {...modalProps}
        >
            <Space
                direction="vertical"
                align="center"
                className="w-full min-h-[200px] justify-center"
            >
                {icon || <CheckCircleFilled className="text-3xl text-success" />}
                <Title
                    level={4}
                    className="m-0"
                >
                    {title}
                </Title>
                <Text type="secondary">{description}</Text>
            </Space>
        </Modal>
    );
};

export { SuccessModal };
