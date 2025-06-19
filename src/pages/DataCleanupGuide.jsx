import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Trash2, DatabaseBackup, CheckCircle, List, FileSpreadsheet, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function DataCleanupGuidePage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-[calc(100vh-120px)] p-6 bg-gray-50">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
              <Trash2 className="h-7 w-7 text-red-500" />
              מדריך לניקוי נתוני פיתוח והזנת נתוני אמת
            </h1>
            <p className="text-gray-600 mt-1">
              תהליך מובנה לניקוי נתוני הדגמה והכנת המערכת לנתונים אמיתיים
            </p>
          </div>
          <Button 
            variant="outline"
            onClick={() => navigate(createPageUrl('Dashboard'))}
          >
            <ArrowRight className="ml-2 h-4 w-4" />
            חזרה לדשבורד
          </Button>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-xl">תהליך ניקוי נתונים - שלב אחר שלב</CardTitle>
            <CardDescription>
              המדריך הבא יעזור לך לעבור בצורה מסודרת דרך כל השלבים הנדרשים לניקוי נתוני הפיתוח והכנת המערכת לנתוני אמת.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="p-4 rounded-lg border border-amber-200 bg-amber-50">
              <h3 className="text-lg font-semibold text-amber-800 mb-2 flex items-center">
                <DatabaseBackup className="mr-2 h-5 w-5" />
                גיבוי לפני התחלה (אופציונלי)
              </h3>
              <p className="text-amber-700">
                למרות שהפלטפורמה מגבה באופן אוטומטי, מומלץ לייצא גיבוי של הנתונים הקיימים למקרה שתרצה להתייחס אליהם בעתיד:
              </p>
              <ol className="list-decimal list-inside mt-2 space-y-2 text-amber-700">
                <li>היכנס לממשק העבודה (Workspace)</li>
                <li>עבור ללשונית "נתונים" (Data)</li> 
                <li>עבור לכל ישות שיש בה נתונים</li>
                <li>לחץ על "ייצוא" (Export) ובחר בפורמט CSV או Excel</li>
                <li>שמור את הקבצים שייווצרו במיקום בטוח במחשב שלך</li>
              </ol>
            </div>
            
            <div className="border-b border-gray-200 pt-2 pb-6">
              <h3 className="text-lg font-semibold text-gray-700 mb-4">שלב 1: הבנת סדר הניקוי</h3>
              <p className="text-gray-600 mb-3">
                בגלל קשרים בין הישויות, חשוב לנקות את הנתונים בסדר נכון כדי למנוע שגיאות. מחק תמיד מהישויות "העלה" לפני הישויות "השורש".
              </p>
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <p className="font-medium mb-2">סדר מחיקה מומלץ:</p>
                <ol className="list-decimal list-inside space-y-1 text-gray-700">
                  <li>מחיקת נתונים מ-<strong>Defect</strong> (ליקויים)</li>
                  <li>מחיקת נתונים מ-<strong>SitePhoto</strong> (תמונות אתר)</li>
                  <li>מחיקת נתונים מ-<strong>BudgetItem</strong> (פריטי תקציב)</li>
                  <li>מחיקת נתונים מ-<strong>GanttTask</strong> (משימות גאנט)</li>
                  <li>מחיקת נתונים מ-<strong>Order</strong> (הזמנות)</li>
                  <li>מחיקת נתונים מ-<strong>Buyer</strong> (קונים)</li>
                  <li>מחיקת נתונים מ-<strong>Apartment</strong> (דירות)</li>
                  <li>מחיקת נתונים מ-<strong>Agreement</strong> (הסכמים)</li>
                  <li>מחיקת נתונים מ-<strong>ProjectFolder</strong> (תיקיות פרויקט)</li>
                  <li>מחיקת נתונים מ-<strong>DriveLink</strong> (קישורי דרייב)</li>
                  <li>מחיקת נתונים מ-<strong>Contractor</strong> (קבלנים)</li>
                  <li>מחיקת נתונים מ-<strong>ConstructionSite</strong> (אתרי בנייה)</li>
                </ol>
              </div>
            </div>
            
            <div className="border-b border-gray-200 py-6">
              <h3 className="text-lg font-semibold text-gray-700 mb-4">שלב 2: ביצוע המחיקה</h3>
              <div className="space-y-4">
                <div className="bg-white p-4 rounded-lg border border-gray-200">
                  <h4 className="font-medium mb-2">דרך 1: מחיקת נתונים דרך ממשק העבודה</h4>
                  <ol className="list-decimal list-inside space-y-2 text-gray-700">
                    <li>היכנס לממשק העבודה (Workspace)</li>
                    <li>עבור ללשונית "נתונים" (Data)</li>
                    <li>עבור לכל ישות לפי הסדר שהוזכר למעלה</li>
                    <li>סמן את כל הרשומות (בחר את התיבה העליונה בטבלה)</li>
                    <li>לחץ על "מחק" (Delete) ואשר את המחיקה</li>
                    <li>חזור על התהליך עבור כל הישויות לפי הסדר</li>
                  </ol>
                </div>
                
                <div className="bg-white p-4 rounded-lg border border-gray-200">
                  <h4 className="font-medium mb-2">דרך 2: התקנת גרסה חדשה (לא מומלץ אם כבר התחלת לעבוד)</h4>
                  <p className="text-gray-600 mb-2">
                    אפשר לשקול ליצור אפליקציה חדשה לגמרי בפלטפורמה והעתקת הקוד (דפים, ישויות וכו') ללא הנתונים. זו גישה קיצונית יותר שעדיפה רק אם טרם התחלת לעבוד עם נתוני אמת.
                  </p>
                </div>
              </div>
            </div>
            
            <div className="pt-6">
              <h3 className="text-lg font-semibold text-gray-700 mb-4">שלב 3: הזנת נתוני אמת</h3>
              <div className="space-y-4">
                <div className="bg-white p-4 rounded-lg border border-gray-200">
                  <h4 className="font-medium mb-2 flex items-center">
                    <List className="h-5 w-5 mr-2 text-gray-500" />
                    הזנה ידנית
                  </h4>
                  <p className="text-gray-600">
                    השתמש בטפסים ובממשק המשתמש של האפליקציה להזנה ידנית של נתוני אמת (אידאלי לכמות קטנה של נתונים).
                  </p>
                </div>
                
                <div className="bg-white p-4 rounded-lg border border-gray-200">
                  <h4 className="font-medium mb-2 flex items-center">
                    <FileSpreadsheet className="h-5 w-5 mr-2 text-gray-500" />
                    ייבוא מאקסל/CSV (המלצה לכמויות גדולות)
                  </h4>
                  <ol className="list-decimal list-inside space-y-2 text-gray-700">
                    <li>הכן את הנתונים בקובצי אקסל או CSV עם העמודות המתאימות (שמות השדות צריכים להתאים בדיוק לשמות השדות בישות)</li>
                    <li>היכנס לממשק העבודה (Workspace)</li>
                    <li>עבור ללשונית "נתונים" (Data)</li>
                    <li>עבור לישות המתאימה</li>
                    <li>לחץ על "ייבוא" (Import)</li>
                    <li>העלה את הקובץ והשלם את תהליך הייבוא לפי ההנחיות על המסך</li>
                    <li><strong>חשוב:</strong> עקוב אחר הסדר ההפוך ממה שביצעת במחיקה. התחל מישויות "שורש" והמשך לישויות "עלה"</li>
                  </ol>
                  <p className="text-gray-600 mt-3">
                    למשל: התחל מהזנת אתרי בניה וקבלנים, ורק אז המשך להסכמים, דירות וכד'
                  </p>
                </div>

                <div className="mt-6 p-4 rounded-lg border border-green-200 bg-green-50">
                  <h3 className="text-lg font-semibold text-green-800 mb-2 flex items-center">
                    <CheckCircle className="mr-2 h-5 w-5" />
                    בדיקות לאחר הזנה
                  </h3>
                  <ul className="list-disc list-inside space-y-2 text-green-700">
                    <li>ודא שכל הקשרים בין הישויות תקינים (למשל: הסכמים מקושרים לקבלנים הנכונים)</li>
                    <li>בדוק את הנתונים בכל הדפים העיקריים באפליקציה</li>
                    <li>בדוק פונקציונליות מרכזית כמו יצירת הסכם חדש, עדכון פרטי קבלן וכד'</li>
                    <li>ודא שהמספרים והסכומים מוצגים כראוי בדוחות ובתצוגות הסיכום</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="text-lg text-gray-700">צריך עזרה נוספת?</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">
              תהליך ניקוי והזנה מחדש של נתונים הוא משמעותי. אם נתקלת בבעיות או שיש לך שאלות, תוכל לפנות לתמיכה של base44 באמצעות כפתור המשוב שבתפריט.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}