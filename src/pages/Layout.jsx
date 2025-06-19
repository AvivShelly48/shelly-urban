

import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { User } from '@/api/entities';
import { checkPermission, hasPermissionInAnyProject } from '@/components/auth/permissions';
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  Briefcase, 
  BarChart3, 
  Home, 
  ShoppingCart, 
  GitFork, 
  HardHat,
  Building,
  Menu, 
  X,
  ClipboardEdit,
  LogOut,
  Shield
} from 'lucide-react';

const allNavItems = [
  { name: 'Projects', label: 'פרויקטים', icon: Building, path: createPageUrl('Projects'), permission: null },
  { name: 'Dashboard', label: 'דשבורד', icon: LayoutDashboard, path: createPageUrl('Dashboard'), permission: null },
  { name: 'UserManagement', label: 'ניהול משתמשים', icon: Shield, path: createPageUrl('UserManagement'), permission: 'manage_users' },
  { name: 'Contractors', label: 'קבלנים', icon: Users, path: createPageUrl('Contractors'), permission: 'manage_contractors' },
  { name: 'Agreements', label: 'הסכמים', icon: FileText, path: createPageUrl('Agreements'), permission: 'view_agreements' },
  { name: 'Budget', label: 'ניהול תקציב', icon: Briefcase, path: createPageUrl('Budget'), permission: 'view_budget' },
  { name: 'Orders', label: 'הזמנות', icon: ShoppingCart, path: createPageUrl('Orders'), permission: 'view_orders' },
  { name: 'Plans', label: 'תוכניות פרויקט', icon: GitFork, path: createPageUrl('Plans'), permission: 'view_projects' },
  { name: 'Sales', label: 'מכירת דירות', icon: Home, path: createPageUrl('Sales'), permission: 'view_apartments' },
  { name: 'TenantChanges', label: 'שינויי דיירים', icon: ClipboardEdit, path: createPageUrl('TenantChanges'), permission: 'manage_tenant_changes' },
  { name: 'TenantChangeOrderApproval', label: 'אישור שינויי דיירים', icon: ClipboardEdit, path: createPageUrl('TenantChangeOrderApproval'), permission: 'manage_tenant_changes' },
  { name: 'Gantt', label: 'תרשים גאנט', icon: BarChart3, path: createPageUrl('Gantt'), permission: 'view_gantt' },
  { name: 'SiteManagement', label: 'ניהול אתר', icon: HardHat, path: createPageUrl('SiteManagement'), permission: 'view_projects' }
];

