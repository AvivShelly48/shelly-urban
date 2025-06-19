
import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { ConstructionSite } from '@/api/entities'; // Import the entity
import {
  Camera,
  ShieldAlert,
  HardHat,
  ArrowRight,
  ArrowLeft,
  ListOrdered, // For Site Journal link
} from 'lucide-react';

const featuresForSiteManagement = [
  {
    name: 'SiteJournal', // Changed from SitePhotos to SiteJournal
    label: 'יומן אתר ותיעוד', // Updated label
    description: 'ניהול יומן אתר, תיעוד יומי, העלאת תמונות ומסמכים.',
    icon: ListOrdered, // Updated icon
    path: 'SiteJournalPage', // Path to the new page
    color: 'text-sky-600',
    bgColor: 'bg-sky-50',
  },
  {
    name: 'Defects',
    label: 'ניהול ליקויים',
    description: 'מעקב וטיפול בליקויים המתגלים בדירות.',
    icon: ShieldAlert,
    path: 'DefectsPage',
    color: 'text-red-600',
    bgColor: 'bg-red-50',
  }
];

function SiteManagementPageComponent() {
  const [isLoading, setIsLoading] = useState(true); // Start with loading true
  const [currentProjectId, setCurrentProjectId] = useState(null);
  const [currentProjectName, setCurrentProjectName] = useState('');
  const [currentProjectAddress, setCurrentProjectAddress] = useState('');
  const [currentProjectStatus, setCurrentProjectStatus] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const projectIdFromUrl = urlParams.get('projectId');

    const fetchProjectDetails = async (id) => {
      setIsLoading(true);
      try {
        const project = await ConstructionSite.get(id);
        if (project) {
          setCurrentProjectName(project.name);
          setCurrentProjectAddress(project.address || 'לא זמין');
          setCurrentProjectStatus(project.status || 'לא זמין');
        } else {
          console.warn(`Project with ID ${id} not found in DB.`);
          setCurrentProjectName('פרויקט לא נמצא');
          setCurrentProjectAddress('כתובת לא זמינה');
          setCurrentProjectStatus('סטטוס לא זמין');
        }
      } catch (error) {
        console.error(`Error fetching project details for ID ${id}:`, error);
        setCurrentProjectName('שגיאה בטעינת פרטי פרויקט');
        setCurrentProjectAddress('לא זמין');
        setCurrentProjectStatus('לא זמין');
        // Optionally, display an error message to the user
      } finally {
        setIsLoading(false);
      }
    };

    if (projectIdFromUrl) {
      setCurrentProjectId(projectIdFromUrl);
      fetchProjectDetails(projectIdFromUrl);
    } else {
      console.log("No project ID in URL for Site Management. User should select a project.");
      setCurrentProjectId(null);
      setCurrentProjectName('');
      setCurrentProjectAddress('');
      setCurrentProjectStatus('');
      setIsLoading(false); // Not loading if no ID to fetch
    }
  }, [location.search]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        <p className="ml-4 text-gray-600">טוען נתוני אתר...</p>
      </div>
    );
  }
  
  if (!currentProjectId) {
    return (
      <div className="min-h-[calc(100vh-120px)] p-6 bg-gray-100 flex flex-col items-center justify-center">
        <div className="text-center py-12 bg-white rounded-lg shadow-xl p-8">
          <HardHat className="h-16 w-16 mx-auto text-orange-400 mb-4" />
          <h2 className="text-2xl font-semibold text-gray-700 mb-3">לא נבחר פרויקט לניהול</h2>
          <p className="text-gray-500 mb-6">
            כדי לגשת לניהול אתר, יש לבחור פרויקט תחילה דרך <Link to={createPageUrl('Projects')} className="text-blue-600 hover:underline">רשימת הפרויקטים</Link>.
          </p>
          <Link to={createPageUrl('Dashboard')}>
            <Button variant="outline">
              <ArrowRight className="ml-2 h-4 w-4" />
              חזרה לדשבורד הראשי
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-120px)] p-6 bg-gradient-to-br from-slate-50 to-gray-100">
      <div className="max-w-7xl mx-auto">
        <header className="mb-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div className="flex items-center gap-4">
              <HardHat className="h-10 w-10 text-orange-500" />
              <div>
                <h1 className="text-3xl font-bold text-gray-800">
                  ניהול אתר בנייה
                </h1>
                 <p className="text-xl text-blue-700 font-semibold">
                   {currentProjectName || 'טוען שם פרויקט...'}
                 </p>
              </div>
            </div>
             <Link to={`${createPageUrl('Dashboard')}?projectId=${currentProjectId}`}>
                <Button variant="outline" size="lg">
                  <ArrowRight className="ml-2 h-5 w-5" />
                  חזרה לדשבורד הפרויקט
                </Button>
            </Link>
          </div>

          <Card className="bg-white shadow-lg">
            <CardHeader>
                <CardTitle className="text-xl text-gray-700">פרטי הפרויקט</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-x-8 gap-y-4">
                <div>
                  <Label className="text-sm text-gray-500">שם הפרויקט</Label>
                  <p className="font-semibold text-lg">{currentProjectName}</p>
                </div>
                <div>
                  <Label className="text-sm text-gray-500">כתובת</Label>
                  <p className="font-medium">{currentProjectAddress}</p>
                </div>
                <div>
                  <Label className="text-sm text-gray-500">סטטוס</Label>
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-md">
                    {currentProjectStatus}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
          {featuresForSiteManagement.map((feature) => {
            // Ensure projectId is passed to the feature path
            const featurePath = `${createPageUrl(feature.path)}?projectId=${currentProjectId}`; 
            return (
              <Link key={feature.name} to={featurePath}>
                <Card className={`hover:shadow-xl transition-all duration-300 ${feature.bgColor} border-2 border-white h-full flex flex-col`}>
                  <CardHeader className="flex-shrink-0 p-8 pb-4"> {/* Adjusted padding */}
                    <div className="flex items-center justify-center mb-4">
                        <div className={`p-4 rounded-full ${feature.bgColor === 'bg-sky-50' ? 'bg-sky-100' : 'bg-red-100'}`}>
                            <feature.icon className={`h-10 w-10 ${feature.color}`} />
                        </div>
                    </div>
                    <CardTitle className="text-2xl font-bold text-center mb-2 text-gray-800">{feature.label}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex-grow text-center px-8 pb-4"> {/* Adjusted padding */}
                    <p className="text-gray-600 text-lg mb-6">{feature.description}</p>
                  </CardContent>
                  <CardFooter className="flex-shrink-0 p-8 pt-0"> {/* Adjusted padding */}
                    <Button variant="secondary" className="w-full bg-white hover:bg-gray-100 text-lg py-3 border-gray-300">
                      <ArrowLeft className="ml-2 h-5 w-5" />
                      כניסה ל{feature.label.toLowerCase().startsWith("יומן") ? "יומן האתר" : "ניהול ליקויים"}
                    </Button>
                  </CardFooter>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default SiteManagementPageComponent;
