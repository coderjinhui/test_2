import { Button, InputNumber, Space } from 'antd';
import { MinusOutlined, PlusOutlined } from '@ant-design/icons';

interface QuantityInputProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
}

export default function QuantityInput({
  value,
  min = 1,
  max = 99,
  onChange,
}: QuantityInputProps) {
  return (
    <Space>
      <Button
        icon={<MinusOutlined />}
        size="small"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      />
      <InputNumber
        min={min}
        max={max}
        value={value}
        onChange={(v) => v !== null && onChange(v)}
        style={{ width: 60, textAlign: 'center' }}
        controls={false}
      />
      <Button
        icon={<PlusOutlined />}
        size="small"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      />
    </Space>
  );
}
