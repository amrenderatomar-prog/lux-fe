import { Button } from "../../components/common";
import { useGetParcelDetailQuery, useGetParcelInvoiceQuery } from "./feature/parcelApi";

export function ExportParcelInvoiceButton({ isCombined, selectedParcelId, needInvoice=false }) {
    const queryObj = isCombined
        ? { combineParcelId: selectedParcelId }
        : { parcelId: selectedParcelId };

    const { data: ParcelInvoiceData, isLoading:isInvoiceLoading, error:InvoiceError } = useGetParcelInvoiceQuery(queryObj, {
        skip: !selectedParcelId || !needInvoice, 
    });
    const {data: ParcelData, isLoading:isParcelDataLoading, error:ParcelError} = useGetParcelDetailQuery(queryObj, {
        skip: !selectedParcelId
    })

    if (needInvoice ? isInvoiceLoading : isParcelDataLoading) return <>Loading...</>;
    if (needInvoice? InvoiceError || !ParcelInvoiceData?.data?.pdfUrl : !ParcelData|| ParcelError ) return <>No order for this parcel</>;

    const handleDownload = () => {
        const link = document.createElement("a");
        link.href = needInvoice? ParcelInvoiceData.data.pdfUrl:ParcelData.data.pdfUrl;
        link.download = "invoice.pdf"; 
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <Button onClick={handleDownload} type="secondary" className="h-fit !text-black-500">
            {needInvoice? "Export Invoice" : "Export Parcel Detail"}
        </Button>
    );
}
