import { Modal } from 'antd';
import { useEffect, useState } from 'react';
import { Button } from '../common';

export function GenerateBillModal({ data, isOpen, handleCancel, type }) {



    console.log(data, "generate Bill Data", data, type);

    const [pdfUrl, setPdfUrl] = useState(null);
    const downloadPdf = () => {
        if (!data) return;
        const url = URL.createObjectURL(data);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'airway-bill.pdf';
        link.click();
        URL.revokeObjectURL(url);
    };

    useEffect(() => {
        if (data && data instanceof Blob && type !== 'UPS') {
            const url = URL.createObjectURL(data);
            setPdfUrl(url);

            return () => {
                URL.revokeObjectURL(url);
            };
        }
    }, [data]);

    return (
        <Modal
            footer={
                <div className="flex gap-2 justify-end">
                    <Button
                        onClick={downloadPdf}
                        className=""
                    >
                        Download PDF
                    </Button>
                    <Button
                        type="secondary"
                        onClick={handleCancel}
                    >
                        Cancel
                    </Button>
                </div>
            }
            open={isOpen}
            onCancel={handleCancel}
        >
            <div className="space-y-4 p-6 ">
                {data?.pdfUrl || pdfUrl ? (
                    <>
                        {/* Show PDF in an iframe */}
                        <iframe
                            src={type === 'UPS' ? data?.pdfUrl : pdfUrl}
                            title="Airway Bill"
                            className="w-full h-[80vh] rounded border"
                        />

                        {/* Download button */}
                    </>
                ) : (
                    <p>Loading PDF...</p>
                )}
            </div>
        </Modal>
    );
}
