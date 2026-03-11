import { Checkbox, Modal } from 'antd';
import React, { useState } from 'react';

const CombineParcelsPopup = ({ isModalOpen, handleOk, handleCancel, loading, selectedCount }) => {
    const [options, setOptions] = useState({
        removeTags: false,
        removeBoxes: false,
        markAsGift: false,
    });

    const handleChange = (key) => (e) => {
        setOptions((prev) => ({ ...prev, [key]: e.target.checked }));
    };

    const handleSubmit = () => {
        handleOk(options);
    };

    return (
        <Modal
            title={
                <div className="flex gap-2 flex-col px-10 max-sm:px-6">
                    <h2 className="font-semibold">
                        Are you sure you want to combine {selectedCount || 0} parcels?
                    </h2>
                    <p className="text-lightGray text-xs font-normal">
                        A new Consolidation ID will be generated, and your selected parcels will be
                        securely packed together.
                    </p>
                </div>
            }
            open={isModalOpen}
            onCancel={handleCancel}
            footer={null}
            centered
            width={600}
            className="combineParcelsModal"
        >
            <div className="bg-bg py-4 px-10 mt-6 max-sm:px-4 max-sm:mt-4">
                <div className="flex flex-col text-xs gap-2">
                    <h3 className="font-semibold">Additional Requests</h3>
                    <p className="font-normal text-lightGray">
                        Add any special instructions for this parcel consolidation
                    </p>
                </div>
                <div className="my-4 flex flex-col gap-2">
                    <div className="flex justify-between">
                        <h5 className="text-xs font-medium">Remove all tags</h5>
                        <Checkbox
                            className="custom-checkbox"
                            checked={options.removeTags}
                            onChange={handleChange('removeTags')}
                        />
                    </div>
                    <div className="flex justify-between">
                        <h5 className="text-xs font-medium">Remove Boxes</h5>
                        <Checkbox
                            className="custom-checkbox"
                            checked={options.removeBoxes}
                            onChange={handleChange('removeBoxes')}
                        />
                    </div>
                    <div className="flex justify-between">
                        <h5 className="text-xs font-medium">Mark As Gift</h5>
                        <Checkbox
                            className="custom-checkbox"
                            checked={options.markAsGift}
                            onChange={handleChange('markAsGift')}
                        />
                    </div>
                </div>
            </div>
            <div className="flex justify-end pt-6 max-sm:pt-4 px-10 max-sm:px-4 gap-2 font-normal text-sm">
                <button
                    disabled={loading}
                    onClick={handleCancel}
                    className="border-[1px] border-stroke rounded-lg p-3 cursor-pointer"
                >
                    Cancel
                </button>
                <button
                    disabled={loading}
                    onClick={handleSubmit}
                    className="rounded-lg p-3 cursor-pointer bg-primaryDark text-white max-sm:w-full"
                >
                    {loading ? 'Combining...' : 'Yes, Request Parcel Consolidation'}
                </button>
            </div>
        </Modal>
    );
};

export default CombineParcelsPopup;