const Sidebar = ({ activeProjectId, currentPageName, handleLinkClick, user }) => {
    const userRole = user?.role_type;
    const location = useLocation(); // Use useLocation hook inside Sidebar

    // סינון התפריט לפי הרשאות המשתמש
    const allowedNavItems = allNavItems.filter(item => {
        if (userRole === 'מנהל_מערכת') return true;

        if (item.permission === 'manage_users') {
            return false; // Only system admin can see this, handled above
        }

        if (!item.permission) return true;
        
        // אם יש פרויקט פעיל, בדוק הרשאות לפרויקט זה
        if (activeProjectId) {
            return checkPermission(user, item.permission, activeProjectId);
        }

        // אם אין פרויקט פעיל, בדוק אם יש הרשאה באחד הפרויקטים
        return hasPermissionInAnyProject(user, item.permission);
    });

    return (
        <aside className="w-64 flex-shrink-0 bg-white border-l border-gray-200 flex flex-col">
            <div className="h-16 flex-shrink-0 flex items-center justify-center px-4 border-b">
                <Link to={createPageUrl('Projects')} className="text-2xl font-bold text-blue-700 hover:text-blue-800 transition-colors">
                    ShellyUrban
                </Link>
            </div>
            <nav className="flex-1 overflow-y-auto p-4 space-y-2">
                {allowedNavItems.map((item) => (
                    <Link
                        key={item.name}
                        to={activeProjectId && item.name !== 'Projects' ? `${item.path}?projectId=${activeProjectId}` : item.path}
                        onClick={handleLinkClick}
                        className={`flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                            ${(currentPageName === item.name || location.pathname.includes(item.path))
                                ? 'bg-blue-100 text-blue-700'
                                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                            }`}
                    >
                        <item.icon className="ml-3 h-5 w-5" />
                        {item.label}
                    </Link>
                ))}
            </nav>
        </aside>
    );
};

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const projectId = urlParams.get('id') || urlParams.get('projectId');
    
    if (projectId) {
      setActiveProjectId(projectId);
      localStorage.setItem('activeProjectId', projectId);
    } else if (localStorage.getItem('activeProjectId')) {
      setActiveProjectId(localStorage.getItem('activeProjectId'));
    }
    
    const fetchUser = async () => {
      setIsLoading(true);
      try {
        const user = await User.me();
        setCurrentUser(user);
        
        // אם המשתמש לא מאושר ואינו admin, הפנה לעמוד ברוכים הבאים
        if (!user.is_approved && user.role_type !== 'מנהל_מערכת') {
            if (!location.pathname.includes('WelcomeNewUser')) {
                window.location.href = createPageUrl('WelcomeNewUser');
                return;
            }
        }
        
      } catch (error) {
        console.error("Failed to load user data:", error);
        setCurrentUser(null);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchUser();
  }, [location.pathname, location.search]);
  
  const handleLogout = async () => {
    try {
      await User.logout();
      window.location.reload();
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleLinkClick = () => {
    if (isMobileMenuOpen) {
      setIsMobileMenuOpen(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gray-50" dir="rtl">
        <div className="p-4 md:p-6">
          {children}
        </div>
      </div>
    );
  }
  
  // אם המשתמש לא מאושר, הציג רק את עמוד הברכה (ללא תפריט)
  if (!currentUser.is_approved && currentUser.role_type !== 'מנהל_מערכת' && location.pathname.includes('WelcomeNewUser')) {
    return (
      <div className="min-h-screen bg-gray-50" dir="rtl">
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
        <div className="flex">
            <div className="hidden md:flex">
                <Sidebar 
                    activeProjectId={activeProjectId} 
                    currentPageName={currentPageName}
                    handleLinkClick={handleLinkClick}
                    user={currentUser}
                />
            </div>

            <div className="flex-1 flex flex-col">
                <header className="bg-white shadow-sm sticky top-0 z-40 h-16 flex-shrink-0">
                    <div className="container mx-auto px-4 h-full flex justify-between items-center">
                        <div className="md:hidden">
                            <button
                                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                                className="text-gray-600 hover:text-gray-900"
                            >
                                <Menu className="h-6 w-6" />
                            </button>
                        </div>
                        <div className="hidden md:block">
                            <h1 className="text-xl font-semibold text-gray-700">
                                {allNavItems.find(item => currentPageName === item.name)?.label || 'דשבורד'}
                            </h1>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="text-sm text-gray-700 text-left">
                                <span>{currentUser.full_name || currentUser.email}</span>
                                {currentUser.role_type && (
                                    <span className="text-gray-500 block text-xs">
                                        ({currentUser.role_type.replace(/_/g, ' ')})
                                    </span>
                                )}
                            </div>
                            <button
                                onClick={handleLogout}
                                className="p-2 rounded-full text-gray-500 hover:bg-red-100 hover:text-red-600 transition-colors"
                                aria-label="התנתק"
                            >
                                <LogOut className="h-5 w-5" />
                            </button>
                        </div>
                    </div>
                </header>

                {isMobileMenuOpen && (
                    <div className="md:hidden fixed inset-0 flex z-50">
                        <div className="fixed inset-0 bg-black/30" onClick={() => setIsMobileMenuOpen(false)}></div>
                        <div className="relative flex-1 flex col max-w-xs w-full bg-white">
                            <div className="absolute top-0 left-0 -ml-12 pt-2">
                                <button 
                                    className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                >
                                  <X className="h-6 w-6 text-white" />
                                </button>
                            </div>
                            <Sidebar 
                                activeProjectId={activeProjectId} 
                                currentPageName={currentPageName}
                                handleLinkClick={handleLinkClick}
                                user={currentUser}
                            />
                        </div>
                    </div>
                )}
                
                <main className="flex-1 p-4 md:p-6">
                    {children}
                </main>
            </div>
        </div>
    </div>
  );
}

