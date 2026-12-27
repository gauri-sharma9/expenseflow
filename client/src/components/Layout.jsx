import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  ArrowLeftRight,
  PiggyBank,
  PieChart,
  LogOut,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/budgets', label: 'Budgets', icon: PiggyBank },
  { to: '/analytics', label: 'Analytics', icon: PieChart },
];

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
    isActive
      ? 'bg-indigo-50 text-indigo-700'
      : 'text-gray-600 hover:bg-gray-100'
  }`;

export default function Layout() {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="min-h-screen bg-gray-50 md:flex">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-gray-200 bg-white p-5 md:flex">
        <div className="mb-8 flex items-center gap-2 px-2">
          <Wallet className="text-indigo-600" size={26} />
          <h1 className="text-xl font-bold text-gray-900">ExpenseFlow</h1>
        </div>

        <nav className="flex flex-1 flex-col gap-2" aria-label="Main navigation">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={linkClass}>
              <Icon size={19} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-gray-200 pt-5">
          <p className="truncate px-3 text-sm font-semibold text-gray-800">
            {user?.name}
          </p>
          <p className="truncate px-3 text-xs text-gray-500">
            {user?.email}
          </p>

          <button
            onClick={handleLogout}
            className="mt-4 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-600 hover:bg-gray-100"
          >
            <LogOut size={19} />
            Log out
          </button>
        </div>
      </aside>

      {/* Mobile navigation */}
      <header className="border-b bg-white p-4 md:hidden">
        <div className="mb-3 flex items-center justify-between">
          <span className="flex items-center gap-2 font-bold text-indigo-600">
            <Wallet size={22} />
            ExpenseFlow
          </span>

          <button onClick={handleLogout} aria-label="Log out">
            <LogOut size={20} />
          </button>
        </div>

        <nav className="flex gap-2 overflow-x-auto">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={linkClass}>
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="min-w-0 flex-1 p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}