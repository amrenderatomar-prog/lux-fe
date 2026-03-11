import { Modal } from 'antd';
import React from 'react';

const PrivacyPolicyModal = ({ isOpen, onClose }) => {
    return (
        <Modal
            title="Privacy Policy"
            open={isOpen}
            onCancel={onClose}
            footer={[
                <button
                    key="close"
                    onClick={onClose}
                    className="rounded-lg p-3 bg-primaryDark text-white cursor-pointer"
                >
                    Close
                </button>,
            ]}
            centered
            width={700}
            className="policyModal"
        >
            <div className="max-h-96 overflow-y-auto px-4 py-2">
                <div className="space-y-4 text-sm text-gray-700">
                    <h3 className="font-semibold text-lg text-gray-900">
                       PrivacyPolicy
                    </h3>

                    <div className="space-y-3">
                        <div>
                            <h4 className="font-medium text-gray-900">1. Identity Verification</h4>
                            <p>
                                By proceeding with KYC verification, you agree to provide accurate
                                and truthful information about your identity. You must submit valid
                                government-issued identification documents.
                            </p>
                        </div>

                        <div>
                            <h4 className="font-medium text-gray-900">
                                2. Data Collection and Processing
                            </h4>
                            <p>
                                We collect and process your personal information including but not
                                limited to your full name, phone number, address, and identification
                                documents for the purpose of identity verification and compliance
                                with regulatory requirements.
                            </p>
                        </div>

                        <div>
                            <h4 className="font-medium text-gray-900">3. Data Security</h4>
                            <p>
                                We implement appropriate technical and organizational measures to
                                protect your personal data against unauthorized access, alteration,
                                disclosure, or destruction.
                            </p>
                        </div>

                        <div>
                            <h4 className="font-medium text-gray-900">4. Third-Party Services</h4>
                            <p>
                                We may use third-party services for identity verification. By
                                accepting these terms, you consent to the processing of your data by
                                our trusted verification partners.
                            </p>
                        </div>

                        <div>
                            <h4 className="font-medium text-gray-900">5. Compliance</h4>
                            <p>
                                KYC verification is required to comply with anti-money laundering
                                (AML) and know your customer (KYC) regulations. Failure to complete
                                verification may result in restricted access to our services.
                            </p>
                        </div>

                        <div>
                            <h4 className="font-medium text-gray-900">6. Data Retention</h4>
                            <p>
                                We will retain your personal data for as long as necessary to
                                fulfill the purposes for which it was collected and to comply with
                                legal obligations.
                            </p>
                        </div>

                        <div>
                            <h4 className="font-medium text-gray-900">7. Your Rights</h4>
                            <p>
                                You have the right to access, correct, or delete your personal data,
                                subject to applicable laws and regulations. Contact our support team
                                for any data-related requests.
                            </p>
                        </div>

                        <div>
                            <h4 className="font-medium text-gray-900">8. Changes to Terms</h4>
                            <p>
                                We reserve the right to update these terms and conditions. Any
                                changes will be communicated to you through appropriate channels.
                            </p>
                        </div>
                    </div>

                    <p className="text-xs text-gray-500 mt-6">
                        Last updated: {new Date().toLocaleDateString()}
                    </p>
                </div>
            </div>
        </Modal>
    );
};

export default PrivacyPolicyModal;
