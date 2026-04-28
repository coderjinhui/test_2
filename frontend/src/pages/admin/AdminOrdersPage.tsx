import { useState } from 'react';
import {
  Empty,
  message,
  Select,
  Space,
  Spin,
  Table,
  Tag,
  Typography,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useAdminOrders, useUpdateOrderStatus } from '../../api/admin';
import type { Order } from '../../api/orders';

const { Title } = Typography;

const STATUS_COLORS: Record<string, string> = {
  pending: 'orange',
  confirmed: 'blue',
  shipped: 'cyan',
  delivered: 'green',
  cancelled: 'red',
};

const STATUS_LABELS: Record<string, string> = {
  pending: '待支付',
  confirmed: '已确认',
  shipped: '已发货',
  delivered: '已完成',
  cancelled: '已取消',
};

const STATUS_OPTIONS = [
  { value: 'pending', label: '待支付' },
  { value: 'confirmed', label: '已确认' },
  { value: 'shipped', label: '已发货' },
  { value: 'delivered', label: '已完成' },
  { value: 'cancelled', label: '已取消' },
];

export default function AdminOrdersPage() {
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const { data, isLoading } = useAdminOrders(page, pageSize);
  const updateStatus = useUpdateOrderStatus();

  const handleStatusChange = async (orderId: number, status: string) => {
    try {
      await updateStatus.mutateAsync({ id: orderId, status });
      message.success(`订单 #${orderId} 状态已更新`);
    } catch (err: any) {
      message.error(err?.response?.data?.detail || '状态更新失败');
    }
  };

  const columns: ColumnsType<Order> = [
    {
      title: '订单编号',
      dataIndex: 'id',
      key: 'id',
      width: 100,
      render: (id: number) => <span style={{ fontFamily: 'monospace' }}>#{id}</span>,
    },
    {
      title: '用户ID',
      dataIndex: 'user_id',
      key: 'user_id',
      width: 80,
    },
    {
      title: '金额',
      dataIndex: 'total_amount',
      key: 'total_amount',
      width: 110,
      render: (amount: number) => (
        <span style={{ color: '#e74c3c', fontWeight: 500 }}>
          ¥{Number(amount).toFixed(2)}
        </span>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (status: string) => (
        <Tag color={STATUS_COLORS[status] || 'default'}>
          {STATUS_LABELS[status] || status}
        </Tag>
      ),
    },
    {
      title: '商品数',
      key: 'items_count',
      width: 80,
      render: (_: any, record: Order) => record.items?.length ?? 0,
    },
    {
      title: '收货地址',
      dataIndex: 'shipping_address',
      key: 'shipping_address',
      ellipsis: true,
      width: 200,
    },
    {
      title: '日期',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 170,
      render: (date: string) => new Date(date).toLocaleString('zh-CN'),
    },
    {
      title: '操作',
      key: 'actions',
      width: 160,
      render: (_: any, record: Order) => (
        <Space size="small">
          <Select
            value={record.status}
            size="small"
            style={{ width: 110 }}
            options={STATUS_OPTIONS}
            onChange={(value) => handleStatusChange(record.id, value)}
            loading={updateStatus.isPending}
          />
        </Space>
      ),
    },
  ];

  if (isLoading) {
    return <Spin size="large" style={{ display: 'block', textAlign: 'center', marginTop: 120 }} />;
  }

  return (
    <div>
      <Title level={3} style={{ marginBottom: 16 }}>订单管理</Title>

      {!data || data.items.length === 0 ? (
        <Empty description="暂无订单" />
      ) : (
        <Table
          columns={columns}
          dataSource={data.items}
          rowKey="id"
          scroll={{ x: 1000 }}
          pagination={{
            current: page,
            pageSize,
            total: data.total,
            onChange: (p) => setPage(p),
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      )}
    </div>
  );
}
