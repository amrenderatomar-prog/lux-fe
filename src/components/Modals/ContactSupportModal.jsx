import React from 'react';
import { Button, Modal, Space, Divider } from 'antd';
import { PhoneOutlined, MailOutlined, ClockCircleOutlined } from '@ant-design/icons';

export function ContactSupportModal({ isModalVisible = false, handleCancel }) {
    return (
        <Modal
            title={<h3 className="text-lg font-semibold text-black m-0">Contact Support</h3>}
            open={isModalVisible}
            onCancel={handleCancel}
            footer={[
                <Button
                    key="close"
                    type="default"
                    onClick={handleCancel}
                >
                    Close
                </Button>,
            ]}
            width={500}
            className="text-black"
        >
            <div className="pt-2 text-sm">
                <p className="mb-4">
                    <span className="font-semibold">Need help?</span> Our support team is here to
                    assist you. You can reach us through any of the following methods:
                </p>

                <div
                    direction="vertical"
                    size="large"
                    className="w-full gap-2"
                >
                    {/* Phone */}
                    <div>
                        <Space align="start">
                            <a className='!text-black hover:underline' href='https://api.whatsapp.com/send?phone=447308699360&text=Hello' target='_blank'>
                                <PhoneOutlined className="text-black text-lg mt-1" />
                                <div>
                                    <p className="font-semibold mb-1">Whatsapp Support</p>
                                    <p className="font-mono select-all">+44 7308699360</p>
                                </div>
                            </a>
                        </Space>
                    </div>

                    <Divider className="my-1" />

                    {/* Email */}
                    <div>
                        <Space align="start">
                            <MailOutlined className="text-black text-lg mt-1" />
                            <div>
                                <p className="font-semibold mb-1">Email Support</p>
                                <p className="font-mono select-all">support@shopandsource.com</p>
                                <p className="text-gray-500 text-xs">
                                    We'll respond within 24 hours
                                </p>
                            </div>
                        </Space>
                    </div>
                </div>
            </div>
        </Modal>
    );
}
