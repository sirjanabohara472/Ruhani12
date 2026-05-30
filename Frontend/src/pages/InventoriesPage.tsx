import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Package, FolderTree, Calendar, Loader2 } from 'lucide-react';
import { Layout } from '../components/Layout';
import { getInventories } from '../api';
import { Inventory } from '../types';

export function InventoriesPage() {
  const [inventories, setInventories] = useState<Inventory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setIsLoading(true);
    setError('');

    getInventories()
      .then(setInventories)
      .catch((err: any) => setError(err?.message || 'Unable to load inventories.'))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <Layout title="Inventories">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-semibold text-white">Your Inventories</h2>
          <p className="text-slate-400 text-sm mt-1">
            Manage your inventory locations
          </p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-lg hover:from-indigo-700 hover:to-blue-700 transition-all">
          <Plus className="w-5 h-5" />
          <span>New Inventory</span>
        </button>
      </div>

      {error ? (
        <div className="mb-6 rounded-xl bg-rose-500/10 border border-rose-500 p-4 text-rose-100">
          {error}
        </div>
      ) : null}

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-white" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {inventories.map((inventory) => (
            <Link
              key={inventory.id}
              to={`/inventories/${inventory.id}`}
              className="bg-slate-900 border border-slate-800 rounded-xl p-6 hover:shadow-lg hover:shadow-slate-900/50 transition-shadow duration-200 group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-indigo-500/10 rounded-lg group-hover:bg-indigo-500/20 transition-colors">
                  <Package className="w-6 h-6 text-indigo-500" />
                </div>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{inventory.name}</h3>
              <p className="text-slate-400 text-sm mb-4 line-clamp-2">
                {inventory.description}
              </p>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1.5 text-slate-500">
                  <FolderTree className="w-4 h-4" />
                  <span>{inventory.category_count} categories</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-500">
                  <Package className="w-4 h-4" />
                  <span>{inventory.item_count} items</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-600 mt-3">
                <Calendar className="w-3.5 h-3.5" />
                <span>Created {inventory.created_at}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Layout>
  );
}
