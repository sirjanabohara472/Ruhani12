import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  List,
  LogOut,
  Menu,
  X,
  Boxes,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

export function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(true);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 ${
      isActive
        ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-lg shadow-indigo-500/30'
        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
    }`;

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 p-2 bg-slate-800 rounded-lg lg:hidden hover:bg-slate-700 transition-colors"
      >
        {isOpen ? (
          <X className="w-5 h-5 text-slate-300" />
        ) : (
          <Menu className="w-5 h-5 text-slate-300" />
        )}
      </button>

      <aside
        className={`fixed top-0 left-0 h-full bg-slate-900 border-r border-slate-800 transition-transform duration-300 z-40 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 w-64`}
      >
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-lg">
                <Boxes className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-white">InvenTrack</span>
            </div>
          </div>

          <nav className="flex-1 p-4 space-y-2">
            <NavLink to="/" className={navLinkClass}>
              <LayoutDashboard className="w-5 h-5" />
              <span className="font-medium">Dashboard</span>
            </NavLink>
            <NavLink to="/inventories" className={navLinkClass}>
              <Package className="w-5 h-5" />
              <span className="font-medium">Inventories</span>
            </NavLink>
            <NavLink to="/items" className={navLinkClass}>
              <List className="w-5 h-5" />
              <span className="font-medium">All Items</span>
            </NavLink>
          </nav>

          <div className="p-4 border-t border-slate-800">
            <div className="mb-3 px-2">
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">
                Logged in as
              </p>
              <p className="text-sm text-slate-300 truncate">
                {user?.email || 'demo@inventrack.app'}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-4 py-2.5 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-all duration-200"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
