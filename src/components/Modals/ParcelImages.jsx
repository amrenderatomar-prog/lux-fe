import React, { useState } from 'react';
import { Modal } from 'antd';
import { CloseOutlined, ArrowRightOutlined } from '@ant-design/icons';
import { motion, AnimatePresence } from 'framer-motion';
import { Button, Typography } from '../common';
import Rocket from '../../assets/icons/parcel-management/rocket.svg';

export const ParcelImagesModal = ({ isOpen, onClose, images = [], isPremium = true }) => {
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    // Show only first image if not premium, otherwise show all
    const displayImages = isPremium ? images : images.slice(0, 2);
    const thumbnailImages = isPremium ? images : images.slice(0, 2); // Show up to 4 thumbnails

    // const nextImage = () => {
    //     setCurrentImageIndex((prev) => (prev === displayImages.length - 1 ? 0 : prev + 1));
    // };

    // const prevImage = () => {
    //     setCurrentImageIndex((prev) => (prev === 0 ? displayImages.length - 1 : prev - 1));
    // };

    const selectImage = (index) => {
        if (isPremium || (!isPremium && index <= 1)) {
            setCurrentImageIndex(index);
        }
    };
    return (
        <Modal
            open={isOpen}
            onCancel={onClose}
            footer={null}
            width={1000}
            centered
            closeIcon={<CloseOutlined className="!text-black-500 text-xl" />}
            className="parcel-images-modal  "
            styles={{
                body: { padding: 0 },
                header: { display: 'none' },
            }}
        >
            <div className="flex flex-col bg-white rounded-lg  overflow-hidden h-[740px]">
                {/* Header */}
                <div className="flex items-center justify-between p-6 flex-shrink-0">
                    <Typography
                        variant="h2"
                        type="b2"
                        className="text-xl font-semibold !text-black-500"
                    >
                        Parcel Images
                    </Typography>
                </div>

                {/* Main Content */}
                <div className="flex p-3 pr-0 gap-8 flex-1 min-h-0 ">
                    {/* Main Image Display */}

                    <div className="flex-1 flex gap-2 pt-1 flex-col">
                        <div className="relative rounded-lg overflow-hidden aspect-[2.5/1.7] flex-shrink-0">
                            {images?.length !== 0 && (
                                <AnimatePresence mode="wait">
                                    <motion.img
                                        key={currentImageIndex}
                                        src={displayImages[currentImageIndex]}
                                        alt={`Parcel image ${currentImageIndex + 1}`}
                                        className="w-full h-full object-cover"
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 1.05 }}
                                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                                        height={760}
                                        width={481}
                                    />
                                </AnimatePresence>
                            )}

                            {images?.length === 0 && (
                                <div className="w-full h-full flex items-center justify-center">

                                    <h2 className='text-2xl text-center max-md:text-xl'>
                                        Images Not Available For This Parcel
                                    </h2>
                                </div>
                            )}
                        </div>


                        {/* Mobile grid */}
                        <div className="w-full sm:w-36 flex flex-col">
                            <div className="overflow-x-auto overflow-y-hidden p-1">
                                <div className="flex gap-3 pb-2 rounded-lg w-max">
                                    {thumbnailImages.map((image, index) => (
                                        <motion.div
                                            key={index}
                                            className={`relative cursor-pointer rounded-lg overflow-hidden aspect-square flex-shrink-0 ${index === currentImageIndex ? 'border border-gray-400' : ''
                                                }`}
                                            onClick={() => selectImage(index)}
                                            whileHover={{
                                                scale: isPremium || index === 0 ? 1.05 : 1,
                                            }}
                                            transition={{ duration: 0.2 }}
                                        >
                                            <img
                                                src={image}
                                                alt={`Thumbnail ${index + 1}`}
                                                className="w-20 h-20 object-contain"
                                            />
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        </div>


                        {/* Bottom Section */}
                        <div className="pt-6 flex-shrink-0">
                            {!isPremium ? (
                                <div className="flex bg-gray-100 rounded-lg px-4 items-center justify-between max-sm:flex-col">
                                    <div className="p-4">
                                        <Typography
                                            type="b3"
                                            className="text-lg font-medium !text-black-500 mb-2"
                                        >
                                            Want More Photos of Your Parcel?
                                        </Typography>
                                        <Typography
                                            type="b4"
                                            className="!text-gray-800 text-sm mb-4"
                                        >
                                            Upgrade to request additional parcel photos and unlock
                                            premium features.
                                        </Typography>
                                    </div>

                                    <Button
                                        type=""
                                        size="large"
                                        className="bg-lime-50 w-[173px] flex items-center"
                                    >
                                        <Typography
                                            variant="span"
                                            type="b4"
                                            className="!text-black-500"
                                        >
                                            Upgrade to Premium
                                        </Typography>
                                        <img
                                            src={Rocket}
                                            alt=""
                                            className="ml-2"
                                        />
                                    </Button>
                                </div>
                            ) : (
                                <div className="flex bg-gray-100 rounded-lg px-4 items-center justify-between">
                                    <div className="p-4">
                                        <Typography
                                            type="b3"
                                            className="text-lg font-medium !text-black-500 mb-2"
                                        >
                                            Need More Photos of Your Parcel?
                                        </Typography>
                                        <Typography
                                            type="b4"
                                            className="!text-gray-800 !font-normal text-sm"
                                        >
                                            Request extra parcel photos anytime to inspect packaging
                                            or contents.
                                        </Typography>
                                    </div>

                                    <Button
                                        type="primary"
                                        size="large"
                                        className=""
                                    >
                                        <Typography
                                            variant="span"
                                            type="b4"
                                            className="!text-white"
                                        >
                                            Request Additional Photos
                                            <ArrowRightOutlined className="ml-2" />
                                        </Typography>
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Thumbnail Grid - Now Scrollable */}

                    <div className="w-36  flex flex-col max-sm:hidden">
                        <div className="flex-1 overflow-y-auto p-1 ">
                            <div className="flex flex-col gap-3 pb-2 rounded-lg">
                                {thumbnailImages.map((image, index) => (
                                    <motion.div
                                        key={index}
                                        className={`relative cursor-pointer rounded-lg overflow-hidden aspect-square flex-shrink-0 ${index === currentImageIndex ? 'border' : ''
                                            }`}
                                        onClick={() => selectImage(index)}
                                        whileHover={{
                                            scale: isPremium || index === 0 ? 1.05 : 1,
                                        }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        <img
                                            src={image}
                                            alt={`Thumbnail ${index + 1}`}
                                            className="w-full h-full  object-contain"
                                        />
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Modal>
    );
};
