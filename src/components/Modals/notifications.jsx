import { CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { notification } from 'antd';

// success toast
export const successNotification = (message) => {
    notification.success({
        message: (
            <div className="flex gap-4 text-sm font-medium">
                <h6 className="success-notification-text">{message}</h6>
            </div>
        ),
        icon: <CheckCircleOutlined />,
        duration: 3,
        placement: 'topRight',
        style: {
            color: 'green',
        },
    });
};

// error toast
export const errorNotification = (message) => {
    notification.error({
        message: (
            <div className="flex gap-4 text-sm font-medium">
                <h6 className="error-notification-text">{message}</h6>
            </div>
        ),
        icon: <CloseCircleOutlined />,
        duration: 3,
        placement: 'topRight',
        style: {
            color: 'red',
        },
    });
};
