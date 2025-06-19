
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import {
  Folder,
  GitFork,
  ArrowRight,
  Search,
  FileText,
  ImageIcon,
  HardHat,
  FileArchive,
  Info,
  Home,
  Archive
} from 'lucide-react';
import { ProjectFolder } from '@/api/entities';
import { ConstructionSite } from '@/api/entities';
import { Skeleton } from "@/components/ui/skeleton";
import { withPermission } from '@/components/auth/permissions';
import { format } from 'date-fns';

// Remove sample data. Real data will be fetched via entities.

const folderIcons = {
  plan: <HardHat className="h-10 w-10" />,
  contract: <FileText className="h-10 w-10" />,
  image: <ImageIcon className="h-10 w-10" />,
  document: <FileArchive className="h-10 w-10" />,
  generic: <Folder className="h-10 w-10" />
};

const allFolderIcons = {
  ...folderIcons,
  archive: <Archive className="h-10 w-10" />
};

function PlansPageComponent() {
  const navigate = useNavigate();
  const [folders, setFolders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentProjectId, setCurrentProjectId] = useState(null);
  const [currentProjectName, setCurrentProjectName] = useState('');
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    const loadInitialData = async () => {
      setIsLoading(true);
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const projectIdFromUrl = urlParams.get('projectId');
        
        console.log("[Plans] Loading projects from ConstructionSite entity...");
        // Load REAL projects from the ConstructionSite entity
        const allProjects = await ConstructionSite.list('-created_date');
        console.log("[Plans] Loaded projects:", allProjects);
        setProjects(allProjects || []);
        
        if (projectIdFromUrl && allProjects && allProjects.length > 0) {
          const selectedProject = allProjects.find(p => p.id === projectIdFromUrl);
          if (selectedProject) {
            console.log("[Plans] Selected project from URL:", selectedProject);
            setCurrentProjectId(projectIdFromUrl);
            setCurrentProjectName(selectedProject.name);
            // Fetch folders for this project if ProjectFolder entity is used
            // const projectFolders = await ProjectFolder.filter({ project_id: projectIdFromUrl });
            // setFolders(projectFolders || []);
            setFolders([]); // Keep folders empty for now as real fetching is commented
          } else {
            console.warn("[Plans] Project not found for ID from URL:", projectIdFromUrl);
            setCurrentProjectId(null);
            setCurrentProjectName('');
            setFolders([]);
          }
        } else if (allProjects && allProjects.length > 0 && !projectIdFromUrl) {
            // Optionally, select the first project by default if none is in URL
            // setCurrentProjectId(allProjects[0].id);
            // setCurrentProjectName(allProjects[0].name);
            // const projectFolders = await ProjectFolder.filter({ project_id: allProjects[0].id });
            // setFolders(projectFolders || []);
            setCurrentProjectId(null); // Or better, prompt user to select a project
            setCurrentProjectName('');
            setFolders([]);
        } else {
          setCurrentProjectId(null);
          setCurrentProjectName('');
          setFolders([]);
        }

      } catch (error) {
        console.error("[Plans] Error loading initial data:", error);
        setProjects([]);
        setFolders([]);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadInitialData();
  }, []);

  const handleProjectChange = async (newProjectId) => {
    if (newProjectId && newProjectId !== 'none') {
      const selectedProject = projects.find(p => p.id === newProjectId);
      if (selectedProject) {
        console.log("[Plans] Project selected:", selectedProject);
        setCurrentProjectId(newProjectId);
        setCurrentProjectName(selectedProject.name);
        navigate(createPageUrl(`Plans?projectId=${newProjectId}`));
        // Fetch folders for the newly selected project
        // setIsLoading(true); // Optional: show loader for folders
        // const projectFolders = await ProjectFolder.filter({ project_id: newProjectId });
        // setFolders(projectFolders || []);
        // setIsLoading(false);
        setFolders([]); // Keep folders empty for now as real fetching is commented
      }
    } else {
      setCurrentProjectId(null);
      setCurrentProjectName('');
      setFolders([]);
      navigate(createPageUrl('Plans'));
    }
  };

  const handleFolderClick = (folderId) => {
    // בעתיד: ניווט לעמוד שמציג את תוכן התיקייה
    // navigate(createPageUrl(`FolderView?id=${folderId}`));
    alert(`פתיחת תיקייה ${folderId} - תצוגת קבצים תמומש בעתיד.`);
  };

  const filteredProjectSpecificFolders = folders.filter(folder =>
    folder.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const displayItems = [
    ...(currentProjectId ? [{
      id: 'apartment-archive-link',
      name: 'תיקי דירות',
      isLinkCard: true,
      icon_type: 'archive',
      path: createPageUrl('ApartmentArchive'),
      file_count: 'ארכיון דירות', 
      last_modified: new Date().toISOString(),
    }] : []),
    ...filteredProjectSpecificFolders
  ];

  return (
    <div className="min-h-[calc(100vh-120px)] p-6 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-3">
              <GitFork className="h-8 w-8 text-cyan-600" />
              תוכניות פרויקט
              {currentProjectName && (
                <span className="text-lg text-blue-600 mr-2">- {currentProjectName}</span>
              )}
            </h1>
            <p className="text-gray-600 mt-1">
              גישה לתיקיות ומסמכי הפרויקטים השונים.
            </p>
          </div>
          <Link to={createPageUrl('Dashboard')}>
            <Button variant="outline">
              <ArrowRight className="ml-2 h-5 w-5" />
              חזרה לדשבורד
            </Button>
          </Link>
        </div>

        {/* Project Selection Section */}
        {projects.length > 0 && (
          <Card className="mb-6 shadow-lg border-0">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
                <Label htmlFor="project-select" className="text-sm font-medium text-gray-700 min-w-fit">
                  בחר פרויקט:
                </Label>
                <Select value={currentProjectId || 'none'} onValueChange={handleProjectChange}>
                  <SelectTrigger id="project-select" className="w-full md:w-[300px]">
                    <SelectValue placeholder="בחר פרויקט" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">ללא פרויקט נבחר</SelectItem>
                    {projects.map(project => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {!currentProjectId && (
                  <p className="text-sm text-amber-600 mt-2 md:mt-0">
                    יש לבחור פרויקט כדי לגשת לתיקי דירות.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="mb-6">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <Input
              type="text"
              placeholder="חיפוש תיקיות..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10 w-full md:w-1/3"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array(4).fill(0).map((_, i) => (
              <Card key={i} className="h-[200px]">
                <CardHeader>
                  <Skeleton className="h-6 w-3/4" />
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-center h-full">
                  <Skeleton className="h-12 w-12 rounded-full mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-3 w-1/3 mt-1" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : displayItems.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <Folder className="mx-auto h-16 w-16 text-gray-400 mb-4" />
            <h3 className="text-xl font-medium text-gray-700">
                {!currentProjectId ? "לא נבחר פרויקט" : "לא נמצאו תיקיות או קישורים"}
            </h3>
            <p className="text-gray-500 mt-2">
              {!currentProjectId 
                ? "בחר פרויקט מהרשימה למעלה כדי להציג את התוכן שלו."
                : "לא נמצא תוכן עבור פרויקט זה או שתנאי החיפוש לא הניבו תוצאות."
              }
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {displayItems.map((item) => (
              <Card
                key={item.id}
                className="hover:shadow-lg transition-shadow cursor-pointer bg-white rounded-xl overflow-hidden flex flex-col"
                onClick={() => {
                  console.log("[Plans] Card clicked:", item.name, "isLinkCard:", item.isLinkCard);
                  console.log("[Plans] currentProjectId at click:", currentProjectId);
                  console.log("[Plans] item.path:", item.path);

                  if (item.isLinkCard && item.path === createPageUrl('ApartmentArchive')) {
                    if (currentProjectId) {
                      const targetPageBasePath = createPageUrl('ApartmentArchive');
                      const targetUrlWithQuery = `${targetPageBasePath}?projectId=${currentProjectId}`;
                      console.log(`[Plans] Attempting navigation to: ${targetUrlWithQuery}`);
                      navigate(targetUrlWithQuery); 
                    } else {
                      console.warn("[Plans] No currentProjectId available for navigation to ApartmentArchive. Cannot navigate.");
                      alert("יש לבחור פרויקט תחילה כדי לצפות בארכיון הדירות שלו.");
                    }
                  } else if (item.isLinkCard && item.path) {
                     const targetPageBasePath = item.path;
                     if (currentProjectId) {
                         navigate(`${targetPageBasePath}?projectId=${currentProjectId}`);
                     } else {
                         navigate(targetPageBasePath);
                     }
                  } else if (!item.isLinkCard) {
                    handleFolderClick(item.id);
                  }
                }}
              >
                <CardHeader className="pb-2 bg-slate-50">
                  <CardTitle className="text-lg font-semibold text-gray-700 truncate">
                    {item.name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col justify-between p-4">
                  <div className="flex justify-center mb-4">
                    <div className={`p-4 ${item.icon_type === 'archive' ? 'bg-teal-50' : 'bg-cyan-50'} rounded-full ${item.icon_type === 'archive' ? 'text-teal-600' : 'text-cyan-600'}`}>
                      {allFolderIcons[item.icon_type] || allFolderIcons.generic}
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-1">
                      {item.isLinkCard ? item.file_count : `${item.file_count || 0} קבצים`}
                    </p>
                    {!item.isLinkCard && (
                      <p className="text-xs text-gray-400">
                        עודכן: {item.last_modified ? format(new Date(item.last_modified), 'dd/MM/yy') : 'לא ידוע'}
                      </p>
                    )}
                   {item.isLinkCard && item.icon_type === 'archive' && (
                     <p className="text-xs text-gray-500 mt-1">
                        גישה לארכיון תיקי דירות
                     </p>
                   )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
         <div className="mt-12 p-6 bg-blue-50 border border-blue-200 rounded-lg text-center">
            <Info className="h-8 w-8 text-blue-500 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-blue-700">מידע חשוב</h3>
            <p className="text-blue-600 mt-1">
              צפייה בתוכן הקבצים שבתוך התיקיות תהיה זמינה בעדכון עתידי של המערכת.
            </p>
          </div>
      </div>
    </div>
  );
}

export default withPermission(PlansPageComponent, 'צפייה_בתוכניות');
