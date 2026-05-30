import { API_URL } from './config';
import {
  User,
  Inventory,
  Category,
  Item,
  DashboardStats,
  ItemCreate,
  ItemUpdate,
} from './types';

const TOKEN_KEY = 'inventrack_token';

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function handleUnauthorized(data: any) {
  localStorage.removeItem(TOKEN_KEY);
  window.location.assign('/login');
  throw new Error(data?.detail || data?.message || 'Unauthorized');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const text = await response.text();
  let data: any = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (response.status === 401) {
    return handleUnauthorized(data);
  }

  if (!response.ok) {
    const message = data?.detail || data?.message || response.statusText || 'Request failed';
    throw new Error(message);
  }

  return data as T;
}

export async function register(
  email: string,
  password: string,
  name?: string
): Promise<{ access_token: string; token_type: string }> {
  return request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password, name }),
  });
}

export async function login(
  email: string,
  password: string
): Promise<{ access_token: string; token_type: string }> {
  const formData = new URLSearchParams();
  formData.append('username', email);
  formData.append('password', password);

  return request('/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formData.toString(),
  });
}

export async function getMe(): Promise<User> {
  return request('/auth/me');
}

export async function getDashboardStats(): Promise<DashboardStats> {
  return request('/dashboard');
}

export async function getInventories(): Promise<Inventory[]> {
  return request('/inventories');
}

export async function createInventory(
  name: string,
  description?: string
): Promise<Inventory> {
  return request('/inventories', {
    method: 'POST',
    body: JSON.stringify({ name, description }),
  });
}

export async function updateInventory(
  id: string,
  name: string,
  description?: string
): Promise<Inventory> {
  return request(`/inventories/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ name, description }),
  });
}

export async function deleteInventory(id: string): Promise<void> {
  await request<void>(`/inventories/${id}`, {
    method: 'DELETE',
  });
}

export async function getInventory(id: string): Promise<Inventory> {
  return request(`/inventories/${id}`);
}

export async function getCategories(invId: string): Promise<Category[]> {
  return request(`/inventories/${invId}/categories`);
}

export async function createCategory(
  invId: string,
  name: string,
  description?: string
): Promise<Category> {
  return request(`/inventories/${invId}/categories`, {
    method: 'POST',
    body: JSON.stringify({ name, description }),
  });
}

export async function updateCategory(
  invId: string,
  catId: string,
  name: string,
  description?: string
): Promise<Category> {
  return request(`/inventories/${invId}/categories/${catId}`, {
    method: 'PUT',
    body: JSON.stringify({ name, description }),
  });
}

export async function deleteCategory(
  invId: string,
  catId: string
): Promise<void> {
  await request<void>(`/inventories/${invId}/categories/${catId}`, {
    method: 'DELETE',
  });
}

export async function getItems(
  params?: { cat_id?: string; inv_id?: string }
): Promise<Item[]> {
  const query = new URLSearchParams();

  if (params?.cat_id) {
    query.set('cat_id', params.cat_id);
  }
  if (params?.inv_id) {
    query.set('inv_id', params.inv_id);
  }

  const path = query.toString() ? `/items?${query.toString()}` : '/items';
  return request(path);
}

export async function createItem(data: ItemCreate): Promise<Item> {
  return request('/items', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateItem(id: string, data: ItemUpdate): Promise<Item> {
  return request(`/items/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteItem(id: string): Promise<void> {
  await request<void>(`/items/${id}`, {
    method: 'DELETE',
  });
}
