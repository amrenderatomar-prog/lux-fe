import tickIcon from '../../assets/icons/tick_icon.svg';
import dashboardIcon from '../../assets/images/illustraion_kyc.png';
import { ArrowRightOutlined } from '@ant-design/icons';
import KYCVerificationModal from '../../components/Modals/KYCVerificationModal';
import { useState } from 'react';

const CustomerDashboardWelcomeSection = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);

    const showModal = () => {
        setIsModalOpen(true);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
    };

    return (
        <div className="bg-white rounded-lg p-6 max-sm:p-4 w-full flex justify-between items-center">
            <div className="w-[50%] max-sm:w-full">
                <div className="flex flex-col gap-2 mb-6">
                    <h3 className="font-semibold">Welcome to Shopandsource,</h3>
                    <p className="text-xs text-lightGray">
                        Verify your identity in just 15 seconds to unlock full warehouse access.
                        Your data stays 100% private, encrypted, and used only for customs and fraud prevention.
                        We never share it without your consent.
                    </p>
                </div>

                <div className="flex flex-col gap-4 mb-8">
                    <h5 className="text-xs font-semibold">What You Need to Do</h5>
                    <div className="flex flex-col gap-2">
                        <div className="flex gap-2">
                            <img
                                src={tickIcon}
                                alt="tick icon"
                            />
                            <p className="text-xs text-lightGray">
                                Upload a valid government-issued ID
                            </p>
                        </div>
                        <div className="flex gap-2">
                            <img
                                src={tickIcon}
                                alt="tick icon"
                            />
                            <p className="text-xs text-lightGray">
                                Complete the verification in just 15 seconds
                            </p>
                        </div>
                    </div>
                </div>

                <button
                    onClick={showModal}
                    className="bg-black-500 text-white rounded-lg py-3 px-6 font-medium max-sm:w-full max-sm:text-sm cursor-pointer"
                >
                    Complete Verification Now
                    <span className='ml-2'> <ArrowRightOutlined /></span>
                   
                </button>
            </div>

            <div className="w-[30%] p-10 max-sm:hidden">
                <img
                    src={dashboardIcon}
                    alt="static img"
                />
            </div>

            <KYCVerificationModal
                isModalOpen={isModalOpen}
                handleCancel={handleCancel}
            />
        </div>
    );
};

export default CustomerDashboardWelcomeSection;
