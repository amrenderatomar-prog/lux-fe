import { Form, Input, InputNumber, Modal, Select } from 'antd';
import { useEffect, useState } from 'react';
import { DeleteOutlined, InfoCircleOutlined, PlusOutlined } from '@ant-design/icons';
import { useGetWarehouseAddressesQuery } from '../../pages/usersPage/feature/userApi';
import {
    useGetAllUsersForDropdownQuery,
    useGetUsersListQuery,
} from '../../pages/userManagement/feature/userManagementApi';
import { useAddParcelMutation } from '../../pages/parcelManagement/feature/parcelApi';
import { errorNotification, successNotification } from './notifications';
import { useSelector } from 'react-redux';
import { useDebounce } from 'use-debounce';
import UserSelectWithInfiniteScroll from '../UserSelectWithInfiniteScroll';

const AddParcelPopup = ({ isModalOpen, handleOk, handleCancel, refetch }) => {
    const { data } = useGetWarehouseAddressesQuery();
    const { userDetails } = useSelector((state) => state.user);
    // Use debounced value in the query
    // const {
    //     data: userDropdownData,
    //     isLoading: isUserDropdownLoading,
    //     isError: isUserDropdownError,

    // } = useGetAllUsersForDropdownQuery();
    const [allUsers, setAllUsers] = useState([]);
    const [form] = Form.useForm();
    const [totalItems, setTotalItems] = useState([
        { itemName: '', declaredValue: '', quantity: '' },
    ]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [addParcel, { isLoading: isParcelLoading, isSuccess, error }] = useAddParcelMutation();
    const handleRefresh = async () => {
        try {
            await refetch(); // manually triggers the query again
        } catch (err) {
            errorNotification('Failed to refetch parcels');
        }
    };

    const handleSubmit = async (values) => {
        try {
            const newCarrier = values?.carrier?.[0];

            const result = await addParcel({ data: { ...values, carrier: newCarrier } }).unwrap();
            // Check if the response indicates success (e.g., HTTP 201 created or a success flag)
            if (result?.message === 'Parcel created successfully') {
                form.resetFields(); // Reset the form fields
                setSelectedUser(null); // Reset selected user
                setTotalItems([
                    {
                        // Reset item list
                        itemName: '',
                        declaredValue: '',
                        quantity: '',
                    },
                ]);
                handleOk();
                successNotification(result?.message);
                handleRefresh();
            }
        } catch (err) {
            console.error('Failed to add parcel:', err);
            errorNotification(err?.data?.message);
        }
    };

    const labelClass = 'text-sm text-lightGray block mb-1';
    const inputReadOnlyClass = 'rounded-md h-[3.125rem] !bg-[#F7F8F8] !font-medium !border-none';

    const handleItemChange = (index, field, value) => {
        setTotalItems((prev) => {
            const updated = [...prev];
            updated[index][field] = value;
            return updated;
        });
    };

    const onFinish = (values) => {
        form.resetFields();
    };

    useEffect(() => {
        if (userDetails?.warehouse?.id) {
            form.setFieldsValue({ warehouseId: userDetails.warehouse.id });
        }
    }, [userDetails, form]);

    return (
        <Modal
            title="Add New Parcel"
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
                initialValues={{
                    warehouseId: userDetails.warehouse?.id,
                }}
                className="text-b2 max-md:text-m2 flex flex-col gap-5"
            >
                <div className="p-6 space-y-6">
                    {/* User & Order Information */}
                    <section>
                        <h3 className="text-sm font-semibold text-primaryDark mb-4">
                            User & Order Information
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <Form.Item
                                label={<span className={labelClass}>User ID</span>}
                                name="userId"
                                rules={[{ required: true, message: 'User ID is required' }]}
                            >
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
                            </Form.Item>

                            <Form.Item
                                label={
                                    <span className={labelClass}>User Name (Auto Generated)</span>
                                }
                            >
                                <Input
                                    disabled
                                    value={selectedUser ? selectedUser?.fullName || 'NA' : ''}
                                    className={inputReadOnlyClass}
                                />
                            </Form.Item>

                            <Form.Item
                                label={<span className={labelClass}>Email (Auto Generated)</span>}
                            >
                                <Input
                                    disabled
                                    value={selectedUser ? selectedUser?.email || 'NA' : ''}
                                    className={inputReadOnlyClass}
                                />
                            </Form.Item>

                            <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6">
                                <Form.Item
                                    label={
                                        <span className={labelClass}>
                                            Phone Number(Auto Generated)
                                        </span>
                                    }
                                >
                                    <Input
                                        disabled
                                        value={
                                            selectedUser ? selectedUser?.phoneNumber || 'NA' : ''
                                        }
                                        className={inputReadOnlyClass}
                                        placeholder="Auto Generated"
                                    />
                                </Form.Item>
                            </div>
                        </div>
                    </section>

                    {/* Warehouse Info */}
                    <section>
                        <h3 className="text-sm font-semibold text-primaryDark mb-4">
                            Warehouse Information
                        </h3>
                        <div className="grid grid-cols-3 gap-4">
                            <Form.Item
                                label={<span className={labelClass}>Select Warehouse</span>}
                                name="warehouseId"
                                rules={[
                                    {
                                        required: true,
                                        message: 'Warehouse is required',
                                    },
                                ]}
                            >
                                <Select
                                    showSearch
                                    placeholder="Select Warehouse"
                                    className="custom-select"
                                    popupClassName="custom-select-dropdown"
                                    disabled={userDetails.warehouse}
                                    defaultValue={userDetails.warehouse?.id} // Just the value, not an object
                                    options={data?.data?.map((item) => ({
                                        value: item?.id,
                                        label: item?.country,
                                    }))}
                                />
                            </Form.Item>
                        </div>
                    </section>

                    {/* Parcel Info */}
                    <section>
                        <h3 className="text-sm font-semibold text-primaryDark mb-4">
                            Parcel Information
                        </h3>
                        <div className="grid grid-cols-2 max-sm:grid-cols-1 gap-4">
                            <Form.Item
                                label={<span className={labelClass}>Store Name</span>}
                                name="storeName"
                                rules={[
                                    {
                                        required: true,
                                        message: 'Store Name is required',
                                    },
                                ]}
                            >
                                <Input
                                    type="text"
                                    placeholder="Which store did you shop from? Eg. Amazon, Walmart..."
                                    className={inputReadOnlyClass}
                                />
                            </Form.Item>

                            <div className="col-span-1 grid grid-cols-2 gap-4">
                                <Form.Item
                                    label={<span className={labelClass}>Tracking Number</span>}
                                    name="trackingNumber"
                                    rules={[
                                        {
                                            required: true,
                                            message: 'Tracking Number is required',
                                        },
                                    ]}
                                >
                                    <Input
                                        type="number"
                                        placeholder="Tracking Number"
                                        className={inputReadOnlyClass}
                                    />
                                </Form.Item>

                                <Form.Item
                                    label={<span className={labelClass}>Carrier (Optional)</span>}
                                    name="carrier"
                                >
                                    <Select
                                        mode="tags"
                                        showSearch
                                        placeholder="Select Carrier"
                                        className="custom-select multiple-select-dropdown"
                                        popupClassName="custom-select-dropdown"
                                        options={[
                                            'Royal Mail',
                                            'Amazon Logistics',
                                            'Evri',
                                            'DHL',
                                            'DPD',
                                            'UPS',
                                            'Yodel',
                                            'Parcelforce Worldwide',
                                            'FedEx',
                                            'APC Overnight',
                                            'USPS',
                                            'OnTrac / LaserShip',
                                            'GLS',
                                            'Lone Star Overnight',
                                            'Better Trucks',
                                            'India Post',
                                            'Blue Dart',
                                            'Delhivery',
                                            'DTDC',
                                            'Ecom Express',
                                            'Ekart Logistics',
                                            'Xpressbees',
                                            'Shadowfax',
                                            'AllcargoGATI',
                                            'Blinkit',
                                            'Zepto',
                                            'Porter',
                                            'instamart',
                                            'wefast',
                                            'SF Express (SF Holding)',
                                            'ZTO Express',
                                            'YTO Express',
                                            'STO Express',
                                            'Yunda Express',
                                            'China Post EMS',
                                            'JD Logistics',
                                            'Cainio (Alibaba)',
                                            'Deppon Express',
                                            'Best Express',
                                            'Hongkong Post',
                                            'SF Express',
                                            'Kerry Express',
                                            'Aramex',
                                            'Lalamove',
                                            'Yamota Transport',
                                            'Sagawa Express',
                                            'Chronopost',
                                            'Colissimo',
                                            'La Poste',
                                            'PostNL',
                                            'InPost',
                                            'Correos',
                                            'bpost',
                                        ].map((v) => ({
                                            value: v,
                                            label: v,
                                        }))}
                                        filterOption={(input, option) =>
                                            (option?.label ?? '')
                                                .toLowerCase()
                                                .includes(input.toLowerCase())
                                        }
                                        tokenSeparators={[',']}
                                        onDeselect={() => {
                                            // Handle deselection
                                            form.setFieldsValue({
                                                carrier: undefined,
                                            });
                                        }}
                                    />
                                </Form.Item>
                            </div>
                        </div>
                    </section>

                    {/* Items in Parcel */}
                    <section>
                        <h3 className="text-sm font-semibold text-primaryDark mb-1">
                            Items in the parcel
                        </h3>
                        <p className="text-xs text-lightGray mb-4">
                            Declare your items now to ensure smooth customs processing later. Some
                            shipments may require a declared value for clearance and duty
                            calculations.
                        </p>

                        {totalItems.map((item, index) => (
                            <div
                                key={index}
                                className="grid grid-cols-2 max-sm:grid-cols-1 gap-4 mb-4"
                            >
                                {/* Left Side: Item Name */}
                                <Form.Item label={<span className={labelClass}>Item Name</span>}>
                                    <Input
                                        value={item.itemName}
                                        onChange={(e) =>
                                            handleItemChange(index, 'itemName', e.target.value)
                                        }
                                        placeholder="ex: Black leather shoes, Size 8"
                                        className={inputReadOnlyClass}
                                    />
                                </Form.Item>

                                {/* Right Side: Declared Value, Quantity, Total, Delete */}
                                <div className="flex flex-wrap gap-4  max-sm:grid max-sm:grid-cols-2 items-center">
                                    <Form.Item
                                        label={
                                            <span className={labelClass}>Declared Value (per)</span>
                                        }
                                        className="flex-2 min-w-[150px]"
                                    >
                                        <Input
                                            type="number"
                                            value={item.declaredValue}
                                            onChange={(e) =>
                                                handleItemChange(
                                                    index,
                                                    'declaredValue',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Enter"
                                            className={inputReadOnlyClass}
                                        />
                                    </Form.Item>

                                    <Form.Item
                                        label={<span className={labelClass}>Quantity</span>}
                                        className="flex-1 min-w-[100px]"
                                    >
                                        <InputNumber
                                            min={0}
                                            value={item.quantity}
                                            onChange={(value) =>
                                                handleItemChange(index, 'quantity', value)
                                            }
                                            placeholder="Enter"
                                            className={inputReadOnlyClass}
                                            controls
                                        />
                                    </Form.Item>

                                    <Form.Item
                                        label={
                                            <span className={labelClass}>
                                                Total Declared Value{' '}
                                                <InfoCircleOutlined className="ml-1" />
                                            </span>
                                        }
                                        className="flex-2 min-w-[150px]"
                                    >
                                        <Input
                                            readOnly
                                            value={
                                                (parseFloat(item.declaredValue) || 0) *
                                                (parseFloat(item.quantity) || 0)
                                            }
                                            placeholder="$0.00"
                                            className={inputReadOnlyClass}
                                        />
                                    </Form.Item>

                                    {/* Delete Button - vertically aligned with others */}
                                    <div className="flex items-center">
                                        <div
                                            className="flex h-fit bg-bg rounded-lg p-4 cursor-pointer mt-1"
                                            onClick={() =>
                                                setTotalItems((prev) =>
                                                    prev.filter((_, i) => i !== index),
                                                )
                                            }
                                        >
                                            <DeleteOutlined className="text-red-600 text-xl" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}

                        <button
                            onClick={() =>
                                setTotalItems((prev) => [
                                    ...prev,
                                    {
                                        itemName: '',
                                        declaredValue: '',
                                        quantity: '',
                                    },
                                ])
                            }
                            type="button"
                            className="border-[1px] flex gap-2 border-stroke rounded-lg p-3 text-sm font-medium cursor-pointer"
                        >
                            Add More Items <PlusOutlined />
                        </button>
                    </section>

                    {/* Submit */}
                    <div className="flex justify-end">
                        <button
                            type="submit"
                            className="bg-primary text-white py-2 px-6 rounded-lg hover:bg-primaryDark transition"
                        >
                            Submit
                        </button>
                    </div>
                </div>
                <div className="flex justify-end border-t-[1px] border-stroke pt-6 gap-2">
                    {/* submit button */}

                    <button
                        type="submit"
                        className="border-[1px] border-stroke rounded-lg flex gap-1 cursor-pointer p-3 text-primaryDark"
                    >
                        Cancel
                    </button>
                    {/* <button type="submit" className='border-[1px] border-stroke rounded-lg flex gap-1 cursor-pointer p-3 text-primaryDark'>
            Save & Add Another
          </button> */}
                    <button
                        type="button"
                        disabled={isParcelLoading}
                        onClick={() => {
                            form.validateFields()
                                .then((values) => {
                                    const payload = {
                                        ...values,
                                        items: totalItems,
                                    };
                                    handleSubmit(payload);
                                })
                                .catch((info) => {
                                    console.log('Validate Failed:', info);
                                });
                        }}
                        className="border-[1px] border-stroke rounded-lg flex gap-1 cursor-pointer p-3 text-white bg-primaryDark"
                    >
                        {isParcelLoading ? 'Saving...' : 'Save Parcel and Notify User'}
                    </button>
                </div>
            </Form>
        </Modal>
    );
};

export default AddParcelPopup;
