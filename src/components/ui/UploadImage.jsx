import React from 'react';
import { Upload, Typography, Card } from 'antd';
import { UploadOutlined } from '@ant-design/icons';

const { Title } = Typography;

const ImageUploadBox = ({
    title = 'Parcel Image',
    label = 'Photos',
    buttonText = 'Upload Parcel Photo',
    onUpload = () => {},
    multiple = false,
}) => {
    const uploadProps = {
        name: 'file',
        multiple,
        showUploadList: false,
        customRequest: ({ file, onSuccess }) => {
            // Simulate upload
            setTimeout(() => {
                onSuccess('ok');
                onUpload(file); // Trigger callback
            }, 1000);
        },
    };

    return (
        <Card>
            <div style={{ marginBottom: 16 }}>
                <Title level={5}>{label}</Title>
            </div>

            <div
                style={{
                    padding: '50px',
                    textAlign: 'center',
                }}
            >
                <Upload {...uploadProps}>
                    <button
                        style={{
                            padding: '10px 20px',
                            border: '1px solid #d9d9d9',
                            borderRadius: '8px',
                            background: '#fff',
                            cursor: 'pointer',
                        }}
                    >
                        {buttonText} <UploadOutlined />
                    </button>
                </Upload>
            </div>
        </Card>
    );
};

export default ImageUploadBox;
