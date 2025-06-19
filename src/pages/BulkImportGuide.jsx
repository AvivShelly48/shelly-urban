
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { UploadCloud, FileSpreadsheet, ListChecks, Info, ArrowRight, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
// ייבוא פונקציית הייבוא המשופרת מהקומפוננטה החדשה
import { importContractorsWithDuplicateCheck } from '@/components/contractors/contractors-importer';

const contractorExampleData = [
  {
    company_name: "א.ב. בנייה בע\"מ",
    contact_person: "אברהם כהן",
    phone: "0501234567",
    email: "abraham@ab-construction.co.il",
    specialization: "בנייה כללית",
    company_type: "קבלן",
    business_id_number: "515123456",
    address: "רחוב היצירה 15, רעננה",
    notes: "קבלן ותיק עם ניסיון של 20 שנה",
    status: "active"
  },
  {
    company_name: "חשמל ישיר בע\"מ",
    contact_person: "יוסי לוי",
    phone: "0523456789",
    email: "yossi@directelectric.co.il",
    specialization: "חשמל",
    company_type: "ספק",
    business_id_number: "514789123",
    address: "רחוב המלאכה 8, חולון",
    notes: "התמחות במערכות חשמל חכמות",
    status: "active"
  }
];

// נמחק את ההגדרות הקודמות של הפונקציות האלו כאן
// והן ייובאו מהקובץ החיצוני

export default function BulkImportGuidePage() {
  const navigate = useNavigate();

  // פונקציה לפתיחת דיאלוג להתקנת ספריית xlsx
  const showXLSXInstallGuide = () => {
    // כאן יופעל דיאלוג עם הוראות התקנה
    alert(`להפעלת ייצוא לקובץ Excel (XLSX):

1. גש לכרטיסיית Workspace
2. לחץ על "Settings" (הגדרות)
3. בחר "Integrations" (אינטגרציות)
4. הוסף את הספרייה "SheetJS" בתיבת "NPM Packages"
5. לחץ על "Save" (שמור)

לאחר ההתקנה, רענן את הדף וייצוא לקובץ Excel יעבוד אוטומטית.`);
  };

  return (
    <div className="min-h-[calc(100vh-120px)] p-6 bg-gray-50">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold flex items-center">
            <UploadCloud className="ml-3 h-7 w-7 text-green-600" />
            מדריך לייבוא וייצוא נתונים
          </h1>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => navigate(createPageUrl('Dashboard'))}
            >
              <ArrowRight className="ml-2 h-4 w-4" />
              חזרה לדשבורד
            </Button>
            <Button
              variant="outline"
              onClick={showXLSXInstallGuide}
            >
              <FileSpreadsheet className="ml-2 h-4 w-4" />
              התקנת תמיכה ב-Excel
            </Button>
          </div>
        </div>

        <Card className="mb-6">
          <CardHeader className="pb-3">
            <CardTitle>כיצד לייבא נתונים מאקסל (או CSV)?</CardTitle>
            <CardDescription>
              פלטפורמת base44 מאפשרת ייבוא נתונים מרוכז לישויות שלך דרך ממשק העבודה (workspace).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200 flex items-start mb-6">
              <Info className="h-5 w-5 text-blue-500 ml-3 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-blue-800 mb-1">חשוב לדעת לפני שמתחילים:</p>
                <ul className="list-disc list-inside text-blue-700 text-sm space-y-1">
                  <li>הייבוא מתבצע עבור כל ישות (Entity) בנפרד.</li>
                  <li>יש לוודא שקובץ האקסל/CSV שלך מאורגן נכון: השורה הראשונה צריכה להכיל את שמות העמודות (שמות השדות בישות), ושאר השורות את הנתונים.</li>
                  <li>שמות העמודות בקובץ צריכים להיות זהים (case-sensitive) לשמות השדות כפי שהם מוגדרים בסכמה של הישות ב-base44.</li>
                  <li>לשדות מסוג "בחירה מרובה" (enum) או "תאריך", יש לוודא שהפורמט בקובץ תואם למה שהמערכת מצפה.</li>
                </ul>
              </div>
            </div>

            <h3 className="text-lg font-semibold mb-3 text-gray-700">שלבים לייבוא נתונים:</h3>
            <div className="space-y-4">
              <div className="flex items-start p-3 border rounded-md bg-white">
                <div className="flex-shrink-0 bg-gray-100 text-gray-600 rounded-full h-8 w-8 flex items-center justify-center font-bold ml-3">1</div>
                <div>
                  <h4 className="font-medium">גישה לממשק העבודה (Workspace)</h4>
                  <p className="text-sm text-gray-600">
                    לחץ על אייקון "ממשק עבודה" (בדרך כלל נראה כמו תיק עבודות או גלגל שיניים) בסרגל הצד השמאלי במערכת base44 הראשית.
                  </p>
                </div>
              </div>

              <div className="flex items-start p-3 border rounded-md bg-white">
                <div className="flex-shrink-0 bg-gray-100 text-gray-600 rounded-full h-8 w-8 flex items-center justify-center font-bold ml-3">2</div>
                <div>
                  <h4 className="font-medium">בחירת "נתונים" (Data)</h4>
                  <p className="text-sm text-gray-600">
                    בתוך ממשק העבודה, נווט לקטגוריית "נתונים" (Data) בתפריט.
                  </p>
                </div>
              </div>

              <div className="flex items-start p-3 border rounded-md bg-white">
                <div className="flex-shrink-0 bg-gray-100 text-gray-600 rounded-full h-8 w-8 flex items-center justify-center font-bold ml-3">3</div>
                <div>
                  <h4 className="font-medium">בחירת הישות (Entity)</h4>
                  <p className="text-sm text-gray-600">
                    בחר את הישות שאליה ברצונך לייבא את הנתונים (למשל: Contractors, Agreements, וכו').
                  </p>
                </div>
              </div>

              <div className="flex items-start p-3 border rounded-md bg-white">
                <div className="flex-shrink-0 bg-gray-100 text-gray-600 rounded-full h-8 w-8 flex items-center justify-center font-bold ml-3">4</div>
                <div>
                  <h4 className="font-medium">פעולת "ייבוא" (Import)</h4>
                  <p className="text-sm text-gray-600">
                    חפש כפתור או אפשרות "ייבוא" (Import), לרוב מיוצג על ידי אייקון של העלאת קובץ או טבלה.
                  </p>
                </div>
              </div>

              <div className="flex items-start p-3 border rounded-md bg-white">
                <div className="flex-shrink-0 bg-gray-100 text-gray-600 rounded-full h-8 w-8 flex items-center justify-center font-bold ml-3">5</div>
                <div>
                  <h4 className="font-medium">העלאת הקובץ</h4>
                  <p className="text-sm text-gray-600">
                    העלה את קובץ ה-CSV או האקסל (בדרך כלל נתמך XLSX) שהכנת. המערכת תנסה למפות את העמודות לשדות הישות.
                  </p>
                </div>
              </div>

              <div className="flex items-start p-3 border rounded-md bg-white">
                <div className="flex-shrink-0 bg-gray-100 text-gray-600 rounded-full h-8 w-8 flex items-center justify-center font-bold ml-3">6</div>
                <div>
                  <h4 className="font-medium">מיפוי שדות (אם נדרש) ובדיקה</h4>
                  <p className="text-sm text-gray-600">
                    ודא שהשדות מהקובץ מופו כראוי לשדות הישות. ייתכן שתראה תצוגה מקדימה. אם יש שגיאות, תקן אותן בקובץ המקורי ונסה שוב.
                  </p>
                </div>
              </div>

              <div className="flex items-start p-3 border rounded-md bg-white">
                <div className="flex-shrink-0 bg-gray-100 text-gray-600 rounded-full h-8 w-8 flex items-center justify-center font-bold ml-3">7</div>
                <div>
                  <h4 className="font-medium">אישור הייבוא</h4>
                  <p className="text-sm text-gray-600">
                    לאחר שהכל נראה תקין, אשר את הייבוא. הנתונים יתווספו לישות.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <div className="flex items-start">
                <AlertTriangle className="h-5 w-5 text-yellow-500 ml-3 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-yellow-800 mb-1">לגבי "פריטים" ספציפיים:</p>
                  <p className="text-yellow-700 text-sm">
                    אם אתה מתכוון לייבא רשימת "פריטים" (למשל, מוצרים להזמנה, חומרי בניין וכו'), חשוב לוודא שקיימת ישות (Entity) מתאימה במערכת שמגדירה את מבנה הנתונים של פריט כזה (לדוגמה: שם פריט, קטגוריה, יחידת מידה, מחיר וכו').
                    <br />
                    אם אין ישות כזו, אשמח לעזור לך ליצור אחת.
                  </p>
                </div>
              </div>
            </div>

          </CardContent>
        </Card>

        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="text-xl">דוגמה למבנה קובץ אקסל - קבלנים</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse border border-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="border border-gray-200 p-2 text-right">company_name</th>
                    <th className="border border-gray-200 p-2 text-right">contact_person</th>
                    <th className="border border-gray-200 p-2 text-right">phone</th>
                    <th className="border border-gray-200 p-2 text-right">email</th>
                    <th className="border border-gray-200 p-2 text-right">specialization</th>
                    <th className="border border-gray-200 p-2 text-right">company_type</th>
                    <th className="border border-gray-200 p-2 text-right">business_id_number</th>
                    <th className="border border-gray-200 p-2 text-right">address</th>
                    <th className="border border-gray-200 p-2 text-right">notes</th>
                    <th className="border border-gray-200 p-2 text-right">status</th>
                  </tr>
                </thead>
                <tbody>
                  {contractorExampleData.map((contractor, index) => (
                    <tr key={index}>
                      <td className="border border-gray-200 p-2">{contractor.company_name}</td>
                      <td className="border border-gray-200 p-2">{contractor.contact_person}</td>
                      <td className="border border-gray-200 p-2">{contractor.phone}</td>
                      <td className="border border-gray-200 p-2">{contractor.email}</td>
                      <td className="border border-gray-200 p-2">{contractor.specialization}</td>
                      <td className="border border-gray-200 p-2">{contractor.company_type}</td>
                      <td className="border border-gray-200 p-2">{contractor.business_id_number}</td>
                      <td className="border border-gray-200 p-2">{contractor.address}</td>
                      <td className="border border-gray-200 p-2">{contractor.notes}</td>
                      <td className="border border-gray-200 p-2">{contractor.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 space-y-4">
              <h3 className="font-semibold">הנחיות חשובות:</h3>
              <ul className="list-disc list-inside space-y-2 text-gray-700">
                <li>שמות העמודות חייבים להיות בדיוק כפי שמוצג למעלה (באנגלית)</li>
                <li>שדות חובה: company_name, contact_person, phone, email, specialization, company_type</li>
                <li>שדה company_type יכול להיות 'קבלן', 'ספק' או 'שניהם'</li>
                <li>שדה status יכול להיות אחד מהערכים: active, inactive, pending_approval</li>
                <li>מספר טלפון: יש להזין ללא מקפים או רווחים</li>
                <li>כתובת אימייל: חייבת להיות בפורמט תקין</li>
                <li>אם אתה משתמש באקסל, בסיום העריכה שמור את הקובץ בפורמט CSV</li>
              </ul>

              <div className="bg-amber-50 p-4 rounded-lg border border-amber-200 mt-4">
                <h4 className="font-semibold text-amber-800 mb-2">טיפ!</h4>
                <p className="text-amber-700">
                  מומלץ להתחיל עם מספר קטן של רשומות (2-3 קבלנים) ולוודא שהייבוא עובד כראוי לפני הוספת כל הנתונים.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mt-8">
          <CardContent>
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <h4 className="font-medium mb-2 flex items-center">
                <FileSpreadsheet className="h-5 w-5 mr-2 text-gray-500" />
                ייבוא מאקסל/CSV עם בדיקת כפילויות
              </h4>
              <ol className="list-decimal list-inside space-y-2 text-gray-700">
                <li>הכן את הנתונים בקובצי אקסל או CSV עם העמודות המתאימות</li>
                <li>ודא שהנתונים תקינים ושאין שורות כפולות</li>
                <li>המערכת תבדוק כפילויות לפי:
                  <ul className="list-disc list-inside ml-6 mt-1 text-gray-600">
                    <li>מספר ח.פ./עוסק מורשה (אם קיים)</li>
                    <li>שם חברה זהה</li>
                    <li>כתובת אימייל זהה</li>
                  </ul>
                </li>
                <li>קבלנים שכבר קיימים במערכת ידלגו בתהליך הייבוא</li>
                <li>בסיום הייבוא תקבל דוח עם פירוט הקבלנים שיובאו והקבלנים שדולגו</li>
              </ol>

              <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h5 className="font-semibold text-blue-800 mb-2">חשוב לדעת!</h5>
                <ul className="list-disc list-inside text-blue-700">
                  <li>קבלנים שכבר קיימים במערכת לא ייווצרו שוב</li>
                  <li>הבדיקה היא לפי מספר עוסק, שם חברה זהה או אימייל זהה</li>
                  <li>אם ברצונך לעדכן נתונים של קבלן קיים, יש לעשות זאת דרך עמוד עריכת הקבלן</li>
                  <li>מומלץ לגבות את הנתונים הקיימים לפני ייבוא כמות גדולה של נתונים</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
