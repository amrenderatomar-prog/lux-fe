import React, { useState, useEffect } from 'react';
import { Form, Input, Button, message } from 'antd';
import { MailOutlined } from '@ant-design/icons';
import LoginLogo from '../../assets/images/login_logo.png';
import MainIcon from '/Main_Icon.png';
import ShopAndSourceLogo from '../../assets/icons/Shop&Source.svg';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useLoginMutation, useRegisterMutation } from './authApi';
import { setCredentials } from './authSlice';
import { SIGNUP_MESSAGES } from '../../constants/constants';

const Login = () => {
    const { userLogin } = useAuth();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [register, { isLoading: isRegistering }] = useRegisterMutation();
    const [login, { isLoading: isLoggingIn }] = useLoginMutation();
    const [form] = Form.useForm();
    const [step, setStep] = useState(1);
    const [emailAddress, setEmailAddress] = useState('');

    const [timer, setTimer] = useState(60);
    const [isTimerRunning, setIsTimerRunning] = useState(false);

    useEffect(() => {
        let interval;

        if (step === 2 && isTimerRunning) {
            interval = setInterval(() => {
                setTimer((prev) => {
                    if (prev <= 1) {
                        clearInterval(interval);
                        setIsTimerRunning(false);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }

        return () => clearInterval(interval);
    }, [step, isTimerRunning]);

    const handleResendOTP = async () => {
        try {
            await register({ email: emailAddress }).unwrap();
            message.success('OTP has been resent to your email.');

            setTimer(60);
            setIsTimerRunning(true);
        } catch (error) {
            message.error(error?.data?.message || 'Failed to resend OTP.');
        }
    };

    const onFinish = async (values) => {
        if (step === 1) {
            try {
                await register({ email: values.email }).unwrap();
                setEmailAddress(values.email);
                setStep(2);
                setTimer(60);
                setIsTimerRunning(true);
            } catch (error) {
                console.error('Registration error:', error);
            }
        } else {
            const otpValue = values.otp;
            if (!otpValue || otpValue.length !== 6) {
                return message.error('Please enter a valid 6-digit OTP.');
            }
            try {
                const response = await login({
                    email: emailAddress,
                    otp: otpValue,
                }).unwrap();
                console.log('Login successfull. Role:', response);
                const { message: loginMessage, data } = response;
                const { role, token } = data;
                if (token) {
                    dispatch(setCredentials({ user: role, token }));
                    localStorage.setItem('authToken', token);
                    localStorage.setItem('userRole', role);
                    if (loginMessage === SIGNUP_MESSAGES.LOGIN_EXISTING_USER) {
                        dispatch(setCredentials({ user: role, token }));
                        localStorage.setItem('authToken', token);
                        localStorage.setItem('userRole', role);

                        navigate('/user/dashboard');
                        return;
                    }
                    navigate('/signup');
                }
            } catch (error) {
                console.error('Login error:', error);
                message.error(error?.data?.message);
            }
        }
    };

    return (
        <div className="min-h-screen max-sm:max-h-screen grid grid-cols-1 md:grid-cols-2 max-sm:flex max-sm:flex-col max-sm:gap-3">
            {/* Left Side */}
            <div className="bg-gray-50 p-10 flex flex-col justify-between md:pt-20 ">
                <div>
                    <h2 className="text-3xl   font-semibold text-primaryDark">
                        Welcome to Shop & Source
                    </h2>
                    <p className="text-lightGray text-sm mt-4">
                        Access your dashboard, track shipments, and manage your global shopping with
                        ease. Log in to get started!
                    </p>
                </div>
                <div className="mt-10 max-sm:mt-7">
                    <img
                        src={MainIcon}
                        alt="login logo"
                        className="w-40 h-40 max-md:w-28 max-md:h-28 max-sm:w-24 max-sm:h-24 mx-auto md:mx-0"
                    />
                </div>
            </div>

            {/* Right Side */}
            <div className="flex items-center justify-center p-10">
                <div className="w-full max-w-md space-y-6">
                    <h3 className="text-3xl font-semibold text-primaryDark">
                        {step === 1 ? 'Get Started' : 'Verify OTP'}
                    </h3>

                    <Form
                        form={form}
                        layout="vertical"
                        onFinish={onFinish}
                        autoComplete="off"
                        requiredMark={false}
                    >
                        {step === 1 && (
                            <Form.Item
                                label={
                                    <span className="text-xs text-lightGray">Email Address</span>
                                }
                                name="email"
                                validateTrigger={['onSubmit', 'onChange']}
                                rules={[
                                    {
                                        required: true,
                                        message: 'Please enter your email!',
                                    },
                                    {
                                        type: 'email',
                                        message: 'Please enter a valid email!',
                                    },
                                ]}
                            >
                                <Input
                                    size="large"
                                    prefix={<MailOutlined />}
                                    placeholder="Enter your email"
                                    className="rounded-md border-lime focus:border-lime focus:ring-lime text-base font-medium text-primaryDark"
                                />
                            </Form.Item>
                        )}

                        {step === 2 && (
                            <>
                                <Form.Item
                                    label={
                                        <span className="text-xs text-lightGray">
                                            {`Enter the one-time password sent to your email ${emailAddress} to continue.`}
                                        </span>
                                    }
                                    name="otp"
                                    rules={[
                                        { required: true, message: 'Please enter the OTP!' },
                                        { len: 6, message: 'OTP must be 6 digits!' },
                                    ]}
                                >
                                    <Input.OTP
                                        length={6}
                                        className="w-full"
                                        type="number"
                                        inputStyle={{
                                            width: '45px',
                                            height: '45px',
                                            margin: '0 4px',
                                            fontSize: '16px',
                                            borderRadius: '4px',
                                            border: '1px solid var(--color-stroke)',
                                        }}
                                    />
                                </Form.Item>

                                <div className="flex justify-between items-center mb-4">
                                    <p className="text-xs text-lightGray">Didn’t receive OTP?</p>

                                    <button
                                        type="button"
                                        onClick={handleResendOTP}
                                        disabled={isTimerRunning || isRegistering}
                                        className={`text-sm font-medium ${
                                            isTimerRunning || isRegistering
                                                ? 'text-gray-400 cursor-not-allowed'
                                                : 'text-primaryDark'
                                        }`}
                                    >
                                        {isTimerRunning
                                            ? `Resend OTP in ${timer}s`
                                            : isRegistering
                                            ? 'Resending...'
                                            : 'Resend OTP'}
                                    </button>
                                </div>
                            </>
                        )}

                        <Form.Item>
                            <Button
                                htmlType="submit"
                                size="large"
                                block
                                loading={isRegistering || isLoggingIn}
                                style={{
                                    backgroundColor: '#1F2223',
                                    color: 'white',
                                    border: 'none',
                                }}
                                className="text-white font-medium text-sm"
                            >
                                {step === 1 ? 'Continue' : 'Submit'}
                            </Button>
                        </Form.Item>
                    </Form>
                </div>
            </div>
        </div>
    );
};

export default Login;
