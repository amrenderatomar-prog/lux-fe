import { Button, Modal, Table } from 'antd';
import BorderCard from '../ui/BorderCard';
import DynmicBoderCard from '../ui/DynmicBoderCard';
import StatusCard from '../ui/StatusCard';

const TransactionDetails = ({ isModalOpen, handleOk, handleCancel, transactionData }) => {
    // console.log('transactionData', transactionData);
    // console.log('transactionData', transactionData);
    const columns = [
        {
            title: 'Date & Time',
            dataIndex: 'datetime',
            key: 'datetime',
        },
        {
            title: 'Event Description',
            dataIndex: 'event',
            key: 'event',
        },
        {
            title: 'Location',
            dataIndex: 'location',
            key: 'location',
        },
    ];

    const data = [
        {
            key: '1',
            datetime: '28 Mar, 2025 10:30 hrs',
            event: 'Package received at warehouse',
            location: 'New York, USA',
        },
        {
            key: '2',
            datetime: '31 Mar, 2025 10:30 hrs',
            event: 'Dispatched to carrier',
            location: 'New York, USA',
        },
        {
            key: '3',
            datetime: '15 Aug, 2024 14:45 hrs',
            event: 'Customs clearance completed',
            location: 'New York, USA',
        },
        {
            key: '4',
            datetime: '22 Nov, 2023 09:15 hrs',
            event: 'Out for delivery',
            location: 'Mumbai, India',
        },
        {
            key: '5',
            datetime: '5 Jan, 2026 18:00 hrs',
            event: 'Delivered',
            location: 'Mumbai, India',
        },
    ];

    return (
        <Modal
            title="Transaction Details"
            open={isModalOpen}
            onOk={handleOk}
            onCancel={handleCancel}
            footer={null}
            centered
            className="antModal-invoice"
        >
            <div className="border border-stroke rounded-2xl mb-6 flex flex-col">
                {/* <-------------------------upper ---------------------> */}
                {/* {console.log('transactionData', transactionData)} */}
                <div className="flex w-full justify-between border-b border-stroke">
                    {/* <DynmicBoderCard copy={true} title="Transaction ID" value="TXN-583920174" /> */}
                    <DynmicBoderCard
                        copy={true}
                        title="Transaction ID"
                        value={transactionData?.transaction_id || transactionData?.invoiceId || ''}
                    />
                    <DynmicBoderCard
                        copy={true}
                        title="User Name"
                        value={transactionData?.user_name || transactionData?.userName || ''}
                    />
                    <DynmicBoderCard
                        copy={true}
                        title="Email"
                        value={transactionData?.email || '-' || ''}
                    />
                    {/* <DynmicBoderCard copy={false} title="User Name" imgSrc="https://www.nopcommerce.com/images/thumbs/0008769_dhl-express-shipping.jpeg" /> */}
                    <DynmicBoderCard
                        copy={true}
                        title="Transaction Date & Time"
                        value={
                            new Date(
                                transactionData?.transaction_date_time ||
                                    transactionData?.invoiceDate ||
                                    '',
                            ).toLocaleString('en-GB', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                                hour12: false, // Set to true for AM/PM
                                timeZone: 'UTC', // Keep time in UTC
                            }) + ' hrs' || ''
                        }
                    />
                </div>
                {/* <-------------------lower ------------------------> */}
                <div className="flex w-full justify-between">
                    {/* <DynmicBoderCard copy={false} title="Carrier" imgSrc="https://www.nopcommerce.com/images/thumbs/0008769_dhl-express-shipping.jpeg" /> */}
                    <DynmicBoderCard
                        copy={false}
                        title="Amount Paid"
                        value={transactionData?.amount_paid || transactionData?.invoiceAmount || ''}
                    />
                    <DynmicBoderCard
                        copy={false}
                        title="Payment Method"
                        value={transactionData?.payment_method || '-' || ''}
                    />
                    <DynmicBoderCard
                        copy={true}
                        title="Invoice ID"
                        value={transactionData?.invoice_id || transactionData?.invoiceId || ''}
                    />
                    <DynmicBoderCard
                        copy={false}
                        title="Transaction Type"
                        customComponent={
                            <StatusCard
                                value={
                                    transactionData?.transaction_type ||
                                    transactionData?.invoiceType ||
                                    ''
                                }
                            />
                        }
                    />
                </div>
            </div>

            {/* <div className=" text-primaryDark text-sm font-semibold mb-4">Membership Details</div>
            <div className="border border-stroke rounded-2xl mb-6 flex flex-col">
                <div className="flex w-full justify-between border-b border-stroke">
                    <DynmicBoderCard
                        copy={false}
                        title="Membership Type"
                        value={
                            transactionData?.membershipDetails?.membershipType.toUpperCase() ||
                            'Free User'
                        }
                    />
                    <DynmicBoderCard
                        copy={false}
                        title="Price"
                        value={
                            transactionData?.membershipDetails?.planPrice
                                ? new Intl.NumberFormat('en-IN', {
                                      style: 'currency',
                                      currency: 'INR',
                                  }).format(transactionData.membershipDetails.planPrice)
                                : '-'
                        }
                    />
                    <DynmicBoderCard
                        copy={false}
                        title="Billing Cycle"
                        value={transactionData?.membershipDetails?.billingCycle || '-'}
                    />
                </div>
                <div className="flex w-full justify-between">
                    <DynmicBoderCard
                        copy={false}
                        title="Start Date"
                        value={
                            transactionData?.membershipDetails?.startDate
                                ? new Date(
                                      transactionData.membershipDetails.startDate,
                                  ).toLocaleDateString()
                                : '-'
                        }
                    />
                    <DynmicBoderCard
                        copy={false}
                        title="End Date"
                        value={
                            transactionData?.membershipDetails?.endDate
                                ? new Date(
                                      transactionData.membershipDetails.endDate,
                                  ).toLocaleDateString()
                                : '-'
                        }
                    />
                </div>
            </div> */}
            {/* <-----------------------------table--------------------------------------> */}
            {/* <div className=" flex gap-x-4">
                <div>
                    <BorderCard className="pt-6 ">
                        <div className=" text-primaryDark font-semibold text-sm mb-4">
                            Invoice Breakdown
                        </div>
                        <Table
                            columns={columns}
                            dataSource={data}
                            pagination={false}
                            rowKey="key"
                            className=" border border-stroke  rounded-lg"
                            // scroll={{ y:true }}
                            // scroll={{ y: "max-content" }} s// Ensures the table itself can scroll horizontally
                        />
                    </BorderCard>
                </div>
                <div>
                    <BorderCard className="pt-6 ">
                        <div className=" text-primaryDark font-semibold text-sm mb-4">
                            Payment History & Transactions
                        </div>
                        <Table
                            columns={columns}
                            dataSource={data}
                            pagination={false}
                            rowKey="key"
                            className=" border border-stroke  rounded-lg"
                            // scroll={{ y:true }}
                            // scroll={{ y: "max-content" }} s// Ensures the table itself can scroll horizontally
                        />
                    </BorderCard>
                </div>
            </div> */}
        </Modal>
    );
};

export default TransactionDetails;
