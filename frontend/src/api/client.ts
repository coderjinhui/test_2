import axios from 'axios';
import { message } from 'antd';

const client = axios.create({ baseURL: '/api' });

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response) {
      const { status } = err.response;
      if (status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      } else if (status === 403) {
        message.error('没有操作权限');
      } else if (status >= 500) {
        message.error('服务器错误，请稍后重试');
      }
    } else if (err.request) {
      message.error('网络连接失败，请检查网络');
    }
    return Promise.reject(err);
  },
);

export default client;
