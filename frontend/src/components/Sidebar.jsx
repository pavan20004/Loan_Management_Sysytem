import { NavLink } from 'react-router-dom';
import { Home as HomeIcon, LayoutDashboard, FileText, PlusCircle } from 'lucide-react';

export default function Sidebar() {
  const roles = JSON.parse(sessionStorage.getItem('roles') || '[]');
  const isAdmin = roles.includes('ROLE_ADMIN');

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
      isActive 
        ? 'bg-primary-50 text-primary-600 font-semibold shadow-sm' 
        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
    }`;

  return (
    <aside className="w-64 bg-white border-r border-slate-200 p-4 flex flex-col gap-2 min-h-screen">
      <NavLink to="/" end className={linkClass}>
        <HomeIcon size={20} />
        <span>Home</span>
      </NavLink>

      <NavLink to="/dashboard" className={linkClass}>
        <LayoutDashboard size={20} />
        <span>Dashboard</span>
      </NavLink>
      
      <NavLink to="/loans" className={linkClass}>
        <FileText size={20} />
        <span>{isAdmin ? 'All Loans' : 'My Loans'}</span>
      </NavLink>

      {!isAdmin && (
        <NavLink to="/loans/apply" className={linkClass}>
          <PlusCircle size={20} />
          <span>Apply for Loan</span>
        </NavLink>
      )}
    </aside>
  );
}
