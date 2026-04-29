import { useNavigate } from 'react-router-dom';
import {
  Button,
  Drawer,
  Empty,
  List,
  message,
  Space,
  Spin,
  Typography,
} from 'antd';
import { DeleteOutlined, ShoppingCartOutlined } from '@ant-design/icons';
import { useCart, useRemoveCartItem, useUpdateCartItem } from '../api/cart';
import QuantityInput from './QuantityInput';

const { Text, Title } = Typography;

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

const PLACEHOLDER =
  'data:image/svg+xml;base64,' +
  'PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iODAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjYwIiBoZWlnaHQ9IjgwIiBmaWxsPSIjZjBmMGYwIi8+PHRleHQgeD0iMzAiIHk9IjQwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSIgZmlsbD0iI2JmYmZiZiIgZm9udC1zaXplPSIxMCI+Tm8gQ292ZXI8L3RleHQ+PC9zdmc+';

export default function CartDrawer({ open, onClose }: CartDrawerProps) {
  const navigate = useNavigate();
  const { data: items = [], isLoading } = useCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();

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
            err.response?.data?.detail || 'Failed to update quantity',
          );
        },
      },
    );
  };

  const handleRemove = (itemId: number) => {
    removeItem.mutate(itemId, {
      onError: () => message.error('Failed to remove item'),
    });
  };

  const handleCheckout = () => {
    onClose();
    navigate('/cart');
  };

  return (
    <Drawer
      title={
        <Space>
          <ShoppingCartOutlined />
          <span>购物车</span>
        </Space>
      }
      placement="right"
      width={420}
      open={open}
      onClose={onClose}
    >
      {isLoading ? (
        <Spin style={{ display: 'block', textAlign: 'center', marginTop: 80 }} />
      ) : items.length === 0 ? (
        <Empty description="购物车是空的" style={{ marginTop: 80 }} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <List
            style={{ flex: 1 }}
            dataSource={items}
            renderItem={(item) => (
              <List.Item
                key={item.id}
                actions={[
                  <Button
                    key="delete"
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() => handleRemove(item.id)}
                  />,
                ]}
              >
                <List.Item.Meta
                  avatar={
                    <img
                      src={item.book_cover_image_url || PLACEHOLDER}
                      alt={item.book_title ?? ''}
                      style={{
                        width: 50,
                        height: 66,
                        objectFit: 'cover',
                        borderRadius: 4,
                      }}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = PLACEHOLDER;
                      }}
                    />
                  }
                  title={
                    <Text ellipsis style={{ maxWidth: 180, display: 'block' }}>
                      {item.book_title}
                    </Text>
                  }
                  description={
                    <div>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        ¥{Number(item.book_price).toFixed(2)}
                      </Text>
                      <div style={{ marginTop: 4 }}>
                        <QuantityInput
                          value={item.quantity}
                          onChange={(qty) => handleQuantityChange(item.id, qty)}
                        />
                      </div>
                    </div>
                  }
                />
                <Text strong style={{ fontSize: 14, whiteSpace: 'nowrap' }}>
                  ¥{Number(item.sub_total).toFixed(2)}
                </Text>
              </List.Item>
            )}
          />

          <div
            style={{
              borderTop: '1px solid #f0f0f0',
              padding: '16px 0',
              marginTop: 16,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 12,
              }}
            >
              <Text>小计 ({items.length} 件商品)</Text>
              <Title level={4} style={{ margin: 0, color: '#e74c3c' }}>
                ¥{Number(total).toFixed(2)}
              </Title>
            </div>
            <Button
              type="primary"
              block
              size="large"
              onClick={handleCheckout}
            >
              查看购物车
            </Button>
          </div>
        </div>
      )}
    </Drawer>
  );
}
