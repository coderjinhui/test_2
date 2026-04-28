<<<<<<< HEAD
import { useParams } from 'react-router-dom';
import { Typography } from 'antd';

const OrderDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  return (
    <div style={{ padding: 24 }}>
      <Typography.Title>Order Detail: {id}</Typography.Title>
    </div>
  );
};

export default OrderDetailPage;
=======
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Button,
  Card,
  Descriptions,
  message,
  Result,
  Space,
  Spin,
  Table,
  Tag,
  Typography,
} from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  LoadingOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { useOrder, type OrderItem } from '../api/orders';
import { usePayOrder } from '../api/payment';

const { Title, Text } = Typography;

const ORDER_STATUS_COLORS: Record<string, string> = {
  pending: 'orange',
  confirmed: 'blue',
  shipped: 'cyan',
  delivered: 'green',
  cancelled: 'red',
};

const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: '待支付',
  confirmed: '已确认',
  shipped: '已发货',
  delivered: '已完成',
  cancelled: '已取消',
};

const PAYMENT_STATUS_COLORS: Record<string, string> = {
  pending: 'orange',
  completed: 'green',
  failed: 'red',
  refunded: 'purple',
};

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  pending: '待支付',
  completed: '支付成功',
  failed: '支付失败',
  refunded: '已退款',
};

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  credit_card: '信用卡',
  debit_card: '借记卡',
  paypal: 'PayPal',
  bank_transfer: '银行转账',
};

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const orderId = Number(id);
  const { data: order, isLoading, error } = useOrder(orderId);
  const payOrder = usePayOrder();
  const [payResult, setPayResult] = useState<'success' | 'failed' | null>(null);

  const handlePay = async () => {
    if (!order) return;
    setPayResult(null);
    try {
      const result = await payOrder.mutateAsync({
        orderId: order.id,
        method: order.payment?.method || 'credit_card',
      });
      if (result.payment?.status === 'completed') {
        setPayResult('success');
        message.success('支付成功');
      } else {
        setPayResult('failed');
        message.error('支付失败，请重试');
      }
    } catch (err: any) {
      setPayResult('failed');
      message.error(err.response?.data?.detail || '支付失败');
    }
  };

  const itemColumns: ColumnsType<OrderItem> = [
    {
      title: '图书',
      dataIndex: 'book_title',
      key: 'book',
      render: (title: string, record: OrderItem) => (
        <Link to={`/books/${record.book_id}`}>
          <Text strong>{title || '未知图书'}</Text>
        </Link>
      ),
    },
    {
      title: '作者',
      dataIndex: 'book_author',
      key: 'author',
      width: 150,
    },
    {
      title: '单价',
      dataIndex: 'unit_price',
      key: 'price',
      width: 100,
      render: (price: number) => `¥${Number(price).toFixed(2)}`,
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 80,
    },
    {
      title: '小计',
      key: 'subtotal',
      width: 100,
      render: (_: any, record: OrderItem) => (
        <Text strong style={{ color: '#e74c3c' }}>
          ¥{(record.quantity * Number(record.unit_price)).toFixed(2)}
        </Text>
      ),
    },
  ];

  if (isLoading) {
    return (
      <Spin
        size="large"
        style={{ display: 'block', textAlign: 'center', marginTop: 120 }}
      />
    );
  }

  if (error || !order) {
    return (
      <Result
        status="404"
        title="订单未找到"
        subTitle="该订单不存在或已被删除"
      />
    );
  }

  const showPayButton =
    order.status === 'pending' &&
    (!order.payment || order.payment.status === 'pending' || order.payment.status === 'failed');

  return (
    <div style={{ padding: 24, maxWidth: 900, margin: '0 auto' }}>
      <Title level={3} style={{ marginBottom: 24 }}>
        订单详情 #{order.id}
      </Title>

      {payResult && (
        <Card style={{ marginBottom: 24 }}>
          {payResult === 'success' ? (
            <div style={{ textAlign: 'center', padding: 24 }}>
              <CheckCircleOutlined
                style={{ fontSize: 48, color: '#52c41a', marginBottom: 16 }}
              />
              <Title level={4} style={{ color: '#52c41a' }}>
                支付成功
              </Title>
              {order.payment?.transaction_id && (
                <Text type="secondary">
                  交易号：{order.payment.transaction_id}
                </Text>
              )}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: 24 }}>
              <CloseCircleOutlined
                style={{ fontSize: 48, color: '#ff4d4f', marginBottom: 16 }}
              />
              <Title level={4} style={{ color: '#ff4d4f' }}>
                支付失败
              </Title>
              <Text type="secondary">请重试或选择其他支付方式</Text>
            </div>
          )}
        </Card>
      )}

      <Card title="订单信息" style={{ marginBottom: 24 }}>
        <Descriptions column={2} bordered size="small">
          <Descriptions.Item label="订单编号">#{order.id}</Descriptions.Item>
          <Descriptions.Item label="创建时间">
            {new Date(order.created_at).toLocaleString('zh-CN')}
          </Descriptions.Item>
          <Descriptions.Item label="订单状态">
            <Tag color={ORDER_STATUS_COLORS[order.status]}>
              {ORDER_STATUS_LABELS[order.status] || order.status}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="订单金额">
            <Text strong style={{ color: '#e74c3c', fontSize: 16 }}>
              ¥{Number(order.total_amount).toFixed(2)}
            </Text>
          </Descriptions.Item>
          <Descriptions.Item label="收货地址" span={2}>
            {order.shipping_address}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title="商品清单" style={{ marginBottom: 24 }}>
        <Table
          columns={itemColumns}
          dataSource={order.items}
          rowKey="id"
          pagination={false}
          scroll={{ x: 600 }}
          summary={() => (
            <Table.Summary.Row>
              <Table.Summary.Cell index={0} colSpan={4}>
                <Text strong>合计</Text>
              </Table.Summary.Cell>
              <Table.Summary.Cell index={1}>
                <Text strong style={{ color: '#e74c3c', fontSize: 16 }}>
                  ¥{Number(order.total_amount).toFixed(2)}
                </Text>
              </Table.Summary.Cell>
            </Table.Summary.Row>
          )}
        />
      </Card>

      {order.payment && (
        <Card title="支付信息" style={{ marginBottom: 24 }}>
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="支付方式">
              {PAYMENT_METHOD_LABELS[order.payment.method] || order.payment.method}
            </Descriptions.Item>
            <Descriptions.Item label="支付金额">
              ¥{Number(order.payment.amount).toFixed(2)}
            </Descriptions.Item>
            <Descriptions.Item label="支付状态">
              <Tag
                color={PAYMENT_STATUS_COLORS[order.payment.status] || 'default'}
              >
                {PAYMENT_STATUS_LABELS[order.payment.status] || order.payment.status}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="交易号">
              {order.payment.transaction_id || '-'}
            </Descriptions.Item>
          </Descriptions>
        </Card>
      )}

      {showPayButton && (
        <Card>
          <div style={{ textAlign: 'center' }}>
            <Space direction="vertical" size="middle">
              <Text>订单待支付，请完成付款</Text>
              <Button
                type="primary"
                size="large"
                icon={payOrder.isPending ? <LoadingOutlined /> : undefined}
                loading={payOrder.isPending}
                onClick={handlePay}
              >
                {payOrder.isPending ? '支付处理中...' : '立即支付'}
              </Button>
            </Space>
          </div>
        </Card>
      )}
    </div>
  );
}
>>>>>>> task/task-b0849f92fc63
