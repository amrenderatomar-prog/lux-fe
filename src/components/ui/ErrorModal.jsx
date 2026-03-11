import React from 'react';
import { Modal, Typography, Space } from 'antd';
import { CloseCircleFilled } from '@ant-design/icons';

const { Title, Text } = Typography;

const ErrorModal = ({
    open = false,
    onCancel,
    title = 'Payment Failed',
    description = 'Please try again after sometime',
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
                {icon || <CloseCircleFilled className="text-4xl  text-error" />}
                <Title
                    level={4}
                    className="m-0 !"
                >
                    {title}
                </Title>
                <Text
                    type="secondary"
                    className="!text-red-100"
                >
                    {description} !
                </Text>
            </Space>
        </Modal>
    );
};

export { ErrorModal };
