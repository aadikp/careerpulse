import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, LayoutDashboard, FileText, Kanban, PlusCircle, Activity, MessageSquare } from 'lucide-react';

export default function Breadcrumbs() {
  const location = useLocation();
  const path = location.pathname;

  if (path === '/dashboard' || path === '/login' || path === '/signup') {
    return null;
  }

  const getBreadcrumbItems = () => {
    const items = [
      { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard }
    ];

    if (path.startsWith('/resume')) {
      items.push({ label: 'My Resume', path: '/resume', icon: FileText });
    } else if (path === '/applications') {
      items.push({ label: 'Applications', path: '/applications', icon: Kanban });
    } else if (path === '/applications/new') {
      items.push({ label: 'Applications', path: '/applications', icon: Kanban });
      items.push({ label: 'Analyze New JD', path: '/applications/new', icon: PlusCircle });
    } else if (path.startsWith('/applications/')) {
      items.push({ label: 'Applications', path: '/applications', icon: Kanban });
      items.push({ label: 'Gap Analysis', path: path, icon: Activity });
    } else if (path.startsWith('/interview/')) {
      items.push({ label: 'Applications', path: '/applications', icon: Kanban });
      items.push({ label: 'Mock Interview', path: path, icon: MessageSquare });
    }

    return items;
  };

  const items = getBreadcrumbItems();

  return (
    <nav className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 mb-5 font-mono">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        const Icon = item.icon;

        return (
          <div key={item.path + index} className="flex items-center gap-1.5">
            {index > 0 && <ChevronRight className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-600" />}
            {isLast ? (
              <span className="font-medium text-zinc-900 dark:text-white flex items-center gap-1.5">
                {Icon && <Icon className="w-3.5 h-3.5" />}
                {item.label}
              </span>
            ) : (
              <Link 
                to={item.path} 
                className="hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors flex items-center gap-1.5"
              >
                {Icon && <Icon className="w-3.5 h-3.5" />}
                {item.label}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
}
