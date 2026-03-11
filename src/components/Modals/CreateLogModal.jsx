import { Modal, Form, Select, Input } from 'antd';
import TextArea from 'antd/es/input/TextArea';
import { useEffect } from 'react';

const CreateLogModal = ({
    open,
    onCancel,
    onSubmit,
    initialValues = {},
    eventOptions = [],
    title = 'Create Log',
    okText = 'Create Log',
    cancelText = 'Cancel',
    loading = false,
    form,
}) => {
    // If a form instance is not provided, create one
    const [internalForm] = Form.useForm();
    const usedForm = form || internalForm;

    useEffect(() => {
        if (open) {
            if (initialValues) {
                usedForm.setFieldsValue({
                    event: initialValues.event,
                    description: initialValues.description,
                    extraInfo: initialValues?.metadata?.info || '',
                });
            } else {
                usedForm.resetFields();
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [initialValues, open]);

    const handleOk = () => {
        usedForm
            .validateFields()
            .then((values) => {
                onSubmit(values);
            })
            .catch(() => {});
    };

    return (
        <Modal
            title={title}
            open={open}
            onOk={handleOk}
            onCancel={onCancel}
            okText={okText}
            cancelText={cancelText}
            confirmLoading={loading}
        >
            <Form
                layout="vertical"
                form={usedForm}
            >
                <Form.Item
                    name="event"
                    label="Event"
                    rules={[
                        {
                            required: true,
                            message: 'Please select a event',
                        },
                    ]}
                >
                    <Select placeholder="Select event">
                        {eventOptions.map((event) => (
                            <Select.Option
                                key={event.value || event}
                                value={event.value || event}
                            >
                                {event.label || event}
                            </Select.Option>
                        ))}
                    </Select>
                </Form.Item>
                <Form.Item
                    name="description"
                    label="Description"
                    rules={[
                        {
                            required: true,
                            message: 'Please enter a description',
                        },
                    ]}
                >
                    <TextArea
                        rows={4}
                        placeholder="Enter description..."
                    />
                </Form.Item>
                <Form.Item
                    name="extraInfo"
                    label="Extra Info"
                    rules={[]}
                >
                    <Input placeholder="Enter additional metadata info..." />
                </Form.Item>
            </Form>
        </Modal>
    );
};

export default CreateLogModal;
