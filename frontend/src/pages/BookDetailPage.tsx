import { useParams } from 'react-router-dom';
import { Typography } from 'antd';

const BookDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  return (
    <div style={{ padding: 24 }}>
      <Typography.Title>Book Detail: {id}</Typography.Title>
    </div>
  );
};

export default BookDetailPage;
