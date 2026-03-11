import SumsubWebSdk from '@sumsub/websdk-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Flex, Spin } from 'antd';
import { useUpdateUserProfileMutation } from '../usersPage/feature/userApi';

const KycVerification = () => {
    const location = useLocation();
    const [updateUserProfile, { data: data, isLoading: isLoading, error: error }] =
        useUpdateUserProfileMutation();
    const navigate = useNavigate();
    const accessToken = location?.state?.accessToken ?? '';
    console.log(accessToken, 'token');
    const messageHandler = (message) => {
        console.log(message, 'messagemessagemessagemessagemessage');
    };
    const errorHandler = (err) => {
        console.log(err, 'errerrerrerrerrerr');
    };
    function statusReturner(answer, status, type) {
        if (answer === 'GREEN' && status === 'completed') {
            return {
                kycStatus: 'success',
                isKycDone: true,
            };
        } else if (answer === 'RED' && status === 'completed' && type === 'FINAL') {
            return {
                kycStatus: 'rejected',
                isKycDone: true,
            };
        } else if (answer === 'RED' && status === 'completed' && type === 'RETRY') {
            return {
                kycStatus: 'rejected',
                isKycDone: true,
            };
        } else if (status === 'onHold') {
            return {
                kycStatus: 'onHold',
                isKycDone: false,
            };
        } else if (status === 'pending') {
            return {
                kycStatus: 'kycPending',
                isKycDone: false,
            };
        } else {
            return {};
        }
    }
    return (
        <div className="flex-1">
            <SumsubWebSdk
                accessToken={accessToken}
                expirationHandler={() => {}}
                config={{ country: 'india' }}
                options={{}}
                onMessage={async (data, payload) => {
                    if (payload?.reviewResult?.reviewAnswer) {
                        const apipayload = statusReturner(
                            payload?.reviewResult?.reviewAnswer,
                            payload?.reviewStatus,
                            payload?.reviewResult?.reviewRejectType ?? '',
                        );
                        const response = await updateUserProfile(apipayload);
                        if (response?.data?.data) {
                            navigate(-1);
                        }
                    }
                }}
                onError={errorHandler}
                style={{ height: '100vh', flex: 1 }}
            />
            {isLoading && <Spin size="large" />}
        </div>
    );
};
export default KycVerification;
