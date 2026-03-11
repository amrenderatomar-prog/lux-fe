import { useSelector } from 'react-redux';
import CustomerDashboardAddressesSection from './CustomerDashboardAddressesSection';
import CustomerDashboardMyParcelSection from './CustomerDashboardMyParcelSection';
import CustomerDashboardShippingAddressSection from './CustomerDashboardShippingAddressSection';
import CustomerDashboardStoresSection from './CustomerDashboardStoresSection';
import CustomerDashboardWelcomeSection from './CustomerDashboardWelcomeSection';
import SumsubWebSdk from '@sumsub/websdk-react';
import { loadCheckoutWebComponents } from '@checkout.com/checkout-web-components';
import CheckoutComponent from '../../components/checkout';
import { useGetProfileQuery } from '../usersPage/feature/userApi';
import { Spin } from 'antd';

const publicKey = '{YOUR_PUBLIC_KEY}';
const CustomerDashboard = ({}) => {
    const { isLoading } = useGetProfileQuery();
    const { userDetails } = useSelector((state) => state.user);
    const messageHandler = (message) => {
        // console.log(message, 'messagemessagemessagemessage');
    };

    const errorHandler = (error) => {
        // console.log(error, 'errorerrorerrorerrorerrorerror');
    };
    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-[calc(100vh)]">
                <Spin size="large" />
            </div>
        );
    }

    return (
        <div className="p-6 max-sm:p-2 space-y-6 max-sm:space-y-4 h-[calc(100vh)] max-sm:h-fit overflow-y-auto min-md:pt-20">
            {/* {!userDetails?.isKycDone && <CustomerDashboardWelcomeSection />} */}
            <CustomerDashboardAddressesSection isKyc={userDetails?.isKycDone} />
            <CustomerDashboardMyParcelSection
                isDashboard={true}
                isKyc={userDetails?.isKycDone}
            />
            <div className="grid grid-cols-2 gap-6">
                <CustomerDashboardStoresSection />
                <CustomerDashboardShippingAddressSection
                    isDashboard={true}
                    isKyc={userDetails?.isKycDone}
                />
            </div>
            {/* <CheckoutComponent /> */}
        </div>
    );
};

export default CustomerDashboard;
