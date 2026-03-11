'use client';

import { Input, Select, Switch, Form } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useState } from 'react';
import BorderCard from '../../components/ui/BorderCard';
import ShippingOptions from '../../components/ui/shippingData';

import {
    useUploadShippingEstimatorValueMutation,
    useRequestShippingRateMutation,
    useRequestPublicShippingRateMutation,
} from '../ShippingRateManagement/shippingApi';
import NumberInputWithSpinner from '../../components/ui/NumberInputWithSpinner';
import { errorNotification, successNotification } from '../../components/Modals/notifications';
const { Option } = Select;
import { Typography } from '../../components/common/Typography/Typography';
import { Button } from '../../components/common/Button/Button';
import { useGetAllCountriesQuery } from '../../services/countriesAPI/countriesApi';
import { useSelector } from 'react-redux';

const ShippingEstimator = () => {
    const [calculatedChargeableWeight, setCalculatedChargeableWeight] = useState(0);
    const [finalChargeableWeight, setFinalChargeableWeight] = useState(0);

    const [unit, setUnit] = useState('metric');
    const { userDetails } = useSelector((state) => state.user);

    const [form] = Form.useForm();
    const [packages, setPackages] = useState([{ length: '', width: '', height: '', weight: '' }]);
    const [AvailableShipping, setAvailableShipping] = useState([]);
    const [values, setValues] = useState({
        fromCountry: '',
        toCountry: '',
    });
    const labelClass = 'text-xs';
    const inputClass =
        'text-base text-primaryDark font-medium !bg-bg !border-none !p-4 !outline-none';
    const [uploadShippingEstimatorValue, { isLoading }] = useUploadShippingEstimatorValueMutation();
    const [requestShippingRate] = useRequestShippingRateMutation();
    const [requestPublicShippingRate] = useRequestPublicShippingRateMutation();
    const handleAddPackage = () => {
        setPackages([...packages, { length: '', width: '', height: '', weight: '' }]);
    };

    const handleChange = (key, value) => {
        setValues((prevValues) => ({
            ...prevValues,
            [key]: value,
        }));
        console.log();

        // You can set this to state or perform other actions
    };
    const { data: countriesList } = useGetAllCountriesQuery();
    const countries = [
        {
            id: 1,
            key: 'United Kingdom',
            countryName: 'UK',
        },
        {
            id: 2,
            key: 'China',
            countryName: 'CHINA',
        },
        {
            id: 3,
            key: 'India',
            countryName: 'INDIA',
        },
        {
            id: 4,
            key: 'United States',
            countryName: 'USA',
        },
    ];

    function groupByIndex(obj) {
        const grouped = [];

        for (const [key, value] of Object.entries(obj)) {
            const match = key.match(/^(\D+)(\d+)$/); // match keyName + index, e.g., "height1"

            if (match) {
                const [, baseKey, index] = match;
                if (!grouped[index]) grouped[index] = {};
                grouped[index][baseKey] = value;
            }
        }

        // Remove any undefined/null holes in the array
        return grouped?.filter(Boolean);
    }

    const onCLickGetShipping = async () => {
        setFinalChargeableWeight(calculatedChargeableWeight);
        try {
            const values = form.getFieldsValue();
            const result = groupByIndex(values);

            const totalWeight = result.reduce((sum, pkg) => {
                const weight = Number(pkg.weight) || 0;
                return sum + weight;
            }, 0);
            // Get the first package dimensions since we're only sending one set
            const dimensions = {
                length: Number(values.length0),
                width: Number(values.width0),
                height: Number(values.height0),
            };

            const formValues = form.getFieldsValue();

            const payload = {
                countryOfOrigin: formValues?.from,
                destination: formValues?.to,
                weight: totalWeight,

                // ✅ Final Correct Logic
                currency: formValues?.from === 'India' ? 'INR' : 'USD',

                declaredValue: Number(formValues?.price),
                ...dimensions,
            };

            const response = await uploadShippingEstimatorValue(payload).unwrap();
            console.log('available shippings:', response?.data?.rates);
            setAvailableShipping(response);
            successNotification(response?.message);
        } catch (error) {
            console.error('Error getting shipping estimate:', error?.data?.message);
            // Notify admin about shipping rate request
            try {
                console.log(userDetails);
                if (userDetails?.id) {
                    await requestShippingRate({
                        countryOfOrigin: values?.fromCountry,
                        destination: values?.toCountry,
                    }).unwrap();
                } else {
                    // await requestPublicShippingRate({
                    //     countryOfOrigin: values?.fromCountry,
                    //     destination: values?.toCountry,
                    // }).unwrap();
                }
                successNotification(
                    'Rates for the request sector are not available currently, Kindly Reach out to our Support staff for a customised rate quote.',
                );
                setAvailableShipping([]);
            } catch (error) {
                errorNotification(
                    error?.data?.message || 'Rate not found and failed to notify admin.',
                );
            }
        }
    };

    const calculateChargeableWeight = () => {
        const length = Number(form.getFieldValue('length0')) || 0;
        const width = Number(form.getFieldValue('width0')) || 0;
        const height = Number(form.getFieldValue('height0')) || 0;
        const actualWeight = Number(form.getFieldValue('weight3')) || 0;

        let volumetric = 0;
        if (length && width && height) {
            volumetric = (length * width * height) / 5000;
        }

        const chargeable = Math.max(actualWeight, volumetric);
        setCalculatedChargeableWeight(Number(chargeable.toFixed(2)));
    };

    return (
        <div className="w-full p-6 max-sm:px-1 max-sm:py-3 h-[calc(100vh)] max-sm:h-fit overflow-y-auto bg-bg min-md:pt-20">
            <div className=" bg-white p-[40px] max-sm:p-2 rounded-lg  h-max">
                <div className="mb-10 flex flex-col justify-center items-center">
                    <Typography
                        variant="h1"
                        type="b1"
                        className=" !text-black-500 md:text-3xl font-semibold max-sm:text-center"
                    >
                        Estimate Your Costs Instantly
                    </Typography>
                    <Typography
                        variant="p"
                        type="b4"
                        className="!text-gray-800 !font-normal mt-2 text-xs max-w-lg text-center"
                    >
                        Get a quick estimate of your shipping costs before placing an order. Select
                        your destination, package details, and preferred carrier to see available
                        rates.
                    </Typography>
                </div>

                <BorderCard className="max-sm:!p-3">
                    <Form
                        layout="vertical"
                        form={form}
                    >
                        {/* Shipping Details */}
                        <Typography
                            variant="p"
                            type="b2"
                            className="font-semibold text-base mb-4 !text-black-500"
                        >
                            Shipping Details
                        </Typography>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                            <Form.Item
                                label={
                                    <Typography
                                        variant="span"
                                        type="b4"
                                        className={labelClass + '!text-gray-800 !font-normal'}
                                    >
                                        Where is the package from?
                                    </Typography>
                                }
                                name="from"
                            >
                                <Select
                                    className="custom-select"
                                    popupClassName="custom-select-dropdown"
                                    placeholder="Select Country"
                                    onChange={(value) => handleChange('fromCountry', value)}
                                >
                                    {countries
                                        ?.filter((c) => c.key !== values.toCountry)
                                        .map((country) => {
                                            return (
                                                <Option value={country.key}>
                                                    {country.countryName}
                                                </Option>
                                            );
                                        })}
                                </Select>
                            </Form.Item>

                            {/* <Form.Item
                                label={
                                    <Typography
                                        variant="span"
                                        type="b4"
                                        className={labelClass + '!text-gray-800 !font-normal'}
                                    >
                                        Which country to deliver it to?
                                    </Typography>
                                }
                                name="to"
                            >
                                <Select
                                    className="custom-select"
                                    popupClassName="custom-select-dropdown"
                                    placeholder="Select Country"
                                    onChange={(value) => handleChange('toCountry', value)}
                                >
                                    {countries?.map((country) => {
                                        return (
                                            values.fromCountry !== country.key && (
                                                <Option value={country.key}>
                                                    {country.countryName}
                                                </Option>
                                            )
                                        );
                                    })}
                                </Select>
                            </Form.Item> */}
                            <Form.Item
                                label={
                                    <Typography
                                        variant="span"
                                        type="b4"
                                        className={labelClass + '!text-gray-800 !font-normal'}
                                    >
                                        Which country to deliver it to?
                                    </Typography>
                                }
                                name="to"
                            >
                                <Select
                                    showSearch
                                    placeholder="Select Country"
                                    filterOption={(input, option) =>
                                        option?.children
                                            ?.toLowerCase()
                                            .includes(input.toLowerCase())
                                    }
                                    defaultValue={'Select'}
                                    className={`custom-select`}
                                    popupClassName="custom-select-dropdown"
                                    onChange={(value) => handleChange('toCountry', value)}
                                >
                                    {countriesList?.map((country) => {
                                        return (
                                            values.fromCountry !== country.name && (
                                                <Option
                                                    key={country.id}
                                                    value={`${country.name}`}
                                                >
                                                    {country.name}
                                                </Option>
                                            )
                                        );
                                    })}
                                </Select>
                            </Form.Item>
                            <Form.Item
                                label="Weight (Kgs)"
                                name={`weight3`}
                            >
                                <NumberInputWithSpinner
                                    name={`weight3`}
                                    value={form.getFieldValue(`weight3`)}
                                    onChange={(e) => {
                                        form.setFieldValue(`weight3`, e.target.value);
                                        calculateChargeableWeight();
                                    }}
                                    placeholder="Kgs"
                                />
                            </Form.Item>

                            {/* <Form.Item
                label={<span className={labelClass}>Zip Code</span>}
                name='zip'
              >
                <Input placeholder='Zip Code' className={inputClass} />
              </Form.Item> */}

                            {/* <Form.Item
                label={<span className={labelClass}>Declared Value (Optional - {values?.country != "in" ? "USD" : "Rupee"})</span>}
                name='price'
              >
                <Input placeholder='Add Price' type='number' className={inputClass} />
              </Form.Item> */}
                        </div>

                        {/* Package Details */}
                        <div className="mb-6 max-sm:w-full">
                            <div className=" flex justify-between">
                                <div>
                                    <Typography
                                        variant="p"
                                        type="b2"
                                        className="font-semibold text-base mb-4 !text-black-500"
                                    >
                                        Package Details (Optional)
                                    </Typography>
                                </div>

                                {/* Unit Toggle */}
                                {/* <div className='flex justify-end mb-4 text-sm'>
                  <span className='mr-2 text-gray-500'>Lbs/Inch</span>
                  <Switch
                    checked={unit === 'metric'}
                    onChange={(checked) => setUnit(checked ? 'metric' : 'imperial')}
                  />
                  <span className='ml-2 font-medium text-xs'>{unit === 'metric' ? 'Kgs/Cms' : 'Lbs/Inch'}</span>
                </div> */}
                            </div>

                            {packages?.map((pkg, index) => (
                                <div
                                    key={index}
                                    className="grid grid-cols-2 md:grid-cols-3 max-md:grid-cols-3 gap-4 mb-4"
                                >
                                    <NumberInputWithSpinner
                                        name={`length0`}
                                        onChange={(e) => {
                                            form.setFieldValue(`length0`, e.target.value);
                                            calculateChargeableWeight();
                                        }}
                                        placeholder="Length"
                                    />

                                    <NumberInputWithSpinner
                                        name={`width0`}
                                        onChange={(e) => {
                                            form.setFieldValue(`width0`, e.target.value);
                                            calculateChargeableWeight();
                                        }}
                                        placeholder="Width"
                                    />

                                    <NumberInputWithSpinner
                                        name={`height0`}
                                        onChange={(e) => {
                                            form.setFieldValue(`height0`, e.target.value);
                                            calculateChargeableWeight();
                                        }}
                                        placeholder="Height"
                                    />

                                    {/* <Form.Item
                                        label={
                                            <Typography
                                                variant="span"
                                                type="b4"
                                                className={
                                                    labelClass + '!text-gray-800 !font-normal'
                                                }
                                            >
                                                Volumetric Weight (Kgs)
                                            </Typography>
                                        }
                                    >
                                        <Input
                                            value={volumetricWeight}
                                            readOnly
                                            className={inputClass}
                                            placeholder="Auto calculated"
                                        />
                                    </Form.Item> */}
                                </div>
                            ))}

                            {/* <Button
                type='dashed'
                icon={<PlusOutlined />}
                iconPosition='end'
                onClick={handleAddPackage}
                className='mb-6 !text-primaryDark !text-sm !font-medium !border-stroke !border-[1px] !shadow-none bg-white !p-3 max-sm:w-full'
              >
                Add Another Package
              </Button> */}
                        </div>

                        <Button
                            className="w-full bg-primaryDark text-white cursor-pointer py-3 rounded-xl"
                            onClick={onCLickGetShipping}
                        >
                            <Typography
                                variant="span"
                                type="b3"
                                className="!font-normal !text-white"
                            >
                                Get Shipping Estimate
                            </Typography>
                        </Button>

                        <Typography
                            type="b4"
                            variant="p"
                            className="!font-normal !text-gray-800 mt-6"
                        >
                            *The rates displayed are estimates only and subject to change.
                        </Typography>
                    </Form>
                </BorderCard>

                <ShippingOptions
                    AvailableShipping={AvailableShipping}
                    chargeableWeight={finalChargeableWeight}

                />
            </div>
        </div>
    );
};

export default ShippingEstimator;
