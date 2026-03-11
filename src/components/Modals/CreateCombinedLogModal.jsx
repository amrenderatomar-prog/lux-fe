// src/components/Modals/CreateCombinedLogModal.jsx
import { Modal, Form, Input, Select, Button } from 'antd';

const { TextArea } = Input;

const CreateCombinedLogModal = ({
    open,
    onCancel,
    onSubmit,
    initialValues,
    eventOptions,
    title,
    okText,
    cancelText,
    loading,
    form,
}) => (
    <Modal
        open={open}
        onCancel={onCancel}
        onOk={form.submit}
        title={title}
        footer={[
            <Button key="cancel" onClick={onCancel}>
                {cancelText || 'Cancel'}
            </Button>,
            <Button key="ok" type="primary" loading={loading} onClick={form.submit}>
                {okText || 'Create Log'}
            </Button>,
        ]}
    >
        <Form
            form={form}
            layout="vertical"
            initialValues={initialValues}
            onFinish={onSubmit}
        >
            <Form.Item
                name="event"
                label="Event"
                rules={[{ required: true, message: 'Please select an event' }]}
            >
                <Select options={eventOptions} placeholder="Select event" />
            </Form.Item>
            <Form.Item
                name="description"
                label="Description"
                rules={[{ required: true, message: 'Please enter a description' }]}
            >
                <TextArea rows={3} placeholder="Description" />
            </Form.Item>
            <Form.Item name="extraInfo" label="Extra Info">
                <Input placeholder="Extra info (optional)" />
            </Form.Item>
        </Form>
    </Modal>
);

export default CreateCombinedLogModal;
