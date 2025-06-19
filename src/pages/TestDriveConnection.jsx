import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { testGoogleDrive } from '@/api/functions/testGoogleDrive';
import { CheckCircle, XCircle, Loader2, TestTube } from 'lucide-react';

export default function TestDriveConnection() {
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState(null);

    const runTest = async () => {
        setIsLoading(true);
        setResult(null);
        
        try {
            console.log('Starting Google Drive test...');
            const response = await testGoogleDrive({});
            console.log('Test response:', response);
            
            if (response.data) {
                setResult({
                    success: response.data.success,
                    data: response.data
                });
            } else {
                setResult({
                    success: false,
                    error: 'No response data received'
                });
            }
        } catch (error) {
            console.error('Test error:', error);
            setResult({
                success: false,
                error: error.message
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen p-6 bg-gray-50">
            <div className="max-w-4xl mx-auto">
                <Card className="mb-6">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <TestTube className="h-6 w-6 text-blue-600" />
                            בדיקת חיבור Google Drive
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-gray-600 mb-4">
                            בדיקה זו תבדוק אם החיבור ל-Google Drive עובד תקין עם ה-Service Account שהגדרת.
                        </p>
                        
                        <Button 
                            onClick={runTest} 
                            disabled={isLoading}
                            className="bg-blue-600 hover:bg-blue-700"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                                    בודק חיבור...
                                </>
                            ) : (
                                'בדוק חיבור Google Drive'
                            )}
                        </Button>
                    </CardContent>
                </Card>

                {result && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                {result.success ? (
                                    <CheckCircle className="h-6 w-6 text-green-600" />
                                ) : (
                                    <XCircle className="h-6 w-6 text-red-600" />
                                )}
                                תוצאות הבדיקה
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {result.success ? (
                                <div className="space-y-4">
                                    <Badge className="bg-green-100 text-green-700">
                                        החיבור ל-Google Drive הצליח!
                                    </Badge>
                                    
                                    <div>
                                        <h4 className="font-medium mb-2">פרטי המשתמש:</h4>
                                        <p className="text-sm text-gray-600">
                                            {result.data.userEmail}
                                        </p>
                                    </div>

                                    <div>
                                        <h4 className="font-medium mb-2">קבצים ב-Drive:</h4>
                                        <div className="space-y-1">
                                            {result.data.driveFiles?.map((file, index) => (
                                                <div key={index} className="text-sm text-gray-600">
                                                    📁 {file.name} ({file.mimeType?.includes('folder') ? 'תיקייה' : 'קובץ'})
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {result.data.testFolder && (
                                        <div>
                                            <h4 className="font-medium mb-2">תיקיית בדיקה שנוצרה:</h4>
                                            <p className="text-sm text-gray-600">
                                                שם: {result.data.testFolder.name}
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                ID: {result.data.testFolder.id}
                                            </p>
                                            {result.data.testFolder.link && (
                                                <a 
                                                    href={result.data.testFolder.link} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer"
                                                    className="text-blue-600 hover:underline text-sm"
                                                >
                                                    פתח ב-Google Drive
                                                </a>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <Badge className="bg-red-100 text-red-700">
                                        החיבור נכשל
                                    </Badge>
                                    
                                    <div>
                                        <h4 className="font-medium mb-2 text-red-700">שגיאה:</h4>
                                        <p className="text-sm text-red-600 bg-red-50 p-3 rounded">
                                            {result.error || result.data?.error || 'שגיאה לא ידועה'}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}