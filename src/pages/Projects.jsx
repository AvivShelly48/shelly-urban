
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ConstructionSite } from '@/api/entities';
import { User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from '@/components/ui/table';
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
    CardFooter
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Building,
    PlusCircle,
    Search,
    Edit,
    Trash2,
    MapPin,
    Eye,
    Filter, // Added for status filter
    FolderOpen, // Added for no projects found
    CalendarDays, // Added for date display
    Users, // Added for total units display
    UserCircle, // Added for project manager display
    ArrowLeft // Added for button icon
} from 'lucide-react';
import { withPermission } from '@/components/auth/permissions';

function ProjectsPage() {
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('הכל'); // New state for status filter
    const [currentUser, setCurrentUser] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false); // New state for admin check

    // Removed showAddDialog, selectedProjectForEdit, and formData state as they are no longer used on this page

    useEffect(() => {
        const fetchInitialData = async () => {
            setIsLoading(true);
            try {
                const user = await User.me();
                setCurrentUser(user);
                // Check if user is admin - 'מנהל_מערכת' is used for system admin role type
                setIsAdmin(user && user.role_type === 'מנהל_מערכת');

                // *** FIX: Corrected user redirection logic ***
                if (user && !user.is_approved && user.role_type !== 'מנהל_מערכת') {
                    navigate(createPageUrl('WelcomeNewUser'));
                    setIsLoading(false);
                    return;
                }

                // Fetch all projects for this general list page
                const allProjects = await ConstructionSite.list('-created_date');
                setProjects(allProjects || []);
            } catch (error) {
                console.error("שגיאה בטעינת נתונים:", error);
                // If User.me() fails, it's likely a non-logged-in user. The layout handles this.
            } finally {
                setIsLoading(false);
            }
        };
        fetchInitialData();
    }, [navigate]);

    // Removed handleSubmit, handleEdit, handleDelete, resetForm as they are no longer used on this page

    const handleProjectSelect = (project) => {
        // Navigate to the Dashboard page with the project ID as a query parameter
        navigate(createPageUrl(`Dashboard?projectId=${project.id}`));
    };

    const filteredProjects = useMemo(() => {
        const term = searchTerm.toLowerCase();
        return projects.filter(project => {
            const nameMatch = project.name?.toLowerCase().includes(term);
            const addressMatch = project.address?.toLowerCase().includes(term);
            const statusMatch = statusFilter === 'הכל' || project.status === statusFilter;
            return (nameMatch || addressMatch) && statusMatch;
        });
    }, [projects, searchTerm, statusFilter]);

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
                <p className="mt-4 text-lg text-gray-600">טוען פרויקטים...</p>
            </div>
        );
    }

    return (
        <div className="min-h-[calc(100vh-120px)] p-4 md:p-8 bg-gradient-to-br from-slate-100 to-gray-200" dir="rtl">
            <div className="max-w-7xl mx-auto">
                <header className="mb-8">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                            <h1 className="text-3xl md:text-4xl font-bold text-gray-800 flex items-center gap-3">
                                <Building className="h-10 w-10 text-blue-600" />
                                רשימת פרויקטים
                            </h1>
                            <p className="text-gray-600 mt-2 text-lg">
                                ניהול ומעקב אחר כל הפרויקטים בחברה.
                            </p>
                        </div>
                        {isAdmin && (
                            <Button
                                onClick={() => navigate(createPageUrl('AddConstructionSite'))}
                                className="bg-green-600 hover:bg-green-700 text-white"
                            >
                                <PlusCircle className="ml-2 h-5 w-5" />
                                הוסף פרויקט חדש
                            </Button>
                        )}
                    </div>
                </header>

                <Card className="mb-6 shadow-xl border-0">
                    <CardContent className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                            <div className="space-y-2">
                                <Label htmlFor="search-projects" className="text-sm font-medium text-gray-700 flex items-center">
                                    <Search className="inline-block ml-1 h-4 w-4" />
                                    חיפוש פרויקט
                                </Label>
                                <Input
                                    id="search-projects"
                                    type="text"
                                    placeholder="הקלד שם פרויקט או כתובת..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="status-filter" className="text-sm font-medium text-gray-700 flex items-center">
                                    <Filter className="inline-block ml-1 h-4 w-4" />
                                    סינון לפי סטטוס
                                </Label>
                                <Select value={statusFilter} onValueChange={setStatusFilter}>
                                    <SelectTrigger id="status-filter" className="w-full">
                                        <SelectValue placeholder="בחר סטטוס" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="הכל">כל הסטטוסים</SelectItem>
                                        <SelectItem value="בתכנון">בתכנון</SelectItem>
                                        <SelectItem value="בבנייה">בבנייה</SelectItem>
                                        <SelectItem value="הסתיים">הסתיים</SelectItem>
                                        <SelectItem value="מוקפא">מוקפא</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {filteredProjects.length === 0 ? (
                    <Card className="shadow-xl border-0">
                        <CardContent className="p-10 text-center">
                            <FolderOpen className="mx-auto h-16 w-16 text-gray-400 mb-6" />
                            <h3 className="text-2xl font-semibold text-gray-800 mb-2">לא נמצאו פרויקטים</h3>
                            <p className="text-gray-600 text-lg">
                                נסה לשנות את תנאי החיפוש או הסינון.
                                {isAdmin && projects.length === 0 && " לחץ על 'הוסף פרויקט חדש' כדי להתחיל."}
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
                        {filteredProjects.map((project) => (
                            <Card
                                key={project.id}
                                className="bg-white shadow-xl hover:shadow-2xl transition-all duration-300 rounded-xl overflow-hidden flex flex-col group cursor-pointer"
                                onClick={() => handleProjectSelect(project)}
                            >
                                {/* Removed project_simulation_url image display from card as per outline */}
                                <CardHeader className="pb-3 pt-4">
                                    <div className="flex justify-between items-start">
                                        <CardTitle className="text-2xl font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">
                                            {project.name}
                                        </CardTitle>
                                        <Badge
                                            variant="outline"
                                            className={`text-xs whitespace-nowrap ${
                                                project.status === 'בבנייה' ? 'bg-green-100 text-green-700 border-green-300' :
                                                project.status === 'בתכנון' ? 'bg-yellow-100 text-yellow-700 border-yellow-300' :
                                                project.status === 'הסתיים' ? 'bg-blue-100 text-blue-700 border-blue-300' :
                                                'bg-gray-100 text-gray-700 border-gray-300'
                                            }`}
                                        >
                                            {project.status}
                                        </Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="flex-grow pt-2 pb-4">
                                    <div className="space-y-2 text-sm text-gray-600">
                                        <div className="flex items-center">
                                            <MapPin className="ml-2 h-4 w-4 text-gray-400" />
                                            <span>{project.address || 'לא צוינה כתובת'}</span>
                                        </div>
                                        <div className="flex items-center">
                                            <CalendarDays className="ml-2 h-4 w-4 text-gray-400" />
                                            <span>
                                                תחילת עבודה: {project.start_date ? new Date(project.start_date).toLocaleDateString('he-IL') : 'לא צוין'}
                                            </span>
                                        </div>
                                        <div className="flex items-center">
                                            <Users className="ml-2 h-4 w-4 text-gray-400" />
                                            <span>
                                                יחידות דיור: {project.total_units || 'לא צוין'}
                                            </span>
                                        </div>
                                        {project.project_manager_name && (
                                            <div className="flex items-center">
                                                <UserCircle className="ml-2 h-4 w-4 text-gray-400" />
                                                <span>מנהל פרויקט: {project.project_manager_name}</span>
                                            </div>
                                        )}
                                    </div>
                                    {project.description && (
                                        <p className="mt-3 text-xs text-gray-500 line-clamp-2">
                                            {project.description}
                                        </p>
                                    )}
                                </CardContent>
                                <CardFooter className="pt-4 border-t bg-gray-50">
                                    <Button
                                        variant="ghost"
                                        className="w-full text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                        onClick={(e) => { e.stopPropagation(); handleProjectSelect(project); }}
                                    >
                                        עבור לדשבורד פרויקט
                                        <ArrowLeft className="mr-2 h-4 w-4" />
                                    </Button>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                )}

                {/* Removed the Dialog component entirely as add/edit functionality is removed from this page */}
            </div>
        </div>
    );
}

export default ProjectsPage;
