import { useSelector } from 'react-redux';
import ShippingAddresses from '../../components/layout/ShippingAddresses';
import CustomerDashboardAddressesSection from '../dashboard/CustomerDashboardAddressesSection';

const Addresses = () => {
    const { userDetails } = useSelector((state) => state.user);
    return (
        <div className="p-6 max-sm:p-4 bg-bg space-y-6 max-sm:space-y-4 h-[calc(100vh)] max-sm:h-fit overflow-y-auto min-md:pt-20">
            <CustomerDashboardAddressesSection
                isKyc={userDetails?.isKycDone}
                isDropDown={false}
            />
            <ShippingAddresses />
        </div>
    );
};
export default Addresses;
