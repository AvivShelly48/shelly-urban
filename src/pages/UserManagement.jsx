
import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { ConstructionSite } from '@/api/entities';
import { PendingInvitation } from '@/api/entities';
import { SendEmail } from '@/api/integrations';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Users, UserCheck, Clock, Shield, Mail, Plus, Settings, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { withPermission, ALL_PERMISSIONS, DEFAULT_ROLE_PERMISSIONS } from '@/components/auth/permissions';

function UserManagementPage() {
    const [users, setUsers] = useState([]);
    const [projects, setProjects] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [toastInfo, setToastInfo] = useState(null);

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        setIsLoading(true);
        try {
            const [userData, projectData] = await Promise.all([
                User.list(),
                ConstructionSite.list()
            ]);
            setUsers(userData || []);
            setProjects(projectData || []);
        } catch (error) {
            console.error('שגיאה בטעינת נתונים:', error);
            setToastInfo({ type: 'error', message: 'שגיאה בטעינת נתונים' });
        } finally {
            setIsLoading(false);
        }
    };
    
    const pendingUsers = users.filter(u => !u.is_approved && u.role_type !== 'מנהל_מערכת');
    const approvedUsers = users.filter(u => u.is_approved && u.role_type !== 'מנהל_מערכת');

    if (isLoading) {
        return (
            <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
                <p className="mt-4 text-gray-600">טוען נתונים...</p>
            </div>
        );
    }
    
    return (
        <div className="p-6 bg-gray-50 min-h-screen" dir="rtl">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800 flex items-center">
                            <Shield className="ml-3 h-8 w-8 text-blue-600" />
                            ניהול משתמשים
                        </h1>
                        <p className="text-gray-600 mt-1">הזמנה ואישור משתמשים חדשים</p>
                    </div>
                    <Button 
                        onClick={() => setIsInviteModalOpen(true)}
                        className="bg-green-600 hover:bg-green-700 text-white"
                    >
                        <Plus className="ml-2 h-5 w-5" />
                        הזמן משתמש חדש
                    </Button>
                </div>

                {toastInfo && (
                    <div 
                        className={`p-4 mb-4 rounded-md text-white flex items-center justify-between ${
                            toastInfo.type === 'success' ? 'bg-green-500' : 'bg-red-500'
                        }`}
                        dir="rtl"
                    >
                        <span>{toastInfo.message}</span>
                        <Button variant="ghost" onClick={() => setToastInfo(null)} className="text-white hover:bg-white/20">
                            <XCircle className="h-5 w-5" />
                        </Button>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">ממתינים לאישור</CardTitle>
                            <Clock className="h-4 w-4 text-orange-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-orange-600">{pendingUsers.length}</div>
                            <p className="text-xs text-gray-500">משתמשים חדשים</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">משתמשים פעילים</CardTitle>
                            <UserCheck className="h-4 w-4 text-green-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">{approvedUsers.length}</div>
                            <p className="text-xs text-gray-500">משתמשים מאושרים</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">סה"כ פרויקטים</CardTitle>
                            <Users className="h-4 w-4 text-blue-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-blue-600">{projects.length}</div>
                            <p className="text-xs text-gray-500">פרויקטים במערכת</p>
                        </CardContent>
                    </Card>
                </div>
                
                <Tabs defaultValue="pending" className="space-y-6">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="pending" className="flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            ממתינים לאישור ({pendingUsers.length})
                        </TabsTrigger>
                        <TabsTrigger value="approved" className="flex items-center gap-2">
                            <UserCheck className="h-4 w-4" />
                            משתמשים מאושרים ({approvedUsers.length})
                        </TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="pending">
                        <UserTable 
                            users={pendingUsers} 
                            projects={projects} 
                            onEdit={(user) => { setEditingUser(user); setIsEditModalOpen(true); }} 
                            setToastInfo={setToastInfo}
                            loadUsers={loadUsers} 
                            emptyMessage="אין משתמשים ממתינים"
                            isPending={true}
                        />
                    </TabsContent>
                    
                    <TabsContent value="approved">
                        <UserTable 
                            users={approvedUsers} 
                            projects={projects} 
                            onEdit={(user) => { setEditingUser(user); setIsEditModalOpen(true); }} 
                            setToastInfo={setToastInfo}
                            loadUsers={loadUsers} 
                            emptyMessage="אין משתמשים מאושרים"
                            isPending={false}
                        />
                    </TabsContent>
                </Tabs>

                <InviteUserModal 
                    isOpen={isInviteModalOpen} 
                    onClose={() => setIsInviteModalOpen(false)}
                    projects={projects}
                    onSuccess={(msg) => {
                        setToastInfo({ type: 'success', message: msg });
                        loadUsers();
                    }}
                    onError={(msg) => {
                        setToastInfo({ type: 'error', message: `שגיאה בהזמנת משתמש: ${msg}` });
                    }}
                />

                {editingUser && (
                    <EditUserModal 
                        user={editingUser} 
                        isOpen={isEditModalOpen} 
                        onClose={() => { setIsEditModalOpen(false); setEditingUser(null); }}
                        projects={projects} 
                        onSuccess={() => {
                            setToastInfo({ type: 'success', message: 'משתמש עודכן בהצלחה' });
                            loadUsers();
                        }}
                         onError={(msg) => {
                            setToastInfo({ type: 'error', message: `שגיאה בעדכון משתמש: ${msg}` });
                        }}
                    />
                )}
            </div>
        </div>
    );
}

function UserTable({ users, projects, onEdit, setToastInfo, loadUsers, emptyMessage, isPending }) {
    return (
        <Card>
            <CardContent className="p-0">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>משתמש</TableHead>
                            <TableHead>תפקיד</TableHead>
                            <TableHead>פרויקטים</TableHead>
                            <TableHead>סטטוס</TableHead>
                            <TableHead className="text-center">פעולות</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {users.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center text-gray-500">
                                    {emptyMessage}
                                </TableCell>
                            </TableRow>
                        ) : (
                            users.map(user => 
                                <UserRow 
                                    key={user.id} 
                                    user={user} 
                                    projects={projects} 
                                    onEdit={onEdit} 
                                    setToastInfo={setToastInfo} 
                                    loadUsers={loadUsers}
                                    isPending={isPending}
                                />
                            )
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}

function UserRow({ user, projects, loadUsers, isPending, setToastInfo, onEdit }) {
    const [isApproving, setIsApproving] = useState(false);

    const handleQuickApprove = async () => {
        setIsApproving(true);
        setToastInfo(null);
        try {
            await User.update(user.id, {
                is_approved: true,
                role_type: 'אורח',
                assigned_projects: [],
                phone_number: user.phone_number || ''
            });
            
            setToastInfo({ type: 'success', message: `משתמש ${user.full_name} אושר בהצלחה!` });
            loadUsers();
        } catch (error) {
            console.error('Error approving user:', error);
            setToastInfo({ type: 'error', message: error.message || 'שגיאה באישור המשתמש' });
        } finally {
            setIsApproving(false);
        }
    };

    return (
        <TableRow>
            <TableCell>
                <div>
                    <div className="font-medium">{user.full_name}</div>
                    <div className="text-sm text-gray-500">{user.email}</div>
                </div>
            </TableCell>
            <TableCell>
                <Badge variant="outline" className="bg-blue-50 text-blue-700">
                    {user.role_type ? user.role_type.replace(/_/g, ' ') : "לא הוגדר"}
                </Badge>
            </TableCell>
            <TableCell>
                <div className="text-sm">
                    {user.assigned_projects?.length || 0} פרויקטים
                </div>
            </TableCell>
            <TableCell>
                <Badge className={user.is_approved ? "bg-green-100 text-green-800" : "bg-orange-100 text-orange-800"}>
                    {user.is_approved ? "מאושר" : "ממתין"}
                </Badge>
            </TableCell>
            <TableCell className="text-center">
                <div className="flex gap-2 justify-center">
                    {isPending && (
                        <Button 
                            size="sm" 
                            onClick={handleQuickApprove}
                            disabled={isApproving}
                            className="bg-green-600 hover:bg-green-700 text-white"
                        >
                            {isApproving ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                            ) : (
                                <CheckCircle className="h-4 w-4" />
                            )}
                        </Button>
                    )}
                    <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => onEdit(user)}
                    >
                        <Settings className="h-4 w-4" />
                    </Button>
                </div>
            </TableCell>
        </TableRow>
    );
}

function EditUserModal({ isOpen, onClose, user, projects, onSuccess, onError }) {
    const [submitting, setSubmitting] = useState(false);
    const [roleType, setRoleType] = useState(user.role_type || 'אורח');
    const [phoneNumber, setPhoneNumber] = useState(user.phone_number || '');
    const [selectedPermissions, setSelectedPermissions] = useState({});

    useEffect(() => {
        if (isOpen && user) {
            setRoleType(user.role_type || 'אורח');
            setPhoneNumber(user.phone_number || '');
            const initialPermissions = {};
            if (user.assigned_projects) {
                user.assigned_projects.forEach(p => {
                    initialPermissions[p.id] = {};
                    (p.permissions || []).forEach(perm => {
                        initialPermissions[p.id][perm] = true;
                    });
                });
            }
            setSelectedPermissions(initialPermissions);
        }
    }, [isOpen, user]);

    useEffect(() => {
        setSelectedPermissions(prev => {
            const newPermissions = { ...prev };
            const defaultRolePerms = DEFAULT_ROLE_PERMISSIONS[roleType] || [];
            for (const projectId in newPermissions) {
                if (newPermissions.hasOwnProperty(projectId)) {
                    const projectPerms = {};
                    defaultRolePerms.forEach(perm => {
                        projectPerms[perm] = true;
                    });
                    newPermissions[projectId] = projectPerms;
                }
            }
            return newPermissions;
        });
    }, [roleType]);

    const handleProjectToggle = (projectId, isChecked) => {
        setSelectedPermissions(prev => {
            const newPermissions = { ...prev };
            if (isChecked) {
                const defaultRolePerms = DEFAULT_ROLE_PERMISSIONS[roleType] || [];
                newPermissions[projectId] = {};
                defaultRolePerms.forEach(perm => {
                    newPermissions[projectId][perm] = true;
                });
            } else {
                delete newPermissions[projectId];
            }
            return newPermissions;
        });
    };

    const handlePermissionChange = (projectId, perms) => {
        setSelectedPermissions(prev => ({
            ...prev,
            [projectId]: perms
        }));
    };

    const handleUpdateUser = async () => {
        setSubmitting(true);
        try {
            const assigned_projects = Object.entries(selectedPermissions)
                .map(([projectId, perms]) => {
                    const project = projects.find(p => p.id === projectId);
                    if (!project) return null;
                    const activePermissions = Object.keys(perms).filter(p => perms[p]);
                    return { id: projectId, name: project.name, permissions: activePermissions };
                }).filter(Boolean);

            await User.update(user.id, {
                role_type: roleType,
                phone_number: phoneNumber,
                assigned_projects: assigned_projects,
                is_approved: true
            });
            
            onSuccess();
            onClose();
        } catch (error) {
            console.error("שגיאה בעדכון משתמש:", error);
            onError(error.message || 'שגיאה בעדכון המשתמש');
        } finally {
            setSubmitting(false);
        }
    };
    
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>ניהול הרשאות - {user.full_name}</DialogTitle>
                    <DialogDescription>
                        הגדר תפקיד ושייך פרויקטים עם הרשאות מתאימות
                    </DialogDescription>
                </DialogHeader>
                
                <div className="py-6 space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="role-type">תפקיד במערכת</Label>
                            <Select value={roleType} onValueChange={setRoleType}>
                                <SelectTrigger id="role-type">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.keys(DEFAULT_ROLE_PERMISSIONS).filter(role => role !== 'מנהל_מערכת').map(role => (
                                        <SelectItem key={role} value={role}>
                                            {role.replace(/_/g, ' ')}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="phone-number">מספר טלפון</Label>
                            <Input
                                id="phone-number"
                                value={phoneNumber}
                                onChange={(e) => setPhoneNumber(e.target.value)}
                                placeholder="05X-XXXXXXX"
                            />
                        </div>
                    </div>

                    <div>
                        <h3 className="font-medium mb-4">שיוך פרויקטים והרשאות</h3>
                        <div className="space-y-4 max-h-[40vh] overflow-y-auto">
                            {projects.map(project => {
                                const isAssigned = !!selectedPermissions[project.id];
                                return (
                                    <div key={project.id} className="border rounded-lg p-4">
                                        <div className="flex items-center gap-3 mb-3">
                                            <Checkbox
                                                checked={isAssigned}
                                                onCheckedChange={(checked) => handleProjectToggle(project.id, checked)}
                                            />
                                            <Label className="font-medium">{project.name}</Label>
                                        </div>
                                        {isAssigned && (
                                            <PermissionSelector
                                                projectPermissions={selectedPermissions[project.id] || {}}
                                                onChange={(perms) => handlePermissionChange(project.id, perms)}
                                            />
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={submitting}>
                        ביטול
                    </Button>
                    <Button onClick={handleUpdateUser} disabled={submitting}>
                        {submitting ? "שומר..." : "שמור שינויים"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function PermissionSelector({ projectPermissions, onChange }) { 
    const handleToggle = (permission, checked) => {
        const newPermissions = { ...projectPermissions };
        if (checked) {
            newPermissions[permission] = true;
        } else {
            delete newPermissions[permission];
        }
        onChange(newPermissions);
    };

    return (
        <div className="bg-gray-50 p-3 rounded-lg">
            <h4 className="font-medium mb-3 text-sm">הרשאות בפרויקט</h4>
            <div className="grid grid-cols-2 gap-2">
                {ALL_PERMISSIONS.map(permission => (
                    <div key={permission} className="flex items-center gap-2">
                        <Checkbox
                            checked={!!projectPermissions[permission]}
                            onCheckedChange={(checked) => handleToggle(permission, checked)}
                        />
                        <Label className="text-xs">{permission.replace(/_/g, ' ')}</Label>
                    </div>
                ))}
            </div>
        </div>
    );
}

function InviteUserModal({ isOpen, onClose, projects, onSuccess, onError }) {
    const [email, setEmail] = useState('');
    const [fullName, setFullName] = useState('');
    const [role, setRole] = useState('אורח');
    const [message, setMessage] = useState('');
    const [isInviting, setIsInviting] = useState(false);
    const [selectedPermissions, setSelectedPermissions] = useState({});
    const [emailStatus, setEmailStatus] = useState('idle'); // idle, checking, exists_approved, exists_unapproved, not_found
    const [emailCheckLoading, setEmailCheckLoading] = useState(false);

    const resetInviteForm = () => {
        setEmail('');
        setFullName('');
        setRole('אורח');
        setMessage('');
        setSelectedPermissions({});
        setEmailStatus('idle');
        setEmailCheckLoading(false);
    };

    useEffect(() => {
        if (!email) {
            setEmailStatus('idle');
            return;
        }

        const handler = setTimeout(async () => {
            if (email && email.includes('@') && email.includes('.')) {
                setEmailCheckLoading(true);
                setEmailStatus('checking');
                try {
                    const normalizedEmail = email.toLowerCase();
                    const existingUsers = await User.filter({ email: normalizedEmail });
    
                    if (existingUsers && existingUsers.length > 0) {
                        const user = existingUsers[0];
                        if (user.is_approved) {
                            setEmailStatus('exists_approved');
                        } else {
                            setEmailStatus('exists_unapproved');
                        }
                    } else {
                        setEmailStatus('not_found');
                    }
                } catch (err) {
                    console.error("Error checking email status:", err);
                    setEmailStatus('idle');
                } finally {
                    setEmailCheckLoading(false);
                }
            } else {
                setEmailStatus('idle');
            }
        }, 500);

        return () => {
            clearTimeout(handler);
        };
    }, [email]);

    useEffect(() => {
        setSelectedPermissions(prev => {
            const newPermissions = { ...prev };
            const defaultRolePerms = DEFAULT_ROLE_PERMISSIONS[role] || [];
            for (const projectId in newPermissions) {
                if (newPermissions.hasOwnProperty(projectId)) {
                    const projectPerms = {};
                    defaultRolePerms.forEach(perm => {
                        projectPerms[perm] = true;
                    });
                    newPermissions[projectId] = projectPerms;
                }
            }
            return newPermissions;
        });
    }, [role]);

    const handleInvite = async () => {
        if (!email || !fullName) {
            onError('אנא מלא את כל השדות הנדרשים');
            return;
        }

        setIsInviting(true);
        try {
            const normalizedEmail = email.toLowerCase();
            
            // בדוק אם המשתמש כבר קיים
            const existingUsers = await User.filter({ email: normalizedEmail });
            
            if (existingUsers && existingUsers.length > 0) {
                const existingUser = existingUsers[0];
                
                if (!existingUser.is_approved) {
                    // אישור משתמש קיים
                    const assigned_projects = Object.entries(selectedPermissions)
                        .map(([projectId, perms]) => {
                            const project = projects.find(p => p.id === projectId);
                            if (!project) return null;
                            const activePermissions = Object.keys(perms).filter(p => perms[p]);
                            return { id: projectId, name: project.name, permissions: activePermissions };
                        }).filter(Boolean);

                    await User.update(existingUser.id, {
                        is_approved: true,
                        role_type: role,
                        assigned_projects: assigned_projects,
                        phone_number: existingUser.phone_number || ''
                    });
                    
                    onSuccess('המשתמש הקיים אושר ועודכן בהצלחה');
                    onClose();
                    resetInviteForm();
                    return;
                } else {
                    throw new Error('משתמש עם מייל זה כבר קיים ומאושר');
                }
            }

            // יצירת הזמנה חדשה
            const assigned_projects = Object.entries(selectedPermissions)
                .map(([projectId, perms]) => {
                    const project = projects.find(p => p.id === projectId);
                    if (!project) return null;
                    const activePermissions = Object.keys(perms).filter(p => perms[p]);
                    return { id: projectId, name: project.name, permissions: activePermissions };
                }).filter(Boolean);

            await PendingInvitation.create({
                email: normalizedEmail,
                full_name: fullName,
                role_type: role,
                assigned_projects: assigned_projects
            });

            // יצירת מייל מקצועי ומעוצב
            const currentUrl = window.location.origin;
            
            const emailBody = `
<!DOCTYPE html>
<html dir="rtl" lang="he">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>הזמנה למערכת ShellyUrban</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            direction: rtl;
            padding: 20px;
        }
        
        .email-container {
            max-width: 650px;
            margin: 0 auto;
            background: #ffffff;
            border-radius: 20px;
            overflow: hidden;
            box-shadow: 0 25px 50px rgba(0, 0, 0, 0.15);
        }
        
        .header {
            background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
            padding: 40px 30px;
            text-align: center;
            position: relative;
        }
        
        .header::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="25" cy="25" r="1" fill="white" opacity="0.1"/><circle cx="75" cy="75" r="1" fill="white" opacity="0.1"/><circle cx="50" cy="10" r="0.5" fill="white" opacity="0.05"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>') repeat;
            opacity: 0.3;
        }
        
        .logo {
            position: relative;
            z-index: 2;
            width: 180px;
            height: 60px;
            background: #ffffff;
            border-radius: 12px;
            margin: 0 auto 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
            font-weight: bold;
            color: #4f46e5;
            box-shadow: 0 4px 15px rgba(255, 255, 255, 0.2);
        }
        
        .header h1 {
            position: relative;
            z-index: 2;
            color: white;
            font-size: 32px;
            font-weight: 700;
            margin-bottom: 8px;
        }
        
        .header .subtitle {
            position: relative;
            z-index: 2;
            color: rgba(255, 255, 255, 0.9);
            font-size: 18px;
            font-weight: 300;
        }
        
        .content {
            padding: 50px 40px;
            background: #ffffff;
        }
        
        .greeting {
            font-size: 24px;
            font-weight: 600;
            color: #1f2937;
            margin-bottom: 20px;
            text-align: center;
        }
        
        .welcome-text {
            font-size: 18px;
            line-height: 1.7;
            color: #4b5563;
            text-align: center;
            margin-bottom: 35px;
        }
        
        .info-card {
            background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
            border-radius: 16px;
            padding: 30px;
            margin: 30px 0;
            border-right: 5px solid #4f46e5;
        }
        
        .info-card h3 {
            color: #1f2937;
            font-size: 20px;
            font-weight: 600;
            margin-bottom: 15px;
            display: flex;
            align-items: center;
        }
        
        .info-card .icon {
            margin-left: 10px;
            font-size: 24px;
        }
        
        .step-list {
            list-style: none;
            counter-reset: step-counter;
        }
        
        .step-list li {
            counter-increment: step-counter;
            position: relative;
            padding: 12px 0 12px 50px;
            font-size: 16px;
            color: #374151;
            line-height: 1.5;
        }
        
        .step-list li::before {
            content: counter(step-counter);
            position: absolute;
            right: 0;
            top: 8px;
            background: #4f46e5;
            color: white;
            width: 30px;
            height: 30px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            font-size: 14px;
        }
        
        .cta-section {
            text-align: center;
            margin: 40px 0;
        }
        
        .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
            color: white;
            text-decoration: none;
            padding: 18px 40px;
            border-radius: 50px;
            font-size: 18px;
            font-weight: 600;
            box-shadow: 0 8px 25px rgba(79, 70, 229, 0.3);
            transition: all 0.3s ease;
        }
        
        .cta-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 12px 35px rgba(79, 70, 229, 0.4);
        }
        
        .security-note {
            background: #fef3c7;
            border: 1px solid #f59e0b;
            border-radius: 12px;
            padding: 20px;
            margin: 30px 0;
            color: #92400e;
            font-size: 14px;
            line-height: 1.6;
        }
        
        .footer {
            background: #f8fafc;
            padding: 30px 40px;
            text-align: center;
            border-top: 1px solid #e5e7eb;
        }
        
        .footer-tip {
            background: #dbeafe;
            border: 1px solid #60a5fa;
            border-radius: 10px;
            padding: 15px;
            margin-bottom: 20px;
            color: #1e40af;
            font-size: 13px;
            line-height: 1.5;
        }
        
        .company-footer {
            color: #6b7280;
            font-size: 14px;
            margin-top: 15px;
        }
        
        .social-links {
            margin: 20px 0;
        }
        
        .social-links a {
            display: inline-block;
            margin: 0 10px;
            color: #6b7280;
            text-decoration: none;
            font-size: 14px;
        }
    </style>
</head>
<body>
    <div class="email-container">
        <div class="header">
            <div class="logo">
                🏗️ ShellyUrban
            </div>
            <h1>ברוך הבא לצוות!</h1>
            <div class="subtitle">מערכת ניהול פרויקטים מתקדמת</div>
        </div>
        
        <div class="content">
            <div class="greeting">שלום ${fullName}! 👋</div>
            
            <div class="welcome-text">
                אנחנו שמחים להזמין אותך להצטרף למערכת ניהול הפרויקטים המתקדמת שלנו.
                <br>כעת תוכל לנהל פרויקטים, לעקוב אחר התקדמות ולשתף פעולה עם הצוות בצורה יעילה ומקצועית.
            </div>
            
            <div class="info-card">
                <h3><span class="icon">🚀</span>איך להתחיל?</h3>
                <ol class="step-list">
                    <li>לחץ על הכפתור הכחול למטה</li>
                    <li>בחר "כניסה עם Google"</li>
                    <li>השתמש בכתובת המייל: <strong>${email}</strong></li>
                    <li>החשבון שלך יאושר אוטומטית</li>
                    <li>התחל לעבוד! המערכת מוכנה לשימוש</li>
                </ol>
            </div>
            
            <div class="cta-section">
                <a href="${currentUrl}" class="cta-button">
                    🔑 כניסה למערכת ShellyUrban
                </a>
            </div>
            
            <div class="security-note">
                <strong>🔒 אבטחה ופרטיות:</strong> המערכת שלנו מאובטחת ברמה הגבוהה ביותר. 
                נתוניך מוגנים ולא ישותפו עם גורמים חיצוניים.
            </div>
            
            ${message ? `
            <div class="info-card">
                <h3><span class="icon">💬</span>הודעה אישית</h3>
                <p style="color: #374151; line-height: 1.6;">${message}</p>
            </div>
            ` : ''}
        </div>
        
        <div class="footer">
            <div class="footer-tip">
                <strong>💡 טיפ חשוב:</strong> כדי לוודא שתמיד תקבל עדכונים מהמערכת, 
                הוסף את הכתובת <strong>support@shellyurban.co.il</strong> לרשימת אנשי הקשר שלך.
                <br>אם המייל הזה הגיע לתיקיית הספאם, אנא סמן אותו כ"לא ספאם".
            </div>
            
            <div class="social-links">
                <a href="mailto:support@shellyurban.co.il">📧 support@shellyurban.co.il</a>
                <a href="tel:+972-50-123-4567">📞 050-123-4567</a>
            </div>
            
            <div class="company-footer">
                <strong>ShellyUrban</strong> - פתרונות ניהול פרויקטים חכמים
                <br>© ${new Date().getFullYear()} כל הזכויות שמורות
            </div>
        </div>
    </div>
</body>
</html>`;

            await SendEmail({
                to: normalizedEmail,
                subject: '🏗️ הזמנה למערכת ShellyUrban - הצטרף עכשיו לצוות!',
                body: emailBody,
                from_name: 'ShellyUrban - צוות הניהול'
            });
            
            onSuccess('ההזמנה נשלחה בהצלחה! המשתמש יקבל מייל מעוצב עם הנחיות ברורות לכניסה');
            onClose();
            resetInviteForm();
        } catch (error) {
            console.error('Error inviting user:', error);
            let errorMessage = error.message || 'שגיאה בהזמנת משתמש';
            if (errorMessage.includes('already exists')) {
                errorMessage = 'משתמש עם מייל זה כבר קיים במערכת.';
            }
            onError(errorMessage);
        } finally {
            setIsInviting(false);
        }
    };

    const handleProjectToggle = (projectId, isChecked) => {
        setSelectedPermissions(prev => {
            const newPermissions = { ...prev };
            if (isChecked) {
                const defaultRolePerms = DEFAULT_ROLE_PERMISSIONS[role] || [];
                newPermissions[projectId] = {};
                defaultRolePerms.forEach(perm => {
                    newPermissions[projectId][perm] = true;
                });
            } else {
                delete newPermissions[projectId];
            }
            return newPermissions;
        });
    };

    const handlePermissionChange = (projectId, perms) => {
        setSelectedPermissions(prev => ({
            ...prev,
            [projectId]: perms
        }));
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => {
            if (!open) resetInviteForm();
            onClose();
        }}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center">
                        <Mail className="ml-2 h-6 w-6 text-green-600" />
                        הזמנת משתמש חדש
                    </DialogTitle>
                    <DialogDescription>
                        שלח הזמנה למשתמש חדש להצטרף למערכת
                    </DialogDescription>
                </DialogHeader>
                
                <div className="py-6 space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="invite-email">כתובת אימייל *</Label>
                            <div className="relative">
                                <Input
                                    id="invite-email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="user@example.com"
                                    disabled={emailCheckLoading}
                                />
                                {emailCheckLoading && (
                                     <Loader2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-gray-400" />
                                )}
                            </div>
                            {emailStatus === 'exists_approved' && (
                                <p className="text-sm text-red-600 mt-1">משתמש זה כבר קיים ומאושר.</p>
                            )}
                            {emailStatus === 'exists_unapproved' && (
                                <p className="text-sm text-yellow-600 mt-1">משתמש זה קיים וממתין לאישור. שליחה תאשר אותו עם הפרטים החדשים.</p>
                            )}
                        </div>
                        <div>
                            <Label htmlFor="invite-name">שם מלא *</Label>
                            <Input
                                id="invite-name"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                placeholder="שם פרטי ומשפחה"
                            />
                        </div>
                    </div>

                    <div>
                        <Label htmlFor="invite-role">תפקיד במערכת</Label>
                        <Select 
                            value={role} 
                            onValueChange={setRole}
                        >
                            <SelectTrigger id="invite-role">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {Object.keys(DEFAULT_ROLE_PERMISSIONS).filter(r => r !== 'מנהל_מערכת').map(r => (
                                    <SelectItem key={r} value={r}>
                                        {r.replace(/_/g, ' ')}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div>
                        <h3 className="font-medium mb-3">שיוך פרויקטים</h3>
                        <div className="space-y-3 max-h-[30vh] overflow-y-auto border rounded-lg p-3">
                            {projects.map(project => {
                                const isAssigned = !!selectedPermissions[project.id];
                                return (
                                    <div key={project.id} className="border rounded-lg p-4">
                                        <div className="flex items-center gap-3 mb-3">
                                            <Checkbox
                                                checked={isAssigned}
                                                onCheckedChange={(checked) => handleProjectToggle(project.id, checked)}
                                            />
                                            <Label className="font-medium">{project.name}</Label>
                                        </div>
                                        {isAssigned && (
                                            <PermissionSelector
                                                projectPermissions={selectedPermissions[project.id] || {}}
                                                onChange={(perms) => handlePermissionChange(project.id, perms)}
                                            />
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div>
                        <Label htmlFor="invite-message">הודעה אישית (אופציונלי)</Label>
                        <Textarea
                            id="invite-message"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="הוסף הודעה אישית למשתמש החדש..."
                            rows={3}
                        />
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={isInviting}>
                        ביטול
                    </Button>
                    <Button 
                        onClick={handleInvite} 
                        className="bg-green-600 hover:bg-green-700" 
                        disabled={isInviting || emailStatus === 'exists_approved' || emailCheckLoading || !email || !fullName}
                    >
                        {isInviting ? "שולח..." : "שלח הזמנה"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export default withPermission(UserManagementPage, 'manage_users');
