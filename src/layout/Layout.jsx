import { Outlet } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import CommonHeader from '../components/layout/CommonHeader';
import MobileNaviation from '../components/layout/MobileNaviation';
import { Drawer } from 'antd';
import { useState } from 'react';
import { CloseOutlined, MenuOutlined } from '@ant-design/icons';

export default function Layout() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className="flex text-primaryDark h-screen w-screen overflow-hidden">
            {/* Sidebar fixed to the left */}

            <div className="hidden sm:block">
                <Sidebar />
            </div>

            <div className="min-h-screen">
                <Drawer
                    placement="left"
                    open={isSidebarOpen}
                    onClose={() => setIsSidebarOpen(false)}
                    closeIcon={false}
                    className="!p-0 !min-h-screen  " // remove Ant padding
                    bodyStyle={{ padding: 0 }} // prevent bg override
                    width="100vw"
                    title={
                        <div className="flex items-center justify-between w-full px-1 py-2 rounded-md ">
                            <span className="text-base font-semibold">Menu</span>

                            <CloseOutlined
                                className="text-lg cursor-pointer"
                                onClick={() => setIsSidebarOpen(false)}
                            />
                        </div>
                    }
                >
                    <Sidebar setIsSidebarOpen={setIsSidebarOpen} />
                </Drawer>
            </div>

            {/* Main content area with left margin for sidebar */}
            <div className="flex-1 min-w-0 flex flex-col bg-transparent">
                {/* Sticky header at the top */}
                <div className="navbar">
                    <CommonHeader setIsSidebarOpen={setIsSidebarOpen} />
                </div>
                {/* Scrollable content area */}
                <div className="bg-bg/60 flex-1 mt-20 md:mt-0 overflow-y-auto pt-2">
                    {/* <div className="h-[80px]"></div> */}
                    <Outlet />
                </div>
                <MobileNaviation />
            </div>
        </div>
    );
}
