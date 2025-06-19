import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { User } from '@/api/entities';
import { createPageUrl } from '@/utils';

// הגדרת כל ההרשאות האפשריות במערכת
export const ALL_PERMISSIONS = [
    'view_projects', 'edit_projects',
    'view_agreements', 'edit_agreements',
    'view_budget', 'edit_budget',
    'view_orders', 'edit_orders',
    'view_apartments', 'edit_apartments',
    'manage_contractors',
    'view_gantt', 'edit_gantt',
    'approve_payments',
    'manage_sales',
    'manage_tenant_changes',
    'manage_users'
];

// הגדרת הרשאות ברירת מחדל לפי תפקיד - **תוקן לשימוש במפתחות בעברית**
export const DEFAULT_ROLE_PERMISSIONS = {
    'מנהל_עבודה': ['view_projects', 'view_agreements', 'view_gantt', 'edit_gantt'],
    'אדריכל_רישוי': ['view_projects', 'edit_projects', 'manage_tenant_changes', 'view_apartments'],
    'שינויי_דיירים': ['view_apartments', 'edit_apartments', 'view_projects', 'manage_tenant_changes'],
    'מנהל_פרויקטים': ['view_projects', 'edit_projects', 'view_agreements', 'edit_agreements', 'view_budget', 'edit_budget', 'view_orders', 'edit_orders', 'view_apartments', 'edit_apartments', 'manage_contractors', 'view_gantt', 'edit_gantt', 'manage_tenant_changes'],
    'מכירות': ['view_apartments', 'edit_apartments', 'manage_sales'],
    'הנהלת_חשבונות': ['view_agreements', 'view_budget', 'edit_budget', 'view_orders', 'approve_payments'],
    'מנהל_מערכת': [...ALL_PERMISSIONS],
    'אורח': [],
    'ממתין_לאישור': [],
};

// פונקציה לבדיקת הרשאה בהקשר של פרויקט ספציפי
export const checkPermission = (user, requiredPermission, projectId) => {
    if (!user) return false;
    
    // מנהל מערכת תמיד מורשה
    if (user.role_type === 'מנהל_מערכת') return true;
    
    // אם אין פרויקט ספציפי, אין הרשאה (למעט מנהל מערכת)
    if (!projectId) return false;

    const projectAssignment = user.assigned_projects?.find(p => p.id === projectId);
    if (!projectAssignment) return false;

    return projectAssignment.permissions?.includes(requiredPermission) || false;
};

// פונקציה לבדיקה אם למשתמש יש הרשאה כלשהי (לצורך הצגת תפריטים)
export const hasPermissionInAnyProject = (user, requiredPermission) => {
    if (!user) return false;
    if (user.role_type === 'מנהל_מערכת') return true;

    return user.assigned_projects?.some(p => p.permissions?.includes(requiredPermission)) || false;
};

// HOC להגנה על עמודים
export const withPermission = (WrappedComponent, requiredPermission) => {
    return function PermissionWrapper(props) {
        const [hasAccess, setHasAccess] = useState(false);
        const [isLoading, setIsLoading] = useState(true);
        const navigate = useNavigate();
        const location = useLocation();

        useEffect(() => {
            const verifyAccess = async () => {
                setIsLoading(true);
                try {
                    const user = await User.me();
                    
                    if (!user.is_approved) {
                        navigate(createPageUrl('PendingApproval'));
                        return;
                    }

                    if (user.role_type === 'מנהל_מערכת') {
                        setHasAccess(true);
                        return;
                    }
                    
                    // דפים גלובליים שאינם דורשים פרויקט
                    if (!requiredPermission) {
                        setHasAccess(true);
                        return;
                    }
                    
                    const urlParams = new URLSearchParams(location.search);
                    const projectId = urlParams.get('projectId');
                    
                    if (!projectId) {
                       if(hasPermissionInAnyProject(user, requiredPermission)) {
                           setHasAccess(true);
                       } else {
                           navigate(createPageUrl('AccessDenied'));
                       }
                       return;
                    }

                    if (checkPermission(user, requiredPermission, projectId)) {
                        setHasAccess(true);
                    } else {
                        navigate(createPageUrl('AccessDenied'));
                    }
                } catch (error) {
                    console.error("Error verifying permission:", error);
                    navigate(createPageUrl('Projects'));
                } finally {
                    setIsLoading(false);
                }
            };
            
            verifyAccess();
        }, [location]);

        if (isLoading) {
            return (
                <div className="flex items-center justify-center h-screen">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                </div>
            );
        }

        return hasAccess ? <WrappedComponent {...props} /> : null;
    };
};