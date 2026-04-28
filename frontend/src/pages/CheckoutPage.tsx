<<<<<<< HEAD
import { Typography } from 'antd';

const CheckoutPage = () => (
  <div style={{ padding: 24 }}>
    <Typography.Title>Checkout</Typography.Title>
  </div>
);

export default CheckoutPage;
=======
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Button,
  Card,
  Empty,
  Form,
  Input,
  message,
  Space,
  Spin,
  Table,
  Typography,
} from 'antd';
import { ShoppingOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { useCart, type CartItem } from '../api/cart';
import { useCreateOrder } from '../api/orders';
import PaymentMethod from '../components/PaymentMethod';

const { Title, Text } = Typography;

const PLACEHOLDER =
  'data:image/svg+xml;base64,' +
  'PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iMTAwIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxyZWN0IHdpZHRoPSI4MCIgaGVpZ2h0PSIxMDAiIGZpbGw9IiNmMGYwZjAiLz48dGV4dCB4PSI0MCIgeT0iNTAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIiBmaWxsPSIjYmZiZmJmIiBmb250LXNpemU9IjEyIj5ObyBDb3ZlcjwvdGV4dD48L3N2Zz4=';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { data: items = [], isLoading } = useCart();
  const createOrder = useCreateOrder();
  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [form] = Form.useForm();

  const total = items.reduce((sum, item) => sum + (item.sub_total ?? 0), 0);

  const columns: ColumnsType<CartItem> = [
    {
      title: '图书',
      dataIndex: 'book_title',
      key: 'book',
      render: (_: any, record: CartItem) => (
        <Space>
          <img
            src={record.book_cover_image_url || PLACEHOLDER}
            alt={record.book_title ?? ''}
            style={{ width: 48, height: 64, objectFit: 'cover', borderRadius: 4 }}
            onError={(e) => {
              (e.target as HTMLImageElement).src = PLACEHOLDER;
            }}
          />
          <div>
            <Text strong ellipsis style={{ maxWidth: 180, display: 'block' }}>
              {record.book_title}
            </Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.book_author}
            </Text>
          </div>
        </Space>
      ),
    },
    {
      title: '单价',
      dataIndex: 'book_price',
      key: 'price',
      width: 100,
      render: (price: number) => <Text>¥{Number(price).toFixed(2)}</Text>,
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 80,
    },
    {
      title: '小计',
      dataIndex: 'sub_total',
      key: 'subtotal',
      width: 100,
      render: (sub: number) => (
        <Text strong style={{ color: '#e74c3c' }}>
          ¥{Number(sub).toFixed(2)}
        </Text>
      ),
    },
  ];

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const order = await createOrder.mutateAsync({
        shipping_address: values.shipping_address,
        payment_method: paymentMethod,
      });
      message.success('订单创建成功');
      navigate(`/orders/${order.id}`);
    } catch (err: any) {
      if (err?.response?.data?.detail) {
        message.error(err.response.data.detail);
      } else if (err?.errorFields) {
        // form validation error, do nothing
      } else {
        message.error('创建订单失败');
      }
    }
  };

  if (isLoading) {
    return (
      <Spin
        size="large"
        style={{ display: 'block', textAlign: 'center', marginTop: 120 }}
      />
    );
  }

  if (items.length === 0) {
    return (
      <div style={{ textAlign: 'center', paddingTop: 120 }}>
        <Empty description="购物车是空的，请先添加商品">
          <Link to="/cart">
            <Button type="primary" icon={<ShoppingOutlined />}>
              返回购物车
            </Button>
          </Link>
        </Empty>
      </div>
    );
  }

  return (
    <div style={{ padding: 24, maxWidth: 900, margin: '0 auto' }}>
      <Title level={3} style={{ marginBottom: 24 }}>
        结算
      </Title>

      <Card title="订单汇总" style={{ marginBottom: 24 }}>
        <Table
          columns={columns}
          dataSource={items}
          rowKey="id"
          pagination={false}
          scroll={{ x: 600 }}
          summary={() => (
            <Table.Summary.Row>
              <Table.Summary.Cell index={0} colSpan={3}>
                <Text strong>合计</Text>
              </Table.Summary.Cell>
              <Table.Summary.Cell index={1}>
                <Text strong style={{ color: '#e74c3c', fontSize: 16 }}>
                  ¥{Number(total).toFixed(2)}
                </Text>
              </Table.Summary.Cell>
            </Table.Summary.Row>
          )}
        />
      </Card>

      <Card title="收货信息" style={{ marginBottom: 24 }}>
        <Form form={form} layout="vertical">
          <Form.Item
            name="shipping_address"
            label="收货地址"
            rules={[{ required: true, message: '请输入收货地址' }]}
          >
            <Input.TextArea
              rows={3}
              placeholder="请输入详细收货地址"
              maxLength={500}
              showCount
            />
          </Form.Item>
        </Form>
      </Card>

      <Card title="支付方式" style={{ marginBottom: 24 }}>
        <PaymentMethod value={paymentMethod} onChange={setPaymentMethod} />
      </Card>

      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Space size="large">
            <Text style={{ fontSize: 16 }}>应付金额：</Text>
            <Title level={2} style={{ margin: 0, color: '#e74c3c' }}>
              ¥{Number(total).toFixed(2)}
            </Title>
          </Space>
          <Button
            type="primary"
            size="large"
            loading={createOrder.isPending}
            onClick={handleSubmit}
          >
            提交订单
          </Button>
        </div>
      </Card>
    </div>
  );
}
>>>>>>> task/task-b0849f92fc63
