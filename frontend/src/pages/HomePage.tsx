import { useEffect, useRef, useState } from 'react';
import { Col, Empty, Row, Spin } from 'antd';
import { useBooks } from '../api/books';
import { useCategories } from '../api/categories';
import BookCard from '../components/BookCard';
import BookSearch from '../components/BookSearch';

export default function HomePage() {
  const [keyword, setKeyword] = useState('');
  const [categoryId, setCategoryId] = useState<number | null>(null);

  const { data: categories = [], isLoading: categoriesLoading } = useCategories();

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useBooks({
    keyword: keyword || undefined,
    category_id: categoryId,
    size: 12,
  });

  const loadMoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const handleSearch = (kw: string, catId: number | null) => {
    setKeyword(kw);
    setCategoryId(catId);
  };

  const books = data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <div style={{ padding: 24, maxWidth: 1200, margin: '0 auto' }}>
      <div style={{ marginBottom: 32, textAlign: 'center' }}>
        <h1 style={{ fontSize: 28, marginBottom: 8 }}>在线书店</h1>
        <p style={{ color: '#666' }}>浏览和购买你喜爱的书籍</p>
      </div>

      <BookSearch
        categories={categories}
        categoriesLoading={categoriesLoading}
        onSearch={handleSearch}
      />

      {isLoading ? (
        <Spin size="large" style={{ display: 'block', marginTop: 80 }} />
      ) : books.length === 0 ? (
        <Empty description="没有找到相关图书" style={{ marginTop: 80 }} />
      ) : (
        <>
          <Row gutter={[16, 16]}>
            {books.map((book) => (
              <Col key={book.id} xs={24} sm={12} md={8} lg={6}>
                <BookCard book={book} />
              </Col>
            ))}
          </Row>

          <div ref={loadMoreRef} style={{ textAlign: 'center', padding: 24 }}>
            {isFetchingNextPage && <Spin />}
            {!hasNextPage && books.length > 0 && (
              <span style={{ color: '#999' }}>已加载全部图书</span>
            )}
          </div>
        </>
      )}
    </div>
  );
}
