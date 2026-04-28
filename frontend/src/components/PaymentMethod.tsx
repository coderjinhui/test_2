import { Radio, Space, Typography } from 'antd';
import {
  BankOutlined,
  CreditCardOutlined,
  DollarOutlined,
  PayCircleOutlined,
} from '@ant-design/icons';

const { Text } = Typography;

const PAYMENT_OPTIONS = [
  { value: 'credit_card', label: '信用卡', icon: <CreditCardOutlined /> },
  { value: 'debit_card', label: '借记卡', icon: <BankOutlined /> },
  { value: 'paypal', label: 'PayPal', icon: <PayCircleOutlined /> },
  { value: 'bank_transfer', label: '银行转账', icon: <DollarOutlined /> },
];

interface PaymentMethodProps {
  value?: string;
  onChange?: (value: string) => void;
}

export default function PaymentMethod({ value, onChange }: PaymentMethodProps) {
  return (
    <Radio.Group
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
      style={{ width: '100%' }}
    >
      <Space direction="vertical" style={{ width: '100%' }}>
        {PAYMENT_OPTIONS.map((opt) => (
          <Radio key={opt.value} value={opt.value}>
            <Space>
              {opt.icon}
              <Text>{opt.label}</Text>
            </Space>
          </Radio>
        ))}
      </Space>
    </Radio.Group>
  );
}

export { PAYMENT_OPTIONS };
