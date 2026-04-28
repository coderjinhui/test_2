import { useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import {
  Badge,
  Button,
  Dropdown,
  Layout as AntLayout,
  Space,
  theme,
  Typography,
} from 'antd';
import {
  LogoutOutlined,
  OrderedListOutlined,
  ShoppingCartOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useAuth } from '../stores/auth';
import { useCart } from '../api/cart';
import CartDrawer from './CartDrawer';

const { Header, Content, Footer } = AntLayout;
const { Text } = Typography;

export default function Layout() {
  const [cartOpen, setCartOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const { data: cartItems = [] } = useCart();
  const navigate = useNavigate();
  const { token } = theme.useToken();

  const cartCount = isAuthenticated ? cartItems.length : 0;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const userMenuItems = [
    {
      key: 'orders',
      icon: <OrderedListOutlined />,
      label: '我的订单',
      onClick: () => navigate('/orders'),
    },
    { type: 'divider' as const },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout,
    },
  ];

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      <Header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          background: token.colorBgContainer,
          borderBottom: `1px solid ${token.colorBorderSecondary}`,
          position: 'sticky',
          top: 0,
          zIndex: 100,
        }}
      >
        <Link
          to="/"
          style={{
            fontSize: 20,
            fontWeight: 700,
            color: token.colorPrimary,
            textDecoration: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          在线书店
        </Link>

        <Space size="middle">
          <Badge count={cartCount} size="small" offset={[-2, 2]}>
            <Button
              type="text"
              icon={<ShoppingCartOutlined style={{ fontSize: 20 }} />}
              onClick={() => setCartOpen(true)}
              aria-label="购物车"
            />
          </Badge>

          {isAuthenticated ? (
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <Button type="text" icon={<UserOutlined />}>
                <Text>{user?.username}</Text>
              </Button>
            </Dropdown>
          ) : (
            <Space size="small">
              <Button type="link" onClick={() => navigate('/login')}>
                登录
              </Button>
              <Button type="primary" size="small" onClick={() => navigate('/register')}>
                注册
              </Button>
            </Space>
          )}
        </Space>
      </Header>

      <Content style={{ padding: 24, maxWidth: 1200, margin: '0 auto', width: '100%' }}>
        <Outlet />
      </Content>

      <Footer style={{ textAlign: 'center', color: token.colorTextSecondary }}>
        在线书店 ©{new Date().getFullYear()} — 基于 React + FastAPI 构建
      </Footer>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </AntLayout>
  );
}
