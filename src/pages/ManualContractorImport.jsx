import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Contractor } from '@/api/entities';
import { UploadCloud, AlertTriangle, AlertCircle, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function ManualContractorImport() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [existingContractors, setExistingContractors] = useState([]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError(null);
    }
  };

  const processFile = async () => {
    if (!file) {
      setError("אנא בחר קובץ תחילה");
      return;
    }

    setIsProcessing(true);
    setProgress(10);
    setError(null);
    setResults(null);

    try {
      // קריאת הקובץ
      const fileContent = await readFileContent(file);
      setProgress(30);

      // המרה לאובייקטים
      const { contractors, errorLines } = parseCSV(fileContent);
      if (contractors.length === 0) {
        throw new Error("לא ניתן לפענח נתונים מהקובץ. ודא שהקובץ בפורמט CSV תקין.");
      }
      setProgress(50);

      // קבלת קבלנים קיימים מהמערכת
      const existing = await Contractor.list();
      setExistingContractors(existing);
      setProgress(70);

      // בדיקת כפילויות וייבוא
      const importResults = await importContractors(contractors, existing);
      setProgress(100);
      setResults(importResults);

      // אם יש שורות שגיאה
      if (errorLines.length > 0) {
        setError(`${errorLines.length} שורות לא עובדו בגלל תבנית לא תקינה.`);
      }
    } catch (err) {
      console.error("שגיאה בתהליך הייבוא:", err);
      setError(err.message || "אירעה שגיאה בתהליך הייבוא");
      setProgress(0);
    } finally {
      setIsProcessing(false);
    }
  };

  const readFileContent = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => resolve(event.target.result);
      reader.onerror = (error) => reject(error);
      reader.readAsText(file, 'UTF-8');
    });
  };

  const parseCSV = (content) => {
    const lines = content.split(/\r\n|\n/);
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    
    const contractors = [];
    const errorLines = [];
    
    // עבור כל שורה (מהשורה השנייה)
    for (let i = 1; i < lines.length; i++) {
      if (lines[i].trim() === '') continue;
      
      try {
        // פיצול השורה לערכים
        const values = parseCSVLine(lines[i]);
        
        if (values.length !== headers.length) {
          console.warn(`שורה ${i+1}: מספר עמודות לא תואם לכותרות`, values);
          errorLines.push(i);
          continue;
        }
        
        // יצירת אובייקט קבלן
        const contractor = {};
        headers.forEach((header, index) => {
          // ניקוי ערכי ה-NULL טקסטואליים
          let value = values[index];
          if (value && value.toUpperCase() === 'NULL') value = '';
          
          contractor[header] = value;
        });
        
        // ודא שיש את שדות החובה
        if (contractor.company_name) {
          contractors.push(contractor);
        } else {
          errorLines.push(i);
        }
      } catch (error) {
        console.error(`שגיאה בפענוח שורה ${i+1}:`, error);
        errorLines.push(i);
      }
    }
    
    return { contractors, errorLines };
  };

  // פונקציה לפיצול שורת CSV תוך התחשבות במרכאות
  const parseCSVLine = (line) => {
    const result = [];
    let inQuotes = false;
    let currentValue = '';
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(currentValue.trim().replace(/^"(.*)"$/, '$1'));
        currentValue = '';
      } else {
        currentValue += char;
      }
    }
    
    // הוספת הערך האחרון
    result.push(currentValue.trim().replace(/^"(.*)"$/, '$1'));
    return result;
  };

  const importContractors = async (contractors, existingContractors) => {
    const results = {
      total: contractors.length,
      imported: 0,
      duplicates: 0,
      duplicateList: [],
      importedList: []
    };

    // יצירת מפה של קבלנים קיימים לפי מזהה ייחודי
    const existingBusinessIds = new Set();
    const existingCompanyNames = new Set();
    
    existingContractors.forEach(contractor => {
      if (contractor.business_id_number) {
        existingBusinessIds.add(contractor.business_id_number.toLowerCase().trim());
      }
      if (contractor.company_name) {
        existingCompanyNames.add(contractor.company_name.toLowerCase().trim());
      }
    });

    // ייבוא הקבלנים
    for (let contractor of contractors) {
      const businessId = contractor.business_id_number ? contractor.business_id_number.toLowerCase().trim() : '';
      const companyName = contractor.company_name ? contractor.company_name.toLowerCase().trim() : '';
      
      // בדיקת כפילות
      if (businessId && existingBusinessIds.has(businessId)) {
        results.duplicates++;
        results.duplicateList.push({...contractor, reason: 'מספר עוסק/ח.פ כפול'});
        continue;
      }
      
      if (companyName && existingCompanyNames.has(companyName)) {
        results.duplicates++;
        results.duplicateList.push({...contractor, reason: 'שם חברה כפול'});
        continue;
      }
      
      // ייבוא הקבלן
      try {
        // נרמול קצת את השדות החשובים
        if (contractor.status) {
          contractor.status = contractor.status.toLowerCase().trim();
          // אם הערך אינו אחד מהערכים המותרים, נשים את ברירת המחדל
          if (!['active', 'inactive', 'pending_approval'].includes(contractor.status)) {
            contractor.status = 'active';
          }
        } else {
          contractor.status = 'active';
        }
        
        const newContractor = await Contractor.create(contractor);
        results.imported++;
        results.importedList.push(newContractor);
        
        // עדכון מפת הכפילויות
        if (businessId) existingBusinessIds.add(businessId);
        if (companyName) existingCompanyNames.add(companyName);
        
      } catch (err) {
        console.error("שגיאה בייבוא קבלן:", contractor, err);
        // נספור אותו כחלק מהכפילויות אבל עם סיבה אחרת
        results.duplicates++;
        results.duplicateList.push({...contractor, reason: `שגיאה: ${err.message || 'שגיאת ייבוא'}`});
      }
    }
    
    return results;
  };

  return (
    <div className="min-h-[calc(100vh-120px)] p-6 bg-gray-50">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <UploadCloud className="h-6 w-6 text-blue-600" />
            ייבוא קבלנים ידני
          </h1>
          <Button 
            variant="outline"
            onClick={() => navigate(createPageUrl('Contractors'))}
          >
            חזרה לרשימת הקבלנים
          </Button>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>העלאת קובץ CSV</CardTitle>
            <CardDescription>
              העלה קובץ CSV המכיל נתוני קבלנים בפורמט המתאים.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col items-center p-6 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
              <UploadCloud className="h-10 w-10 text-gray-400 mb-4" />
              <p className="text-gray-700 mb-4">גרור לכאן קובץ CSV או לחץ לבחירת קובץ</p>
              <input
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                className="mb-4"
                id="csv-file-input"
              />
              <p className="text-sm text-gray-500">
                הקובץ חייב להיות בפורמט CSV עם קידוד UTF-8 ועם כותרות תואמות לשדות של הישות.
              </p>
            </div>

            {file && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-md flex items-center">
                <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                <span>נבחר הקובץ: {file.name} ({Math.round(file.size / 1024)} KB)</span>
              </div>
            )}

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>שגיאה בתהליך הייבוא</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button variant="outline" onClick={() => setFile(null)} disabled={isProcessing || !file}>
              נקה
            </Button>
            <Button onClick={processFile} disabled={isProcessing || !file}>
              {isProcessing ? 'מעבד...' : 'התחל ייבוא'}
            </Button>
          </CardFooter>
        </Card>

        {isProcessing && (
          <Card className="mb-6">
            <CardContent className="pt-6">
              <p className="mb-2 text-center text-gray-700">מעבד נתונים...</p>
              <Progress value={progress} className="mb-2" />
              <p className="text-center text-sm text-gray-500">{progress}%</p>
            </CardContent>
          </Card>
        )}

        {results && (
          <Card>
            <CardHeader>
              <CardTitle>תוצאות הייבוא</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between bg-gray-100 p-4 rounded-lg">
                <div className="text-center">
                  <p className="text-lg font-bold">{results.total}</p>
                  <p className="text-sm text-gray-600">סה"כ רשומות</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold text-green-600">{results.imported}</p>
                  <p className="text-sm text-gray-600">יובאו בהצלחה</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold text-orange-600">{results.duplicates}</p>
                  <p className="text-sm text-gray-600">זוהו ככפילויות</p>
                </div>
              </div>

              {results.duplicates > 0 && (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>כפילויות שלא יובאו</AlertTitle>
                  <AlertDescription>
                    <p className="mb-2">{results.duplicates} רשומות לא יובאו למערכת עקב זיהוי ככפילויות.</p>
                    <details>
                      <summary className="cursor-pointer text-blue-600">פרטים נוספים</summary>
                      <ul className="mt-2">
                        {results.duplicateList.slice(0, 10).map((item, i) => (
                          <li key={i} className="text-sm border-b border-gray-200 py-1">
                            {item.company_name} - {item.reason}
                          </li>
                        ))}
                        {results.duplicateList.length > 10 && (
                          <li className="text-sm text-gray-500 italic">
                            + {results.duplicateList.length - 10} רשומות נוספות...
                          </li>
                        )}
                      </ul>
                    </details>
                  </AlertDescription>
                </Alert>
              )}

              {results.imported > 0 && (
                <Alert className="bg-green-50 border-green-200">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <AlertTitle className="text-green-700">ייבוא הושלם בהצלחה</AlertTitle>
                  <AlertDescription className="text-green-600">
                    {results.imported} רשומות יובאו בהצלחה למסד הנתונים.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
            <CardFooter className="flex justify-center">
              <Button 
                onClick={() => navigate(createPageUrl('Contractors'))} 
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                חזרה לרשימת הקבלנים
              </Button>
            </CardFooter>
          </Card>
        )}
      </div>
    </div>
  );
}