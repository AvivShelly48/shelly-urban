import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, XCircle, Loader2, Mail, Terminal } from 'lucide-react';
import { emailTest } from '@/api/functions';

export default function TestEmailPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState(null);

    const handleTest = async () => {
        setIsLoading(true);
        setResult(null);
        try {
            const response = await emailTest();
            setResult(response);
        } catch (error) {
            console.error("שגיאה בקריאה לפונקציה:", error);
            setResult({ 
                success: false, 
                message: 'שגיאה בתקשורת עם השרת',
                error: error.message,
                stack: error.stack
            });
        } finally {
            setIsLoading(false);
        }
    };

    // בונוס: הוספת onEnter כפי שהצעת
    useEffect(() => {
        const listener = (e) => {
            if (e.key === 'Enter' && !isLoading) {
                handleTest();
            }
        };
        window.addEventListener('keydown', listener);
        return () => window.removeEventListener('keydown', listener);
    }, [isLoading]); // הוספנו תלות כדי למנוע שליחה כפולה בזמן טעינה

    return (
        <div className="p-4 md:p-8 min-h-screen bg-gray-50 flex items-center justify-center" dir="rtl">
            <Card className="w-full max-w-2xl">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Mail className="h-6 w-6 text-blue-600" />
                        בדיקת מערכת שליחת מיילים
                    </CardTitle>
                    <CardDescription>
                        לחץ על הכפתור כדי לשלוח מייל בדיקה לכתובת המוגדרת במערכת ולוודא שהכל עובד כשורה.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Button onClick={handleTest} disabled={isLoading} className="w-full">
                        {isLoading ? (
                            <>
                                <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                                שולח...
                            </>
                        ) : (
                            "שלח מייל בדיקה"
                        )}
                    </Button>
                </CardContent>
                {result && (
                    <CardFooter>
                        <Alert variant={result.success ? 'default' : 'destructive'} className="w-full">
                            {result.success ? (
                                <CheckCircle className="h-4 w-4" />
                            ) : (
                                <XCircle className="h-4 w-4" />
                            )}
                            <AlertDescription className="space-y-2">
                                <p className="font-bold">{result.message}</p>
                                
                                {(result.details || result.error) && (
                                    <details className="mt-2 cursor-pointer">
                                        <summary className="text-xs text-gray-600 dark:text-gray-400">פרטים טכניים</summary>
                                        <pre className="mt-1 text-xs bg-gray-100 dark:bg-gray-800 p-2 rounded text-gray-700 dark:text-gray-300 dir-ltr text-left">
                                            {JSON.stringify(result.details || { error: result.error, stack: result.stack }, null, 2)}
                                        </pre>
                                    </details>
                                )}
                            </AlertDescription>
                        </Alert>
                    </CardFooter>
                )}
            </Card>
        </div>
    );
}