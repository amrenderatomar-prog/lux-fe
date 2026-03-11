import { Modal, Table } from 'antd';
import BorderCard from '../ui/BorderCard';
import { STATUS_COLOR } from '../../lib/tableConstent';
import DynmicBoderCard from '../ui/DynmicBoderCard';
import { useGetCombinedParcelLogByIdQuery, useGetParcelLogsQuery } from '../../pages/parcelManagement/feature/parcelApi';

const columns = [
    {
        title: 'Date & Time',
        dataIndex: 'datetime',
        key: 'datetime',
    },
    {
        title: 'Event',
        dataIndex: 'event',
        key: 'event',
    },
    {
        title: 'Description',
        dataIndex: 'description',
        key: 'description',
    },
];


export default function ShipmentDetailsModal({ isModalOpen, handleOk, handleCancel = () => {}, selectedShipment }) {
    const CustomStatusComponent = ({ value }) => (
        <div
            className={`${STATUS_COLOR[value]} px-2 py-1 rounded text-nowrap font-medium text-primaryDark text-center w-fit`}
        >
            {value}
        </div>
    );
    console.log("----------------------------------------------------",selectedShipment);
    
    const {data:parcelLogs} = useGetParcelLogsQuery({parcelId:selectedShipment?.key}, {skip: selectedShipment?.parcel_type !== "parcel"})
    const {data:combinedParcelLogs,} = useGetCombinedParcelLogByIdQuery(selectedShipment?.key, {skip: selectedShipment?.parcel_type !== "combined"})
    
    // Prepare the correct logs array based on parcel type
    const logs = selectedShipment?.parcel_type === "combined"
        ? (combinedParcelLogs?.data || [])
        : (parcelLogs?.data || []);

    // Map logs to table data
    const tableData = logs.map((log, idx) => ({
        key: log.id || idx,
        datetime: log.createdAt ? new Date(log.createdAt).toLocaleString() : '',
        event: log.event || '',
        description: log.description || '',
        shipmentStatus: log.parcel?.shipmentStatus ? log.parcel.shipmentStatus.toLowerCase() : '',
    }));

    return (
        <Modal
            title="Shipment Details"
            open={isModalOpen}
            onCancel={handleCancel}
            // width={900}
            footer={null}
            centered
            className="antModal"
        >
            <div className="border border-stroke rounded-2xl mb-6 flex flex-col">
                {/* <-------------------------upper ---------------------> */}
                <div className="flex w-full justify-between border-b border-stroke">
                    <DynmicBoderCard
                        copy={true}
                        title="Tracking Number"
                        value={selectedShipment?.tracking_number}
                    />
                    <DynmicBoderCard
                        copy={true}
                        title="Carrier"
                        value={selectedShipment?.carrier}
                    />
                    <DynmicBoderCard
                        copy={true}
                        title={`${selectedShipment?.parcel_type==="combined" ? "Combined Parcel ID" : "Parcel ID"}`}
                        value={selectedShipment?.parcel_id}
                    />
                </div>
                {/* <-------------------lower ------------------------> */}
                <div className="flex w-full justify-between">
                    <DynmicBoderCard
                        copy={false}
                        title="Status"
                        customComponent={<CustomStatusComponent value={selectedShipment?.status} />}
                    />
                </div>
            </div>

            <BorderCard className="pt-6 ">
                <div className=" text-primaryDark font-semibold text-sm mb-4">
                    Tracking Progress Timeline
                </div>
                <Table
                    columns={columns}
                    dataSource={tableData}
                    pagination={false}
                    rowKey="key"
                    className=" border border-stroke  rounded-lg"
                />
            </BorderCard>
        </Modal>
    );
}
