import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  Breadcrumb,
  Button,
  Col,
  Divider,
  message,
  Result,
  Row,
  Space,
  Spin,
  Tag,
  Typography,
} from 'antd';
import { ShoppingCartOutlined } from '@ant-design/icons';
import { useBook } from '../api/books';
import { useAddToCart } from '../api/cart';
import { useAuth } from '../stores/auth';
import QuantityInput from '../components/QuantityInput';

const { Title, Text, Paragraph } = Typography;

const PLACEHOLDER =
  'data:image/svg+xml;base64,' +
  'PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjI4MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjI4MCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbnQtYmFzZWxpbmU9Im1pZGRsZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iI2JmYmZiZiIgZm9udC1zaXplPSIxNCI+Tm8gQ292ZXI8L3RleHQ+PC9zdmc+';

export default function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const bookId = Number(id);
  const isValidId = !Number.isNaN(bookId) && bookId > 0;

  const { isAuthenticated } = useAuth();
  const { data: book, isLoading, error } = useBook(bookId);
  const addToCart = useAddToCart();

  const [quantity, setQuantity] = useState(1);

  const handleAddToCart = async () => {
    try {
      await addToCart.mutateAsync({ book_id: bookId, quantity });
      message.success('已加入购物车');
      setQuantity(1);
    } catch {
      message.error('加入购物车失败，请重试');
    }
  };

  if (!isValidId) {
    return (
      <Result
        status="404"
        title="图书不存在"
        subTitle="未找到该图书，请检查链接是否正确"
        extra={
          <Link to="/">
            <Button type="primary">返回首页</Button>
          </Link>
        }
      />
    );
  }

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 120 }}>
        <Spin size="large" />
      </div>
    );
  }

  if (error || !book) {
    return (
      <Result
        status="error"
        title="加载失败"
        subTitle="获取图书信息时出错，请稍后重试"
        extra={
          <Button onClick={() => window.location.reload()}>重新加载</Button>
        }
      />
    );
  }

  const stockLabel = book.stock > 0
    ? <Tag color="green">有货（库存 {book.stock} 件）</Tag>
    : <Tag color="red">暂时缺货</Tag>;

  const cartButton = !isAuthenticated ? (
    <Link to={`/login?redirect=/books/${book.id}`}>
      <Button type="primary" size="large" icon={<ShoppingCartOutlined />}>
        请先登录
      </Button>
    </Link>
  ) : book.stock === 0 ? (
    <Button type="primary" size="large" disabled icon={<ShoppingCartOutlined />}>
      暂时缺货
    </Button>
  ) : (
    <Space>
      <QuantityInput
        value={quantity}
        max={book.stock}
        onChange={setQuantity}
      />
      <Button
        type="primary"
        size="large"
        icon={<ShoppingCartOutlined />}
        loading={addToCart.isPending}
        onClick={handleAddToCart}
      >
        加入购物车
      </Button>
    </Space>
  );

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
            {stockLabel}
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
              {cartButton}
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