import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import client from './client';

export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  price: string;
  stock: number;
  description: string | null;
  cover_image_url: string | null;
  category_id: number | null;
  category_name: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BookListResponse {
  items: Book[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

export interface BookListParams {
  keyword?: string;
  category_id?: number | null;
  size?: number;
}

export async function fetchBooks(
  params: BookListParams & { page?: number },
): Promise<BookListResponse> {
  const { data } = await client.get<BookListResponse>('/books', { params });
  return data;
}

export async function fetchBook(id: number): Promise<Book> {
  const { data } = await client.get<Book>(`/books/${id}`);
  return data;
}

export function useBooks(params: BookListParams) {
  return useInfiniteQuery({
    queryKey: ['books', params],
    queryFn: ({ pageParam = 1 }) => fetchBooks({ ...params, page: pageParam }),
    getNextPageParam: (lastPage) => {
      if (lastPage.page < lastPage.pages) {
        return lastPage.page + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
  });
}

export function useBook(id: number) {
  return useQuery({
    queryKey: ['books', id],
    queryFn: () => fetchBook(id),
    enabled: !!id,
  });
}
