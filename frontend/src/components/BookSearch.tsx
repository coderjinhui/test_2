import { Input, Select, Space } from 'antd';
import { useState } from 'react';
import type { Category } from '../api/categories';

interface BookSearchProps {
  categories: Category[];
  categoriesLoading?: boolean;
  onSearch: (keyword: string, categoryId: number | null) => void;
}

export default function BookSearch({
  categories,
  categoriesLoading,
  onSearch,
}: BookSearchProps) {
  const [keyword, setKeyword] = useState('');
  const [categoryId, setCategoryId] = useState<number | null>(null);

  const handleSearch = (value: string) => {
    setKeyword(value);
    onSearch(value, categoryId);
  };

  const handleCategoryChange = (value: number | undefined) => {
    const id = value ?? null;
    setCategoryId(id);
    onSearch(keyword, id);
  };

  return (
    <Space wrap style={{ width: '100%', marginBottom: 24 }}>
      <Input.Search
        placeholder="搜索书名或作者..."
        allowClear
        onSearch={handleSearch}
        onChange={(e) => {
          if (!e.target.value) {
            setKeyword('');
            onSearch('', categoryId);
          }
        }}
        style={{ width: 320 }}
      />
      <Select
        placeholder="全部分类"
        allowClear
        loading={categoriesLoading}
        value={categoryId}
        onChange={(value) => handleCategoryChange(value ?? undefined)}
        style={{ width: 160 }}
        options={categories.map((c) => ({ label: c.name, value: c.id }))}
      />
    </Space>
  );
}
