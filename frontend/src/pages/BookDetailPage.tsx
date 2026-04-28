import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Breadcrumb, Button, Col, message, Result, Row, Space, Spin, Tag, Typography } from 'antd';
import { ShoppingCartOutlined } from '@ant-design/icons';
import { useBook } from '../api/books';
import { useAddToCart } from '../api/cart';
import { useAuth } from '../stores/auth';
import QuantityInput from '../components/QuantityInput';

const { Title, Text, Paragraph } = Typography;

const PLACEHOLDER =
  'data:image/svg+xml;base64,' +
  'PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjI4MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjI4MCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjYmZiZmJmIiBmb250LXNpemU9IjE0Ij5ObyBDb3ZlcjwvdGV4dD48L3N2Zz4=';

export default function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { data: book, isLoading, isError, error } = useBook(Number(id));
  const addToCart = useAddToCart();
  const [quantity, setQuantity] = useState(1);

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', paddingTop: 80 }}>
        <Spin size="large" />
      </div>
    );
  }

  if (isError || !book) {
    const status = (error as any)?.response?.status;
    return (
      <div style={{ paddingTop: 40 }}>
        <Result
          status={status === 404 ? '404' : 'error'}
          title={status === 404 ? '图书未找到' : '加载失败'}
          subTitle={
            status === 404
              ? '该图书不存在或已下架'
              : '请稍后重试'
          }
          extra={
            <Button type="primary" onClick={() => navigate('/')}>
              返回首页
            </Button>
          }
        />
      </div>
    );
  }

  const outOfStock = book.stock <= 0;

  const handleAddToCart = () => {
    addToCart.mutate(
      { book_id: book.id, quantity },
      {
        onSuccess: () => message.success('已加入购物车'),
        onError: (err: any) =>
          message.error(err.response?.data?.detail || '添加失败，请稍后重试'),
      },
    );
  };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      <Breadcrumb
        style={{ marginBottom: 24 }}
        items={[
          { title: <a onClick={() => navigate('/')}>首页</a> },
          { title: '图书详情' },
        ]}
      />

      <Row gutter={[48, 24]}>
        <Col xs={24} md={10} lg={8}>
          <img
            alt={book.title}
            src={book.cover_image_url || PLACEHOLDER}
            style={{
              width: '100%',
              maxWidth: 300,
              borderRadius: 8,
              objectFit: 'cover',
            }}
            onError={(e) => {
              (e.target as HTMLImageElement).src = PLACEHOLDER;
            }}
          />
        </Col>

        <Col xs={24} md={14} lg={16}>
          <Title level={2} style={{ marginBottom: 8 }}>
            {book.title}
          </Title>
          <Text type="secondary" style={{ fontSize: 16 }}>
            {book.author}
          </Text>

          <div style={{ marginTop: 16 }}>
            {book.category_name && (
              <Tag color="blue">{book.category_name}</Tag>
            )}
          </div>

          <div style={{ marginTop: 20 }}>
            <Text type="secondary">ISBN: {book.isbn}</Text>
          </div>

          <div style={{ marginTop: 16 }}>
            <Text
              style={{ fontSize: 28, fontWeight: 'bold', color: '#e74c3c' }}
            >
              ¥{Number(book.price).toFixed(2)}
            </Text>
          </div>

          <div style={{ marginTop: 12 }}>
            {outOfStock ? (
              <Text type="danger">缺货</Text>
            ) : (
              <Text type="secondary">库存: {book.stock}</Text>
            )}
          </div>

          <div
            style={{
              marginTop: 24,
              padding: 16,
              background: '#fafafa',
              borderRadius: 8,
            }}
          >
            <Space size="middle" wrap>
              {!outOfStock && (
                <QuantityInput
                  value={quantity}
                  onChange={setQuantity}
                  max={book.stock}
                />
              )}
              {isAuthenticated ? (
                <Button
                  type="primary"
                  size="large"
                  icon={<ShoppingCartOutlined />}
                  disabled={outOfStock}
                  loading={addToCart.isPending}
                  onClick={handleAddToCart}
                >
                  {outOfStock ? '暂时缺货' : '加入购物车'}
                </Button>
              ) : (
                <Button
                  type="primary"
                  size="large"
                  onClick={() => navigate('/login')}
                >
                  请先登录
                </Button>
              )}
            </Space>
          </div>
        </Col>
      </Row>

      {book.description && (
        <div style={{ marginTop: 32 }}>
          <Title level={4}>图书简介</Title>
          <div
            style={{
              background: '#fafafa',
              padding: 20,
              borderRadius: 8,
              lineHeight: 1.8,
            }}
          >
            <Paragraph style={{ marginBottom: 0, whiteSpace: 'pre-wrap' }}>
              {book.description}
            </Paragraph>
          </div>
        </div>
      )}
    </div>
  );
}
