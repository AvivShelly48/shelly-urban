import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ConstructionSite } from '@/api/entities';
import { User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { 
    Card, 
    CardContent, 
    CardHeader, 
    CardTitle,
    CardDescription,
    CardFooter 
} from '@/components/ui/card';
import { 
    Tabs, 
    TabsContent, 
    TabsList, 
    TabsTrigger 
} from "@/components/ui/tabs";
import { Badge } from '@/components/ui/badge';
import {
    Building,
    Calendar,
    MapPin,
    Users,
    FileText,
    BarChart3,
    Briefcase,
    ShoppingCart,
    GitFork,
    ArrowLeft,
    Clock
} from 'lucide-react';

// הסרנו את ה-withPermission מהדף הזה כדי לאפשר גישה לכולם
function ProjectDetailsPage() {
    const navigate = useNavigate();
    const [project, setProject] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            setError(null);
            
            try {
                // קבלת מזהה הפרויקט מה-URL
                const urlParams = new URLSearchParams(window.location.search);
                const projectId = urlParams.get('id') || urlParams.get('projectId');
                
                if (!projectId) {
                    setError("מזהה פרויקט חסר בכתובת ה-URL.");
                    setIsLoading(false);
                    return;
                }
                
                // שמירת הפרויקט הנוכחי ב-local storage
                localStorage.setItem('activeProjectId', projectId);
                
                // טעינת נתוני משתמש
                const user = await User.me();
                setCurrentUser(user);
                
                // נסיר את בדיקת ההרשאות הספציפית לפרויקט כדי לאפשר גישה לכולם
                
                // טעינת נתוני הפרויקט
                const projectData = await ConstructionSite.get(projectId);
                if (!projectData) {
                    setError("הפרויקט המבוקש לא נמצא.");
                    setIsLoading(false);
                    return;
                }
                
                setProject(projectData);
            } catch (error) {
                console.error("שגיאה בטעינת נתוני פרויקט:", error);
                setError("התרחשה שגיאה בטעינת נתוני הפרויקט. אנא נסה שוב מאוחר יותר.");
            } finally {
                setIsLoading(false);
            }
        };
        
        fetchData();
    }, [navigate]);

    // ... שאר הקוד של הדף נשאר זהה

    return (
        <div className="min-h-screen p-4 md:p-8 bg-gradient-to-br from-slate-100 to-gray-200" dir="rtl">
            {/* ... שאר הקוד של הדף נשאר זהה */}
        </div>
    );
}

// הסרנו את ה-withPermission מכאן
export default ProjectDetailsPage;