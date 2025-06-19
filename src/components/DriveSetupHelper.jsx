import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { 
  ExternalLink, 
  FolderOpen, 
  Copy, 
  CheckCircle2, 
  AlertTriangle,
  Info,
  Settings
} from 'lucide-react';
import { Apartment } from '@/api/entities';

export default function DriveSetupHelper({ apartment, onUpdate }) {
  const [isEditing, setIsEditing] = useState(false);
  const [driveUrl, setDriveUrl] = useState(apartment?.drive_folder_url || '');
  const [defectsUrl, setDefectsUrl] = useState(apartment?.defects_drive_folder_url || '');
  const [isUpdating, setIsUpdating] = useState(false);

  const handleSave = async () => {
    setIsUpdating(true);
    try {
      await Apartment.update(apartment.id, {
        drive_folder_url: driveUrl,
        defects_drive_folder_url: defectsUrl
      });
      
      if (onUpdate) onUpdate();
      setIsEditing(false);
      alert('קישורי Drive עודכנו בהצלחה!');
      
    } catch (error) {
      console.error('שגיאה בעדכון קישורי Drive:', error);
      alert('שגיאה בעדכון הקישורים');
    } finally {
      setIsUpdating(false);
    }
  };

  const generateSuggestedStructure = () => {
    const projectName = "שם_הפרויקט"; // This should come from actual project data
    const buildingApt = `בניין_${apartment.building_number}_קומה_${apartment.floor}_דירה_${apartment.apartment_number}`;
    
    return `מבנה תיקיות מומלץ ב-Google Drive:

📁 פרויקטים/
  📁 ${projectName}/
    📁 דירות/
      📁 ${buildingApt}/
        📁 מסמכים/
        📁 תוכניות/
        📁 ליקויים/
        📁 תמונות_התקדמות/
        📁 מסירה/`;
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('הועתק ללוח!');
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FolderOpen className="h-5 w-5" />
          חיבור Google Drive
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        
        {/* Current Status */}
        <div className="flex flex-wrap gap-2">
          <Badge variant={apartment?.drive_folder_url ? "default" : "secondary"}>
            {apartment?.drive_folder_url ? "תיקייה ראשית מחוברת" : "תיקייה ראשית לא מחוברת"}
          </Badge>
          <Badge variant={apartment?.defects_drive_folder_url ? "default" : "secondary"}>
            {apartment?.defects_drive_folder_url ? "תיקיית ליקויים מחוברת" : "תיקיית ליקויים לא מחוברת"}
          </Badge>
        </div>

        {/* Drive Links */}
        {apartment?.drive_folder_url && (
          <Button 
            variant="outline" 
            className="w-full" 
            onClick={() => window.open(apartment.drive_folder_url, '_blank')}
          >
            <ExternalLink className="ml-2 h-4 w-4" />
            פתח תיקיית הדירה ב-Drive
          </Button>
        )}

        {apartment?.defects_drive_folder_url && (
          <Button 
            variant="outline" 
            className="w-full" 
            onClick={() => window.open(apartment.defects_drive_folder_url, '_blank')}
          >
            <ExternalLink className="ml-2 h-4 w-4" />
            פתח תיקיית ליקויים ב-Drive
          </Button>
        )}

        {/* Setup/Edit Section */}
        {isEditing ? (
          <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
            <div>
              <Label htmlFor="main-drive-url">קישור לתיקייה הראשית של הדירה</Label>
              <Input
                id="main-drive-url"
                value={driveUrl}
                onChange={(e) => setDriveUrl(e.target.value)}
                placeholder="https://drive.google.com/drive/folders/..."
                className="mt-1"
              />
            </div>
            
            <div>
              <Label htmlFor="defects-drive-url">קישור לתיקיית ליקויים</Label>
              <Input
                id="defects-drive-url"
                value={defectsUrl}
                onChange={(e) => setDefectsUrl(e.target.value)}
                placeholder="https://drive.google.com/drive/folders/..."
                className="mt-1"
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSave} disabled={isUpdating} className="flex-1">
                {isUpdating ? "שומר..." : "שמור קישורים"}
              </Button>
              <Button variant="outline" onClick={() => setIsEditing(false)} disabled={isUpdating}>
                ביטול
              </Button>
            </div>
          </div>
        ) : (
          <Button 
            variant="outline" 
            onClick={() => setIsEditing(true)}
            className="w-full"
          >
            <Settings className="ml-2 h-4 w-4" />
            {apartment?.drive_folder_url ? "עדכן קישורי Drive" : "הגדר קישורי Drive"}
          </Button>
        )}

        {/* Instructions */}
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            <strong>הוראות הגדרה:</strong>
            <ol className="list-decimal list-inside mt-2 space-y-1 text-sm">
              <li>צור את מבנה התיקיות ב-Google Drive שלך</li>
              <li>העתק את הקישורים לתיקיות הרלוונטיות</li>
              <li>הדבק אותם בשדות למעלה</li>
              <li>שמור את השינויים</li>
            </ol>
          </AlertDescription>
        </Alert>

        {/* Suggested Structure */}
        <Card className="bg-blue-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">מבנה תיקיות מומלץ</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="text-xs bg-white p-3 rounded border overflow-x-auto">
              {generateSuggestedStructure()}
            </pre>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => copyToClipboard(generateSuggestedStructure())}
              className="mt-2"
            >
              <Copy className="ml-2 h-3 w-3" />
              העתק מבנה
            </Button>
          </CardContent>
        </Card>

      </CardContent>
    </Card>
  );
}