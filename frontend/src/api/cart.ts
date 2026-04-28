import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import client from './client';

export interface CartItem {
  id: number;
  user_id: number;
  book_id: number;
  quantity: number;
  book_title: string | null;
  book_author: string | null;
  book_price: number | null;
  book_cover_image_url: string | null;
  sub_total: number | null;
  created_at: string;
  updated_at: string;
}

export interface CartItemCreate {
  book_id: number;
  quantity: number;
}

export interface CartItemUpdate {
  quantity: number;
}

export async function fetchCart(): Promise<CartItem[]> {
  const { data } = await client.get<CartItem[]>('/cart/');
  return data;
}

export async function addToCart(item: CartItemCreate): Promise<CartItem> {
  const { data } = await client.post<CartItem>('/cart/items', item);
  return data;
}

export async function updateCartItem(
  itemId: number,
  update: CartItemUpdate,
): Promise<CartItem> {
  const { data } = await client.put<CartItem>(`/cart/items/${itemId}`, update);
  return data;
}

export async function removeCartItem(itemId: number): Promise<void> {
  await client.delete(`/cart/items/${itemId}`);
}

export async function clearCart(): Promise<void> {
  await client.delete('/cart/');
}

export function useCart() {
  return useQuery({
    queryKey: ['cart'],
    queryFn: fetchCart,
  });
}

export function useAddToCart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: addToCart,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, update }: { itemId: number; update: CartItemUpdate }) =>
      updateCartItem(itemId, update),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: removeCartItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });
}

export function useClearCart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: clearCart,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });
}
