import { useMutation, useQueryClient } from '@tanstack/react-query';
import client from './client';
import type { Order } from './orders';

export async function payOrder(orderId: number, method: string): Promise<Order> {
  const { data } = await client.post<Order>(`/orders/${orderId}/pay`, null, {
    params: { method },
  });
  return data;
}

export function usePayOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ orderId, method }: { orderId: number; method: string }) =>
      payOrder(orderId, method),
    onSuccess: (_data, { orderId }) => {
      queryClient.invalidateQueries({ queryKey: ['orders', orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });
}
