import { useState } from 'react';
import {
  Button,
  Empty,
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  Popconfirm,
  Select,
  Space,
  Spin,
  Switch,
  Table,
  Tag,
  Typography,
  Upload,
} from 'antd';
import { PlusOutlined, UploadOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { useAdminBooks, useCreateBook, useUpdateBook, useDeleteBook } from '../../api/admin';
import { useCategories } from '../../api/categories';
import type { Book } from '../../api/books';

const { Title } = Typography;

const PLACEHOLDER =
  'data:image/svg+xml;base64,' +
  'PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iMTAwIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxyZWN0IHdpZHRoPSI4MCIgaGVpZ2h0PSIxMDAiIGZpbGw9IiNmMGYwZjAiLz48dGV4dCB4PSI0MCIgeT0iNTAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIiBmaWxsPSIjYmZiZmJmIiBmb250LXNpemU9IjEyIj5ObyBDb3ZlcjwvdGV4dD48L3N2Zz4=';

export default function AdminBooksPage() {
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [form] = Form.useForm();

  const { data, isLoading } = useAdminBooks({ page, size: 20 });
  const { data: categories = [] } = useCategories();
  const createBook = useCreateBook();
  const updateBook = useUpdateBook();
  const deleteBook = useDeleteBook();

  const openCreate = () => {
    setEditingBook(null);
    form.resetFields();
    form.setFieldsValue({ is_active: true });
    setModalOpen(true);
  };

  const openEdit = (book: Book) => {
    setEditingBook(book);
    form.setFieldsValue({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      price: Number(book.price),
      stock: book.stock,
      description: book.description || '',
      category_id: book.category_id,
      is_active: book.is_active,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const formData = new FormData();
      formData.append('title', values.title);
      formData.append('author', values.author);
      formData.append('isbn', values.isbn);
      formData.append('price', String(values.price));
      formData.append('stock', String(values.stock));
      if (values.description) formData.append('description', values.description);
      if (values.category_id) formData.append('category_id', String(values.category_id));
      if (values.is_active !== undefined) formData.append('is_active', String(values.is_active));

      if (values.cover_image?.[0]?.originFileObj) {
        formData.append('cover_image', values.cover_image[0].originFileObj);
      }

      if (editingBook) {
        await updateBook.mutateAsync({ id: editingBook.id, formData });
        message.success('图书更新成功');
      } else {
        await createBook.mutateAsync(formData);
        message.success('图书创建成功');
      }
      setModalOpen(false);
      form.resetFields();
    } catch (err: any) {
      if (err?.response?.data?.detail) {
        message.error(err.response.data.detail);
      } else if (!err?.errorFields) {
        message.error('操作失败');
      }
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteBook.mutateAsync(id);
      message.success('图书已删除');
    } catch (err: any) {
      message.error(err?.response?.data?.detail || '删除失败');
    }
  };

  const columns: ColumnsType<Book> = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 60,
    },
    {
      title: '封面',
      dataIndex: 'cover_image_url',
      key: 'cover',
      width: 80,
      render: (url: string | null) => (
        <img
          src={url || PLACEHOLDER}
          alt="cover"
          style={{ width: 48, height: 64, objectFit: 'cover', borderRadius: 4 }}
          onError={(e) => {
            (e.target as HTMLImageElement).src = PLACEHOLDER;
          }}
        />
      ),
    },
    {
      title: '书名',
      dataIndex: 'title',
      key: 'title',
      ellipsis: true,
    },
    {
      title: '作者',
      dataIndex: 'author',
      key: 'author',
      width: 120,
    },
    {
      title: 'ISBN',
      dataIndex: 'isbn',
      key: 'isbn',
      width: 140,
      render: (isbn: string) => <span style={{ fontFamily: 'monospace' }}>{isbn}</span>,
    },
    {
      title: '价格',
      dataIndex: 'price',
      key: 'price',
      width: 100,
      render: (price: string) => (
        <span style={{ color: '#e74c3c', fontWeight: 500 }}>
          ¥{Number(price).toFixed(2)}
        </span>
      ),
    },
    {
      title: '库存',
      dataIndex: 'stock',
      key: 'stock',
      width: 80,
    },
    {
      title: '分类',
      dataIndex: 'category_name',
      key: 'category',
      width: 100,
      render: (name: string | null) => name ? <Tag>{name}</Tag> : '-',
    },
    {
      title: '上架',
      dataIndex: 'is_active',
      key: 'is_active',
      width: 70,
      render: (active: boolean) => (
        <Tag color={active ? 'green' : 'default'}>{active ? '是' : '否'}</Tag>
      ),
    },
    {
      title: '操作',
      key: 'actions',
      width: 140,
      render: (_: any, record: Book) => (
        <Space size="small">
          <Button type="link" size="small" onClick={() => openEdit(record)}>
            编辑
          </Button>
          <Popconfirm
            title="确定删除此图书？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" size="small" danger>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  if (isLoading) {
    return <Spin size="large" style={{ display: 'block', textAlign: 'center', marginTop: 120 }} />;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={3} style={{ margin: 0 }}>图书管理</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          新增图书
        </Button>
      </div>

      {!data || data.items.length === 0 ? (
        <Empty description="暂无图书" />
      ) : (
        <Table
          columns={columns}
          dataSource={data.items}
          rowKey="id"
          scroll={{ x: 1200 }}
          pagination={{
            current: page,
            pageSize: 20,
            total: data.total,
            onChange: (p) => setPage(p),
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      )}

      <Modal
        title={editingBook ? '编辑图书' : '新增图书'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        confirmLoading={createBook.isPending || updateBook.isPending}
        width={640}
        destroyOnClose
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="title" label="书名" rules={[{ required: true, message: '请输入书名' }]}>
            <Input maxLength={255} />
          </Form.Item>
          <Form.Item name="author" label="作者" rules={[{ required: true, message: '请输入作者' }]}>
            <Input maxLength={255} />
          </Form.Item>
          <Form.Item
            name="isbn"
            label="ISBN"
            rules={[
              { required: true, message: '请输入ISBN' },
              { min: 10, message: 'ISBN至少10位' },
            ]}
          >
            <Input maxLength={13} />
          </Form.Item>
          <Space size="middle" style={{ width: '100%' }}>
            <Form.Item name="price" label="价格" rules={[{ required: true, message: '请输入价格' }]}>
              <InputNumber min={0.01} step={0.01} precision={2} style={{ width: 180 }} prefix="¥" />
            </Form.Item>
            <Form.Item name="stock" label="库存" rules={[{ required: true, message: '请输入库存' }]}>
              <InputNumber min={0} step={1} style={{ width: 180 }} />
            </Form.Item>
          </Space>
          <Form.Item name="category_id" label="分类">
            <Select
              allowClear
              placeholder="选择分类"
              options={Array.isArray(categories) ? categories.map((c) => ({ value: c.id, label: c.name })) : []}
            />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} maxLength={2000} showCount />
          </Form.Item>
          <Form.Item name="is_active" label="上架" valuePropName="checked">
            <Switch />
          </Form.Item>
          <Form.Item name="cover_image" label="封面图片">
            <Upload
              maxCount={1}
              accept="image/*"
              beforeUpload={() => false}
              listType="picture"
            >
              <Button icon={<UploadOutlined />}>选择图片</Button>
            </Upload>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
