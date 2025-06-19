
import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Users, FileText, Briefcase, BarChart3, Home, ShoppingCart, GitFork, ArrowLeft, HardHat, Building } from 'lucide-react';
import { User } from '@/api/entities';
import { ConstructionSite } from '@/api/entities'; // Import ConstructionSite entity
import { checkPermission } from '@/components/auth/permissions';

const featureCards = [
  { name: 'Contractors', label: 'ניהול קבלנים', icon: Users, path: 'Contractors', permissionKey: 'ניהול_קבלנים', color: 'bg-sky-600 hover:bg-sky-700' },
  { name: 'Budget', label: 'ניהול תקציב', icon: Briefcase, path: 'Budget', permissionKey: 'צפייה_בתקציב', color: 'bg-orange-600 hover:bg-orange-700' },
  { name: 'Orders', label: 'מערכת הזמנות', icon: ShoppingCart, path: 'Orders', permissionKey: 'צפייה_בהזמנות', color: 'bg-pink-600 hover:bg-pink-700' },
  { name: 'Plans', label: 'תוכניות פרויקט', icon: GitFork, path: 'Plans', permissionKey: 'צפייה_בתוכניות', color: 'bg-indigo-600 hover:bg-indigo-700' },
  { name: 'Sales', label: 'מכירת דירות', icon: Home, path: 'Sales', permissionKey: 'צפייה_בדירות', color: 'bg-teal-600 hover:bg-teal-700' },
  { name: 'Gantt', label: 'תרשים גאנט', icon: BarChart3, path: 'Gantt', permissionKey: 'צפייה_בגאנט', color: 'bg-purple-600 hover:bg-purple-700' },
  { name: 'SiteManagement', label: 'ניהול אתר בנייה', icon: HardHat, path: 'SiteManagement', permissionKey: 'צפייה_בתוכניות', color: 'bg-yellow-600 hover:bg-yellow-700' },
  { name: 'Agreements', label: 'הסכמים', icon: FileText, path: 'Agreements', permissionKey: 'צפייה_בהסכמים', color: 'bg-lime-600 hover:bg-lime-700' },
];

export default function DashboardPage() {
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentProjectId, setCurrentProjectId] = useState(null);
  const [currentProjectName, setCurrentProjectName] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const projectIdFromUrl = urlParams.get('projectId');
    setCurrentProjectId(projectIdFromUrl);

    const fetchUserDataAndPermissions = async () => {
      setIsLoading(true);
      try {
        const user = await User.me();
        setCurrentUser(user);

        if (!user.is_approved) {
          navigate(createPageUrl('WelcomeNewUser'));
          return;
        }

        if (projectIdFromUrl) {
          // If projectId exists in URL, load project name
          try {
            const project = await ConstructionSite.get(projectIdFromUrl);
            if (project) {
              setCurrentProjectName(project.name);
              // Ensure Layout also knows about this project for consistent nav links
              localStorage.setItem('activeProjectId', projectIdFromUrl);
            } else {
              setCurrentProjectName('פרויקט לא נמצא');
            }
          } catch (projectError) {
            console.error('Error fetching project details:', projectError);
            setCurrentProjectName('שגיאה בטעינת שם פרויקט');
          }
        } else {
          // No project selected, clear project name and active project from localStorage
          setCurrentProjectName('');
          localStorage.removeItem('activeProjectId');
        }

      } catch (error) {
        console.error('שגיאה בטעינת פרטי משתמש או הרשאות בדשבורד:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchUserDataAndPermissions();
  }, [location.search, navigate]);


  if (isLoading || !currentUser || (currentUser && !currentUser.is_approved)) {
    return (
        <div className="flex items-center justify-center h-screen bg-gray-100">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            <p className="ml-4 text-gray-600">טוען נתונים...</p>
        </div>
    );
  }

  const dashboardTitle = currentProjectId && currentProjectName 
    ? `דשבורד פרויקט: ${currentProjectName}`
    : `שלום, ${currentUser?.full_name || 'אורח'}`;

  return (
    <div className="min-h-[calc(100vh-120px)] bg-gradient-to-br from-slate-100 to-gray-200 p-4 md:p-8" dir="rtl">
      <div className="max-w-5xl mx-auto">
        <header className="mb-10 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800">
            {dashboardTitle}
          </h1>
          {(!currentProjectId || !currentProjectName) && currentUser?.full_name && (
            <p className="text-lg text-gray-600 mt-2">
              ברוך הבא למערכת ניהול הפרויקטים.
            </p>
          )}
          {currentProjectId && currentProjectName && currentUser?.full_name && (
             <p className="text-lg text-gray-600 mt-2">
              משתמש: {currentUser.full_name} ({currentUser?.role_type || ''})
            </p>
          )}
           {!currentProjectId && (
             <p className="text-md text-gray-500 mt-4">
               לבחירת פרויקט ספציפי, <Link to={createPageUrl('Projects')} className="text-blue-600 hover:underline">עבור לרשימת הפרויקטים</Link>.
             </p>
           )}
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featureCards
            .filter(card => checkPermission(currentUser, card.permissionKey, currentProjectId))
            .map((card) => {
              // Append projectId to path if currentProjectId exists
              const cardPath = currentProjectId 
                ? `${createPageUrl(card.path)}?projectId=${currentProjectId}`
                : createPageUrl(card.path);

              return (
                <Link key={card.name} to={cardPath}>
                  <div className={`p-6 rounded-xl shadow-lg text-white transition-all duration-300 transform hover:scale-105 ${card.color || 'bg-blue-600 hover:bg-blue-700'}`}>
                    <card.icon className="h-12 w-12 mb-4 opacity-80" />
                    <h2 className="text-2xl font-semibold mb-2">{card.label}</h2>
                    <p className="text-sm opacity-90 mb-4">גישה מהירה לניהול {card.label.toLowerCase()}.</p>
                    <Button variant="outline" className="bg-white/20 hover:bg-white/30 text-white border-white/50 w-full justify-center">
                      עבור אל {card.label}
                      <ArrowLeft className="mr-2 h-4 w-4" />
                    </Button>
                  </div>
                </Link>
              );
            })}
        </div>
        
        {currentProjectId && (
          <div className="mt-12 text-center">
            <Link to={createPageUrl('Projects')}>
              <Button variant="outline" className="text-lg px-6 py-3">
                <Building className="ml-2 h-5 w-5" />
                חזרה לרשימת כל הפרויקטים
              </Button>
            </Link>
          </div>
        )}

      </div>
    </div>
  );
}
