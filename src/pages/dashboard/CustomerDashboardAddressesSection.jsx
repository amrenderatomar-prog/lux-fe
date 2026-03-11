import { Switch, Tooltip } from 'antd';
import { EyeOutlined, InfoCircleOutlined, ArrowRightOutlined, UpOutlined } from '@ant-design/icons';
import USALogo from '../../assets/icons/USAIcon.svg';
import UKLogo from '../../assets/icons/UKIcon.svg';
import ChinaLogo from '../../assets/icons/China.svg';
import IndiaLogo from '../../assets/icons/India.svg';
import ukFlag from '../../assets/icons/MapPinArea.svg';
import Signpost from '../../assets/icons/Signpost.svg';
import MapTrifold from '../../assets/icons/MapTrifold.svg';
import Mailbox from '../../assets/icons/Mailbox.svg';
import { AnimatePresence, motion } from 'framer-motion';
import InfoIcon from '../../assets/icons/InfoIcon.svg';
import { useEffect, useState } from 'react';
import { useGetProfileQuery, useGetWarehouseAddressesQuery } from '../usersPage/feature/userApi';
import { Link } from 'react-router-dom';
import CopyComponent from '../../components/ui/CopyComponent';
import DetailIcon from '../../assets/icons/details.svg';
import { Typography } from '../../components/common';
import { MetaIcon } from '../../components/dashboard/AddressesMetaDataIcon';
import UserCheck from '../../assets/icons/dashboard/UserCheck.svg';
import GpsFix from '../../assets/icons/dashboard/GpsFix.svg';
import MapPinArea from '../../assets/icons/dashboard/MapPinArea.svg';
import Phone from '../../assets/icons/dashboard/Phone.svg';
import Vector from '../../assets/icons/dashboard/Vector.svg';

