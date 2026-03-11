import { useEffect, useState } from 'react';
import { Modal } from 'antd';
import ViewPackageDetail from '../pages/parcelManagement/ViewPackageDetail';

export default function PackageViewWrapper({
    isViewPackage,
    setIsViewPackage,
    selectedParcel,
    selectedTab,
    consolidating,
    handleEditParcel,
    setIsAddParcelPopup,
    disableEditItem,
    setDisableEditItem,
}) {
    const [isMobile, setIsMobile] = useState(false);

    // Detect screen size once and on resize
    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 640); // sm breakpoint
        handleResize(); // run on mount
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    if (!isViewPackage) return null;

    return (
        <>
            {/* Mobile (Modal) */}
            {isMobile ? (
                <div className="fixed inset-0 min-h-screen z-50 flex sm:hidden">
                    <Modal
                        open={isViewPackage}
                        className="antModal-package-detail"
                        onCancel={() => setIsViewPackage(false)}
                        footer={null}
                        closable={false}
                        centered={false}
                        style={{
                            top: 0, // ensures it starts from the top
                            padding: 0,
                        }}
                        bodyStyle={{
                            height: '95vh',
                            padding: 0,
                            overflowY: 'auto',
                        }}
                    >
                        <ViewPackageDetail
                            selectedParcel={selectedParcel}
                            setIsViewPackage={setIsViewPackage}
                            isIncoming={selectedTab === 'Incoming'}
                            isDelivered={selectedTab === 'Delivered'}
                            isDispatched={selectedTab === 'Out for Delivery'}
                            atWareHouse={selectedTab === 'At Warehouse'}
                            isConsolidate={consolidating}
                            handleEditParcel={handleEditParcel}
                            setIsAddParcelPopup={setIsAddParcelPopup}
                            setDisableEditItem={setDisableEditItem}
                            disableEditItem={disableEditItem}
                        />
                    </Modal>
                </div>
            ) : (
                // Desktop (inline sidebar)
                <div className="bg-white py-6 rounded-lg space-y-6 flex flex-col justify-between md:w-full xl:w-[480px] 2xl:w-[480px] transition-all duration-300 ease-in-out transform animate-slide-in">
                    <ViewPackageDetail
                        selectedParcel={selectedParcel}
                        setIsViewPackage={setIsViewPackage}
                        isIncoming={selectedTab === 'Incoming'}
                        isDelivered={selectedTab === 'Delivered'}
                        isDispatched={selectedTab === 'Out for Delivery'}
                        atWareHouse={selectedTab === 'At Warehouse'}
                        isConsolidate={consolidating}
                        handleEditParcel={handleEditParcel}
                        setIsAddParcelPopup={setIsAddParcelPopup}
                        setDisableEditItem={setDisableEditItem}
                        disableEditItem={disableEditItem}
                    />
                </div>
            )}
        </>
    );
}
