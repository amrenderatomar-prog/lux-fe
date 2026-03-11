import React from 'react';
import { Typography } from '../components/common/Typography/Typography';

const TermsAndConditionPage = () => {
    const sections = [
        {
            title: 'Definitions',
            content: (
                <>
                    <ul className="space-y-3 list-disc list-inside pl-4">
                        <li className="mb-2">
                            <strong>"Shop & Source"</strong>, <strong>"we"</strong>,{' '}
                            <strong>"us"</strong>, <strong>"our"</strong> means the operator of the
                            Service, acting as a technology platform.
                        </li>
                        <li>
                            <strong>"User"</strong>, <strong>"you"</strong>, <strong>"your"</strong>{' '}
                            means any person or entity using the Service.
                        </li>
                        <li>
                            <strong>"Partner"</strong> means third-party companies providing
                            warehousing, courier, shipping, customs brokerage, clearance, or
                            delivery services.
                        </li>
                        <li>
                            <strong>"Shipment"</strong> means a parcel or set of parcels forwarded
                            through the Service.
                        </li>
                        <li>
                            <strong>"KYC"</strong> means identity verification and related checks
                            required to use the Service.
                        </li>
                        <li>
                            <strong>"Prohibited Items"</strong> means items restricted or prohibited
                            by law, carriers, aviation rules, or our dashboard list.
                        </li>
                    </ul>
                </>
            ),
        },
        {
            title: 'Our Role: Technology Platform Only',
            content: (
                <p>
                    Shop & Source provides a platform that helps you obtain international warehouse
                    addresses, manage inbound parcels, request shipping, and pay charges through a
                    unified dashboard. We coordinate with Partners to arrange transport, customs
                    clearance, and final delivery. We do not physically carry shipments, do not
                    issue carrier waybills as the transporting carrier, and do not provide customs
                    brokerage services ourselves.
                    <br />
                    <br />
                    All transportation, clearance, and delivery services are performed by Partners
                    under their own operating licences and terms. You agree that your Shipment may
                    be subject to the terms and conditions of the relevant carriers, brokers, and
                    warehouse operators.
                </p>
            ),
        },
        {
            title: 'Eligibility, Account Use, and Communications',
            content: (
                <p>
                    You must be able to form a legally binding contract in your jurisdiction to use
                    the Service. You agree to provide accurate information when creating an account
                    and when submitting shipment details, invoices, or declarations. You are
                    responsible for maintaining account security and for all activities conducted
                    through your account.
                    <br />
                    <br />
                    We may send service communications (email, SMS, WhatsApp, in-app notifications)
                    related to account activity, shipments, payments, and compliance.
                </p>
            ),
        },
        {
            title: 'KYC Verification (Mandatory) and Use of KYC for Clearance',
            content: (
                <p>
                    To access and use the Service, you must successfully complete identity
                    verification ("KYC") as part of account verification. We use third-party
                    identity verification providers, including Sumsub, to conduct KYC checks in
                    accordance with applicable anti-money laundering (AML), counter-terrorism
                    financing (CTF), customs, and regulatory requirements.
                    <br />
                    <br />
                    You agree to provide accurate, complete, and up-to-date KYC information and
                    documents. Failure to complete KYC, providing false or misleading details, or
                    failing re-verification requests may result in account restriction, shipment
                    holds, refusal of service, or termination without liability to us.
                    <br />
                    <br />
                    You expressly authorize us and our Partners (including partner warehouses,
                    couriers, customs brokers and clearance agents) to use, share, and submit your
                    KYC information for customs clearance, regulatory compliance, shipment
                    processing, and delivery. You acknowledge that customs authorities may require
                    identity verification of the importer/consignee and you consent to disclosure of
                    your KYC details to such authorities or their authorized agents where required.
                    <br />
                    <br />
                    We are not responsible for delays, seizure, penalties, rejection, return, or
                    destruction of a Shipment arising from incomplete, incorrect, expired, or
                    non-compliant KYC information. All resulting costs (including storage,
                    penalties, return shipping, or disposal) are your responsibility.
                </p>
            ),
        },
        {
            title: 'Parcel Receipt, Inspection Authority, Storage and Processing',
            content: (
                <p>
                    We operate with partner warehouse facilities (including in China, India, the
                    United Kingdom, and the United States). When your parcels arrive at a partner
                    warehouse, you authorize the warehouse and/or our operational team to receive,
                    scan, photograph, measure, re-label, re-pack (if needed), consolidate, and
                    otherwise process the parcel to facilitate shipping and compliance.
                    <br />
                    <br />
                    <strong>Inspection authority:</strong> You expressly authorize partner warehouse
                    staff to open and inspect any incoming parcel without liability, including to
                    verify contents, check condition, identify Prohibited Items, determine proper
                    handling requirements, or prepare customs and shipping documentation.
                    <br />
                    <br />
                    We may refuse to process or ship items that are unsafe, restricted, improperly
                    packaged, or otherwise non-compliant. Any additional handling, repacking, or
                    disposal costs will be charged to you.
                </p>
            ),
        },
        {
            title: 'Prohibited and Restricted Items',
            content: (
                <p>
                    You must not use the Service to purchase, store, forward, or ship Prohibited
                    Items. It is your responsibility to ensure goods are lawful to export from the
                    origin country and import into the destination country and comply with carrier
                    and aviation rules. Our dashboard includes a Prohibited Items List which forms
                    part of these Terms.
                    <br />
                    <br />
                    <strong>Consequences:</strong> If a Shipment contains Prohibited Items (or items
                    reasonably suspected to be prohibited), we and/or our Partners may refuse the
                    Shipment, surrender it to authorities, and/or arrange for seizure or destruction
                    as required. You are not entitled to any refund in such cases. You agree that we
                    may report suspected illegal shipments to relevant authorities and you will be
                    solely responsible for any legal consequences, fines, or penalties.
                    <br />
                    <br />
                    You agree to indemnify and hold us harmless for any claim, cost, or damage
                    arising from your shipment of Prohibited Items or breach of applicable laws.
                </p>
            ),
        },
        {
            title: 'Shipping, Consolidation, and Delivery',
            content: (
                <p>
                    Once you request forwarding, we will coordinate shipping through Partners.
                    Transit times are estimates and not guaranteed. Delays may occur due to carrier
                    operations, customs processing, weather, security checks, capacity constraints,
                    or events beyond our control.
                    <br />
                    <br />
                    We and our Partners may consolidate or split Shipments for efficiency and lawful
                    customs processing. Where feasible, we may use streamlined or low-value
                    clearance processes and may clear multiple Shipments together where permitted.
                    <br />
                    <br />
                    <strong>Documentation limitation:</strong> Due to consolidated or streamlined
                    clearance processes, we may be unable to provide detailed customs clearance
                    documentation or a formal tax invoice for each individual Shipment. You will
                    receive a notification or cost breakdown for charges paid through the Service.
                    If you require detailed customs documentation or a tax invoice in your name, you
                    should use an alternative service provider that supports those requirements.
                    <br />
                    <br />
                    You are responsible for providing a correct delivery address and ensuring
                    successful receipt. Re-delivery, storage, or return charges caused by incorrect
                    address, non-availability, or refusal to accept delivery are payable by you.
                </p>
            ),
        },
        {
            title: 'Customs Clearance, Declared Value, Duties and Taxes',
            content: (
                <p>
                    <strong>Customer responsibility:</strong> International Shipments may incur
                    import duties, taxes (including GST/VAT), and other charges. Unless explicitly
                    stated otherwise for a specific route, all duties, taxes, and clearance charges
                    are your responsibility.
                    <br />
                    <br />
                    <strong>Declared value:</strong> Customs clearance will be performed based on
                    the declared value you provide (including invoices/receipts) or, if missing or
                    unreliable, a reasonable assessed value determined by the partner warehouse,
                    carrier, or broker. You remain responsible for any consequences of
                    undervaluation, misdeclaration, or failure to provide accurate information.
                    <br />
                    <br />
                    <strong>Agency appointment:</strong> You appoint us and our Partners as your
                    agents solely to facilitate customs clearance, which may include submitting
                    declarations and documents in connection with the Shipment. We do not provide
                    legal or tax advice and do not guarantee acceptance by customs authorities.
                    <br />
                    <br />
                    <strong>Collection of clearance charges:</strong> Where a Partner is unable to
                    collect duties/taxes/clearance fees directly from you (including where
                    prepayment is required or Partners bill the account holder), you authorize us to
                    collect such charges on the Partner's behalf, including charging your saved
                    payment method or issuing an invoice payable before release or delivery.
                    <br />
                    <br />
                    Non-payment of duties/taxes/clearance fees may result in storage, return,
                    abandonment, seizure, or destruction. You will bear all related costs and no
                    shipping fees will be refunded.
                </p>
            ),
        },
        {
            title: 'Fees, Rate Changes, and Non-Refundability',
            content: (
                <p>
                    You agree to pay all applicable charges, including shipping fees, handling fees,
                    warehousing fees (if any), consolidation/repacking fees (if any),
                    membership/subscription fees (if applicable), fuel/currency surcharges, and any
                    duties/taxes/clearance fees we advance or collect on behalf of Partners.
                    <br />
                    <br />
                    <strong>Rate changes:</strong> Rates may change without notice due to carrier
                    updates, fuel costs, currency fluctuations, seasonal surcharges, or compliance
                    requirements. Quoted estimates are not final until the Shipment is processed
                    based on actual weight/dimensions and handling requirements.
                    <br />
                    <br />
                    <strong>All shipping fees are non-refundable:</strong> Except where required by
                    non-excludable law, all shipping charges and related fees are non-refundable
                    once services are performed or a Shipment is processed/dispatched, including
                    where a Shipment is delayed, returned, undeliverable, or confiscated due to
                    reasons outside our control (including customs actions or user-provided
                    information).
                    <br />
                    <br />
                    We may, at our sole discretion, issue credits or refunds for clear billing
                    errors or where a service is cancelled before it is performed.
                    Membership/subscription fees are generally non-refundable unless expressly
                    stated otherwise.
                </p>
            ),
        },
        {
            title: 'Loss, Damage, and Limitation of Liability',
            content: (
                <p>
                    Because Partners transport and deliver Shipments, any loss or damage occurring
                    in transit is generally subject to the carrier's terms and liability limits. We
                    may assist you with claims, but we do not guarantee a successful claim outcome.
                    <br />
                    <br />
                    <strong>Our liability cap:</strong> To the maximum extent permitted by law, our
                    aggregate liability for any single Shipment is limited to the lesser of (a) the
                    declared value of the goods (or reasonably determined value), or (b) USD $100
                    per Shipment. We are not liable for any loss exceeding USD $100.
                    <br />
                    <br />
                    <strong>No consequential damages:</strong> We are not liable for indirect,
                    incidental, special, consequential or punitive damages, including loss of
                    profits, business, data, or opportunity, even if foreseeable.
                    <br />
                    <br />
                    We recommend additional protection/insurance for high-value items where
                    available. If you do not purchase any offered protection, you accept the above
                    limitations.
                </p>
            ),
        },
        {
            title: 'Events Beyond Our Control',
            content: (
                <p>
                    We are not responsible for delays or failures caused by events outside our
                    reasonable control, including acts of government, customs actions, carrier
                    disruptions, strikes, war, terrorism, natural disasters, pandemics, and system
                    or infrastructure outages affecting Partners.
                </p>
            ),
        },
        {
            title: 'User Responsibilities and Compliance',
            content: (
                <p>
                    You are responsible for: (a) legality of items; (b) correct consignee/importer
                    details; (c) accurate invoices and declared values; (d) completing KYC; (e)
                    compliance with all import/export rules; and (f) promptly paying all charges.
                    You agree not to use the Service for fraud, money laundering, or unlawful
                    activity.
                </p>
            ),
        },
        {
            title: 'Indemnification',
            content: (
                <p>
                    You agree to indemnify, defend and hold harmless Shop & Source and its owners,
                    directors, employees, contractors, affiliates, Partners, and agents from any
                    claims, losses, penalties, liabilities, costs, and expenses (including
                    reasonable legal fees) arising out of or related to: your use of the Service,
                    your Shipments, misdeclarations, Prohibited Items, failure to pay duties/taxes,
                    KYC non-compliance, or breach of these Terms.
                </p>
            ),
        },
        {
            title: 'Suspension and Termination',
            content: (
                <p>
                    We may suspend or terminate access to the Service at any time if we reasonably
                    suspect fraud, illegal activity, Prohibited Items, non-payment, or breach of
                    these Terms, or where required by law or Partner compliance policies.
                    Termination does not remove your obligation to pay outstanding charges or your
                    liability for prior Shipments.
                </p>
            ),
        },
        {
            title: 'Data Processing and Cross-Border Sharing',
            content: (
                <p>
                    Using the Service involves processing and sharing personal data (including KYC
                    data) with verification providers (including Sumsub), partner warehouses,
                    couriers, customs brokers, and authorities where required. Data may be processed
                    and stored in multiple countries. You consent to such processing and transfers
                    as necessary to provide the Service and comply with law.
                    <br />
                    <br />
                    We act as a platform facilitator and do not independently authenticate documents
                    beyond the checks performed by our verification partners and Partner processes.
                </p>
            ),
        },
        {
            title: 'Changes to Service and Terms',
            content: (
                <p>
                    We may update these Terms, rates, and service features at any time. Updated
                    Terms will be posted on the Service and become effective upon posting (or on the
                    date stated). Continued use after changes constitutes acceptance.
                </p>
            ),
        },
        {
            title: 'Governing Law and Jurisdiction',
            content: (
                <p>
                    These Terms are governed by the laws of Australia. You agree that any dispute
                    arising from or relating to the Service will be subject to the exclusive
                    jurisdiction of the courts of Australia.
                </p>
            ),
        },
        {
            title: 'Miscellaneous',
            content: (
                <p>
                    <strong>Severability:</strong> If any part of these Terms is unenforceable, the
                    remainder remains in effect.
                    <br />
                    <br />
                    <strong>No waiver:</strong> Our failure to enforce any right is not a waiver.
                    <br />
                    <br />
                    <strong>Entire agreement:</strong> These Terms and any policies referenced
                    (including the Prohibited Items List and any route-specific conditions shown in
                    the dashboard) form the entire agreement between you and us regarding the
                    Service.
                    <br />
                    <br />
                    By creating an account, completing KYC, or placing a shipment request, you
                    acknowledge that you have read, understood, and agreed to these Terms.
                </p>
            ),
        },
    ];

    return (
        <div className="p-6 max-sm:p-4 bg-bg space-y-6 max-sm:space-y-4 h-full max-sm:h-fit overflow-y-auto w-full max-sm:w-screen min-md:pt-20">
            <div className="bg-white p-6 rounded-lg space-y-6 h-max">
                {/* Header Section */}
                <div className="flex flex-col items-center justify-center">
                    <Typography
                        variant="h2"
                        type="b1"
                        className="!text-black-500 mb-4"
                    >
                        Terms & Conditions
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
                        These Terms govern your access to and use of the Shop & Source website,
                        mobile app, and related services (collectively, the "Service"). By creating
                        an account, completing KYC, or placing a shipment request, you agree to be
                        bound by these Terms.
                    </Typography>
                    <div className="mt-4 p-4 bg-[#FEF3C7] border border-[#FCD34D] rounded-lg">
                        <Typography
                            variant="p"
                            type="b4"
                            className="!font-semibold !text-gray-900 mb-2"
                        >
                            Important Notice
                        </Typography>
                        <Typography
                            variant="p"
                            type="b4"
                            className="!font-normal !text-gray-800"
                        >
                            Shop & Source operates as a technology facilitation platform. We are not
                            a carrier, freight forwarder, or customs broker. Transportation and
                            customs clearance are performed by independent third-party logistics
                            providers, couriers, customs brokers, and partner warehouses
                            ("Partners").
                        </Typography>
                        <Typography
                            variant="p"
                            type="b4"
                            className="!font-normal !text-gray-800 mt-2"
                        >
                            This document is provided for general contractual clarity and is not a
                            substitute for independent legal advice.
                        </Typography>
                    </div>
                </div>

                {/* Terms Sections */}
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

export default TermsAndConditionPage;
