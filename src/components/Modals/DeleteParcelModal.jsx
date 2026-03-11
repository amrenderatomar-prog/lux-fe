import { Checkbox, Modal } from 'antd';
import React from 'react';

const DeleteParcelModal = ({ isModalOpen, handleOk, handleCancel }) => {
    return (
        <Modal
            title=<div className="flex gap-2 flex-col">
                <h2 className="font-semibold">
                    {/* Are you sure you want to delete the incoming parcel? */}
                    Are you sure you want to delete the delivered parcel?
                </h2>
                <p className="text-lightGray text-xs font-normal">
                    Are you sure you want to delete this parcel? If you proceed, you'll have to add
                    the parcel again.
                </p>
            </div>
            open={isModalOpen}
            onOk={handleOk}
            onCancel={handleCancel}
            footer={null}
            centered
            width={600}
            closeIcon={null}
        >
            <div className="flex mt-6 gap-2 font-normal text-sm">
                <button
                    onClick={handleCancel}
                    className="border-[1px] border-stroke rounded-lg p-3 cursor-pointer w-1/2"
                >
                    No, Cancel
                </button>
                <button
                    onClick={handleOk}
                    className="rounded-lg p-3 cursor-pointer bg-primaryDark text-white w-1/2"
                >
                    Yes, Delete Parcel
                </button>
            </div>
        </Modal>
    );
};

export default DeleteParcelModal;
