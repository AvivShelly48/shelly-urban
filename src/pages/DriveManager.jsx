
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { DriveLink } from '@/api/entities';
import { User } from '@/api/entities';
import { 
  FileText, 
  Search, 
  Filter, 
  Plus, 
  FileSpreadsheet,
  Folder,
  ExternalLink,
  Copy,
  Building,
  HardHat,
  Users,
  Home
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from "@/components/ui/skeleton";
import { withPermission } from '@/components/auth/permissions'; // הוספת ייבוא

// הגדרת קישור בסיס לתיקיית דרייב של החברה
const COMPANY_DRIVE_BASE_URL = 'https://drive.google.com/drive/folders/1y4Kq9zg0zCwDESWkd_G6hLYJz2HHWMIH';

// רק הקטגוריות הנדרשות
const categoryColors = {
  "תוכניות אדריכליות": "bg-blue-100 text-blue-800 border-blue-300",
  "הסכמי קבלן": "bg-green-100 text-green-800 border-green-300",
  "תיקי דייר": "bg-pink-100 text-pink-800 border-pink-300",
};

// אייקונים מעודכנים לקטגוריות הנדרשות
const categoryIcons = {
  "תוכניות אדריכליות": <FileText className="h-6 w-6 text-blue-500" />,
  "הסכמי קבלן": <FileText className="h-6 w-6 text-green-500" />,
  "תיקי דייר": <Home className="h-6 w-6 text-pink-500" />,
};

// נתוני דוגמה לפרויקטים
const projects = [
  { id: 'proj1', name: 'מגדלי היוקרה - תל אביב' },
  { id: 'proj2', name: 'גני הצפון - הרצליה' },
  { id: 'proj3', name: 'מתחם הפארק - רמת גן' }
];

// נתוני דוגמה לקישורי תיקיות מרכזיות בגוגל דרייב לפי קטגוריות
const sampleDriveFolders = [
  {
    id: 'df1',
    project_id: 'proj1',
    project_name: 'מגדלי היוקרה - תל אביב',
    category: 'תוכניות אדריכליות',
    url: `${COMPANY_DRIVE_BASE_URL}/architectural_plans`,
    description: 'תוכניות אדריכליות של פרויקט מגדלי היוקרה'
  },
  {
    id: 'df2',
    project_id: 'proj1',
    project_name: 'מגדלי היוקרה - תל אביב',
    category: 'הסכמי קבלן',
    url: `${COMPANY_DRIVE_BASE_URL}/contractor_agreements`,
    description: 'הסכמים חתומים עם קבלני הביצוע'
  },
  {
    id: 'df3',
    project_id: 'proj1',
    project_name: 'מגדלי היוקרה - תל אביב',
    category: 'תיקי דייר',
    url: `${COMPANY_DRIVE_BASE_URL}/apartment_files`,
    description: 'תיקיות דייר מפורטות לכל דירה בפרויקט'
  },
  {
    id: 'df4',
    project_id: 'proj2',
    project_name: 'גני הצפון - הרצליה',
    category: 'תוכניות אדריכליות',
    url: `${COMPANY_DRIVE_BASE_URL}/north_garden_plans`,
    description: 'תוכניות אדריכליות של פרויקט גני הצפון'
  },
  {
    id: 'df5',
    project_id: 'proj2',
    project_name: 'גני הצפון - הרצליה',
    category: 'הסכמי קבלן',
    url: `${COMPANY_DRIVE_BASE_URL}/north_garden_agreements`,
    description: 'הסכמים חתומים עם קבלני הביצוע'
  },
  {
    id: 'df6',
    project_id: 'proj2',
    project_name: 'גני הצפון - הרצליה',
    category: 'תיקי דייר',
    url: `${COMPANY_DRIVE_BASE_URL}/north_garden_apartments`,
    description: 'תיקיות דייר של פרויקט גני הצפון'
  },
  {
    id: 'df7',
    project_id: 'proj3',
    project_name: 'מתחם הפארק - רמת גן',
    category: 'תוכניות אדריכליות',
    url: `${COMPANY_DRIVE_BASE_URL}/park_complex_plans`,
    description: 'תוכניות אדריכליות של פרויקט מתחם הפארק'
  },
  {
    id: 'df8',
    project_id: 'proj3',
    project_name: 'מתחם הפארק - רמת גן',
    category: 'הסכמי קבלן',
    url: `${COMPANY_DRIVE_BASE_URL}/park_complex_agreements`,
    description: 'הסכמים חתומים עם קבלני מתחם הפארק'
  },
  {
    id: 'df9',
    project_id: 'proj3',
    project_name: 'מתחם הפארק - רמת גן',
    category: 'תיקי דייר',
    url: `${COMPANY_DRIVE_BASE_URL}/park_complex_apartments`,
    description: 'תיקיות דייר של מתחם הפארק'
  }
];

function DriveManagerPageComponent() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [driveFolders, setDriveFolders] = useState([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [searchTerm, setSearchTerm] = useState(''); 
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newFolder, setNewFolder] = useState({
    project_id: '',
    project_name: '',
    category: '',
    url: '',
    description: ''
  });

  // טעינת תיקיות
  useEffect(() => {
    loadFolders();
  }, []);

  const loadFolders = async () => {
    setIsLoading(true);
    try {
      // בעתיד - טעינה מהשרת
      setTimeout(() => {
        setDriveFolders(sampleDriveFolders);
        setIsLoading(false);
      }, 1000);
    } catch (error) {
      console.error("שגיאה בטעינת תיקיות דרייב:", error);
      setIsLoading(false);
    }
  };

  const handleAddFolder = async () => {
    if (!newFolder.project_id || !newFolder.category || !newFolder.url) {
      alert('נא למלא את כל השדות החובה (פרויקט, קטגוריה וקישור)');
      return;
    }
    if (!newFolder.url.startsWith('https://drive.google.com/')) {
        alert('נא להזין קישור תקין לגוגל דרייב');
        return;
    }

    setIsLoading(true);
    try {
      const project = projects.find(p => p.id === newFolder.project_id);
      const folderToAdd = {
        ...newFolder,
        project_name: project?.name || 'לא משויך לפרויקט',
        id: `df${Date.now()}`
      };

      // הוספת הקישור החדש
      setDriveFolders(prev => [...prev, folderToAdd]);

      setShowAddDialog(false);
      setNewFolder({
        project_id: '',
        project_name: '',
        category: '',
        url: '',
        description: ''
      });
    } catch (error) {
      console.error("שגיאה בהוספת תיקייה:", error);
      alert('אירעה שגיאה בהוספת התיקייה');
    } finally {
      setIsLoading(false);
    }
  };

  const openResidentFilesFolder = () => {
    const residentFilesUrl = `${COMPANY_DRIVE_BASE_URL}/apartment_files`; // Assuming this is the general path
    window.open(residentFilesUrl, '_blank', 'noopener,noreferrer');
  };

  // פילטור תיקיות לפי פרויקט וחיפוש
  const filteredFolders = driveFolders.filter(folder => {
    const matchesProject = !selectedProject || folder.project_id === selectedProject;
    const matchesSearch = !searchTerm || 
      folder.project_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      folder.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      folder.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesProject && matchesSearch;
  });

  // קיבוץ תיקיות לפי פרויקט
  const foldersByProject = filteredFolders.reduce((acc, folder) => {
    if (!acc[folder.project_id]) {
      acc[folder.project_id] = {
        project_name: folder.project_name,
        folders: []
      };
    }
    acc[folder.project_id].folders.push(folder);
    return acc;
  }, {});

  // פתיחת קישור בחלון חדש
  const openInDrive = (url) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };
  
  return (
    <div className="min-h-[calc(100vh-120px)] p-6 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-3">
              <Folder className="h-7 w-7 text-blue-500" />
              מסמכי פרויקטים 
            </h1>
            <p className="text-gray-600 mt-1">
              גישה מהירה לתיקיות תוכניות, הסכמים ותיקי דייר בגוגל דרייב
            </p>
          </div>
          
          <div className="flex flex-col md:flex-row items-center gap-2 w-full md:w-auto">
             {/* חיפוש, סינון והוספה */}
            <div className="relative flex-grow md:w-64 w-full">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                type="text"
                placeholder="חיפוש בתיקיות..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10 w-full"
              />
            </div>

            <Select value={selectedProject} onValueChange={setSelectedProject}>
              <SelectTrigger className="w-full md:w-[280px]">
                <SelectValue placeholder="בחר פרויקט לסינון" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={null}>כל הפרויקטים</SelectItem>
                {projects.map(project => (
                  <SelectItem key={project.id} value={project.id}>
                    <div className="flex items-center gap-2">
                      <Building className="h-4 w-4" />
                      <span>{project.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Button 
              onClick={() => setShowAddDialog(true)}
              className="bg-blue-600 hover:bg-blue-700 whitespace-nowrap w-full md:w-auto"
            >
              <Plus className="ml-2 h-4 w-4" />
              הוסף קישור לתיקייה
            </Button>
          </div>
        </div>

        {/* כפתור גישה מהירה לתיקי דייר - מיקום חדש */}
        <div className="mb-6 flex justify-start">
           <Button 
            onClick={openResidentFilesFolder}
            className="bg-pink-600 hover:bg-pink-700 whitespace-nowrap text-base px-6 py-3"
          >
            <Home className="ml-2 h-5 w-5" />
            תיקי דייר (גישה מהירה לתיקיית דרייב ראשית)
          </Button>
        </div>


        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Array(6).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-48 rounded-lg" />
            ))}
          </div>
        ) : Object.keys(foldersByProject).length === 0 && !searchTerm ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-md">
            <Folder className="mx-auto h-12 w-12 text-gray-400 mb-2" />
            <h3 className="mt-2 text-lg font-medium text-gray-900">עדיין לא הוספו קישורים לתיקיות דרייב</h3>
            <p className="mt-1 text-sm text-gray-500">
              לחץ על 'הוסף קישור לתיקייה' כדי להתחיל.
            </p>
          </div>
        ) : Object.keys(foldersByProject).length === 0 && searchTerm ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-md">
            <Folder className="mx-auto h-12 w-12 text-gray-400 mb-2" />
            <h3 className="mt-2 text-lg font-medium text-gray-900">לא נמצאו תוצאות חיפוש</h3>
            <p className="mt-1 text-sm text-gray-500">
              נסה מונח חיפוש אחר.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(foldersByProject).map(([projectId, projectData]) => (
              <Card key={projectId} className="overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
                <CardHeader className="p-4 md:p-6">
                  <CardTitle className="text-xl font-semibold">{projectData.project_name}</CardTitle>
                </CardHeader>
                <CardContent className="p-4 md:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {projectData.folders.map(folder => (
                    <Card 
                      key={folder.id} 
                      className="flex flex-col justify-between cursor-pointer hover:border-blue-500 transition-all duration-200"
                      onClick={() => openInDrive(folder.url)}
                    >
                      <CardHeader className="pb-3 bg-gray-50">
                        <div className="flex items-center gap-3">
                          {categoryIcons[folder.category] || <Folder className="h-7 w-7 text-gray-500" />}
                          <CardTitle className="text-lg font-semibold text-gray-700">{folder.category}</CardTitle>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-4 flex-grow">
                        <p className="text-sm text-gray-600 leading-relaxed min-h-[60px]">
                          {folder.description || `תיקיית ${folder.category} של פרויקט ${folder.project_name}`}
                        </p>
                      </CardContent>
                      <CardFooter className="border-t pt-4 flex justify-between items-center bg-gray-50">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 transition-colors"
                          onClick={(e) => {
                            e.stopPropagation(); // מונע פתיחה של הקישור הראשי
                            openInDrive(folder.url);
                          }}
                        >
                          <ExternalLink className="ml-2 h-4 w-4" />
                          פתח תיקייה בדרייב
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-gray-500 hover:text-gray-700 hover:bg-gray-100 p-1.5 rounded-full"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigator.clipboard.writeText(folder.url);
                            alert("הקישור הועתק ללוח");
                          }}
                          title="העתק קישור"
                        >
                          <Copy className="h-5 w-5" />
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* דיאלוג הוספת תיקייה */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>הוספת קישור לתיקייה בגוגל דרייב</DialogTitle>
            <DialogDescription>
              הוסף קישור לתיקייה מרכזית מגוגל דרייב לפי קטגוריה
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="project">פרויקט</Label>
              <Select 
                value={newFolder.project_id} 
                onValueChange={(value) => setNewFolder({...newFolder, project_id: value})}
              >
                <SelectTrigger id="project">
                  <SelectValue placeholder="בחר פרויקט" />
                </SelectTrigger>
                <SelectContent>
                  {projects.map(project => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="category">קטגוריה</Label>
              <Select 
                value={newFolder.category} 
                onValueChange={(value) => setNewFolder({...newFolder, category: value})}
              >
                <SelectTrigger id="category">
                  <SelectValue placeholder="בחר קטגוריה" />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(categoryColors).map(category => (
                    <SelectItem key={category} value={category}>
                      <div className="flex items-center gap-2">
                        {categoryIcons[category] || <Folder className="h-4 w-4" />}
                        <span>{category}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="url">קישור לתיקייה בגוגל דרייב</Label>
              <Input 
                id="url" 
                value={newFolder.url}
                onChange={(e) => setNewFolder({...newFolder, url: e.target.value})}
                placeholder="https://drive.google.com/drive/folders/..."
              />
              <p className="text-xs text-gray-500">
                * העתק את הקישור מגוגל דרייב (לחץ על כפתור 'שיתוף' בדרייב ולאחר מכן העתק את הקישור)
              </p>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="description">תיאור (אופציונלי)</Label>
              <Textarea 
                id="description" 
                value={newFolder.description}
                onChange={(e) => setNewFolder({...newFolder, description: e.target.value})}
                placeholder="תאר את תוכן התיקייה..."
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setShowAddDialog(false)}
            >
              ביטול
            </Button>
            <Button 
              type="button" 
              onClick={handleAddFolder}
              disabled={!newFolder.project_id || !newFolder.category || !newFolder.url}
            >
              <Plus className="ml-2 h-4 w-4" />
              הוסף תיקייה
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </div>
    </div>
  );
}

export default withPermission(DriveManagerPageComponent, 'צפייה_בתוכניות');
