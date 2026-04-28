import { Card, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';
import type { Book } from '../api/books';

const { Text, Title } = Typography;

const PLACEHOLDER =
  'data:image/svg+xml;base64,' +
  'PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjI4MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjI4MCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjYmZiZmJmIiBmb250LXNpemU9IjE0Ij5ObyBDb3ZlcjwvdGV4dD48L3N2Zz4=';

export default function BookCard({ book }: { book: Book }) {
  const navigate = useNavigate();

  return (
    <Card
      hoverable
      style={{ height: '100%' }}
      cover={
        <img
          alt={book.title}
          src={book.cover_image_url || PLACEHOLDER}
          style={{ height: 200, objectFit: 'cover', width: '100%' }}
          onError={(e) => {
            (e.target as HTMLImageElement).src = PLACEHOLDER;
          }}
        />
      }
      onClick={() => navigate(`/books/${book.id}`)}
    >
      <Title level={5} ellipsis={{ rows: 2 }} style={{ margin: 0, minHeight: 48 }}>
        {book.title}
      </Title>
      <Text type="secondary">{book.author}</Text>
      <br />
      <Text strong style={{ fontSize: 16, color: '#e74c3c' }}>
        ¥{Number(book.price).toFixed(2)}
      </Text>
    </Card>
  );
}
