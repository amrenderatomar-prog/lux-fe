import React from 'react';
import { Typography } from '../components/common/Typography/Typography';

const PrivacyPolicyPage = () => {
    const sections = [
        {
            title: 'Introduction',
            content: (
                <p>
                    Shop &amp; Source (&quot;Shop &amp; Source&quot;, &quot;we&quot;,
                    &quot;us&quot;, &quot;our&quot;) operates a shop-and-ship technology platform
                    (the &quot;Service&quot;). This Privacy Policy explains how we collect, use,
                    disclose, store, and protect personal data when you access or use the Service.
                    By using the Service (including creating an account, completing KYC, or placing
                    shipment requests), you acknowledge and consent to the practices described in
                    this Policy.
                </p>
            ),
        },
        {
            title: 'Who We Are',
            content: (
                <p>
                    Shop &amp; Source operates as a technology facilitation platform that
                    coordinates with independent third-party providers such as partner warehouses,
                    courier companies, customs brokers/clearance agents, payment processors, and
                    identity verification providers. We do not physically transport parcels.
                </p>
            ),
        },
        {
            title: 'Information We Collect',
            content: (
                <p>
                    We may collect the following categories of personal data (depending on how you
                    use the Service):
                    <br />
                    • Account &amp; identity details: name, date of birth, nationality, and similar
                    identifiers.
                    <br />
                    • Contact details: phone number, email address, and delivery/billing addresses.
                    <br />
                    • KYC / verification data: government ID details, selfies, proof of address, and
                    verification results collected via our KYC providers (including Sumsub).
                    <br />
                    • Shipment and transaction data: invoices/receipts, declared value, item
                    description, consignee/importer details, tracking and delivery status, payment
                    confirmations.
                    <br />
                    • Communications: messages with support, emails, call logs (if applicable), and
                    feedback.
                    <br />
                    • Technical and usage data: IP address, device identifiers, browser/app version,
                    log data, and analytics events.
                    <br />• Cookies and similar technologies data (see &quot;Cookies &amp;
                    Tracking&quot; below).
                </p>
            ),
        },
        {
            title: 'How We Collect Information',
            content: (
                <p>
                    We collect personal data in the following ways:
                    <br />
                    • Directly from you when you register, complete KYC, upload invoices, create
                    shipment requests, or contact support.
                    <br />
                    • Automatically when you use the Service (e.g., device data, log data, cookies,
                    analytics).
                    <br />• From third parties that help us provide the Service (e.g., KYC providers
                    like Sumsub, payment processors, partner warehouses, couriers, brokers, and
                    carriers), including shipment status updates and compliance signals.
                </p>
            ),
        },
        {
            title: 'How We Use Your Information',
            content: (
                <p>
                    We use personal data for the following purposes:
                    <br />
                    • Provide and operate the Service (account setup, dashboard access, shipment
                    coordination).
                    <br />
                    • Identity verification and compliance (KYC, fraud prevention, risk management).
                    <br />
                    • Customs clearance and regulatory requirements (where KYC/information is
                    required to clear or deliver shipments).
                    <br />
                    • Payments, billing, invoicing, refunds/credits (if any), and accounting.
                    <br />
                    • Customer support, service communications, and operational notifications.
                    <br />
                    • Improve the Service (analytics, testing, performance, troubleshooting).
                    <br />• Protect our users, Partners, and the Service (security, abuse
                    prevention, legal enforcement).
                </p>
            ),
        },
        {
            title: 'Legal Bases / Grounds for Processing',
            content: (
                <p>
                    Where required under applicable data protection laws, we process personal data
                    on one or more of the following grounds:
                    <br />
                    • Contract: to provide the Service you request (e.g., account access and
                    shipment coordination).
                    <br />
                    • Consent: for KYC submission, certain communications, and optional features
                    where consent is required.
                    <br />
                    • Legal obligation: to comply with applicable laws and requests from competent
                    authorities (including customs and regulatory requirements).
                    <br />• Legitimate interests: to secure the Service, prevent fraud/abuse,
                    maintain records, and improve our platform—balanced against your rights.
                </p>
            ),
        },
        {
            title: 'KYC and Identity Verification (Sumsub)',
            content: (
                <p>
                    KYC checks are conducted using third-party identity verification providers,
                    including Sumsub. These providers may collect and process your identity
                    documents, biometric/selfie data (where used), and verification outcomes. We
                    rely on these providers&apos; checks and do not independently authenticate
                    identity documents beyond the checks and results they provide.
                    <br />
                    <br />
                    Failure to complete KYC or providing incorrect/expired information may prevent
                    you from using the Service or may delay/stop shipment processing.
                </p>
            ),
        },
        {
            title: 'Cookies & Tracking',
            content: (
                <p>
                    We use cookies, SDKs, pixels, and similar technologies to help the Service
                    function, keep it secure, and understand usage.
                    <br />
                    • Strictly necessary: required for login, security, and core functionality.
                    <br />
                    • Preferences: to remember choices and settings.
                    <br />
                    • Analytics: to understand how users interact with the Service and to improve
                    performance.
                    <br />
                    <br />
                    You may control cookies through your browser settings. If you disable certain
                    cookies or device permissions, parts of the Service may not work correctly.
                </p>
            ),
        },
        {
            title: 'Marketing Communications',
            content: (
                <p>
                    We may send service-related communications (such as shipment updates, compliance
                    requests, and billing notices). Where permitted, we may also send promotional
                    messages (e.g., product updates or offers). You can opt out of promotional
                    communications using the unsubscribe link (if available) or through your account
                    preferences/support channels. Opting out of promotions will not stop essential
                    service communications.
                </p>
            ),
        },
        {
            title: 'Sharing of Personal Data',
            content: (
                <p>
                    We may share personal data with the following categories of recipients, strictly
                    as needed to provide the Service and comply with law:
                    <br />
                    • KYC and identity verification providers (including Sumsub).
                    <br />
                    • Partner warehouses (receiving, inspection, consolidation, dispatch).
                    <br />
                    • Courier companies, carriers, delivery agents (shipping and delivery).
                    <br />
                    • Customs brokers/clearance agents and customs authorities/government agencies
                    where required.
                    <br />
                    • Payment processors, banks, fraud-prevention and risk providers.
                    <br />
                    • IT and infrastructure providers (hosting, analytics, customer support tools).
                    <br />
                    • Professional advisers (legal/accounting) and authorities where required by
                    law.
                    <br />
                    <br />
                    We do not sell your personal data. We may disclose personal data as part of a
                    business transaction (e.g., merger or acquisition), subject to appropriate
                    safeguards.
                </p>
            ),
        },
        {
            title: 'International Data Transfers',
            content: (
                <p>
                    Because we operate cross-border logistics coordination, your personal data may
                    be transferred to, processed in, and stored in multiple countries (including
                    where our Partners, service providers, or users are located). We take reasonable
                    steps to ensure appropriate safeguards are used for cross-border transfers where
                    required by applicable law.
                </p>
            ),
        },
        {
            title: 'Data Retention',
            content: (
                <p>
                    We retain personal data only for as long as necessary for the purposes described
                    in this Policy, including to meet legal, regulatory, tax, audit,
                    fraud-prevention, and dispute-handling requirements. Retention periods vary
                    depending on the type of data and operational/legal needs. We may retain
                    de-identified or aggregated data for analytics and improvements.
                </p>
            ),
        },
        {
            title: 'Data Security',
            content: (
                <p>
                    We use reasonable administrative, technical, and organizational measures
                    designed to protect personal data against unauthorized access, loss, misuse,
                    alteration, or disclosure. However, no method of transmission or storage is
                    completely secure, and we cannot guarantee absolute security.
                </p>
            ),
        },
        {
            title: 'Your Rights',
            content: (
                <p>
                    Depending on your location and applicable law, you may have rights to request
                    access to, correction of, deletion of, or restriction/objection to certain
                    processing of your personal data, and in some cases data portability. Some
                    requests may be limited where we must retain data for legal/compliance reasons
                    or where verification is required.
                </p>
            ),
        },
        {
            title: 'How to Exercise Your Rights',
            content: (
                <p>
                    To make a privacy request, contact us through the support channels provided
                    within the Service. We may need to verify your identity before responding. We
                    aim to respond within a reasonable timeframe and in accordance with applicable
                    law.
                </p>
            ),
        },
        {
            title: 'Complaints',
            content: (
                <p>
                    If you believe we have not handled your personal data appropriately, you can
                    raise a complaint via our support channels. We will investigate and respond
                    within a reasonable timeframe. You may also have the right to lodge a complaint
                    with your local data protection authority where applicable.
                </p>
            ),
        },
        {
            title: 'Third-Party Services',
            content: (
                <p>
                    The Service may link to or integrate with third-party services. This Policy does
                    not cover the privacy practices of third parties, and we encourage you to review
                    their policies (including Sumsub and relevant carriers/Partners).
                </p>
            ),
        },
        {
            title: 'Children',
            content: (
                <p>
                    The Service is not intended for individuals under the age of 18. We do not
                    knowingly collect personal data from children. If you believe a minor has
                    provided us personal data, contact us via support channels and we will take
                    appropriate steps.
                </p>
            ),
        },
        {
            title: 'Updates to This Policy',
            content: (
                <p>
                    We may update this Privacy Policy from time to time. The updated version will be
                    posted on our platform and will take effect upon posting (or as otherwise
                    stated). Continued use of the Service after updates constitutes acceptance of
                    the revised Policy.
                </p>
            ),
        },
        {
            title: 'Contact',
            content: (
                <p>
                    For questions about this Privacy Policy or our data practices, please contact us
                    through the support channels provided on our website/app/dashboard.
                </p>
            ),
        },
    ];

    return (
        <div className="p-6 max-sm:p-4 bg-bg space-y-6 max-sm:space-y-4 h-full max-sm:h-fit overflow-y-auto w-full max-sm:w-screen min-md:pt-20">
            <div className="bg-white p-6 rounded-lg space-y-6 h-max">
                {/* Header */}
                <div className="flex flex-col items-center justify-center">
                    <Typography
                        variant="h2"
                        type="b1"
                        className="!text-black-500 mb-4"
                    >
                        Privacy Policy
                    </Typography>
                    <div
                        variant="h4"
                        type="b1"
                        className="!text-black-500 mb-4 text-md"
                    >
                        Shop & Source (Shop-and-Ship Platform)
                    </div>
                    <div>Effective date: 06 February 2026</div>
                </div>
                <div className="border-b border-stroke pb-6">
                    <Typography
                        variant="p"
                        type="b3"
                        className="!font-normal !text-gray-800 leading-relaxed"
                    >
                        This Privacy Policy describes how Shop &amp; Source collects, uses, and
                        protects your personal data when you use our shop-and-ship platform and
                        related services. Please read it carefully to understand how we handle your
                        information.
                    </Typography>
                </div>

                {/* Sections */}
                <div className="space-y-8">
                    {sections.map((section, index) => (
                        <div
                            key={index}
                            className="border-b border-stroke pb-6 last:border-b-0 last:pb-0"
                        >
                            <Typography
                                variant="h3"
                                type="b2"
                                className="!text-black-500 mb-4"
                            >
                                {section.title}
                            </Typography>
                            <div className="text-gray-800 space-y-3">
                                <Typography
                                    variant="div"
                                    type="b4"
                                    className="!font-normal !text-gray-800 leading-relaxed"
                                >
                                    {section.content}
                                </Typography>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Footer */}
                <div className="pt-6 border-t border-stroke mt-6">
                    <Typography
                        variant="p"
                        type="b4"
                        className="!font-normal !text-lightGray"
                    >
                        Last updated:{' '}
                        {new Date().toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                        })}
                    </Typography>
                </div>
            </div>
        </div>
    );
};

export default PrivacyPolicyPage;
