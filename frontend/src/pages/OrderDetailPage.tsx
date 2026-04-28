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
