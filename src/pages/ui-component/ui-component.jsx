import React, { useState } from 'react';
import { Typography } from '../../components/common';
import { successNotification } from '../../components/Modals/notifications';
import { Button } from '../../components/common';
import { ParcelImagesModal } from '../../components/Modals/ParcelImages';

const UiComponent = () => {
    const [showParcelImageModal, setShowParcelImageModal] = useState(false)
    const imageUrls = [
        "https://images.unsplash.com/photo-1519125323398-675f0ddb6308", // Person with laptop
        "https://images.unsplash.com/photo-1503023345310-bd7c1de61c7d", // Mountain landscape
        "https://images.unsplash.com/photo-1498050108023-c5249f4df085", // Office workspace
        "https://images.unsplash.com/photo-1551963831-b3b1ca40c98e",     // Breakfast
        "https://images.unsplash.com/photo-1522770179533-24471fcdba45", // Beach sunset
        "https://images.unsplash.com/photo-1444418776041-9c7e33cc5a9c", // Forest
        "https://images.unsplash.com/photo-1519125323398-675f0ddb6308", // Person with laptop
        "https://images.unsplash.com/photo-1503023345310-bd7c1de61c7d", // Mountain landscape
        "https://images.unsplash.com/photo-1498050108023-c5249f4df085", // Office workspace
        "https://images.unsplash.com/photo-1551963831-b3b1ca40c98e",     // Breakfast
        "https://images.unsplash.com/photo-1522770179533-24471fcdba45", // Beach sunset
        "https://images.unsplash.com/photo-1444418776041-9c7e33cc5a9c", // Forest
      ];
    return (
        <div className="p-8">
            <Typography type="h3"> # Typography</Typography>
            <section className="flex flex-col gap-4">
                <Typography className="text-center">Heading tags (grotesk)</Typography>
                <Typography
                    variant="h1"
                    type="h1"
                >
                    Heading 1 - [h1, size = 70px]
                </Typography>
                <Typography
                    variant="h2"
                    type="h2"
                >
                    Heading 2 - [h2, size = 60px]
                </Typography>
                <Typography
                    variant="h3"
                    type="h3"
                >
                    Heading 3 - [h3, size = 48px]
                </Typography>
                <Typography
                    variant="h4"
                    type="h4"
                >
                    Heading 4 - [h4, size = 36px]
                </Typography>
                <Typography
                    variant="h5"
                    type="h5"
                >
                    Heading 5 - [h5, size = 28px]
                </Typography>
                <Typography
                    variant="h6"
                    type="h6"
                >
                    Heading 6 - [h6, size = 20px]
                </Typography>
                <Typography
                    variant="h6"
                    type="h7"
                >
                    Heading 7 - [h7, size = 16px]
                </Typography>
            </section>

            <section className="flex flex-col gap-4">
                <Typography
                    type="b1"
                    className="text-center"
                >
                    Body tags (manrope)
                </Typography>

                <Typography
                    variant="p"
                    type="b1"
                >
                    Body 1 - [b1, size = 28px] - Manrope/SemiBold/28
                </Typography>

                <Typography
                    variant="p"
                    type="b2"
                >
                    Body 2 - [b2, size = 16px] - Manrope/SemiBold/16
                </Typography>

                <Typography
                    variant="p"
                    type="b3"
                >
                    Body 3 - [b3, size = 14px] - Manrope/SemiBold/14
                </Typography>

                <Typography
                    variant="p"
                    type="b4"
                >
                    Body 4 - [b4, size = 12px] - Manrope/SemiBold/12
                </Typography>
            </section>

            <section className="flex flex-col gap-4">
                <Typography className="text-center">Label tags (grotesk)</Typography>

                <Typography
                    variant="p"
                    type="l1"
                >
                    Label 1 - [ l1, size = 18px] - Space Grotesk/Normal/18
                </Typography>

                <Typography
                    variant="p"
                    type="l2"
                >
                    Label 2 - [ l2, size = 16px] - Space Grotesk/Normal/16
                </Typography>

                <Typography
                    variant="p"
                    type="l3"
                >
                    Label 3 - [ l3, size = 14px] - Space Grotesk/Medium/14
                </Typography>

                <Typography
                    variant="p"
                    type="l4"
                >
                    Label 4 - [ l4, size = 12px] - Space Grotesk/Medium/12
                </Typography>
            </section>

            <Typography
                className="mt-10"
                type="h1"
            >
                {' '}
                # Color's Schema
            </Typography>

            <section
                id="colors-schema"
                className="p-8"
            >
                <h2 className="text-2xl font-bold mb-6">Color Schema</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
                    {/* Gray */}
                    {[
                        {
                            name: '--color-gray-50',
                            value: 'var(--color-gray-50)',
                            color: 'gray-50',
                        },
                        {
                            name: '--color-gray-100',
                            value: 'var(--color-gray-100)',
                            color: 'gray-100',
                        },
                        {
                            name: '--color-gray-200',
                            value: 'var(--color-gray-200)',
                            color: 'gray-200',
                        },
                        {
                            name: '--color-gray-800',
                            value: 'var(--color-gray-800)',
                            color: 'gray-800',
                        },
                        {
                            name: '--color-gray-900',
                            value: 'var(--color-gray-900)',
                            color: 'gray-900',
                        },

                        // Black
                        {
                            name: '--color-black-500',
                            value: 'var(--color-black-500)',
                            color: 'black-500',
                        },

                        // Lime
                        {
                            name: '--color-lime-50',
                            value: 'var(--color-lime-50)',
                            color: 'lime-50',
                        },
                        // Green
                        {
                            name: '--color-green-50',
                            value: 'var(--color-green-50)',
                            color: 'green-50',
                        },
                        {
                            name: '--color-green-100',
                            value: 'var(--color-green-100)',
                            color: 'green-100',
                        },
                        // Red
                        { name: '--color-red-50', value: 'var(--color-red-50)', color: 'red-50' },
                        {
                            name: '--color-red-100',
                            value: 'var(--color-red-100)',
                            color: 'red-100',
                        },
                        // Yellow
                        {
                            name: '--color-yellow-50',
                            value: 'var(--color-yellow-50)',
                            color: 'yellow-50',
                        },
                        // Blue
                        {
                            name: '--color-blue-50',
                            value: 'var(--color-blue-50)',
                            color: 'blue-50',
                        },
                        // Orange
                        {
                            name: '--color-orange-50',
                            value: 'var(--color-orange-50)',
                            color: 'orange-50',
                        },
                        // Purple
                        {
                            name: '--color-purple-50',
                            value: 'var(--color-purple-50)',
                            color: 'purple-50',
                        },
                        // Teal
                        {
                            name: '--color-teal-50',
                            value: 'var(--color-teal-50)',
                            color: 'teal-50',
                        },
                        // Mint
                        {
                            name: '--color-mint-50',
                            value: 'var(--color-mint-50)',
                            color: 'mint-50',
                        },
                        // Lavender
                        {
                            name: '--color-lavender-50',
                            value: 'var(--color-lavender-50)',
                            color: 'lavender-50',
                        },
                    ].map((color) => (
                        <div
                            key={color.name}
                            className="flex flex-col items-center"
                        >
                            <div
                                className="w-16 h-16 rounded shadow border border-gray-200 mb-2  cursor-pointer"
                                style={{ backgroundColor: `var(${color.name})` }}
                                onClick={() => {
                                    navigator.clipboard.writeText(color.color);
                                    successNotification(`Copied to clipboard ${color.color}`);
                                }}
                            ></div>
                            <div className="text-xs font-mono text-gray-700 text-center">
                                {color.name}
                            </div>
                            <div className="text-xs font-mono text-gray-500 text-center">
                                <span className="text-xl">
                                    {typeof window !== 'undefined'
                                        ? getComputedStyle(
                                              document.documentElement,
                                          ).getPropertyValue(color.name) || color.value
                                        : color.value}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <div className="w-[200px] flex flex-col gap-4">
                <Button type="primary">Primary Button</Button>
                <Button
                    type="primary"
                    disabled={true}
                >
                    Primary Disabled
                </Button>

                <Button
                    type="primary"
                    isLoading={true}
                >
                    Primary Loading
                </Button>

                <Button type="secondary">Secondary Button</Button>

                <Button
                    type="secondary"
                    isLoading={true}
                >
                    Secondary Loading
                </Button>

                <Button
                    type="secondary"
                    disabled={true}
                >
                    Secondary Disabled
                </Button>
            </div>

            <Button
            onClick={()=>setShowParcelImageModal(!showParcelImageModal)}
            >
                Show Parcel Images
            </Button>

            <ParcelImagesModal
                isPremium={false}
                isOpen={showParcelImageModal}
                onClose={()=>setShowParcelImageModal(!showParcelImageModal)}
                images={imageUrls}
            />
        </div>
    );
};

export default UiComponent;
