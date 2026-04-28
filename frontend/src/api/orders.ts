import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import client from './client';

export interface OrderItem {
  id: number;
  book_id: number;
  quantity: number;
  unit_price: number;
  book_title: string | null;
  book_author: string | null;
}

export interface PaymentInfo {
  id: number;
  order_id: number;
  amount: number;
  method: string;
  status: string;
  transaction_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: number;
  user_id: number;
  total_amount: number;
  status: string;
  shipping_address: string;
  created_at: string;
  updated_at: string;
  items: OrderItem[];
  payment: PaymentInfo | null;
}

export interface OrderListResponse {
  items: Order[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

export interface OrderCreate {
  shipping_address: string;
  payment_method: string;
}

export async function fetchOrders(page: number = 1, size: number = 20): Promise<OrderListResponse> {
  const { data } = await client.get<OrderListResponse>('/orders', { params: { page, size } });
  return data;
}

export async function fetchOrder(id: number): Promise<Order> {
  const { data } = await client.get<Order>(`/orders/${id}`);
  return data;
}

export async function createOrder(order: OrderCreate): Promise<Order> {
  const { data } = await client.post<Order>('/orders', order);
  return data;
}

export function useOrders(page: number = 1, size: number = 20) {
  return useQuery({
    queryKey: ['orders', page, size],
    queryFn: () => fetchOrders(page, size),
  });
}

export function useOrder(id: number) {
  return useQuery({
    queryKey: ['orders', id],
    queryFn: () => fetchOrder(id),
    enabled: !!id,
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });
}
