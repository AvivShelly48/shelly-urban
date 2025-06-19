
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom'; // הוספת useLocation
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import {
  BarChart3,
  ArrowRight,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  Edit,
  Plus,
  Filter,
  Building,
  List,
  Search,
  Link2 // אייקון לתלויות
} from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"; // הוספת Tooltip
import { withPermission } from '@/components/auth/permissions'; // הוספת ייבוא

// נתוני דוגמה לפרויקטים
const projects = [
  { id: 'proj1', name: 'מגדלי היוקרה - תל אביב', status: 'בבנייה', progress: 45, start_date: '2023-01-15', end_date: '2025-06-30' },
  { id: 'proj2', name: 'גני הצפון - הרצליה', status: 'בבנייה', progress: 70, start_date: '2022-05-10', end_date: '2024-11-20' },
  { id: 'proj3', name: 'מתחם הפארק - רמת גן', status: 'בתכנון', progress: 15, start_date: '2023-09-01', end_date: '2026-03-15' }
];

// עדכון המשימות לפי השלבים החדשים
const ganttTasks = [
  // פרויקט 1 - מגדלי היוקרה
  {
    id: 'task1_1',
    project_id: 'proj1',
    title: 'הכנת השטח ועבודות עפר',
    description: 'הכנת השטח, חפירה ויציקת יסודות',
    start_date: '2023-01-15',
    end_date: '2023-03-30',
    status: 'הושלם',
    progress: 100,
    responsible_name: 'קבלן חפירות בע"מ',
    order: 1
  },
  {
    id: 'task1_2',
    project_id: 'proj1',
    title: 'שלד גס - קומת מרתף',
    description: 'בניית שלד בטון קומת מרתף',
    start_date: '2023-04-01',
    end_date: '2023-06-15',
    status: 'הושלם',
    progress: 100,
    responsible_name: 'אלמוג בניה בע"מ',
    order: 2,
    dependencies: ['task1_1']
  },
  {
    id: 'task1_3',
    project_id: 'proj1',
    title: 'שלד גס - קומת קרקע',
    description: 'בניית שלד בטון קומת קרקע',
    start_date: '2023-06-16',
    end_date: '2023-08-31',
    status: 'הושלם',
    progress: 100,
    responsible_name: 'אלמוג בניה בע"מ',
    order: 3,
    dependencies: ['task1_2']
  },
  {
    id: 'task1_4',
    project_id: 'proj1',
    title: 'שלד גס - קומות עליונות',
    description: 'בניית שלד בטון קומות 1-20',
    start_date: '2023-09-01',
    end_date: '2024-02-28',
    status: 'בביצוע',
    progress: 65,
    responsible_name: 'אלמוג בניה בע"מ',
    order: 4,
    dependencies: ['task1_3']
  },
  {
    id: 'task1_5',
    project_id: 'proj1',
    title: 'שלד דק - מחיצות',
    description: 'בניית מחיצות פנימיות קומות 1-10',
    start_date: '2023-12-01',
    end_date: '2024-04-30',
    status: 'בביצוע',
    progress: 30,
    responsible_name: 'מחיצות מושלמות בע"מ',
    order: 5,
    dependencies: ['task1_4']
  },
  {
    id: 'task1_6',
    project_id: 'proj1',
    title: 'מערכות - גמר שלב א\'',
    description: 'התקנת מערכות אינסטלציה וחשמל - שלב א\'',
    start_date: '2024-01-01',
    end_date: '2024-06-30',
    status: 'לא התחיל',
    progress: 0,
    responsible_name: 'מערכות משולבות בע"מ',
    order: 6,
    dependencies: ['task1_5']
  },

  // פרויקט 2 - גני הצפון
  {
    id: 'task2_1',
    project_id: 'proj2',
    title: 'גמר פנים - בניין A',
    description: 'עבודות טיח, צבע וגימורי פנים',
    start_date: '2023-07-01',
    end_date: '2023-11-30',
    status: 'בביצוע',
    progress: 90,
    responsible_name: 'גמר מושלם בע"מ',
    order: 1
  },
  {
    id: 'task2_2',
    project_id: 'proj2',
    title: 'גמר חוץ - בניין A',
    description: 'עבודות חזית וגימורי חוץ',
    start_date: '2023-09-01',
    end_date: '2024-01-31',
    status: 'בביצוע',
    progress: 60,
    responsible_name: 'חזיתות יפות בע"מ',
    order: 2
  },
  {
    id: 'task2_3',
    project_id: 'proj2',
    title: 'פיתוח וסביבה',
    description: 'גינון, מדרכות ותאורת חוץ',
    start_date: '2023-11-01',
    end_date: '2024-03-31',
    status: 'בביצוע',
    progress: 35,
    responsible_name: 'גנים ירוקים בע"מ',
    order: 3
  },

  // פרויקט 3 - מתחם הפארק
  {
    id: 'task3_1',
    project_id: 'proj3',
    title: 'הכנת השטח',
    description: 'הכנת תוכניות, היתרים והכנת שטח',
    start_date: '2023-09-01',
    end_date: '2024-02-28',
    status: 'בביצוע',
    progress: 50,
    responsible_name: 'אדריכלים מאוחדים בע"מ',
    order: 1
  },
  {
    id: 'task3_2',
    project_id: 'proj3',
    title: 'יסודות ותשתית',
    description: 'חפירת יסודות והכנת תשתיות',
    start_date: '2024-02-01',
    end_date: '2024-05-15',
    status: 'לא התחיל',
    progress: 0,
    responsible_name: 'קבלן כללי בע"מ',
    order: 2,
    dependencies: ['task3_1']
  }
];

