
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User } from '@/api/entities';
import { ConstructionSite } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { DEFAULT_ROLE_PERMISSIONS } from '@/components/auth/permissions';
import { createPageUrl } from '@/utils';
import { Briefcase, User as UserIcon, Phone, Mail, AlertTriangle, Building, X, Info, Loader2 } from 'lucide-react'; // Added Loader2
import { toast } from "@/components/ui/use-toast"; // Import toast

export default function SetupProfilePage() {
    const navigate = useNavigate();
    const [requestedRole, setRequestedRole] = useState('');
    const [fullName, setFullName] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [currentUser, setCurrentUser] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [existingAdmin, setExistingAdmin] = useState(null);
    const [availableProjects, setAvailableProjects] = useState([]);
    const [selectedSingleProject, setSelectedSingleProject] = useState({ id: '', name: '' }); // Renamed for clarity
    const [selectedMultipleProjects, setSelectedMultipleProjects] = useState([]); // Renamed for clarity

    const availableRoles = Object.keys(DEFAULT_ROLE_PERMISSIONS).filter(role => role !== 'ממתין_לאישור');

    useEffect(() => {
        const initializePage = async () => {
            setIsLoading(true);
            try {
                const user = await User.me();
                setCurrentUser(user);
                setFullName(user.full_name || '');
                setPhoneNumber(user.phone_number || '');

                if (user.profile_setup_complete && user.is_approved) {
                    navigate(createPageUrl('Dashboard'));
                    return;
                }
                if (user.profile_setup_complete && !user.is_approved) {
                    navigate(createPageUrl('PendingApproval'));
                    return;
                }

                const adminUsers = await User.filter({ role_type: 'מנהל_מערכת', is_approved: true });
                if (adminUsers.length > 0) {
                    setExistingAdmin(adminUsers[0]);
                }

                // טעינת פרויקטים
                const projectsFromDB = await ConstructionSite.list();
                if (projectsFromDB && projectsFromDB.length > 0) {
                    setAvailableProjects(projectsFromDB.map(p => ({ id: p.id, name: p.name })));
                } else {
                    setAvailableProjects([]);
                    // Consider showing a toast or message if no projects are available and a role requiring a project might be selected.
                    // This will be handled more specifically in the role selection logic.
                }

            } catch (err) {
                console.error("SetupProfile: Error initializing page:", err);
                setError("שגיאה בטעינת נתוני המשתמש או הפרויקטים.");
                toast({
                    title: "שגיאת טעינה",
                    description: "אירעה שגיאה בטעינת נתוני הדף. נסה לרענן.",
                    variant: "destructive",
                });
            } finally {
                setIsLoading(false);
            }
        };
        initializePage();
    }, [navigate]);

    const handleRoleChange = (role) => {
        setRequestedRole(role);
        setError(''); // Clear previous errors
        // Reset project selections when role changes
        setSelectedSingleProject({ id: '', name: '' });
        setSelectedMultipleProjects([]);

        if (isRoleRequiringProject(role) && availableProjects.length === 0) {
            toast({
                title: "אין פרויקטים זמינים",
                description: `התפקיד "${role.replace(/_/g, ' ')}" דורש שיוך לפרויקט, אך לא קיימים פרויקטים במערכת כרגע.`,
                variant: "warning",
                duration: 7000,
            });
        }
    };
    
    const isRoleRequiringProject = (role) => {
        return ['מנהל_עבודה', 'אדריכל_רישוי', 'מנהל_פרויקטים', 'שינויי_דיירים', 'מכירות'].includes(role);
    };


    const handleSaveProfile = async () => {
        setError('');
        if (!requestedRole) {
            setError('אנא בחר תפקיד מבוקש.');
            return;
        }
        if (!fullName.trim()) {
            setError('אנא הזן שם מלא.');
            return;
        }

        if (requestedRole === 'מנהל_עבודה' && !selectedSingleProject.id) {
            setError('מנהל עבודה חייב לבחור פרויקט.');
            if (availableProjects.length === 0) {
                 setError('מנהל עבודה חייב לבחור פרויקט, אך אין פרויקטים זמינים במערכת.');
            }
            return;
        }
        if (['אדריכל_רישוי', 'מנהל_פרויקטים', 'שינויי_דיירים', 'מכירות'].includes(requestedRole) && selectedMultipleProjects.length === 0) {
            setError('יש לבחור לפחות פרויקט אחד עבור תפקיד זה.');
             if (availableProjects.length === 0) {
                 setError(`עבור תפקיד זה יש לבחור לפחות פרויקט אחד, אך אין פרויקטים זמינים במערכת.`);
            }
            return;
        }

        if (requestedRole === 'מנהל_מערכת' && existingAdmin && existingAdmin.id !== currentUser.id) {
            setError('לא ניתן למנות יותר ממנהל מערכת אחד. אנא בחר תפקיד אחר.');
            return;
        }

        setIsSubmitting(true);
        try {
            let roleToSet = null;
            let approvalStatus = false;
            let finalAssignedProjectId = null;
            let finalAssignedProjectName = null;
            let finalAssignedProjects = [];

            if (requestedRole === 'מנהל_עבודה') {
                finalAssignedProjectId = selectedSingleProject.id;
                finalAssignedProjectName = selectedSingleProject.name;
            } else if (['אדריכל_רישוי', 'מנהל_פרויקטים', 'שינויי_דיירים', 'מכירות'].includes(requestedRole)) {
                finalAssignedProjects = selectedMultipleProjects;
            }

            if (requestedRole === 'מנהל_מערכת' && (!existingAdmin || existingAdmin.id === currentUser.id)) {
                roleToSet = 'מנהל_מערכת';
                approvalStatus = true;
            } else {
                roleToSet = requestedRole; // The user selected this role
                approvalStatus = false; // All roles except first admin go to pending
            }

            await User.updateMyUserData({
                full_name: fullName,
                phone_number: phoneNumber,
                requested_role_type: requestedRole, // Keep the requested role
                role_type: approvalStatus ? roleToSet : 'ממתין_לאישור', // Set actual role or pending
                profile_setup_complete: true,
                is_approved: approvalStatus,
                assigned_project_id: finalAssignedProjectId,
                assigned_project_name: finalAssignedProjectName,
                assigned_projects: finalAssignedProjects,
            });
            
            toast({
                title: "הפרופיל עודכן",
                description: approvalStatus ? "הפרופיל עודכן בהצלחה!" : "הפרופיל נשלח לאישור מנהל המערכת.",
            });

            if (approvalStatus) {
                navigate(createPageUrl('Dashboard'));
            } else {
                navigate(createPageUrl('PendingApproval'));
            }

        } catch (err) {
            console.error("Error updating profile:", err);
            setError('אירעה שגיאה בעדכון הפרופיל. נסה שנית.');
            toast({
                title: "שגיאה בעדכון",
                description: "אירעה שגיאה בעדכון הפרופיל. נסה שנית.",
                variant: "destructive",
            });
            setIsSubmitting(false);
        }
    };

    const handleMultipleProjectSelect = (projectId) => { // Renamed for clarity
        const project = availableProjects.find(p => p.id === projectId);
        if (project && !selectedMultipleProjects.some(p => p.id === project.id)) {
            setSelectedMultipleProjects([...selectedMultipleProjects, { id: project.id, name: project.name }]);
        }
    };

    const handleRemoveMultipleProject = (projectId) => { // Renamed for clarity
        setSelectedMultipleProjects(selectedMultipleProjects.filter(p => p.id !== projectId));
    };
    
    // ... keep existing code (isLoading checks, early returns)

    if (isLoading && !currentUser) { 
        return (
            <div className="flex items-center justify-center h-screen bg-gray-100">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (!currentUser && !isLoading) {
         return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-red-50 p-4" dir="rtl">
                <AlertTriangle className="h-12 w-12 text-red-500 mb-4" />
                <h1 className="text-2xl font-bold text-red-700">שגיאה בקביעת פרטי משתמש</h1>
                <p className="text-red-600 mt-2">לא ניתן היה לטעון את פרטי המשתמש שלך. ייתכן שאינך מחובר. נסה לרענן את הדף או להתחבר מחדש.</p>
                <Button onClick={() => User.login().catch(() => navigate(0))} className="mt-6 bg-blue-600 hover:bg-blue-700">
                    התחבר / רענן
                </Button>
            </div>
        );
    }

    const isSaveDisabled = () => {
        if (isSubmitting || !requestedRole || !fullName.trim()) return true;
        if (requestedRole === 'מנהל_עבודה' && (!selectedSingleProject.id || availableProjects.length === 0)) return true;
        if (['אדריכל_רישוי', 'מנהל_פרויקטים', 'שינויי_דיירים', 'מכירות'].includes(requestedRole) && (selectedMultipleProjects.length === 0 || availableProjects.length === 0)) return true;
        return false;
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-gray-200 p-4" dir="rtl">
            <Card className="w-full max-w-lg shadow-2xl">
                <CardHeader className="text-center">
                    <Briefcase className="mx-auto h-12 w-12 text-blue-600 mb-3" />
                    <CardTitle className="text-2xl font-bold">השלמת פרטי פרופיל</CardTitle>
                    <CardDescription>
                        שלום {currentUser?.full_name || currentUser?.email}! אנא השלם את הפרטים ובחר את תפקידך המבוקש.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* ... keep existing code (fullName, email, phoneNumber inputs) ... */}
                    <div className="space-y-2">
                        <Label htmlFor="fullName" className="flex items-center text-md">
                            <UserIcon className="ml-2 h-4 w-4 text-gray-500" />
                            שם מלא:
                        </Label>
                        <Input 
                            id="fullName" 
                            value={fullName} 
                            onChange={(e) => setFullName(e.target.value)} 
                            placeholder="הזן שם מלא"
                            className="text-lg py-2"
                            disabled={isSubmitting}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="email" className="flex items-center text-md">
                            <Mail className="ml-2 h-4 w-4 text-gray-500" />
                            דואר אלקטרוני:
                        </Label>
                        <Input 
                            id="email" 
                            value={currentUser?.email || ''} 
                            readOnly 
                            className="text-lg py-2 bg-gray-100 cursor-not-allowed"
                        />
                         <p className="text-xs text-gray-500">כתובת המייל נלקחת מפרטי ההתחברות ואינה ניתנת לשינוי.</p>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="phoneNumber" className="flex items-center text-md">
                            <Phone className="ml-2 h-4 w-4 text-gray-500" />
                            מספר טלפון (אופציונלי):
                        </Label>
                        <Input 
                            id="phoneNumber" 
                            value={phoneNumber} 
                            onChange={(e) => setPhoneNumber(e.target.value)} 
                            placeholder="הזן מספר טלפון"
                            className="text-lg py-2"
                            disabled={isSubmitting}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="requestedRole" className="flex items-center text-md">
                            <Briefcase className="ml-2 h-4 w-4 text-gray-500" />
                            בחר תפקיד מבוקש:
                        </Label>
                        <Select value={requestedRole} onValueChange={handleRoleChange} disabled={isSubmitting}>
                            <SelectTrigger id="requestedRole" className="w-full text-lg py-3">
                                <SelectValue placeholder="בחר את תפקידך המבוקש..." />
                            </SelectTrigger>
                            <SelectContent>
                                {availableRoles.map(roleKey => (
                                    <SelectItem 
                                        key={roleKey} 
                                        value={roleKey} 
                                        className="text-md py-2"
                                        disabled={roleKey === 'מנהל_מערכת' && existingAdmin && existingAdmin.id !== currentUser?.id}
                                    >
                                        {roleKey.replace(/_/g, ' ')}
                                        {roleKey === 'מנהל_מערכת' && existingAdmin && existingAdmin.id !== currentUser?.id && " (לא זמין)"}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {requestedRole === 'מנהל_מערכת' && existingAdmin && existingAdmin.id !== currentUser?.id && (
                            <p className="text-xs text-yellow-600 mt-1">
                                כבר מונה מנהל מערכת לאפליקציה. לא ניתן לבחור תפקיד זה.
                            </p>
                        )}
                    </div>

                    {/* תצוגת בחירת פרויקט למנהל עבודה */}
                    {requestedRole === 'מנהל_עבודה' && (
                        <div className="space-y-2">
                            <Label htmlFor="selectedSingleProject" className="flex items-center text-md">
                                <Building className="ml-2 h-4 w-4 text-gray-500" />
                                בחר פרויקט: <span className="text-red-500 mr-1">*</span>
                            </Label>
                            <Select 
                                value={selectedSingleProject.id} 
                                onValueChange={(projectId) => {
                                    const project = availableProjects.find(p => p.id === projectId);
                                    setSelectedSingleProject(project ? { id: project.id, name: project.name } : {id: '', name: ''});
                                }}
                                disabled={isSubmitting || availableProjects.length === 0}
                            >
                                <SelectTrigger id="selectedSingleProject" className="w-full text-lg py-3">
                                    <SelectValue placeholder={availableProjects.length > 0 ? "בחר פרויקט..." : "אין פרויקטים זמינים"} />
                                </SelectTrigger>
                                <SelectContent>
                                    {availableProjects.length === 0 && <SelectItem value="no-projects" disabled>לא קיימים פרויקטים במערכת</SelectItem>}
                                    {availableProjects.map(project => (
                                        <SelectItem 
                                            key={project.id} 
                                            value={project.id} 
                                            className="text-md py-2"
                                        >
                                            {project.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {availableProjects.length === 0 && <p className="text-sm text-red-500 mt-1">לא ניתן להמשיך ללא פרויקטים זמינים במערכת.</p>}
                        </div>
                    )}

                    {/* תצוגת בחירת פרויקטים מרובים */}
                    {['אדריכל_רישוי', 'מנהל_פרויקטים', 'שינויי_דיירים', 'מכירות'].includes(requestedRole) && (
                        <div className="space-y-2">
                            <Label className="flex items-center text-md">
                                <Building className="ml-2 h-4 w-4 text-gray-500" />
                                בחר פרויקטים (לפחות אחד): <span className="text-red-500 mr-1">*</span>
                            </Label>
                            <Select
                                value="" // Always empty to allow adding more
                                onValueChange={handleMultipleProjectSelect}
                                disabled={isSubmitting || availableProjects.length === 0}
                            >
                                <SelectTrigger className="w-full text-lg py-3">
                                    <SelectValue placeholder={availableProjects.length > 0 ? "הוסף פרויקט..." : "אין פרויקטים זמינים"} />
                                </SelectTrigger>
                                <SelectContent>
                                   {availableProjects.length === 0 && <SelectItem value="no-projects-multi" disabled>לא קיימים פרויקטים במערכת</SelectItem>}
                                    {availableProjects
                                        .filter(project => !selectedMultipleProjects.some(p => p.id === project.id))
                                        .map(project => (
                                            <SelectItem 
                                                key={project.id} 
                                                value={project.id}
                                                className="text-md py-2"
                                            >
                                                {project.name}
                                            </SelectItem>
                                        ))}
                                </SelectContent>
                            </Select>

                            <div className="flex flex-wrap gap-2 mt-3">
                                {selectedMultipleProjects.map(project => (
                                    <Badge
                                        key={project.id}
                                        variant="secondary"
                                        className="px-3 py-1 text-sm flex items-center gap-2"
                                    >
                                        {project.name}
                                        <button
                                            onClick={() => handleRemoveMultipleProject(project.id)}
                                            className="hover:text-red-500 transition-colors"
                                            type="button"
                                            disabled={isSubmitting}
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    </Badge>
                                ))}
                            </div>
                            {selectedMultipleProjects.length === 0 && availableProjects.length > 0 && (
                                <p className="text-sm text-gray-500">
                                    יש לבחור לפחות פרויקט אחד.
                                </p>
                            )}
                            {availableProjects.length === 0 && <p className="text-sm text-red-500 mt-1">לא ניתן להמשיך ללא פרויקטים זמינים במערכת.</p>}
                        </div>
                    )}
                    
                    {error && <p className="text-red-500 text-sm text-center bg-red-50 p-2 rounded-md flex items-center gap-2"><AlertTriangle className="h-4 w-4"/> {error}</p>}
                    <p className="text-xs text-gray-500 text-center pt-2">
                        לאחר שתשלים את הפרטים, הפרופיל שלך יישלח לאישור מנהל המערכת (אלא אם אתה מנהל המערכת הראשון).
                    </p>
                </CardContent>
                <CardFooter>
                    <Button 
                        className="w-full bg-blue-600 hover:bg-blue-700 text-lg py-6" 
                        onClick={handleSaveProfile} 
                        disabled={isSaveDisabled()}
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="animate-spin h-5 w-5 mr-2" />
                                שומר...
                            </>
                        ) : 'שמור ושלח לאישור'}
                    </Button>
                </CardFooter>
            </Card>
             <p className="text-xs text-gray-500 mt-8 text-center">
                פותח באמצעות base44. כל הזכויות שמורות &copy; {new Date().getFullYear()}
            </p>
        </div>
    );
}
