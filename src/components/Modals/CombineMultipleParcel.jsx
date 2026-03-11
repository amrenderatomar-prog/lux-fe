import { Form, Modal, Select } from 'antd';
import { useState } from 'react';
import ParcelTable from './ParcelTable';
import { useGetUsersListQuery } from '../../pages/userManagement/feature/userManagementApi';
import { useGetWarehouseAddressesQuery } from '../../pages/usersPage/feature/userApi';
import {
    useAdminCombineParcelsPostMutation,
    useGetCombineParcelListQuery,
} from '../../pages/parcelManagement/feature/parcelApi';
import { errorNotification, successNotification } from './notifications';
import UserSelectWithInfiniteScroll from '../UserSelectWithInfiniteScroll';

const CombineMultipleParcelPopup = ({ isModalOpen, handleOk, handleCancel }) => {
    const [form] = Form.useForm();
    const [selectedUser, setSelectedUser] = useState(null);
    const [allUsers, setAllUsers] = useState([]);
    const [selectedKeys, setSelectedKeys] = useState([]);
    const [parcelData, setParcelData] = useState([]); // Store parcel data for validation
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const {
        data: userList,
        isLoading,
        isError,
    } = useGetUsersListQuery({
        page: currentPage,
        limit: pageSize,
        // search: debouncedSearch,
    });

    const onFinish = (values) => {
        // handleSubmit(values, form.resetFields, setLoading);
    };

    const [
        combineParcelsPost,
        { data, error: CombineParcelsError, isLoading: isCombineParcelsLoading, isSuccess },
    ] = useAdminCombineParcelsPostMutation();
    const handleCombine = async () => {
        try {
            // FRONTEND VALIDATION: Check if any selected parcels are not "At Warehouse"
            const selectedParcels = parcelData.filter(parcel => selectedKeys.includes(parcel.id));
            const parcelsNotAtWarehouse = selectedParcels.filter(
                parcel => parcel.status?.toLowerCase() !== 'at warehouse'
            );
            
            if (parcelsNotAtWarehouse.length > 0) {
                const invalidParcelIds = parcelsNotAtWarehouse.map(p => p.parcelId || p.id).join(', ');
                errorNotification(
                    `Cannot combine parcels. Only parcels with "At Warehouse" status can be combined. Invalid parcels: ${invalidParcelIds}`
                );
                return;
            }

            // FRONTEND VALIDATION: Minimum 2 parcels required
            if (selectedKeys.length < 2) {
                errorNotification('Please select at least 2 parcels to combine');
                return;
            }

            const payload = {
                parcelIds: selectedKeys,
                userId: selectedUser?.id,
            };

            const response = await combineParcelsPost(payload).unwrap();
            if (response?.message === 'Parcels combined successfully') {
                setSelectedKeys([]);
                successNotification(response?.message);
                handleCancel();
            }
        } catch (err) {
            errorNotification(err?.data?.message || 'An error occurred while combining parcels.');
        }
    };

    return (
        <Modal
            title="Combine Multiple Parcel"
            open={isModalOpen}
            onOk={handleOk}
            onCancel={handleCancel}
            footer={null}
            centered
            className="antModal"
        >
            <Form
                form={form}
                layout="vertical"
                onFinish={onFinish}
                className="text-b2 max-md:text-m2 flex flex-col gap-5"
            >
                <div className="p-6 space-y-6">
                    {/* User & Order Information */}
                    <div>
                        <h3 className="text-sm font-semibold text-primaryDark mb-4">
                            User Information
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div>
                                <label className="text-sm text-lightGray block mb-1">User ID</label>
                                <div className="relative">

                                    <UserSelectWithInfiniteScroll
                                        value={form.getFieldValue('userId')}
                                        onChange={(id) => {
                                            form.setFieldsValue({ userId: id });
                                            // // Optional: Find selected user from the infinite scroll list if cached
                                            const user = allUsers.find((user) => user.id === id);
                                            setSelectedUser(user || null);
                                        }}
                                        sendAllUsersToParent={setAllUsers}
                                        className="custom-select"
                                        popupClassName="custom-select-dropdown"
                                        placeholder="Select User ID"
                                        showSearch
                                        filterOption={false}
                                    />
                                    <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                                        {/* <ChevronDown className="h-4 w-4 opacity-50" /> */}
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label className="text-sm text-lightGray block mb-1">
                                    User Name (Auto Generated)
                                </label>
                                <input
                                    disabled
                                    defaultValue="Isabella Lee"
                                    className="bg-bg p-4 rounded-lg w-full outline-none"
                                    value={selectedUser?.fullName || ''}
                                />
                            </div>
                            <div>
                                <label className="text-sm text-lightGray block mb-1">
                                    Email (Auto Generated)
                                </label>
                                <input
                                    disabled
                                    defaultValue="isabellalee@gmail.com"
                                    className="bg-bg p-4 rounded-lg w-full outline-none"
                                    value={selectedUser?.email || ''}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Packages */}
                    <div>
                        <h3 className="text-sm font-semibold text-primaryDark mb-4">Packages</h3>
                        <ParcelTable
                            selectedUser={selectedUser}
                            selectedKeys={selectedKeys}
                            setSelectedKeys={setSelectedKeys}
                            onDataLoad={setParcelData}
                        />
                    </div>
                </div>

                <div className="flex justify-end border-t-[1px] border-stroke pt-6 gap-2">
                    {/* submit button */}

                    <button
                        type="submit"
                        onClick={handleCancel}
                        className="border-[1px] border-stroke rounded-lg flex gap-1 cursor-pointer p-3 text-primaryDark"
                    >
                        Cancel
                    </button>
                    {/* <button type="submit" className='border-[1px] border-stroke rounded-lg flex gap-1 cursor-pointer p-3 text-primaryDark'>
            Save & Add Another
          </button> */}
                    <button
                        disabled={selectedKeys?.length < 2}
                        onClick={handleCombine}
                        className="border-[1px] border-stroke rounded-lg flex gap-1 cursor-pointer p-3 text-white bg-primaryDark"
                    >
                        Combine Parcels
                    </button>
                </div>
            </Form>
        </Modal>
    );
};

export default CombineMultipleParcelPopup;
