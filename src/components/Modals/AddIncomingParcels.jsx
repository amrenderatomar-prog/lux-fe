import { Form, Input, Modal, Select, Tooltip, Flex, Checkbox, InputNumber, Space } from 'antd';
import { DeleteOutlined, InfoCircleOutlined, PlusOutlined } from '@ant-design/icons';
import { useGetWarehouseAddressesQuery } from '../../pages/usersPage/feature/userApi';
import { useEffect, useState, useRef } from 'react';
import { errorNotification, successNotification } from '../Modals/notifications';
import { useParcelsMutation } from '../../pages/MyParcels/feature/myParcelsApi';
import DetailIcon from '../../assets/icons/details.svg';
import { Button, Typography } from '../common';
import { useSelector } from 'react-redux';

const AddIncomingParcels = ({
    isModalOpen,
    handleCancel,
    parcelData,
    isIncoming,
    disableList = false,
}) => {
    const { userDetails } = useSelector((state) => state.user);
    const [isCarrierOpen, setIsCarrierOpen] = useState(false);
    const isUserFromIndia = userDetails.phoneCode === '+91';
    const { data, error, isLoading } = useGetWarehouseAddressesQuery();
    const [parcelApi, { isLoading: isParcelAdding }] = useParcelsMutation();
    const [form] = Form.useForm();
    const [totalItems, setTotalItems] = useState([]);
    const [currencySymbol, setCurrencySymbol] = useState(null);

    // Dynamic carrier options state
    const [carrierOptions, setCarrierOptions] = useState([
        { value: 'Carriers', label: 'Carriers' },
        { value: 'Royal Mail', label: 'Royal Mail' },
        { value: 'Amazon Logistics', label: 'Amazon Logistics' },
        { value: 'Evri', label: 'Evri' },
        { value: 'DHL', label: 'DHL' },
        { value: 'DPD', label: 'DPD' },
        { value: 'UPS', label: 'UPS' },
        { value: 'Yodel', label: 'Yodel' },
        { value: 'Parcelforce Worldwide', label: 'Parcelforce Worldwide' },
        { value: 'FedEx', label: 'FedEx' },
        { value: 'APC Overnight', label: 'APC Overnight' },
        { value: 'USPS', label: 'USPS' },
        { value: 'OnTrac / LaserShip', label: 'OnTrac / LaserShip' },
        { value: 'GLS', label: 'GLS' },
        { value: 'Lone Star Overnight', label: 'Lone Star Overnight' },
        { value: 'Better Trucks', label: 'Better Trucks' },
        { value: 'India Post', label: 'India Post' },
        { value: 'Blue Dart', label: 'Blue Dart' },
        { value: 'Delhivery', label: 'Delhivery' },
        { value: 'DTDC', label: 'DTDC' },
        { value: 'Ecom Express', label: 'Ecom Express' },
        { value: 'Ekart Logistics', label: 'Ekart Logistics' },
        { value: 'Xpressbees', label: 'Xpressbees' },
        { value: 'Shadowfax', label: 'Shadowfax' },
        { value: 'AllcargoGATI', label: 'AllcargoGATI' },
        { value: 'Blinkit', label: 'Blinkit' },
        { value: 'Zepto', label: 'Zepto' },
        { value: 'Porter', label: 'Porter' },
        { value: 'instamart', label: 'instamart' },
        { value: 'wefast', label: 'wefast' },
        { value: 'SF Express (SF Holding)', label: 'SF Express (SF Holding)' },
        { value: 'ZTO Express', label: 'ZTO Express' },
        { value: 'YTO Express', label: 'YTO Express' },
        { value: 'STO Express', label: 'STO Express' },
        { value: 'Yunda Express', label: 'Yunda Express' },
        { value: 'China Post EMS', label: 'China Post EMS' },
        { value: 'JD Logistics', label: 'JD Logistics' },
        { value: 'Cainio (Alibaba)', label: 'Cainio (Alibaba)' },
        { value: 'Deppon Express', label: 'Deppon Express' },
        { value: 'Best Express', label: 'Best Express' },
        { value: 'Hongkong Post', label: 'Hongkong Post' },
        { value: 'SF Express', label: 'SF Express' },
        { value: 'Kerry Express', label: 'Kerry Express' },
        { value: 'Aramex', label: 'Aramex' },
        { value: 'Lalamove', label: 'Lalamove' },
        { value: 'Yamota Transport', label: 'Yamota Transport' },
        { value: 'Sagawa Express', label: 'Sagawa Express' },
        { value: 'Chronopost', label: 'Chronopost' },
        { value: 'Colissimo', label: 'Colissimo' },
        { value: 'La Poste', label: 'La Poste' },
        { value: 'PostNL', label: 'PostNL' },
        { value: 'InPost', label: 'InPost' },
        { value: 'Correos', label: 'Correos' },
        { value: 'bpost', label: 'bpost' },
    ]);

    const labelClass = 'text-xs text-lightGray';
    const inputClass = '!bg-bg !text-primaryDark !border-none !font-medium';

    const onFinish = async (values) => {
        const dataValues = parcelData?.id
            ? (({ warehouseId, trackingNumber, ...rest }) => rest)(values)
            : values;
        try {
            const payload = {
                data: {
                    ...dataValues,
                    ...(parcelData?.id
                        ? {}
                        : {
                              items:
                                  values.items?.map((item) => ({
                                      itemName: item.itemName,
                                      declaredValue: Number(item.declaredValue || 0),
                                      quantity: Number(item.quantity || 1),
                                      currencyType: currencySymbol === '$' ? 'USD' : 'INR',
                                  })) || [],
                          }),
                },
                params: {
                    id: parcelData?.id,
                },
            };

            const response = await parcelApi(payload).unwrap();
            handleCancel();
            successNotification(response?.message);
            form.resetFields();
        } catch (err) {
            const errorMsg =
                err?.data?.message || // RTK Query structured error
                err?.message || // JavaScript error
                'Something went wrong';
            errorNotification(errorMsg);
        }
    };

    const handleCarrierChange = (value) => {
        // Handle array of values (tags mode returns array)
        const selectedValue = Array.isArray(value) ? value[0] : value;

        // Only trim leading whitespace, preserve spaces within and after text
        const leadingTrimmedValue = selectedValue ? selectedValue.replace(/^\s+/, '') : '';

        // Don't allow empty values or values that start with whitespace
        if (!leadingTrimmedValue) {
            form.setFieldsValue({ carrier: undefined });
            return;
        }

        // Update form field with leading-trimmed value
        form.setFieldsValue({
            carrier: leadingTrimmedValue,
        });

        // Add new carrier to options if it's custom and doesn't exist
        const existingOption = carrierOptions.find(
            (option) => option.value.toLowerCase() === leadingTrimmedValue.toLowerCase(),
        );

        if (!existingOption) {
            setCarrierOptions((prev) => [
                ...prev,
                {
                    value: leadingTrimmedValue,
                    label: leadingTrimmedValue,
                },
            ]);
        }
    };

    // updating items data
    useEffect(() => {
        if (parcelData?.customs?.length > 0) {
            console.log('parcelData?.customs', parcelData?.customs);
            // Map customs data and ensure proper structure
            const mappedItems = parcelData.customs.map((item, index) => ({
                itemName: item.itemName || '',
                declaredValue: item.declaredValue || '',
                quantity: item.quantity || 1,
                key: index + 1,
            }));
            setTotalItems(mappedItems);
        } else {
            // Default item for new parcels
            setTotalItems([
                {
                    itemName: '',
                    declaredValue: '',
                    quantity: 1,
                    key: 1,
                },
            ]);
        }
    }, [parcelData]);

    // updating form data
    // useEffect(() => {
    //     if (parcelData) {
    //         form.setFieldsValue({
    //             warehouseId: parcelData?.warehouse?.id,
    //             parcelName: parcelData?.parcelName,
    //             trackingNumber: parcelData?.trackingNumber,
    //             carrier: parcelData?.carrier,
    //             storeName: parcelData?.storeName,
    //             itemName: parcelData?.itemName
    //         });
    //     }
    // }, [parcelData, form]);

    useEffect(() => {
        if (parcelData) {
            // Prepare items data for form
            const itemsData =
                parcelData?.customs?.length > 0
                    ? parcelData.customs.map((item) => ({
                          itemName: item.itemName || '',
                          declaredValue: item.declaredValue || '',
                          quantity: item.quantity || 1,
                      }))
                    : [{ itemName: '', declaredValue: '', quantity: 1 }];

            form.setFieldsValue({
                warehouseId: parcelData?.warehouse?.id,
                parcelName: parcelData?.parcelName,
                trackingNumber: parcelData?.trackingNumber,
                carrier: parcelData?.carrier,
                storeName: parcelData?.storeName,
                itemName: parcelData?.itemName,
                items: itemsData, // Add items data to form
            });

            // Set country for currency symbol
            if (parcelData?.warehouse?.id) {
                const selected = data?.data?.find((item) => item?.id === parcelData?.warehouse?.id);
                setCurrencySymbol(selected?.country);
            }
        }
    }, [parcelData, data, form]);

    useEffect(() => {
        const warehouseId = form.getFieldValue('warehouseId');
        const selectedWarehouse = data?.data?.find((item) => item.id === warehouseId);

        if (selectedWarehouse) {
            if (selectedWarehouse.country?.toLowerCase() === 'india') {
                setCurrencySymbol('INR');
            } else {
                setCurrencySymbol('$');
            }
        } else {
            setCurrencySymbol(null);
        }
    }, [form.getFieldValue('warehouseId'), data]);

    useEffect(() => {
        const modalBody = document.querySelector('.antModal .ant-modal-body');
        if (!modalBody) return;

        const stopScroll = (e) => e.stopPropagation();
        modalBody.addEventListener('touchmove', stopScroll, { passive: false });

        return () => {
            modalBody.removeEventListener('touchmove', stopScroll);
        };
    }, [isModalOpen]);

    const text = (
        <span>
            If you ordered from quick commerce apps like Blinkit or Zepto, please add the Order ID
            to help us identify your package faster.
        </span>
    );
    const total_value_text = (
        <span>Your Custom duty amount will depend on the value declared here.</span>
    );

    const onChange = (e) => {
        console.log(`checked = ${e.target.checked}`);
    };

    const inputRef = useRef(null);
    console.log(totalItems, 'totalItems');

    const onClickSaveParcel = () => {};

    // Add new item to form and totalItems state
    const addNewItem = () => {
        const currentItems = form.getFieldValue('items') || [];
        const newItems = [...currentItems, { itemName: '', declaredValue: '', quantity: 1 }];

        form.setFieldsValue({ items: newItems });

        setTotalItems((prev) => [
            ...prev,
            {
                itemName: '',
                declaredValue: '',
                quantity: 1,
                key: prev.length + 1,
            },
        ]);
    };

    // Delete item from form and totalItems state
    const deleteItem = (indexToDelete) => {
        if (totalItems.length <= 1) return; // Prevent deleting last item

        const currentItems = form.getFieldValue('items') || [];
        const filteredItems = currentItems.filter((_, index) => index !== indexToDelete);

        form.setFieldsValue({ items: filteredItems });

        setTotalItems((prev) => prev.filter((_, i) => i !== indexToDelete));
    };

    return (
        <Modal
            title={`${parcelData?.id ? 'Edit' : 'Add New'} Incoming Parcel`}
            open={isModalOpen}
            onCancel={handleCancel}
            footer={null}
            centered
            className="antModal "
            zIndex={2001}
            bodyStyle={{ maxHeight: '80vh', overflowY: 'auto' }}
        >
            <div className="flex flex-col">
                {/* Make modal content tall enough */}
                <div className="flex-1">
                    <Form
                        form={form}
                        layout="vertical"
                        onFinish={onFinish}
                        className="text-b2  max-md:text-m2 flex flex-col gap-5"
                        requiredMark={false}
                        initialValues={{
                            warehouseId: parcelData?.warehouse?.id,
                            parcelName: parcelData?.parcelName,
                            trackingNumber: parcelData?.trackingNumber,
                            carrier: parcelData?.carrier,
                            storeName: parcelData?.storeName,
                            itemName: parcelData?.itemName,
                        }}
                    >
                        <div className="p-1 max-sm:p-4  space-y-6 max-sm:space-y-4">
                            <div>
                                <h3 className="text-sm font-semibold text-primaryDark mb-4">
                                    Warehouse Information
                                </h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="col-span-1 max-sm:col-span-2">
                                        <Form.Item
                                            label={
                                                <span className={labelClass}>Select Warehouse</span>
                                            }
                                            name="warehouseId"
                                            rules={[
                                                {
                                                    required: true,
                                                    message: 'Warehouse is required',
                                                },
                                            ]}
                                        >
                                            {/* <Select
                                        disabled={parcelData?.warehouse?.id}
                                        placeholder="Select Warehouse"
                                        className="custom-select"
                                        popupClassName="custom-select-dropdown"
                                        options={data?.data?.map((item) => ({
                                            value: item?.id,
                                            label: item?.country
                                        }))}
                                    /> */}
                                            <Select
                                                disabled={parcelData?.warehouse?.id}
                                                placeholder="Select Warehouse"
                                                className="custom-select"
                                                popupClassName="custom-select-dropdown"
                                                options={data?.data?.map((item) => ({
                                                    value: item?.id,
                                                    label: item?.country,
                                                }))}
                                                onChange={(value) => {
                                                    form.setFieldsValue({
                                                        warehouseId: value,
                                                    });
                                                    const selected = data?.data?.find(
                                                        (item) => item?.id === value,
                                                    );
                                                    setCurrencySymbol(selected?.country);
                                                }}
                                            />
                                        </Form.Item>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h3 className="text-sm font-semibold text-primaryDark mb-4">
                                    Parcel Information
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {/* <div className="col-span-1">
                                <Form.Item
                                    label={<span className={labelClass}>Parcel Name</span>}
                                    name="parcelName"
                                    rules={[{ required: true, message: "Parcel Name is required" }]}
                                >
                                    <Input rootClassName="rounded-md h-[3.125rem]"
                                        placeholder='Parcel or Product Name'
                                        className={inputClass} />
                                </Form.Item>
                            </div> */}
                                    <div className="col-span-1">
                                        <Form.Item
                                            label={<span className={labelClass}>Store Name</span>}
                                            name="storeName"
                                            rules={[
                                                {
                                                    required: true,
                                                    message: 'Store Name is required',
                                                },
                                                {
                                                    pattern: /^\S.*$/,
                                                    message:
                                                        'Store Name cannot start with whitespace',
                                                },
                                            ]}
                                            normalize={(value) => {
                                                if (!value) return value;
                                                // Only trim leading whitespace and capitalize first letter
                                                const leadingTrimmed = value.replace(/^\s+/, '');
                                                return leadingTrimmed.length > 0
                                                    ? leadingTrimmed.charAt(0).toUpperCase() +
                                                          leadingTrimmed.slice(1)
                                                    : '';
                                            }}
                                        >
                                            <Input
                                                disabled={
                                                    parcelData?.status === 'At Warehouse' ||
                                                    parcelData?.status === 'Delivered' ||
                                                    parcelData?.status === 'Out for Delivery' ||
                                                    disableList
                                                }
                                                rootClassName="rounded-md h-[3.125rem]"
                                                placeholder="Which store did you shop form? Eg. Amazon, Walmart..."
                                                className={inputClass}
                                            />
                                        </Form.Item>
                                    </div>
                                    <div className="col-span-1 grid grid-cols-2 max-xs:grid-cols-1 gap-4 max-xs:gap-1">
                                        <div className="col-span-1">
                                            <Form.Item
                                                label={
                                                    <div className="flex items-center gap-2">
                                                        <span className={labelClass}>
                                                            Tracking Number
                                                        </span>
                                                        <Tooltip
                                                            placement="rightTop"
                                                            title="Use order ID if tracking number is not available"
                                                            overlayInnerStyle={{
                                                                backgroundColor: '#F2F3F3',
                                                                color: '#000',
                                                                borderRadius: '6px',
                                                                maxWidth: '400px',
                                                                whiteSpace: 'normal',
                                                            }}
                                                            overlayStyle={{
                                                                zIndex: 9999,
                                                            }}
                                                        >
                                                            <img
                                                                src={DetailIcon}
                                                                alt="Details"
                                                                className="w-3 h-3 cursor-pointer"
                                                            />
                                                        </Tooltip>
                                                    </div>
                                                }
                                                name="trackingNumber"
                                                rules={[
                                                    {
                                                        required: true,
                                                        message:
                                                            'Please enter tracking/order number',
                                                    },
                                                    {
                                                        pattern: /^\S.*$/,
                                                        message:
                                                            'Tracking number cannot start with whitespace',
                                                    },
                                                ]}
                                                normalize={(value) => value?.replace(/^\s+/, '')}
                                            >
                                                <Input
                                                    disabled={
                                                        parcelData?.status === 'At Warehouse' ||
                                                        parcelData?.status === 'Delivered' ||
                                                        parcelData?.status === 'Out for Delivery' ||
                                                        disableList
                                                    }
                                                    rootClassName="rounded-md h-[3.125rem]"
                                                    className={inputClass}
                                                    placeholder="Enter the parcel tracking number"
                                                />
                                            </Form.Item>
                                        </div>
                                        <div className="col-span-1">
                                            <Form.Item
                                                label={
                                                    <span className={labelClass}>
                                                        Carrier (Optional)
                                                    </span>
                                                }
                                                name="carrier"
                                            >
                                                <Select
                                                    mode="tags"
                                                    showSearch
                                                    placeholder="Select or type carrier name"
                                                    disabled={
                                                        parcelData?.status === 'At Warehouse' ||
                                                        parcelData?.status === 'Delivered' ||
                                                        parcelData?.status === 'Out for Delivery' ||
                                                        disableList
                                                    }
                                                    className="custom-select multiple-select-dropdown"
                                                    popupClassName="custom-select-dropdown"
                                                    filterOption={(input, option) =>
                                                        (option?.label ?? '')
                                                            .toLowerCase()
                                                            .includes(input.toLowerCase())
                                                    }
                                                    tokenSeparators={[',']}
                                                    maxCount={1}
                                                    options={carrierOptions}
                                                    open={isCarrierOpen}
                                                    onDropdownVisibleChange={(open) =>
                                                        setIsCarrierOpen(open)
                                                    }
                                                    onChange={(value) => {
                                                        handleCarrierChange(value);
                                                        setIsCarrierOpen(false); // select hote hi dropdown band
                                                    }}
                                                    onDeselect={() => {
                                                        form.setFieldsValue({
                                                            carrier: undefined,
                                                        });
                                                    }}
                                                />
                                            </Form.Item>
                                        </div>
                                    </div>
                                    {/* <div className="col-span-1">
                                <Form.Item
                                    label={<span className={labelClass}>Store Name</span>}
                                    name="storeName"
                                    rules={[{ required: true, message: "Store Name is required" }]}
                                >
                                    <Input rootClassName="rounded-md h-[3.125rem]"
                                        placeholder='Which store did you shop form? Eg. Amazon, Walmart...'
                                        className={inputClass} />
                                </Form.Item>
                            </div> */}
                                </div>
                            </div>

                            <div className="">
                                <h3 className="text-sm font-semibold text-primaryDark mb-1">
                                    Items in the parcel
                                </h3>

                                <Typography
                                    type="b3"
                                    className="mb-4"
                                >
                                    Please describe your items below. You may leave the value field
                                    blank--our team will assess it to help ensure smoother custom
                                    clearance.
                                </Typography>
                                <div className="flex flex-col flex-wrap gap-4">
                                    {totalItems?.map((item, index) => {
                                        return (
                                            <div
                                                key={item.key}
                                                className="flex flex-col"
                                            >
                                                <Form.Item
                                                    name={['items', index, 'itemName']}
                                                    label={
                                                        <span className={labelClass}>
                                                            Item Name
                                                        </span>
                                                    }
                                                    className="col-span-1"
                                                    rules={[
                                                        {
                                                            required: true,
                                                            message: 'Item Name is required',
                                                        },
                                                        {
                                                            pattern: /^\S.*$/,
                                                            message:
                                                                'Item Name cannot start with whitespace',
                                                        },
                                                    ]}
                                                    normalize={(value) => {
                                                        if (!value) return value;
                                                        // Only trim leading whitespace and capitalize first letter
                                                        const leadingTrimmed = value.replace(
                                                            /^\s+/,
                                                            '',
                                                        );
                                                        return leadingTrimmed.length > 0
                                                            ? leadingTrimmed
                                                                  .charAt(0)
                                                                  .toUpperCase() +
                                                                  leadingTrimmed.slice(1)
                                                            : '';
                                                    }}
                                                >
                                                    <Input
                                                        placeholder="Enter"
                                                        rootClassName="rounded-md h-[3.125rem]"
                                                        className={`${inputClass} !w-full sm:!w-[39vw]`}
                                                        disabled={disableList}
                                                    />
                                                </Form.Item>

                                                {/* Declared Value + Quantity + Total + Delete */}
                                                <div className="col-span-1 flex flex-col sm:flex-row gap-4 justify-between">
                                                    {/* Quantity */}
                                                    <Form.Item
                                                        name={['items', index, 'quantity']}
                                                        label={
                                                            <span className={labelClass}>
                                                                Quantity
                                                            </span>
                                                        }
                                                        rules={[
                                                            {
                                                                required: true,
                                                                message: 'Quantity is required',
                                                            },
                                                        ]}
                                                        initialValue={1}
                                                    >
                                                        <InputNumber
                                                            min={1}
                                                            defaultValue={1}
                                                            disabled={
                                                                parcelData?.status ===
                                                                    'Delivered' ||
                                                                parcelData?.status ===
                                                                    'Out for Delivery' ||
                                                                disableList
                                                            }
                                                            className={`!h-[3rem] !text-center !w-full sm:!w-[24vh] !flex !items-center ${inputClass}`}
                                                            placeholder="Qty"
                                                            controls
                                                            type="number"
                                                        />
                                                    </Form.Item>
                                                    {/* Declared Value */}
                                                    <Form.Item
                                                        name={['items', index, 'declaredValue']}
                                                        label={
                                                            <span
                                                                className={`${labelClass} flex items-center gap-1`}
                                                            >
                                                                Declared Value
                                                                {currencySymbol && (
                                                                    <>
                                                                        {' '}
                                                                        in{' '}
                                                                        <Typography
                                                                            variant="span"
                                                                            type="b3"
                                                                            className="!font-[800]"
                                                                        >
                                                                            {currencySymbol ===
                                                                            'INR'
                                                                                ? '₹'
                                                                                : '$'}
                                                                        </Typography>{' '}
                                                                    </>
                                                                )}
                                                                (per piece)
                                                            </span>
                                                        }
                                                        normalize={(value) => {
                                                            if (!value) return value;
                                                            // Only trim leading whitespace and allow only digits
                                                            return value
                                                                .replace(/^\s+/, '')
                                                                .replace(/[^0-9]/g, '');
                                                        }}
                                                    >
                                                        <Input
                                                            disabled={
                                                                parcelData?.status ===
                                                                    'Delivered' ||
                                                                parcelData?.status ===
                                                                    'Out for Delivery' ||
                                                                disableList
                                                            }
                                                            type="number"
                                                            rootClassName="rounded-md h-[3.125rem]"
                                                            placeholder="Optional"
                                                            className={inputClass}
                                                        />
                                                    </Form.Item>

                                                    {/* Total Declared Value */}
                                                    <Form.Item
                                                        shouldUpdate={(
                                                            prevValues,
                                                            currentValues,
                                                        ) => {
                                                            const prevDeclared =
                                                                prevValues?.items?.[index]
                                                                    ?.declaredValue;
                                                            const currentDeclared =
                                                                currentValues?.items?.[index]
                                                                    ?.declaredValue;
                                                            const prevQuantity =
                                                                prevValues?.items?.[index]
                                                                    ?.quantity;
                                                            const currentQuantity =
                                                                currentValues?.items?.[index]
                                                                    ?.quantity;
                                                            return (
                                                                prevDeclared !== currentDeclared ||
                                                                prevQuantity !== currentQuantity
                                                            );
                                                        }}
                                                        label={
                                                            <div className="flex items-center gap-2 ">
                                                                <span className={labelClass}>
                                                                    {' '}
                                                                    Total Declared Value{' '}
                                                                    {currencySymbol && (
                                                                        <>
                                                                            {' '}
                                                                            in{' '}
                                                                            <Typography
                                                                                variant="span"
                                                                                type="b3"
                                                                                className="!font-[800]"
                                                                            >
                                                                                {currencySymbol ===
                                                                                'INR'
                                                                                    ? '₹'
                                                                                    : '$'}
                                                                            </Typography>{' '}
                                                                        </>
                                                                    )}
                                                                </span>
                                                                <Tooltip
                                                                    placement="rightTop"
                                                                    title={total_value_text}
                                                                    overlayInnerStyle={{
                                                                        backgroundColor: '#F2F3F3',
                                                                        color: '#000',
                                                                        borderRadius: '6px',
                                                                        maxWidth: '400px',
                                                                        whiteSpace: 'normal',
                                                                    }}
                                                                    overlayStyle={{
                                                                        zIndex: 9999, // to make sure it's on top of everything
                                                                    }}
                                                                >
                                                                    <img
                                                                        src={DetailIcon}
                                                                        alt="Details"
                                                                        className="w-3 h-3 cursor-pointer"
                                                                    />
                                                                </Tooltip>
                                                            </div>
                                                        }
                                                    >
                                                        {() => {
                                                            const formValues =
                                                                form.getFieldsValue();
                                                            const declaredValue =
                                                                formValues?.items?.[index]
                                                                    ?.declaredValue || 0;
                                                            const quantity =
                                                                formValues?.items?.[index]
                                                                    ?.quantity || 1;
                                                            const total =
                                                                parseFloat(declaredValue) *
                                                                parseFloat(quantity);

                                                            return (
                                                                <Input
                                                                    readOnly
                                                                    value={
                                                                        isNaN(total)
                                                                            ? '0'
                                                                            : total.toString()
                                                                    }
                                                                    rootClassName="rounded-md h-[3.125rem]"
                                                                    placeholder="0"
                                                                    className={inputClass}
                                                                    type="number"
                                                                />
                                                            );
                                                        }}
                                                    </Form.Item>

                                                    {/* Delete Button */}
                                                    {/* {!parcelData?.id && (
                        <div className="flex items-center cursor-pointer">
                          <div
                            className="flex h-fit bg-bg rounded-lg p-4"
                            onClick={() =>
                              setTotalItems((prev) =>
                                prev.filter((_, i) => i !== index)
                              )
                            }
                          >
                            <DeleteOutlined className="h-6" />
                          </div>
                        </div>
                      )} */}
                                                    {!parcelData?.id && (
                                                        <div className="flex items-center cursor-pointer  bg-red-5000 mt-[5px]">
                                                            <div
                                                                className={`flex h-[50px] items-center rounded-lg px-4 py-0  ${
                                                                    totalItems.length <= 1
                                                                        ? 'bg-[#f2f3f3] cursor-not-allowed'
                                                                        : 'bg-bg'
                                                                }`}
                                                                onClick={() => deleteItem(index)}
                                                            >
                                                                <DeleteOutlined className="h-6" />
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {(!parcelData?.id || isIncoming) && (
                                <Button
                                    disabled={disableList}
                                    onClick={addNewItem}
                                    buttonType="button"
                                    type="secondary"
                                >
                                    Add More Items <PlusOutlined />
                                </Button>
                            )}
                        </div>

                        {/* <div className="flex absolute bottom-0 justify-end border-t-[1px] border-stroke pt-6 gap-2">

                            <Button
                                disabled={isParcelAdding || disableList}
                                buttonType="submit"
                                onClick={onClickSaveParcel}
                            >
                                Save Parcel
                            </Button>
                        </div> */}
                    </Form>
                </div>
                {/* Fixed bottom button */}
                <div className="bottom-0 h-14 bg-white border-t border-stroke pt-4 pb-3 flex justify-end gap-2">
                    <Button
                        disabled={isParcelAdding || disableList}
                        buttonType="submit"
                        onClick={() => {
                            onClickSaveParcel();
                            form.submit();
                        }}
                    >
                        Save Parcel
                    </Button>
                </div>
            </div>
        </Modal>
    );
};

export default AddIncomingParcels;
