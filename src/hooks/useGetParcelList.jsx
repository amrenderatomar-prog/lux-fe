import { useMemo } from 'react';

/**
 * Custom hook to process parcel list data and return structured parcel lists
 * @param {Object} parcelList - The parcel list data object
 * @returns {Object} - Object containing parcelsList (combined and transformed parcels)
 */
const useGetParcelList = (parcelList) => {
    const updatedParcelList = useMemo(() => {
        if (!parcelList?.data) {
            return [];
        }

        // Get pending parcels at warehouse
        const pendingParcelsAtWarehouse =
            parcelList?.data?.combinedParcels?.filter(
                (parcel) => parcel?.consolidationStatus === 'pending consolidation',
            ) || [];

        // Map pending consolidation parcels
        const pendingConsolidationParcels = pendingParcelsAtWarehouse
            ?.map((parcel) => {
                return (
                    parcel.parcels?.map((individualParcel) => ({
                        ...individualParcel,
                        consolidationStatus: parcel.consolidationStatus,
                    })) || []
                );
            })
            .flat();

        // Get standalone parcels
        const standaloneParcelList = parcelList?.data?.standaloneParcels || [];

        // Combine pending and standalone parcels
        const pendingAndStandAloneParcel = [
            ...standaloneParcelList,
            ...pendingConsolidationParcels,
        ];

        // Get consolidated parcels at warehouse
        const consolidatedParcelsAtWarehouse =
            parcelList?.data?.combinedParcels?.filter(
                (parcel) => parcel?.consolidationStatus === 'consolidate',
            ) || [];

        const updatedStandaloneParcelList = (standaloneParcelsList) =>
            standaloneParcelsList?.map((parcel) => {
                if (parcel.consolidationStatus === 'pending consolidation') {
                    return {
                        storeName: parcel?.storeName,
                        trackingNumber: parcel?.trackingNumber || '-',
                        arrivalDate: parcel?.updatedAt,
                        deliveryDate: '',
                        customs: parcel?.customs,
                        warehouse: parcel?.warehouse,
                        status: 'pending consolidation',
                    };
                } else {
                    return {
                        ...parcel,
                        arrivalDate: parcel?.createdAt,
                    };
                }
            });

        const updatedCombinedParcelList = (combinedParcelsList) =>
            combinedParcelsList?.map((parcel) => {
                return {
                    ...parcel,
                    storeName:
                        parcel?.consolidationStatus === 'pending consolidation'
                            ? parcel?.parcels.map((p) => p.storeName).join(', ')
                            : 'Consolidated',
                    trackingNumber: parcel?.trackingNumber || '-',
                    arrivalDate: parcel?.updatedAt,
                    deliveryDate: '',
                    customs: parcel.parcels.map((item) => item.customs).flat(),
                    warehouse: parcel?.parcels[0]?.warehouse,
                    status: parcel?.consolidationStatus,
                    parcels: parcel.parcels,
                };
            });

        const standaloneParcels = updatedStandaloneParcelList(pendingAndStandAloneParcel);

        console.log('consolidatedParcelsAtWarehouse', consolidatedParcelsAtWarehouse);

        const combinedParcels = updatedCombinedParcelList(consolidatedParcelsAtWarehouse);

        console.log('updatedParcelList 2', [...standaloneParcels, ...combinedParcels]);

        return [...standaloneParcels, ...combinedParcels];
    }, [parcelList]);

    return {
        parcelsList: updatedParcelList,
    };
};

export default useGetParcelList;
