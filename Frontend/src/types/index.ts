export interface Item {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  minStock: number;
  price: number;
  cost: number;
  supplier: string;
  unit: string;
  status: 'in-stock' | 'low-stock' | 'out-of-stock';
  lastUpdated: string;
  categoryId: string;
  inventoryId: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  itemCount: number;
  created: string;
  inventoryId: string;
}

export interface Inventory {
  id: string;
  name: string;
  description: string;
  categoryCount: number;
  itemCount: number;
  created: string;
}

export type StatusType = 'in-stock' | 'low-stock' | 'out-of-stock';
