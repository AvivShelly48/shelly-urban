import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UserCheck, Clock, RefreshCw, LogOut } from 'lucide-react';
import { checkUserInvitation } from '@/api/functions/checkUserInvitation';

export default function WelcomeNewUserPage() {
    const [currentUser, setCurrentUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isChecking, setIsChecking] = useState(false);
    const navigate = useNavigate();

    const loadUser = async () => {
        try {
            const user = await User.me();
            setCurrentUser(user);
            
            // אם המשתמש כבר אושר, הפנה אותו לדשבורד
            if (user.is_approved) {
                navigate(createPageUrl('Dashboard'));
                return;
            }
            
            // בדוק אם יש הזמנה ממתינה
            await checkInvitation();
            
        } catch (error) {
            console.error('Error loading user:', error);
            navigate(createPageUrl('Projects'));
        } finally {
            setIsLoading(false);
        }
    };

    const checkInvitation = async () => {
        setIsChecking(true);
        try {
            const response = await checkUserInvitation();
            
            if (response.data.success && response.data.approved) {
                // המשתמש אושר אוטומטית, הפנה לדשבורד
                navigate(createPageUrl('Dashboard'));
                return;
            }
        } catch (error) {
            console.error('Error checking invitation:', error);
        } finally {
            setIsChecking(false);
        }
    };

    useEffect(() => {
        loadUser();
    }, [navigate]);

    const handleRefresh = async () => {
        await loadUser();
    };

    const handleLogout = async () => {
        await User.logout();
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-screen bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4" dir="rtl">
            <Card className="w-full max-w-md shadow-lg">
                <CardHeader className="text-center pb-4">
                    <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                        <UserCheck className="h-8 w-8 text-blue-600" />
                    </div>
                    <CardTitle className="text-2xl font-bold text-gray-800">
                        ברוך הבא!
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="text-center space-y-4">
                        <div className="bg-blue-50 p-4 rounded-lg">
                            <p className="text-lg font-medium text-blue-800">
                                שלום, {currentUser?.full_name || currentUser?.email}
                            </p>
                        </div>
                        
                        <div className="space-y-3 text-gray-700">
                            <p className="text-sm">
                                ברוך הבא למערכת ניהול הפרויקטים של ShellyUrban!
                            </p>
                            
                            <div className="bg-orange-50 border border-orange-200 p-3 rounded-lg">
                                <div className="flex items-center gap-2 mb-2">
                                    <Clock className="h-4 w-4 text-orange-600" />
                                    <span className="font-medium text-orange-800">ממתין לאישור</span>
                                </div>
                                <p className="text-sm text-orange-700">
                                    חשבונך נוצר בהצלחה וממתין לאישור מנהל המערכת.
                                    תקבל הודעה כשהחשבון יאושר.
                                </p>
                            </div>
                            
                            <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg">
                                <p className="text-xs text-blue-800">
                                    💡 <strong>טיפ:</strong> אם העניין דחוף, פנה ישירות למנהל המערכת.
                                </p>
                            </div>
                        </div>
                    </div>
                    
                    <div className="flex flex-col gap-3 pt-4">
                        <Button 
                            onClick={handleRefresh} 
                            disabled={isChecking}
                            className="w-full"
                        >
                            {isChecking ? (
                                <>
                                    <RefreshCw className="ml-2 h-4 w-4 animate-spin" />
                                    בודק...
                                </>
                            ) : (
                                <>
                                    <RefreshCw className="ml-2 h-4 w-4" />
                                    בדוק שוב
                                </>
                            )}
                        </Button>
                        
                        <Button 
                            variant="outline" 
                            onClick={handleLogout} 
                            className="w-full"
                        >
                            <LogOut className="ml-2 h-4 w-4" />
                            התנתק
                        </Button>
                    </div>
                </CardContent>
            </Card>
            
            <div className="mt-8 text-center">
                <p className="text-xs text-gray-500">
                    ShellyUrban &copy; {new Date().getFullYear()}
                </p>
            </div>
        </div>
    );
}