// יצירת מיפוי של משימות לפי פרויקט
const tasksByProject = ganttTasks.reduce((acc, task) => {
  if (!acc[task.project_id]) {
    acc[task.project_id] = [];
  }
  acc[task.project_id].push(task);
  return acc;
}, {});

function GanttPageComponent() {
  const [selectedProject, setSelectedProject] = useState('');
  const [displayedTasks, setDisplayedTasks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('הכל');
  const [showTaskDialog, setShowTaskDialog] = useState(false);
  const [currentTask, setCurrentTask] = useState(null);
  const [currentProjectId, setCurrentProjectId] = useState(null); // New state
  const [currentProjectName, setCurrentProjectName] = useState(''); // New state
  const location = useLocation(); // Initialize useLocation

  // עדכון הצגת המשימות על פי פרויקט נבחר
  useEffect(() => {
    // קריאת projectId מה-URL
    const urlParams = new URLSearchParams(location.search);
    const projectIdFromUrl = urlParams.get('projectId');

    if (projectIdFromUrl) {
      setCurrentProjectId(projectIdFromUrl);
      setSelectedProject(projectIdFromUrl);

      // מצא את שם הפרויקט
      const project = projects.find(p => p.id === projectIdFromUrl);
      if (project) {
        setCurrentProjectName(project.name);
      }
    } else {
      // Clear current project if no projectId in URL (e.g., navigating back to general view)
      setCurrentProjectId(null);
      setCurrentProjectName('');
      setSelectedProject(''); // Also clear selected project to show selection card
    }
  }, [location.search]);

  useEffect(() => {
    if (selectedProject) {
      const filteredTasks = tasksByProject[selectedProject] || [];
      setDisplayedTasks(filteredTasks.sort((a, b) => a.order - b.order));
    } else {
      setDisplayedTasks([]);
    }
  }, [selectedProject]);

  // סינון נוסף לפי חיפוש וסטטוס
  const filteredTasks = displayedTasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         task.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         task.responsible_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'הכל' || task.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleTaskEdit = (task) => {
    setCurrentTask(task);
    setShowTaskDialog(true);
  };

  const handleTaskSave = () => {
    // כאן יהיה קוד לשמירת השינויים במשימה
    // עבור דוגמה זו, אנחנו רק סוגרים את הדיאלוג
    setShowTaskDialog(false);
    setCurrentTask(null);
  };

  const handleNewTask = () => {
    setCurrentTask({
      project_id: selectedProject,
      title: '',
      description: '',
      start_date: '',
      end_date: '',
      status: 'לא התחיל',
      progress: 0,
      responsible_name: '',
      order: displayedTasks.length + 1,
      dependencies: []
    });
    setShowTaskDialog(true);
  };

  // חישוב אחוז התקדמות כולל לפרויקט
  const calculateProjectProgress = (projectId) => {
    const tasks = tasksByProject[projectId] || [];
    if (tasks.length === 0) return 0;

    const totalProgress = tasks.reduce((sum, task) => sum + task.progress, 0);
    return Math.round(totalProgress / tasks.length);
  };

  // המרת תאריך לפורמט מקומי
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const options = { year: 'numeric', month: 'numeric', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('he-IL', options);
  };

  // קביעת צבע לסטטוס
  const getStatusBadge = (status) => {
    switch (status) {
      case 'הושלם': return <Badge className="bg-green-100 text-green-800 border-green-300"><CheckCircle className="h-3 w-3 ml-1" />הושלם</Badge>;
      case 'בביצוע': return <Badge className="bg-blue-100 text-blue-800 border-blue-300"><Clock className="h-3 w-3 ml-1" />בביצוע</Badge>;
      case 'לא התחיל': return <Badge className="bg-gray-100 text-gray-800 border-gray-300">לא התחיל</Badge>;
      case 'באיחור': return <Badge className="bg-red-100 text-red-800 border-red-300"><AlertTriangle className="h-3 w-3 ml-1" />באיחור</Badge>;
      case 'בוטל': return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">בוטל</Badge>;
      default: return <Badge className="bg-gray-100 text-gray-800 border-gray-300">{status}</Badge>;
    }
  };

  return (
    <TooltipProvider> {/* הוספת TooltipProvider */}
      <div className="min-h-[calc(100vh-120px)] p-6 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-3">
                <BarChart3 className="h-8 w-8 text-violet-600" />
                ניהול לוחות זמנים - גאנט פרויקטים
                {currentProjectName && (
                  <span className="text-lg text-blue-600 mr-3">- {currentProjectName}</span>
                )}
              </h1>
              <p className="text-gray-600 mt-1">
                ניהול ומעקב אחרי לוחות זמנים של הפרויקט
              </p>
            </div>
            <Link to={createPageUrl('Dashboard')}>
              <Button variant="outline">
                <ArrowRight className="ml-2 h-4 w-4" />
                חזרה לדשבורד
              </Button>
            </Link>
          </div>

          <Tabs defaultValue="project_view" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="project_view">צפייה לפי פרויקט</TabsTrigger>
              <TabsTrigger value="overview">סקירה כללית</TabsTrigger>
            </TabsList>

            <TabsContent value="project_view" className="space-y-6">
              <div className="flex flex-col md:flex-row gap-4 items-start">
                {/* הסרנו את הCard לבחירת פרויקט אם יש פרויקט נבחר מה-URL */}
                {!currentProjectId && (
                  <Card className="w-full md:w-72 flex-shrink-0">
                    <CardHeader>
                      <CardTitle className="text-xl flex items-center gap-2">
                        <Building className="h-5 w-5 text-gray-500" />
                        בחר פרויקט
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <Select value={selectedProject} onValueChange={setSelectedProject}>
                        <SelectTrigger>
                          <SelectValue placeholder="בחר פרויקט" />
                        </SelectTrigger>
                        <SelectContent>
                          {projects.map(project => (
                            <SelectItem key={project.id} value={project.id}>{project.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      {selectedProject && (
                        <div className="pt-2 space-y-3">
                          <div>
                            <p className="text-sm text-gray-500">תאריך התחלה:</p>
                            <p className="font-medium">
                              {formatDate(projects.find(p => p.id === selectedProject)?.start_date)}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">תאריך סיום:</p>
                            <p className="font-medium">
                              {formatDate(projects.find(p => p.id === selectedProject)?.end_date)}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">התקדמות כוללת:</p>
                            <Progress
                              value={calculateProjectProgress(selectedProject)}
                              className="h-2.5 mt-1"
                            />
                            <p className="text-xs text-right mt-1">
                              {calculateProjectProgress(selectedProject)}%
                            </p>
                          </div>
                        </div>
                      )}
                    </CardContent>
                    {selectedProject && (
                      <CardFooter>
                        <Button
                          className="w-full bg-violet-600 hover:bg-violet-700"
                          onClick={handleNewTask}
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          הוסף משימה חדשה
                        </Button>
                      </CardFooter>
                    )}
                  </Card>
                )}

                <div className="flex-grow">
                  {selectedProject ? (
                    <Card>
                      <CardHeader className="pb-3">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                          <CardTitle className="text-xl">
                            משימות פרויקט: {currentProjectName || projects.find(p => p.id === selectedProject)?.name}
                          </CardTitle>
                          <div className="flex gap-2">
                            <div className="relative">
                              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                              <Input
                                placeholder="חיפוש משימות..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full md:w-56 pl-3 pr-10"
                              />
                            </div>
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                              <SelectTrigger className="w-44">
                                <SelectValue placeholder="סנן לפי סטטוס" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="הכל">כל הסטטוסים</SelectItem>
                                <SelectItem value="לא התחיל">לא התחיל</SelectItem>
                                <SelectItem value="בביצוע">בביצוע</SelectItem>
                                <SelectItem value="הושלם">הושלם</SelectItem>
                                <SelectItem value="באיחור">באיחור</SelectItem>
                                <SelectItem value="בוטל">בוטל</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        {currentProjectId && (
                          <div className="flex gap-2 mt-4">
                            <Button
                              className="bg-violet-600 hover:bg-violet-700"
                              onClick={handleNewTask}
                            >
                              <Plus className="h-4 w-4 mr-2" />
                              הוסף משימה חדשה
                            </Button>
                          </div>
                        )}
                      </CardHeader>
                      <CardContent className="p-0">
                        <div className="overflow-x-auto">
                          <Table>
                            <TableHeader className="bg-gray-50">
                              <TableRow>
                                <TableHead>משימה</TableHead>
                                <TableHead>אחראי</TableHead>
                                <TableHead>תאריכים</TableHead>
                                <TableHead className="text-center">סטטוס</TableHead>
                                <TableHead className="text-center w-36">התקדמות</TableHead>
                                <TableHead className="w-24 text-center">פעולות</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {filteredTasks.length === 0 ? (
                                <TableRow>
                                  <TableCell colSpan={6} className="text-center py-10">
                                    <div className="flex flex-col items-center">
                                      <Calendar className="h-12 w-12 text-gray-300 mb-3" />
                                      <p className="text-gray-500 font-medium">לא נמצאו משימות</p>
                                      <p className="text-gray-400 text-sm">נסה לשנות את החיפוש או הסינון</p>
                                    </div>
                                  </TableCell>
                                </TableRow>
                              ) : (
                                filteredTasks.map(task => (
                                  <TableRow key={task.id} className="hover:bg-slate-50">
                                    <TableCell>
                                      <div className="font-medium">{task.title}</div>
                                      <div className="text-sm text-gray-500 line-clamp-2">{task.description}</div>
                                      {task.dependencies && task.dependencies.length > 0 && (
                                        <Tooltip>
                                          <TooltipTrigger asChild>
                                            <Link2 className="h-3.5 w-3.5 text-gray-400 mt-1 cursor-help" />
                                          </TooltipTrigger>
                                          <TooltipContent>
                                            <p>תלוי ב: {task.dependencies.join(', ')}</p>
                                          </TooltipContent>
                                        </Tooltip>
                                      )}
                                    </TableCell>
                                    <TableCell>{task.responsible_name}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-1 text-xs text-gray-600">
                                            <Calendar className="h-3 w-3"/>
                                            <span>{formatDate(task.start_date)}</span>
                                            <ArrowRight className="h-3 w-3"/>
                                            <span>{formatDate(task.end_date)}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-center">
                                      {getStatusBadge(task.status)}
                                    </TableCell>
                                    <TableCell>
                                      <div className="flex items-center gap-2 justify-center">
                                        <Progress
                                          value={task.progress}
                                          className="h-2.5 flex-grow"
                                        />
                                        <span className="text-sm font-medium w-9 text-right">{task.progress}%</span>
                                      </div>
                                    </TableCell>
                                    <TableCell className="text-center">
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleTaskEdit(task)}
                                        title="ערוך משימה"
                                      >
                                        <Edit className="h-4 w-4" />
                                      </Button>
                                    </TableCell>
                                  </TableRow>
                                ))
                              )}
                            </TableBody>
                          </Table>
                        </div>
                      </CardContent>
                    </Card>
                  ) : (
                    <Card className="h-full flex items-center justify-center p-10 text-center min-h-[300px]">
                      <div>
                        <BarChart3 className="mx-auto h-16 w-16 text-gray-300 mb-4" />
                        <h2 className="text-xl font-semibold text-gray-700 mb-2">
                          {currentProjectId ? "טוען נתוני פרויקט..." : "בחר פרויקט להצגת הגאנט"}
                        </h2>
                        <p className="text-gray-500 max-w-md">
                          {currentProjectId
                            ? "אנא המתן בזמן טעינת נתוני הפרויקט"
                            : "בחר פרויקט מהרשימה כדי לצפות בלוח הזמנים, לערוך משימות או להוסיף משימות חדשות."
                          }
                        </p>
                      </div>
                    </Card>
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="overview">
              <div className="grid grid-cols-1 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5 text-violet-500" />
                      התקדמות כללית של הפרויקטים
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader className="bg-gray-50">
                          <TableRow>
                            <TableHead>שם הפרויקט</TableHead>
                            <TableHead>סטטוס</TableHead>
                            <TableHead>תאריך התחלה</TableHead>
                            <TableHead>תאריך סיום</TableHead>
                            <TableHead>התקדמות</TableHead>
                            <TableHead>משימות</TableHead>
                            <TableHead className="text-center">פעולות</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {projects.map(project => {
                            const projectTasks = tasksByProject[project.id] || [];
                            const completedTasks = projectTasks.filter(t => t.status === 'הושלם').length;

                            return (
                              <TableRow key={project.id}>
                                <TableCell className="font-medium">{project.name}</TableCell>
                                <TableCell>
                                  <Badge variant="outline" className={
                                    project.status === 'בבנייה'
                                      ? 'bg-blue-100 text-blue-800 border-blue-300'
                                      : 'bg-yellow-100 text-yellow-800 border-yellow-300'
                                  }>
                                    {project.status}
                                  </Badge>
                                </TableCell>
                                <TableCell>{formatDate(project.start_date)}</TableCell>
                                <TableCell>{formatDate(project.end_date)}</TableCell>
                                <TableCell className="w-44">
                                  <div className="space-y-1">
                                    <Progress
                                      value={calculateProjectProgress(project.id)}
                                      className="h-2.5"
                                    />
                                    <div className="flex justify-between text-xs">
                                      <span>{calculateProjectProgress(project.id)}% הושלם</span>
                                      <span>{completedTasks}/{projectTasks.length} משימות</span>
                                    </div>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div className="flex gap-1 flex-wrap">
                                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                                      {completedTasks} הושלמו
                                    </Badge>
                                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                                      {projectTasks.filter(t => t.status === 'בביצוע').length} בביצוע
                                    </Badge>
                                  </div>
                                </TableCell>
                                <TableCell className="text-center">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {setSelectedProject(project.id); /* Switch to project view if needed*/}}
                                    className="text-violet-600 border-violet-200 hover:bg-violet-50"
                                  >
                                    צפה בגאנט
                                  </Button>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-amber-500" />
                      משימות קרובות לסיום (6 הקרובות ביותר)
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {ganttTasks
                        .filter(task => task.status !== 'הושלם' && task.status !== 'בוטל')
                        .sort((a, b) => new Date(a.end_date) - new Date(b.end_date))
                        .slice(0, 6)
                        .map(task => {
                          const project = projects.find(p => p.id === task.project_id);
                          const daysLeft = Math.ceil((new Date(task.end_date) - new Date()) / (1000 * 60 * 60 * 24));

                          return (
                            <Card key={task.id} className={`border ${daysLeft < 0 ? 'border-red-300 bg-red-50' : daysLeft < 10 ? 'border-amber-300 bg-amber-50' : 'border-blue-200'}`}>
                              <CardContent className="p-4">
                                <div className="mb-2">
                                  <Badge variant="outline" className="mb-2 bg-gray-100 text-xs">
                                    {project?.name}
                                  </Badge>
                                  <h3 className="font-medium text-sm">{task.title}</h3>
                                  <p className="text-xs text-gray-600 mb-2">{task.responsible_name}</p>
                                </div>

                                <div className="flex justify-between items-center text-xs mb-1">
                                  <span>תאריך סיום:</span>
                                  <span className="font-medium">{formatDate(task.end_date)}</span>
                                </div>

                                <div className="flex justify-between items-center text-xs">
                                  <span>{task.progress}% הושלם</span>
                                  <span className={`font-medium ${daysLeft < 0 ? 'text-red-600' : daysLeft < 10 ? 'text-amber-600' : 'text-blue-600'}`}>
                                    {daysLeft < 0
                                      ? `${Math.abs(daysLeft)} ימים באיחור`
                                      : daysLeft === 0
                                        ? 'היום'
                                        : `${daysLeft} ימים נותרו`}
                                  </span>
                                </div>

                                <Progress
                                  value={task.progress}
                                  className={`h-1.5 mt-2 ${
                                    daysLeft < 0
                                      ? 'bg-red-500'
                                      : task.progress >= 100 ? 'bg-green-500' : task.progress > 70 ? 'bg-blue-500' : 'bg-yellow-500'
                                  }`}
                                />
                              </CardContent>
                            </Card>
                          );
                        })}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* דיאלוג עריכת משימה */}
        <Dialog open={showTaskDialog} onOpenChange={setShowTaskDialog}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>{currentTask?.id ? 'עריכת משימה' : 'הוספת משימה חדשה'}</DialogTitle>
              <DialogDescription>
                {currentTask?.id
                  ? 'עדכן את פרטי המשימה הקיימת בפרויקט'
                  : 'הוסף משימה חדשה ללוח הזמנים של הפרויקט'}
              </DialogDescription>
            </DialogHeader>

            {currentTask && (
              <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto pr-2">
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <Label htmlFor="title">כותרת המשימה</Label>
                    <Input
                      id="title"
                      value={currentTask.title}
                      onChange={(e) => setCurrentTask({...currentTask, title: e.target.value})}
                    />
                  </div>

                  <div>
                    <Label htmlFor="description">תיאור מפורט</Label>
                    <Textarea
                      id="description"
                      value={currentTask.description}
                      onChange={(e) => setCurrentTask({...currentTask, description: e.target.value})}
                      rows={3}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="start_date">תאריך התחלה</Label>
                    <Input
                      id="start_date"
                      type="date"
                      value={currentTask.start_date}
                      onChange={(e) => setCurrentTask({...currentTask, start_date: e.target.value})}
                    />
                  </div>

                  <div>
                    <Label htmlFor="end_date">תאריך סיום</Label>
                    <Input
                      id="end_date"
                      type="date"
                      value={currentTask.end_date}
                      onChange={(e) => setCurrentTask({...currentTask, end_date: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="status">סטטוס</Label>
                    <Select
                      value={currentTask.status}
                      onValueChange={(value) => setCurrentTask({...currentTask, status: value})}
                    >
                      <SelectTrigger id="status">
                        <SelectValue placeholder="בחר סטטוס" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="לא התחיל">לא התחיל</SelectItem>
                        <SelectItem value="בביצוע">בביצוע</SelectItem>
                        <SelectItem value="הושלם">הושלם</SelectItem>
                        <SelectItem value="באיחור">באיחור</SelectItem>
                        <SelectItem value="בוטל">בוטל</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="progress">התקדמות (%)</Label>
                    <Input
                      id="progress"
                      type="number"
                      min="0"
                      max="100"
                      value={currentTask.progress}
                      onChange={(e) => setCurrentTask({...currentTask, progress: parseInt(e.target.value) || 0})}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="responsible">גורם אחראי</Label>
                  <Input
                    id="responsible"
                    value={currentTask.responsible_name}
                    onChange={(e) => setCurrentTask({...currentTask, responsible_name: e.target.value})}
                  />
                </div>
                 <div>
                    <Label htmlFor="dependencies">תלויות במשימות (הפרד ID-ים בפסיק)</Label>
                    <Input
                        id="dependencies"
                        value={(currentTask.dependencies || []).join(',')}
                        onChange={(e) => setCurrentTask({...currentTask, dependencies: e.target.value.split(',').map(d => d.trim()).filter(d => d)})}
                        placeholder="לדוגמה: task1_1,task1_2"
                    />
                </div>
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => setShowTaskDialog(false)}>
                ביטול
              </Button>
              <Button onClick={handleTaskSave} className="bg-violet-600 hover:bg-violet-700">
                {currentTask?.id ? 'שמור שינויים' : 'הוסף משימה'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}

export default withPermission(GanttPageComponent, 'צפייה_בגאנט');
