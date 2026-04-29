import client from './client';

export interface User {
  id: number;
  email: string;
  username: string;
  role: string;
  is_active: boolean;
}

interface LoginParams {
  email: string;
  password: string;
}

interface RegisterParams {
  email: string;
  username: string;
  password: string;
}

export async function login(params: LoginParams) {
  const { data } = await client.post('/auth/login', params);
  return data;
}

export async function register(params: RegisterParams) {
  const { data } = await client.post('/auth/register', params);
  return data;
}

export async function getMe() {
  const { data } = await client.get('/auth/me');
  return data;
}