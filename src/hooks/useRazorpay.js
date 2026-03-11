import { useState, useEffect } from 'react';

const useRazorpay = () => {
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;

        script.onload = () => {
            setIsLoaded(true);
        };

        script.onerror = () => {
            setIsLoaded(false);
            console.error('Razorpay SDK could not be loaded.');
        };

        document.body.appendChild(script);

        return () => {
            // Attempt to find and remove the script when the component unmounts
            const scripts = Array.from(document.getElementsByTagName('script'));
            const razorpayScript = scripts.find(
                (s) => s.src === 'https://checkout.razorpay.com/v1/checkout.js',
            );
            if (razorpayScript) {
                document.body.removeChild(razorpayScript);
            }
        };
    }, []);

    return isLoaded;
};

export default useRazorpay;
