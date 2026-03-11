import React, { useState } from 'react';
import { Modal, message } from 'antd';
import DownloadIcon from '../../assets/icons/download_icon.svg';
import { useExportShippingRateTemplateMutation, useUploadShippingfileMutation } from '../../pages/ShippingRateManagement/shippingApi';
import { successNotification } from './notifications';

const FileUploadModal = ({
    isOpen,
    fileType = 'Shipping Rates',
    onUpload = () => {},
    templateUrl = '#',
    handleOk = () => {},
    handleCancel = () => {},
    refetch,
}) => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [uploadShippingfile, { isLoading }] = useUploadShippingfileMutation();
    const [downloadTemplate, {isLoading:downloadTemplateLoading}]  = useExportShippingRateTemplateMutation()
    
    const handleDownloadTemplate = async () => {
        try {
           const data = await downloadTemplate().unwrap();
           window.location.href = data?.data?.downloadUrl; // Redirect to the download URL
            // Handle successful download if needed
        } catch (error) {
            console.error('Template download failed', error);
            message.error('Failed to download template. Please try again.');
        }
    };
    const handleFileSelect = (e) => {
        if (e.target.files && e.target.files[0]) {
            setSelectedFile(e.target.files[0]);
        }
    };
    const handleUpload = async () => {
        if (!selectedFile) return;

        const formData = new FormData();
        formData.append('file', selectedFile); // Make sure 'file' matches backend's expected key

        try {
            await uploadShippingfile(formData).unwrap();
            successNotification('File uploaded successfully');
            onUpload(); // Trigger callback if needed
            handleCancel(); // Close modal
            refetch();
        } catch (error) {
            console.error('Upload failed', error);
            message.error('Failed to upload file. Please try again.');
        }
    };

    return (
        <Modal
            title="Upload File"
            open={isOpen}
            onOk={handleOk}
            onCancel={handleCancel}
            footer={null}
            centered
            className="antModal"
        >
            <div className="flex flex-col items-center justify-center border-2 border-dashed border-strokeDarker rounded-lg p-12 mb-6 min-h-[40vh]">
                {selectedFile ? (
                    <div className="text-center">
                        <p className="font-medium text-gray-800">{selectedFile.name}</p>
                        <p className="text-gray-500 text-sm mt-1">
                            {(selectedFile.size / 1024).toFixed(2)} KB
                        </p>
                    </div>
                ) : (
                    <div className="text-center">
                        <div className="flex flex-col items-center justify-center">
                            <h3 className="text-lightGray mb-2 flex items-center border border-stroke text-base p-3 rounded-lg font-normal">
                                {fileType}
                                <span>
                                    <img
                                        src={DownloadIcon}
                                        width={16}
                                        height={16}
                                        className=" rotate-180 ml-2"
                                        alt="download"
                                    />
                                </span>
                            </h3>
                            <label
                                htmlFor="file-upload"
                                className="cursor-pointer"
                            >
                                <input
                                    id="file-upload"
                                    name="file-upload"
                                    type="file"
                                    className="sr-only"
                                    onChange={handleFileSelect}
                                />
                                <span className="text-blue-500 hover:text-blue-600">
                                    Choose a file
                                </span>
                            </label>
                        </div>
                    </div>
                )}
            </div>

            <div className="bg-bg p-4 rounded-lg flex gap-x-10 items-center">
                <div>
                    <p className="mb-2 text-primaryDark font-semibold text-base">Note:</p>
                    <p className="text-lightGray text-xs">
                        You can download the attached template to ensure your data is correctly
                        formatted. When uploading, please make sure that your Excel sheet matches
                        the defined data fields in the product to avoid any errors or discrepancies.
                    </p>
                </div>
                <div className="flex cursor-pointer">
                    <button 
                        onClick={handleDownloadTemplate}
                        disabled={downloadTemplateLoading}
                        className="flex items-center gap-2 text-lightGray text-xs font-normal text-nowrap bg-white border border-stroke p-3 rounded-lg cursor-pointer disabled:opacity-50"
                    >
                        {downloadTemplateLoading ? 'Downloading...' : 'Download Template'}
                        <span>
                            <img
                                src={DownloadIcon}
                                width={40}
                                height={40}
                                alt="download"
                            />
                        </span>
                    </button>
                </div>
            </div>

            <div className="flex justify-end mt-4 bg-transparent p-3">
                <button
                    onClick={handleUpload}
                    disabled={!selectedFile || isLoading}
                    className="bg-primaryDark text-white text-sm font-normal p-3 rounded-lg border"
                >
                    {isLoading ? 'Uploading...' : 'Save'}
                </button>
            </div>
        </Modal>
    );
};

export default FileUploadModal;
