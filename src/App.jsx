import { Provider } from 'react-redux';
import Navigation from './routes/Navigation';
import { store } from './stores/store';
import { ConfigProvider } from 'antd';
import { theme } from './constants/constants';
import { useEffect } from 'react';

function App() {

    useEffect(() => {
        const initDidit = async () => {
            try {
                const { DiditSdk } = await import('@didit-protocol/sdk-web');
                
                if (typeof window !== 'undefined') {
                    DiditSdk.shared.setEnvironment('production'); 
                    // use 'sandbox' if testing
                }

            } catch (error) {
                console.error('Didit SDK failed to load:', error);
            }
        };

        initDidit();
    }, []);

    return (
        <Provider store={store}>
            <ConfigProvider theme={theme}>
                <Navigation />
            </ConfigProvider>
        </Provider>
    );
}

export default App;