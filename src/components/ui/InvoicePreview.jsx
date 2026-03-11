import React from 'react';
import { ArrowRightOutlined } from '@ant-design/icons';
import { Typography } from '../../components/common/Typography/Typography';
import { Button } from '../../components/common/Button/Button';
import arrow from '../../assets/icons/invoices-and-payments/arrow.svg';
import ProductImage from '../../assets/images/ProductImage.png';
const InvoicePreview = ({ invoice, isUserFromIndia, onPayAmount }) => {
    const imgURL =
        'https://s3-alpha-sig.figma.com/img/c3a9/88d6/c5225a329fb67653678f132ae5e0d6bd?Expires=1745798400&Key-Pair-Id=APKAQ4GOSFWCW27IBOMQ&Signature=TCcfe20kKk03nF5O3y2miwMJttFLEhfEOsQDK3qzIL6phwV~g6aippB5IRxlM7xGX~OEOf4kw1kUkbQRl8NL80vUeLbRoWJhMnothP7LNvGCofJxj2jlJGT~aSHSufDCn~vEL8arH1qhlJoULl7Myfir9Rn-c45DDTBNCWwerzrnsyK~XwkkE2yxFGl9Aa31IaUKtwwOybhcM38OeLTvdzjzYONk2vWajOTDPNVXophNgyn8I7~kKBddUrlkiSz1YLhuvTucwjxmVGQlDJM~jjZNd0wv-h9R4nOtFKoiEv-V58Y~4LlmFyXVNWT3QblIN27-~Xtset6zKQVBl4rc4A__';

    // fallback for missing invoice
    if (!invoice) return null;

    return (
        <div
            className="bg-bg rounded-lg p-4 col-span-1 flex flex-col gap-4 w-full max-w-md"
            style={{ aspectRatio: '330 / 239' }}
        >
            <div className="flex items-center">
                <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center mr-4">
                    <svg
                        className="w-6 h-6 text-gray-500"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <path
                            d="M21 16V8.00002C20.9996 7.6493 20.9071 7.30483 20.7315 7.00119C20.556 6.69754 20.3037 6.44539 20 6.27002L13 2.27002C12.696 2.09449 12.3511 2.00208 12 2.00208C11.6489 2.00208 11.304 2.09449 11 2.27002L4 6.27002C3.69626 6.44539 3.44398 6.69754 3.26846 7.00119C3.09294 7.30483 3.00036 7.6493 3 8.00002V16C3.00036 16.3508 3.09294 16.6952 3.26846 16.9989C3.44398 17.3025 3.69626 17.5547 4 17.73L11 21.73C11.304 21.9056 11.6489 21.998 12 21.998C12.3511 21.998 12.696 21.9056 13 21.73L20 17.73C20.3037 17.5547 20.556 17.3025 20.7315 16.9989C20.9071 16.6952 20.9996 16.3508 21 16Z"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </div>
                <div>
                    <Typography
                        variant="span"
                        type="b4"
                        className="!font-normal !text-gray-800 "
                    >
                        Invoice ID
                    </Typography>
                    <Typography
                        variant="p"
                        type="b3"
                        className="!text-black-500"
                    >
                        {invoice.invoiceId}
                    </Typography>
                </div>
            </div>

            <div className=" flex items-center justify-between">
                <div className="flex flex-col">
                    <Typography
                        variant="span"
                        type="b4"
                        className="!font-normal !text-gray-800 mb-1"
                    >
                        Parcel
                    </Typography>
                    <Typography
                        variant="p"
                        type="b3"
                        className="!text-black-500"
                    >
                        {invoice.name}
                    </Typography>
                </div>
                <div className="flex items-center">
                    <div className="flex">
                        <img
                            src={imgURL}
                            onError={(e) => (e.target.src = ProductImage)}
                            alt="Product"
                            className="w-12 h-12 rounded-md object-cover"
                        />
                    </div>
                </div>
            </div>

            <div className="flex justify-between">
                <div>
                    <Typography
                        variant="span"
                        type="b4"
                        className="!font-normal !text-gray-800"
                    >
                        Amount Due
                    </Typography>
                    <Typography
                        variant="p"
                        type="b3"
                        className="!text-black-500 mt-1"
                    >
                        {isUserFromIndia ? '₹' : '$'} {invoice?.invoiceAmount}
                    </Typography>
                </div>
                <div>
                    <Typography
                        variant="span"
                        type="b4"
                        className="!font-normal !text-gray-800"
                    >
                        Due Date
                    </Typography>
                    <Typography
                        variant="p"
                        type="b3"
                        className="!text-black-500"
                    >
                        {invoice.dateIssued}
                    </Typography>
                </div>
            </div>

            <Button
                type="primary"
                className="w-full h-14 !flex !items-center !justify-between mt-2 !bg-black-500 text-white rounded-sm p-3 cursor-pointer"
                onClick={onPayAmount}
            >
                <Typography
                    type="b4"
                    variant="span"
                    className="!font-medium !text-white"
                >
                    Pay Invoice ( {isUserFromIndia ? '₹' : '$'} {invoice.invoiceAmount})
                </Typography>
                <span>
                    <img
                        src={arrow}
                        alt=""
                    />
                </span>
            </Button>
        </div>
    );
};

export default InvoicePreview;
