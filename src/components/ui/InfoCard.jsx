import { Card, CardContent } from './Card';
import { Typography } from '../../components/common';

const InfoCard = ({ title, description, value, bgColor, isValueACurrency = false }) => {
    const selectedCurrency = localStorage.getItem('selectedCurrency');
    const currencyFormatter = Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: selectedCurrency === 'usd' ? 'USD' : 'INR',
        maximumFractionDigits: 2,
    });

    return (
        <Card className={`rounded-2xl h-[145px] overflow-hidden border-none  ${bgColor}`}>
            <CardContent className="p-6">
                <div className="flex flex-col">
                    <Typography
                        variant="span"
                        type="b3"
                        className="text-lg mb-2 !font-semibold !text-black-500"
                    >
                        {title}
                    </Typography>
                    <Typography
                        variant="span"
                        type="b4"
                        className="text-sm !text-gray-800 !font-normal mb-2"
                    >
                        {description}
                    </Typography>
                    <Typography
                        variant="span"
                        type="b1"
                        className="text-4xl !font-bold mt-2 !text-black-500"
                    >
                        {isValueACurrency ? currencyFormatter.format(value) : value}
                    </Typography>
                </div>
            </CardContent>
        </Card>
    );
};
export default InfoCard;
