import { Card, Col, Row, Spin, Statistic, Typography } from 'antd';
import {
  BookOutlined,
  AppstoreOutlined,
  OrderedListOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { useAdminBooks } from '../../api/admin';
import { useCategories } from '../../api/categories';
import { useAdminOrders } from '../../api/admin';

const { Title } = Typography;

export default function AdminDashboard() {
  const { data: booksData, isLoading: booksLoading } = useAdminBooks({ page: 1, size: 1 });
  const { data: categories, isLoading: categoriesLoading } = useCategories();
  const { data: ordersData, isLoading: ordersLoading } = useAdminOrders(1, 1);

  const isLoading = booksLoading && categoriesLoading && ordersLoading;

  if (isLoading) {
    return <Spin size="large" style={{ display: 'block', textAlign: 'center', marginTop: 120 }} />;
  }

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>Dashboard</Title>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <Link to="/admin/books" style={{ textDecoration: 'none' }}>
            <Card hoverable>
              <Statistic
                title="图书总数"
                value={booksData?.total ?? 0}
                prefix={<BookOutlined />}
              />
            </Card>
          </Link>
        </Col>
        <Col xs={24} sm={8}>
          <Link to="/admin/categories" style={{ textDecoration: 'none' }}>
            <Card hoverable>
              <Statistic
                title="分类总数"
                value={Array.isArray(categories) ? categories.length : 0}
                prefix={<AppstoreOutlined />}
              />
            </Card>
          </Link>
        </Col>
        <Col xs={24} sm={8}>
          <Link to="/admin/orders" style={{ textDecoration: 'none' }}>
            <Card hoverable>
              <Statistic
                title="订单总数"
                value={ordersData?.total ?? 0}
                prefix={<OrderedListOutlined />}
              />
            </Card>
          </Link>
        </Col>
      </Row>
    </div>
  );
}
