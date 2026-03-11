import { PlusOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import Package from '../../assets/icons/Package.svg';
import fedexIcon from '../../assets/icons/fedexIcon.svg';
import ServiceIcon from '../../assets/icons/ShipmaticIcon.svg';
import PremiumIcon from '../../assets/icons/premium.svg';
import AddIncomingParcels from '../Modals/AddIncomingParcels';
import { useState } from 'react';
import { useSelector } from 'react-redux';

const ShippingOptions = ({ AvailableShipping, chargeableWeight }) => {
    const [isAddParcelPopup, setIsAddParcelPopup] = useState(false);
    const handleCancelAddParcel = () => setIsAddParcelPopup(false);
    const { userDetails } = useSelector((state) => state.user);

    const rates = AvailableShipping?.data?.rates || [];
    const currency = AvailableShipping?.data?.currency || 'USD';
    const currencySymbol = AvailableShipping?.data?.currencySymbol || (currency === 'INR' ? '₹' : '$');
    const isINR = currency?.toUpperCase() === 'INR';

    // Pick the right price field based on currency
    const getPrice = (rate) =>
        isINR ? parseFloat(rate.priceINR) : parseFloat(rate.priceUSD);

    // API already provides premiumUserPrice as an absolute value — use it directly
    const getPremiumPrice = (rate) => parseFloat(rate.premiumUserPrice);

    return (
        <div>
            {rates.length > 0 && (
                <>
                    <h2 className="text-lg font-semibold my-6">Available Shipping Options</h2>

                    <div className="flex flex-col gap-6">
                        {rates.map((rate, idx) => {
                            const normalPrice = getPrice(rate);
                            const premiumPrice = getPremiumPrice(rate);
                            // Compute discount % from the two prices
                            const discountPercent = normalPrice > 0
                                ? Math.round(((normalPrice - premiumPrice) / normalPrice) * 100)
                                : 0;

                            return (
                                <div key={rate.id ?? idx}>
                                    {/* Mobile Layout */}
                                    <div className="block md:hidden">
                                        <div className="flex flex-col sm:flex-row items-center justify-between bg-gray-100 rounded-md shadow-sm p-5 border border-gray-200">
                                            <div className="w-full text-sm text-gray-800">
                                                <div>
                                                    {/* Mobile: 3 columns for carrier/service/weight */}
                                                    <div className="grid grid-cols-3 gap-4">
                                                        {/* Carrier Logo */}
                                                        <div className="mb-4">
                                                            <div className="w-18 h-18 p-1 rounded bg-white shadow-sm">
                                                                <img
                                                                    src={rate.carrier === 'FedEx' ? fedexIcon : ServiceIcon}
                                                                    alt="Shipping Logo"
                                                                    className="w-full h-full object-contain"
                                                                />
                                                            </div>
                                                        </div>

                                                        {/* Shipping Service */}
                                                        <div className="p-4">
                                                            <div className="text-xs text-lightGray">Shipping Service</div>
                                                            <div className="font-semibold text-sm text-primaryDark">
                                                                {rate.carrier}
                                                            </div>
                                                        </div>

                                                        {/* Weight Slab */}
                                                        <div className="p-4">
                                                            <div className="text-xs text-lightGray">Weight Slab</div>
                                                            <div className="font-semibold text-sm text-primaryDark">
                                                                {chargeableWeight} kg
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Mobile: 2 columns for Free & Premium users */}
                                                    <div className="grid grid-cols-2 gap-4 border-t border-gray-300 md:border-none">
                                                        {/* Free Users */}
                                                        <div className="flex flex-col gap-1 pt-4">
                                                            <div className="w-12 h-12 p-1 rounded bg-white shadow-sm">
                                                                <img
                                                                    src={Package}
                                                                    alt="Free Icon"
                                                                    className="w-full h-full object-contain"
                                                                />
                                                            </div>
                                                            <div className="text-xs text-lightGray">Free Users</div>
                                                            <div className="font-semibold flex gap-1 text-sm text-primaryDark">
                                                                {currencySymbol}{normalPrice.toFixed(2)}
                                                            </div>
                                                        </div>

                                                        {/* Premium Users */}
                                                        <div className="flex flex-col gap-1 pt-4">
                                                            <div className="w-12 h-12 p-1 rounded bg-lime shadow-sm">
                                                                <img
                                                                    src={PremiumIcon}
                                                                    alt="Premium Icon"
                                                                    className="w-full h-full object-contain"
                                                                />
                                                            </div>
                                                            <div className="text-xs text-lightGray">Premium Users</div>
                                                            <div className="font-semibold flex gap-1 text-sm text-primaryDark">
                                                                {currencySymbol}{premiumPrice.toFixed(2)}
                                                            </div>
                                                            <div className="text-xs text-green-600">
                                                                ({discountPercent}% Discount Applied)
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Desktop Layout */}
                                    <div className="hidden md:block">
                                        <div className="flex flex-col sm:flex-row items-center justify-between bg-gray-100 rounded-md shadow-sm p-5 border border-gray-200">
                                            {/* Carrier Logo */}
                                            <div className="flex-shrink-0 mb-4 sm:mb-0 sm:mr-4">
                                                <div className="w-12 h-12 p-1 rounded bg-white shadow-sm">
                                                    <img
                                                        src={rate.carrier === 'FedEx' ? fedexIcon : ServiceIcon}
                                                        alt="Shipping Logo"
                                                        className="w-full h-full object-contain"
                                                    />
                                                </div>
                                            </div>

                                            {/* Grid Columns */}
                                            <div className="grid grid-cols-5 w-full gap-4 text-sm text-gray-800">
                                                {/* Carrier Name */}
                                                <div>
                                                    <div className="text-xs text-gray-400">Shipping Service</div>
                                                    <div className="font-medium">{rate.carrier}</div>
                                                </div>

                                                {/* Chargeable Weight */}
                                                <div>
                                                    <div className="text-xs text-gray-400">Chargeable Weight</div>
                                                    <div className="font-semibold">{chargeableWeight} kg</div>
                                                </div>

                                                {/* Weight Slab */}
                                                <div>
                                                    <div className="text-xs text-gray-400">Weight Slab</div>
                                                    <div className="font-semibold">{rate.weightSlab} kg</div>
                                                </div>

                                                {/* Free User Price */}
                                                <div className="flex items-center gap-2">
                                                    <div className="w-8 h-8 p-1 rounded bg-white shadow-sm">
                                                        <img
                                                            src={Package}
                                                            alt="Free Icon"
                                                            className="w-full h-full object-contain"
                                                        />
                                                    </div>
                                                    <div>
                                                        <div className="text-xs text-gray-400">Free Users</div>
                                                        <div className="font-semibold flex items-center gap-1">
                                                            {currencySymbol}{normalPrice.toFixed(2)}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Premium User Price */}
                                                <div className="flex items-center gap-2">
                                                    <div className="w-8 h-8 p-1 rounded bg-lime shadow-sm">
                                                        <img
                                                            src={PremiumIcon}
                                                            alt="Premium Icon"
                                                            className="w-full h-full object-contain"
                                                        />
                                                    </div>
                                                    <div>
                                                        <div className="text-xs text-gray-400">Premium Users</div>
                                                        <div className="font-semibold flex items-center gap-1">
                                                            {currencySymbol}{premiumPrice.toFixed(2)}
                                                        </div>
                                                        <div className="text-xs w-full text-green-600">
                                                            ({discountPercent}% Discount Applied)
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Bottom Button */}
                    {userDetails?.id && (
                        <div className="flex justify-end mt-6 max-sm:w-full">
                            <Button
                                icon={<PlusOutlined />}
                                iconPosition="end"
                                className="!bg-primaryDark !text-white !p-3 rounded-lg max-sm:w-full"
                                onClick={() => setIsAddParcelPopup(true)}
                            >
                                Add a New Parcel
                            </Button>
                        </div>
                    )}
                </>
            )}

            {userDetails?.id && (
                <AddIncomingParcels
                    handleCancel={handleCancelAddParcel}
                    isModalOpen={isAddParcelPopup}
                    parcelData={{}}
                />
            )}
        </div>
    );
};

export default ShippingOptions;
