const updateKeyName = (key) => {
    switch (key) {
        case 'pending consolidation':
            return 'processing';
        case 'consolidate':
            return 'consolidated';
        case 'In Transit':
        case 'in_transit':
        case 'in transit':
            return 'In Transit';
        case 'Out For Delivery':
        case 'out for delivery':
        case 'out_for_delivery':
            return 'Forwarded for Delivery';
        default:
            return key;
    }
};

export default updateKeyName;
