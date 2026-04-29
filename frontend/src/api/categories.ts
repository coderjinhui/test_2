import { useQuery } from '@tanstack/react-query';
import client from './client';

export interface Category {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export async function fetchCategories(): Promise<Category[]> {
  const { data } = await client.get<Category[]>('/categories');
  return data;
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
    staleTime: 5 * 60 * 1000,
  });
}