const CustomerDashboardAddressesSection = ({ isKyc, isDropDown = true }) => {
    const [selectedCards, setSelectedCards] = useState([]);
    const { data, error, isLoading } = useGetWarehouseAddressesQuery();
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth <= 640);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    // desired mobile order
    const countryOrder = ['united kingdom', 'china', 'united states', 'india'];

    const sortedData = isMobile
        ? [...(data?.data || [])].sort(
              (a, b) =>
                  countryOrder.indexOf(a.country?.toLowerCase()) -
                  countryOrder.indexOf(b.country?.toLowerCase()),
          )
        : data?.data || [];
    // console.log(sortedData, 'Sorted Data');

    const {
        data: userDetails,
        error: userDetailsError,
        isLoading: userDetailsLoading,
    } = useGetProfileQuery();

    // console.log('userDetails', userDetails);

    const countryFlagMap = {
        india: IndiaLogo,
        unitedstates: USALogo,
        unitedkingdom: UKLogo,
        china: ChinaLogo,
    };

    // console.log('isKyc value: ', isKyc, ' | Type:', typeof isKyc);

    const [isEnglish, setIsEnglish] = useState(false);

    const handleToggle = (checked) => {
        setIsEnglish(checked);
        setIsEnglish(checked);
        // console.log(`Language switched to ${checked ? 'English' : 'Chinese'}`);
        setIsEnglish(checked);
        // console.log(`Language switched to ${checked ? 'English' : 'Chinese'}`);
    };

    const fadeInUp = {
        hidden: { opacity: 0, y: 10 },
        visible: (i) => ({
            opacity: 1,
            y: 0,
            transition: { delay: i * 0.05, duration: 0.3, ease: 'easeOut' },
        }),
        exit: { opacity: 0, y: 10, transition: { duration: 0.2 } },
    };
    // <First and last name><Space>SS<Dash><UserID></UserID>

    const getSuffix = (country) => {
        const map = {
            'united states': 'DCC',
            'china': 'FRE008-SIG',
        };

        return map[country?.toLowerCase()] ? ` ${map[country?.toLowerCase()]}` : '';
    };

    const CardBody = ({ data }) => {
        const country = data?.country?.trim().toLowerCase();

        let suffix = '';

        if (country === 'united states') {
            suffix = ' DCC';
        } else if (country === 'china') {
            suffix = ' FRE008-SIG';
        }

        return (
            <div className="space-y-4 border-t-[1px] border-stroke pt-4">
                {[
                    {
                        icon: <MetaIcon svg={UserCheck} />,
                        label: 'Name',
                        value: (
                            <>
                                {`${userDetails?.data?.fullName} SS-${userDetails?.data?.id}${suffix}`}
                                <span className="pl-1">
                                    <InfoCircleOutlined className="cursor-pointer" />
                                </span>
                            </>
                        ),
                        text: `${userDetails?.data?.fullName} SS-${userDetails?.data?.id}${suffix}`,
                    },
                    {
                        icon: <MetaIcon svg={GpsFix} />,
                        label: 'Address Line 1',
                        value:
                            data.localization && isEnglish
                                ? data.localization?.addressLine1
                                : data?.addressLine1,
                        text:
                            data.localization && isEnglish
                                ? data.localization?.addressLine1
                                : data?.addressLine1,
                    },
                    {
                        icon: <MetaIcon svg={MapPinArea} />,
                        label: 'Address Line 2',
                        value:
                            data.localization && isEnglish
                                ? data.localization?.addressLine2
                                : data?.addressLine2,
                        text:
                            data.localization && isEnglish
                                ? data.localization?.addressLine2
                                : data?.addressLine2,
                    },
                ].map((item, i) => (
                    <div
                        key={i}
                        className="flex justify-between gap-2"
                    >
                        <div className="bg-bg rounded-lg  h-10 w-10 flex justify-center items-center">
                            {item.icon}
                        </div>
                        <div className="flex flex-col gap-1 w-full">
                            <Typography
                                type="b4"
                                variant="h6"
                                className="!text-gray-800 !font-normal"
                            >
                                {item.label}
                            </Typography>
                            <Typography
                                type="b3"
                                variant="h5"
                                className="!text-black-500 !font-medium"
                            >
                                {item.value}
                            </Typography>
                        </div>
                        <CopyComponent text={item.text} />
                    </div>
                ))}

                {/* City / State */}
                <div className="grid grid-cols-2 gap-4">
                    {[
                        {
                            icon: (
                                <img
                                    src={Signpost}
                                    alt="icon"
                                    className="w-5"
                                />
                            ),
                            label: 'City',
                            value:
                                data.localization && isEnglish
                                    ? data.localization?.city
                                    : data?.city,
                        },
                        {
                            icon: (
                                <img
                                    src={MapTrifold}
                                    alt="icon"
                                    className="w-5"
                                />
                            ),
                            label: 'State',
                            value:
                                data.localization && isEnglish
                                    ? data.localization?.state
                                    : data?.state,
                        },
                    ].map((item, i) => (
                        <div
                            key={i}
                            custom={i + 3}
                            variants={fadeInUp}
                            className="flex justify-between gap-2 col-span-1 max-sm:col-span-2"
                        >
                            <div className="bg-bg rounded-lg p-2 h-10 w-10 flex justify-center items-center">
                                {item.icon}
                            </div>
                            <div className="flex flex-col gap-1 w-full">
                                <Typography
                                    type="b4"
                                    variant="h6"
                                    className="!text-gray-800 !font-normal"
                                >
                                    {item.label}
                                </Typography>
                                <Typography
                                    type="b3"
                                    variant="h5"
                                    className="!text-black-500 !font-medium"
                                >
                                    {item.value}
                                </Typography>
                            </div>
                            <CopyComponent text={item.value} />
                        </div>
                    ))}
                </div>

                {/* Zip & Phone */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="flex justify-between gap-2 col-span-1 max-sm:col-span-2">
                        <div className="bg-bg rounded-lg p-2 h-10 w-10 flex justify-center items-center">
                            <img
                                src={Mailbox}
                                alt="icon"
                                className="w-5"
                            />
                        </div>
                        <div className="flex flex-col gap-1 w-full">
                            <Typography
                                type="b4"
                                variant="h6"
                                className="!text-gray-800 !font-normal"
                            >
                                Zip Code
                            </Typography>
                            <Typography
                                type="b3"
                                variant="h5"
                                className="!text-black-500 !font-medium"
                            >
                                {data?.zipcode}
                            </Typography>
                        </div>
                        <CopyComponent text={data?.zipcode} />
                    </div>
                    <div className="flex justify-between gap-2 col-span-1 max-sm:col-span-2">
                        <div className="bg-bg rounded-lg p-2 h-10 w-10 flex justify-center items-center">
                            <MetaIcon svg={Phone} />
                        </div>
                        <div className="flex flex-col gap-1 w-full">
                            <Typography
                                type="b4"
                                variant="h6"
                                className="!text-gray-800 !font-normal"
                            >
                                Phone Number
                            </Typography>
                            <div className="flex items-center space-x-1">
                                <h5 className="text-sm font-medium">{data?.mobileNo}</h5>
                                <Tooltip
                                    placement="rightTop"
                                    title={text}
                                    overlayInnerStyle={{
                                        backgroundColor: '#F2F3F3',
                                        color: '#000',
                                        borderRadius: '6px',
                                        maxWidth: '500px',
                                        whiteSpace: 'normal',
                                    }}
                                    overlayStyle={{ zIndex: 9999 }}
                                >
                                    <img
                                        src={DetailIcon}
                                        alt="Details"
                                        className="w-3 h-3 cursor-pointer"
                                    />
                                </Tooltip>
                            </div>
                        </div>
                        <CopyComponent text={data?.mobileNo} />
                    </div>
                </div>
            </div>
        );
    };

    const text = (
        <span>Use this Warehouse Number for delivery OTPs and secure parcel processing.</span>
    );
    const chinatext = (
        <span>Most Chinese carriers/vendors prefer being provided the address in Chinese.</span>
    );

    return (
        <div className="rounded-lg p-6 max-sm:p-2 w-full relative mt-4 bg-white">
            <Typography
                variant="h3"
                type="b2"
                className="!text-black-500 mb-4"
            >
                Shopandsource Warehouse Addresses
            </Typography>
            {/* {isKyc ? ( */}
            <>
                <div className="flex items-start gap-4 max-sm:flex-col">
                    <div className="flex flex-col gap-4 w-1/2 max-sm:w-full">
                        {sortedData
                            ?.filter((_, i) => i % 2 === 0)
                            .map((dataItem, index) => (
                                <div
                                    key={index * 2}
                                    className="p-4 max-sm:pb-1  border-[1px] border-stroke rounded-lg hover:border-gray-900 hover:shadow-xs"
                                >
                                    <div
                                        onClick={() =>
                                            setSelectedCards((prev) =>
                                                prev.includes(index * 2)
                                                    ? prev.filter((id) => id !== index * 2)
                                                    : [...prev, index * 2],
                                            )
                                        }
                                        className="flex justify-between min-h-24 max-sm:min-h-16 cursor-pointer mb-4 "
                                    >
                                        <div className="flex gap-2 items-center">
                                            <div>
                                                <div className="flex gap-4 items-center">
                                                    <div className="bg-bg p-2 rounded-sm">
                                                        <img
                                                            src={
                                                                countryFlagMap[
                                                                    dataItem?.country
                                                                        ?.replace(/\s+/g, '')
                                                                        .toLowerCase()
                                                                ] || ukFlag
                                                            }
                                                            alt={`${dataItem?.country} flag`}
                                                            className="w-10"
                                                        />
                                                    </div>
                                                    <Typography
                                                        variant="h4"
                                                        type="b2"
                                                        className=" !text-black-500"
                                                    >
                                                        {dataItem?.country}
                                                    </Typography>
                                                    {dataItem?.country?.trim().toLowerCase() ===
                                                        'china' && (
                                                        <Tooltip
                                                            placement="rightTop"
                                                            title={chinatext}
                                                            overlayInnerStyle={{
                                                                backgroundColor: '#F2F3F3',
                                                                color: '#000',
                                                                borderRadius: '6px',
                                                                maxWidth: '500px',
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
                                                    )}
                                                </div>
                                                <h4 className="mt-2 text-xs break-words whitespace-normal max-sm:hidden">
                                                    {userDetails?.data?.fullName} SS-
                                                    {userDetails?.data?.id},{' '}
                                                    {dataItem?.addressLine1},{' '}
                                                    {dataItem?.addressLine2}, {dataItem?.city},{' '}
                                                    {dataItem?.state}, {dataItem?.zipcode},
                                                    {dataItem?.mobileNo}, {dataItem?.country}.
                                                </h4>
                                            </div>
                                        </div>

                                        <div className="flex  gap-4">
                                            {dataItem?.country?.trim().toLowerCase() ===
                                                'china' && (
                                                <div
                                                    className="flex items-center space-x-2 mr-2"
                                                    onClick={(e) => e.stopPropagation()}
                                                >
                                                    <span
                                                        className={
                                                            isEnglish
                                                                ? 'text-black font-medium text-xs ml-2'
                                                                : 'text-gray-400 text-xs ml-2'
                                                        }
                                                    >
                                                        English
                                                    </span>
                                                    <Switch
                                                        checked={isEnglish}
                                                        onChange={handleToggle}
                                                        size="small"
                                                        className="custom-black-switch "
                                                    />

                                                    <span
                                                        className={
                                                            isEnglish
                                                                ? 'text-gray-400 text-xs'
                                                                : 'text-black font-medium text-xs'
                                                        }
                                                    >
                                                        Chinese
                                                    </span>
                                                </div>
                                            )}
                                            {isDropDown && (
                                                <div className=" flex justify-center items-center">
                                                    <MetaIcon
                                                        svg={Vector}
                                                        className={`transition-transform duration-300 ease-in-out ${
                                                            selectedCards.includes(index * 2)
                                                                ? ''
                                                                : 'rotate-180'
                                                        }`}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <AnimatePresence initial={false}>
                                        {isDropDown && selectedCards.includes(index * 2) && (
                                            <motion.div
                                                key={`cardbody-${index * 2}`}
                                                initial="hidden"
                                                animate="visible"
                                                exit="exit"
                                                variants={fadeInUp}
                                            >
                                                <CardBody
                                                    data={dataItem}
                                                    isInitialRender={true}
                                                />
                                            </motion.div>
                                        )}

                                        {!isDropDown && (
                                            <CardBody
                                                data={dataItem}
                                                isInitialRender={false}
                                            />
                                        )}
                                    </AnimatePresence>
                                </div>
                            ))}
                    </div>

                    <div className="flex flex-col gap-4 w-1/2 max-sm:w-full">
                        {sortedData
                            ?.filter((_, i) => i % 2 !== 0)
                            .map((dataItem, index) => (
                                <div
                                    key={index * 2 + 1}
                                    className="p-4  max-sm:pb-1 border-[1px] -mt-[1px] border-stroke rounded-lg hover:border-gray-900 hover:shadow-xs"
                                >
                                    <div
                                        onClick={() =>
                                            setSelectedCards((prev) =>
                                                prev.includes(index * 2 + 1)
                                                    ? prev.filter((id) => id !== index * 2 + 1)
                                                    : [...prev, index * 2 + 1],
                                            )
                                        }
                                        className="flex justify-between cursor-pointer min-h-24 max-sm:min-h-16 mb-4"
                                    >
                                        <div className="flex w-full gap-4 items-center justify-between">
                                            <div className=" w-full">
                                                <div className="flex gap-4 items-center justify-between w-full">
                                                    <div className=" flex items-center gap-4">
                                                        <div className="bg-bg p-2 rounded-sm">
                                                            <img
                                                                src={
                                                                    countryFlagMap[
                                                                        dataItem?.country
                                                                            ?.replace(/\s+/g, '')
                                                                            .toLowerCase()
                                                                    ] || ukFlag
                                                                }
                                                                alt={`${dataItem?.country} flag`}
                                                                className="w-10"
                                                            />
                                                        </div>

                                                        <div className=" flex items-center gap-1.5">
                                                            <Typography
                                                                variant="h4"
                                                                type="b2"
                                                                className="!text-black-500"
                                                            >
                                                                {dataItem?.country}
                                                            </Typography>
                                                            {dataItem?.country
                                                                ?.trim()
                                                                .toLowerCase() === 'china' && (
                                                                <Tooltip
                                                                    // placement="rightTop"
                                                                    title={chinatext}
                                                                    overlayInnerStyle={{
                                                                        backgroundColor: '#F2F3F3',
                                                                        color: '#000',
                                                                        borderRadius: '6px',
                                                                        maxWidth: '500px',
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
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="flex">
                                                        {dataItem?.country?.trim().toLowerCase() ===
                                                            'china' && (
                                                            <div
                                                                className="flex items-center space-x-2 mr-2"
                                                                onClick={(e) => e.stopPropagation()}
                                                            >
                                                                <span
                                                                    className={
                                                                        !isEnglish
                                                                            ? 'text-black font-medium text-xs ml-2'
                                                                            : 'text-gray-400 text-xs ml-2'
                                                                    }
                                                                >
                                                                    English
                                                                </span>
                                                                <Switch
                                                                    checked={isEnglish}
                                                                    onChange={handleToggle}
                                                                    size="small"
                                                                    className="custom-black-switch "
                                                                />

                                                                <span
                                                                    className={
                                                                        !isEnglish
                                                                            ? 'text-gray-400 text-xs ml-2'
                                                                            : 'text-black font-medium text-xs ml-2'
                                                                    }
                                                                >
                                                                    Chinese
                                                                </span>
                                                            </div>
                                                        )}

                                                        {isDropDown && (
                                                            <div className=" flex justify-center items-center">
                                                                <MetaIcon
                                                                    svg={Vector}
                                                                    className={`transition-transform duration-300 ease-in-out ${
                                                                        selectedCards.includes(
                                                                            index * 2 + 1,
                                                                        )
                                                                            ? ''
                                                                            : 'rotate-180'
                                                                    }`}
                                                                />
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                                <h4 className="mt-2 text-xs lg:w-4/5 2xl:w-full break-words whitespace-normal max-sm:hidden">
                                                    {userDetails?.data?.fullName} SS-
                                                    {userDetails?.data?.id}
                                                    {getSuffix(dataItem?.country)},
                                                    {dataItem.localization && isEnglish
                                                        ? dataItem?.localization?.addressLine1
                                                        : dataItem?.addressLine1}
                                                    ,{' '}
                                                    {dataItem.localization && isEnglish
                                                        ? dataItem?.localization?.addressLine2
                                                        : dataItem?.addressLine2}
                                                    ,{' '}
                                                    {dataItem.localization && isEnglish
                                                        ? dataItem?.localization.city
                                                        : dataItem.city}
                                                    ,{' '}
                                                    {dataItem.localization && isEnglish
                                                        ? dataItem.localization.state
                                                        : dataItem?.state}
                                                    , {dataItem?.zipcode}, {dataItem?.mobileNo},
                                                    {dataItem.localization && isEnglish
                                                        ? dataItem.localization?.country
                                                        : dataItem?.country}
                                                    .
                                                </h4>
                                            </div>
                                        </div>
                                    </div>
                                    {isDropDown ? (
                                        <AnimatePresence initial={false}>
                                            {selectedCards.includes(index * 2 + 1) && (
                                                <motion.div
                                                    key={`cardbody-${index * 2 + 1}`}
                                                    initial="hidden"
                                                    animate="visible"
                                                    exit="exit"
                                                    variants={fadeInUp}
                                                >
                                                    <CardBody
                                                        data={dataItem}
                                                        isInitialRender={true}
                                                    />
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    ) : (
                                        <CardBody
                                            data={dataItem}
                                            isInitialRender={false}
                                        />
                                    )}
                                </div>
                            ))}
                    </div>
                </div>

                {/* <div className="flex flex-wrap gap-4">
                            {
                                data?.data?.map((data, index) => (
                                    <div
                                        key={index}
                                        className="w-[calc(50%-0.5rem)] max-sm:w-full p-4 border border-stroke rounded-lg hover:border-lime hover:shadow-xs"
                                    >
                                        <div
                                            onClick={() =>
                                                setSelectedCards((prev) =>
                                                    prev.includes(index)
                                                        ? prev.filter((id) => id !== index)
                                                        : [...prev, index]
                                                )
                                            }
                                            className="flex justify-between cursor-pointer mb-4"
                                        >
                                            <div className="flex gap-4 items-center">
                                                <div className="bg-bg p-2 rounded-sm">
                                                    <img src={ukFlag} alt="uk flag" className="w-10" />
                                                </div>
                                                <h4 className="font-semibold">{data?.country}</h4>

                                                {data?.country?.trim().toLowerCase() === "china" && (
                                                    <Tooltip
                                                        placement="rightTop"
                                                        title={chinatext}
                                                        overlayInnerStyle={{
                                                            backgroundColor: "#F2F3F3",
                                                            color: "#000",
                                                            borderRadius: "6px",
                                                            maxWidth: "500px",
                                                            whiteSpace: "normal",
                                                        }}
                                                        overlayStyle={{
                                                            zIndex: 9999,
                                                        }}
                                                    >
                                                        <img src={DetailIcon} alt="Details" className="w-3 h-3 cursor-pointer" />
                                                    </Tooltip>
                                                )}
                                            </div>

                                            <div className="flex items-center">
                                                {data?.country?.trim().toLowerCase() === "china" && (
                                                    <div className="flex items-center space-x-2 mr-2">
                                                        <span className={isEnglish ? "text-gray-400 text-xs" : "text-black font-medium text-xs"}>
                                                            Chinese
                                                        </span>
                                                        <Switch
                                                            checked={isEnglish}
                                                            onChange={handleToggle}
                                                            size="small"
                                                            className="custom-black-switch"
                                                        />
                                                        <span className={isEnglish ? "text-black font-medium text-xs ml-2" : "text-gray-400 text-xs ml-2"}>
                                                            English
                                                        </span>
                                                    </div>
                                                )}

                                                {isDropDown && (
                                                    <UpOutlined className={selectedCards.includes(index) ? "" : "rotate-180"} />
                                                )}
                                            </div>
                                        </div>

                                        {isDropDown
                                            ? selectedCards.includes(index)
                                                ? <CardBody data={data} />
                                                : null
                                            : <CardBody data={data} />}
                                    </div>
                                ))
                            }
                        </div> */}

                <div className="mt-4 p-2 bg-bg rounded-lg flex flex-col sm:flex-row items-start max-sm:items-center gap-3">
                    <div className="flex flex-col md:flex-row  items-start gap-3 w-full">
                        <div className="flex flex-col max-sm:flex-row max-sm:items-center max-sm:gap-2">
                            <div className="bg-white w-12 h-12  rounded-md p-2 max-sm:w-8 max-sm:h-8">
                                <img
                                    src={InfoIcon}
                                    className="w-full h-full"
                                    alt="Info Icon"
                                />
                            </div>
                            <p className="text-sm font-bold md:hidden">Important Information </p>
                        </div>
                        <div className="flex flex-col gap-1 text-xs w-full">
                            <Typography
                                variant="p"
                                type="b3"
                                className="!font-normal !text-black-500"
                            >
                                • Before adding your shipping address, please review our list of{' '}
                                <span className="underline font-semibold">
                                    <Link to="/user/prohibited-items">prohibited items</Link>
                                </span>{' '}
                                to ensure compliance with shipping regulations.
                            </Typography>
                            <Typography
                                variant="p"
                                type="b3"
                                className="!font-normal !text-black-500"
                            >
                                • Any individual item that exceeds 30kg and/or 100cm on any single
                                dimension (length, width, height) may incur an oversized handling
                                fee.
                            </Typography>
                        </div>
                    </div>

                    <div className="flex justify-center items-center sm:justify-end w-full sm:w-auto">
                        <Link
                            to="/user/prohibited-items"
                            className="bg-white rounded-sm px-3 py-2 cursor-pointer w-full flex justify-center"
                        >
                            <ArrowRightOutlined />
                        </Link>
                    </div>
                </div>
            </>
            {/* ) : (
                <>
                    <div className="grid grid-cols-3 gap-4 blur-sm">
                        {[1, 2, 3].map((_, index) => (
                            <div
                                key={index}
                                className="col-span-1 max-sm:col-span-3 border-[1px] border-stroke p-4 rounded-lg"
                            >
                                <div className="flex justify-between mb-4 font-semibold text-sm">
                                    <h4>United Kingdom </h4>
                                    <EyeOutlined />
                                </div>
                                <div className="flex gap-4 items-start">
                                    <div className="bg-bg p-2 rounded-sm">
                                        <img
                                            src={ukFlag}
                                            alt="uk flag"
                                            className="w-10"
                                        />
                                    </div>
                                    <p className="text-lightGray text-sm">
                                        Shreya Saha-9875, 45 Oakwood Lane, 453 Suite, Bristol,
                                        Manchester, BS1 4ST, (0117) 555-0123
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="absolute z-[1] rounded-lg font-medium text-sm border-[1px] border-stroke bg-white py-3 px-6 top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%]">
                        Complete KYC Verification to unlock address
                    </div>
                </>
            )} */}
        </div>
    );
};

export default CustomerDashboardAddressesSection;
