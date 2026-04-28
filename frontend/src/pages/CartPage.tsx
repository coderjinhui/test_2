import { Link, useNavigate } from 'react-router-dom';
import {
  Button,
  Card,
  Empty,
  message,
  Popconfirm,
  Space,
  Spin,
  Table,
  Typography,
} from 'antd';
import { DeleteOutlined, ShoppingOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import {
  useCart,
  useClearCart,
  useRemoveCartItem,
  useUpdateCartItem,
  type CartItem,
} from '../api/cart';
import QuantityInput from '../components/QuantityInput';

const { Title, Text } = Typography;

const PLACEHOLDER =
  'data:image/svg+xml;base64,' +
  'PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iMTAwIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxyZWN0IHdpZHRoPSI4MCIgaGVpZ2h0PSIxMDAiIGZpbGw9IiNmMGYwZjAiLz48dGV4dCB4PSI0MCIgeT0iNTAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIiBmaWxsPSIjYmZiZmJmIiBmb250LXNpemU9IjEyIj5ObyBDb3ZlcjwvdGV4dD48L3N2Zz4=';

export default function CartPage() {
  const navigate = useNavigate();
  const { data: items = [], isLoading } = useCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();
  const clearCart = useClearCart();

  const total = items.reduce(
    (sum, item) => sum + (item.sub_total ?? 0),
    0,
  );

  const handleQuantityChange = (itemId: number, quantity: number) => {
    updateItem.mutate(
      { itemId, update: { quantity } },
      {
        onError: (err: any) => {
          message.error(
            err.response?.data?.detail || '更新数量失败',
          );
        },
      },
    );
  };

  const handleRemove = (itemId: number) => {
    removeItem.mutate(itemId, {
      onError: () => message.error('删除失败'),
    });
  };

  const handleClear = () => {
    clearCart.mutate(undefined, {
      onError: () => message.error('清空购物车失败'),
    });
  };

  const columns: ColumnsType<CartItem> = [
    {
      title: '图书',
      dataIndex: 'book_title',
      key: 'book',
      width: 320,
      render: (_: any, record: CartItem) => (
        <Space>
          <img
            src={record.book_cover_image_url || PLACEHOLDER}
            alt={record.book_title ?? ''}
            style={{
              width: 60,
              height: 80,
              objectFit: 'cover',
              borderRadius: 4,
            }}
            onError={(e) => {
              (e.target as HTMLImageElement).src = PLACEHOLDER;
            }}
          />
          <div>
            <Link
              to={`/books/${record.book_id}`}
              style={{ fontWeight: 500, display: 'block', maxWidth: 200 }}
            >
              <Text ellipsis style={{ maxWidth: 200, display: 'block' }}>
                {record.book_title}
              </Text>
            </Link>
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
      width: 120,
      render: (price: number) => (
        <Text>¥{Number(price).toFixed(2)}</Text>
      ),
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 150,
      render: (qty: number, record: CartItem) => (
        <QuantityInput
          value={qty}
          onChange={(v) => handleQuantityChange(record.id, v)}
        />
      ),
    },
    {
      title: '小计',
      dataIndex: 'sub_total',
      key: 'subtotal',
      width: 120,
      render: (sub: number) => (
        <Text strong style={{ color: '#e74c3c' }}>
          ¥{Number(sub).toFixed(2)}
        </Text>
      ),
    },
    {
      title: '操作',
      key: 'actions',
      width: 80,
      render: (_: any, record: CartItem) => (
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          onClick={() => handleRemove(record.id)}
        />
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

  if (items.length === 0) {
    return (
      <div style={{ textAlign: 'center', paddingTop: 120 }}>
        <Empty description="购物车是空的">
          <Link to="/">
            <Button type="primary" icon={<ShoppingOutlined />}>
              去逛逛
            </Button>
          </Link>
        </Empty>
      </div>
    );
  }

  return (
    <div style={{ padding: 24, maxWidth: 1000, margin: '0 auto' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 24,
        }}
      >
        <Title level={3} style={{ margin: 0 }}>
          购物车
        </Title>
        <Popconfirm
          title="确定要清空购物车吗？"
          onConfirm={handleClear}
          okText="确定"
          cancelText="取消"
        >
          <Button danger loading={clearCart.isPending}>
            清空购物车
          </Button>
        </Popconfirm>
      </div>

      <Card>
        <Table
          columns={columns}
          dataSource={items}
          rowKey="id"
          pagination={false}
          scroll={{ x: 800 }}
        />
      </Card>

      <Card style={{ marginTop: 16, textAlign: 'right' }}>
        <Space size="large">
          <Text style={{ fontSize: 16 }}>
            共 {items.length} 件商品，合计：
          </Text>
          <Title level={3} style={{ margin: 0, color: '#e74c3c' }}>
            ¥{Number(total).toFixed(2)}
          </Title>
          <Button
            type="primary"
            size="large"
            onClick={() => navigate('/checkout')}
          >
            去结算
          </Button>
        </Space>
      </Card>
    </div>
  );
}
