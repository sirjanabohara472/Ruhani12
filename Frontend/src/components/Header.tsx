import { useAuth } from '../context/AuthContext';

interface HeaderProps {
  title: string;
}

export function Header({ title }: HeaderProps) {
  const { user } = useAuth();

  return (
    <header className="h-16 bg-slate-900 border-b border-slate-800 px-4 lg:px-8 flex items-center justify-between">
      <h1 className="text-xl font-semibold text-white">{title}</h1>
      <div className="flex items-center gap-4">
        <span className="text-sm text-slate-400">
          {user?.email || 'demo@inventrack.app'}
        </span>
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center">
          <span className="text-sm font-medium text-white">
            {(user?.email || 'd')[0].toUpperCase()}
          </span>
        </div>
      </div>
    </header>
  );
}
