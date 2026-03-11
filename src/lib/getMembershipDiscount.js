export const getMembershipDiscount = (amount) => {
    const currentAmount = parseFloat(amount).toFixed(2);

    const discount = (currentAmount * 15) / 100;
    return amount - discount;
};

export default getMembershipDiscount;
