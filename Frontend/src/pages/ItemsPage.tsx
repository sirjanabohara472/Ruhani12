import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { Breadcrumb } from '../components/Breadcrumb';
import { StatusBadge } from '../components/StatusBadge';
import { getItems, getInventory, getCategories } from '../api';
import { Item, Inventory, Category } from '../types';
import { Loader2 } from 'lucide-react';

export function ItemsPage() {
  const { invId, catId } = useParams<{ invId: string; catId: string }>();
  const [inventory, setInventory] = useState<Inventory | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!invId || !catId) {
      setError('Inventory or category id is missing.');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError('');

    Promise.all([getInventory(invId), getCategories(invId), getItems({ cat_id: catId })])
      .then(([inventoryData, categoriesData, itemsData]) => {
        setInventory(inventoryData);
        const foundCategory = categoriesData.find((categoryItem) => categoryItem.id === catId) || null;
        setCategory(foundCategory);
        setItems(itemsData);
      })
      .catch((err: any) => setError(err?.message || 'Unable to load items.'))
      .finally(() => setIsLoading(false));
  }, [invId, catId]);

  if (isLoading) {
    return (
      <Layout title="Items">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-white" />
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout title="Items">
        <div className="mb-6 rounded-xl bg-rose-500/10 border border-rose-500 p-4 text-rose-100">
          {error}
        </div>
      </Layout>
    );
  }

  if (!inventory || !category) {
    return (
      <Layout title="Not Found">
        <div className="text-center py-12">
          <p className="text-slate-400">Category not found</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title={category.name}>
      <Breadcrumb
        items={[
          { label: 'Inventories', path: '/inventories' },
          { label: inventory.name, path: `/inventories/${invId}` },
          { label: category.name },
        ]}
      />

      <div className="mb-6">
        <h2 className="text-xl font-semibold text-white">Items</h2>
        <p className="text-slate-400 text-sm mt-1">{category.description}</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-800/50 border-b border-slate-800">
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Name
                </th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  SKU
                </th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Qty
                </th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Min Stock
                </th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Price
                </th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Cost
                </th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Supplier
                </th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Unit
                </th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Updated
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4 text-sm text-white font-medium">{item.name}</td>
                  <td className="px-6 py-4 text-sm text-slate-400 font-mono">{item.sku}</td>
                  <td className="px-6 py-4 text-sm text-white">{item.quantity}</td>
                  <td className="px-6 py-4 text-sm text-slate-400">{item.min_stock}</td>
                  <td className="px-6 py-4 text-sm text-emerald-400">${item.price.toFixed(2)}</td>
                  <td className="px-6 py-4 text-sm text-slate-400">${item.cost.toFixed(2)}</td>
                  <td className="px-6 py-4 text-sm text-slate-400">{item.supplier}</td>
                  <td className="px-6 py-4 text-sm text-slate-400">{item.unit}</td>
                  <td className="px-6 py-4">
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">{item.last_updated}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
