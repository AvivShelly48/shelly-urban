import React from 'react';
import { ShieldAlert, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function AccessDenied() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
            <Card className="max-w-md w-full">
                <CardHeader className="text-center">
                    <ShieldAlert className="h-16 w-16 text-red-500 mx-auto mb-4" />
                    <CardTitle className="text-2xl font-bold text-red-700">אין גישה</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                    <p className="text-gray-600 mb-6">
                        אין לך הרשאות מתאימות לצפייה בדף זה.
                        אנא פנה למנהל המערכת אם אתה חושב שזו טעות.
                    </p>
                    <Button 
                        onClick={() => navigate(createPageUrl('Dashboard'))}
                        className="w-full"
                    >
                        <Home className="ml-2 h-4 w-4" />
                        חזרה לדף הבית
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}