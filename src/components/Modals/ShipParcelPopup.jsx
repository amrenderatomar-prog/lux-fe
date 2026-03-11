import { Checkbox, Modal } from 'antd';
import React from 'react';

const ShipParcelPopup = ({ isModalOpen, handleOk, handleCancel, setCombineParcels, onCombine }) => {
    return (
        <Modal
            title=<div className="flex gap-2 flex-col">
                <h2 className="font-semibold">How Would You Like to Ship Your Parcel?</h2>
                <p className="text-lightGray text-xs font-normal">
                    Choose whether to ship your parcel individually or combine multiple parcels into
                    one shipment. Consolidating parcels can help reduce shipping costs and
                    streamline delivery.
                </p>
            </div>
            open={isModalOpen}
            onOk={handleOk}
            onCancel={handleCancel}
            footer={null}
            centered
            width={600}
        >
            <div className="flex mt-6 gap-2 font-normal text-sm">
                <button
                    onClick={() => {
                        setCombineParcels(true);
                        // handleCancel();
                        onCombine();
                    }}
                    className="border-[1px] border-stroke rounded-lg p-3 cursor-pointer w-1/2"
                >
                    Combine Parcels
                </button>
                <button
                    onClick={handleOk}
                    className="rounded-lg p-3 cursor-pointer bg-primaryDark text-white w-1/2"
                >
                    Ship individually
                </button>
            </div>
        </Modal>
    );
};

export default ShipParcelPopup;
