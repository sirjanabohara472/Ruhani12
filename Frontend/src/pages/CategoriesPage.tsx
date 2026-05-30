import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Package, Calendar, Loader2 } from 'lucide-react';
import { Layout } from '../components/Layout';
import { Breadcrumb } from '../components/Breadcrumb';
import { getCategories, getInventory } from '../api';
import { Category, Inventory } from '../types';

export function CategoriesPage() {
  const { invId } = useParams<{ invId: string }>();
  const [inventory, setInventory] = useState<Inventory | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!invId) {
      setError('Inventory id is missing.');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError('');

    Promise.all([getInventory(invId), getCategories(invId)])
      .then(([inventoryData, categoriesData]) => {
        setInventory(inventoryData);
        setCategories(categoriesData);
      })
      .catch((err: any) => setError(err?.message || 'Unable to load categories.'))
      .finally(() => setIsLoading(false));
  }, [invId]);

  if (isLoading) {
    return (
      <Layout title="Categories">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-white" />
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout title="Categories">
        <div className="mb-6 rounded-xl bg-rose-500/10 border border-rose-500 p-4 text-rose-100">
          {error}
        </div>
      </Layout>
    );
  }

  if (!inventory) {
    return (
      <Layout title="Not Found">
        <div className="text-center py-12">
          <p className="text-slate-400">Inventory not found</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title={inventory.name}>
      <Breadcrumb
        items={[
          { label: 'Inventories', path: '/inventories' },
          { label: inventory.name },
        ]}
      />

      <div className="mb-6">
        <h2 className="text-xl font-semibold text-white">Categories</h2>
        <p className="text-slate-400 text-sm mt-1">{inventory.description}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {categories.map((category) => (
          <Link
            key={category.id}
            to={`/inventories/${invId}/${category.id}`}
            className="bg-slate-900 border border-slate-800 rounded-xl p-6 hover:shadow-lg hover:shadow-slate-900/50 transition-shadow duration-200 group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-emerald-500/10 rounded-lg group-hover:bg-emerald-500/20 transition-colors">
                <Package className="w-6 h-6 text-emerald-500" />
              </div>
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">{category.name}</h3>
            <p className="text-slate-400 text-sm mb-4">{category.description}</p>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1.5 text-slate-500">
                <Package className="w-4 h-4" />
                <span>{category.item_count} items</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-600 mt-3">
              <Calendar className="w-3.5 h-3.5" />
              <span>Created {category.created_at}</span>
            </div>
          </Link>
        ))}
      </div>
    </Layout>
  );
}
