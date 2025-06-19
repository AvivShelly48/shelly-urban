import { toast } from "@/components/ui/use-toast";

/**
 * פונקציה לייצוא נתונים לקובץ XLSX
 * הערה: פונקציה זו דורשת התקנה של ספריית SheetJS (xlsx)
 * @param {Array} data - מערך של אובייקטים לייצוא
 * @param {string} fileName - שם הקובץ (ללא סיומת)
 * @param {string} sheetName - שם הגליון בקובץ האקסל
 * @returns {boolean} - האם הייצוא הצליח
 */
export const exportToXLSX = (data, fileName = "export", sheetName = "Sheet1") => {
  try {
    // בדיקה אם הספרייה xlsx קיימת
    if (typeof window.XLSX === 'undefined') {
      console.warn("ספריית SheetJS (xlsx) לא מותקנת. ראה הוראות התקנה בתיעוד.");
      return false;
    }
    
    const XLSX = window.XLSX;
    
    // יצירת גליון עבודה מהנתונים
    const worksheet = XLSX.utils.json_to_sheet(data);
    
    // יצירת קובץ אקסל
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    
    // הגדרת רוחב עמודות (אופציונלי)
    const maxWidth = 50; // רוחב מקסימלי לעמודה
    const autoWidth = true; // קביעת רוחב אוטומטי לפי תוכן

    if (autoWidth && data.length > 0) {
      const objectKeys = Object.keys(data[0]);
      const colWidths = [];
      
      // קביעת רוחב התחלתי לפי שם העמודה
      objectKeys.forEach(key => {
        let width = Math.max(10, key.length * 1.2); // רוחב מינימלי או אורך שם העמודה
        colWidths.push({ wch: Math.min(width, maxWidth) });
      });
      
      // עדכון רוחב העמודות לפי התוכן
      data.forEach(row => {
        objectKeys.forEach((key, i) => {
          const cellValue = String(row[key] || '');
          const cellWidth = Math.max(10, cellValue.length * 1.2);
          colWidths[i].wch = Math.min(Math.max(colWidths[i].wch, cellWidth), maxWidth);
        });
      });
      
      worksheet['!cols'] = colWidths;
    }
    
    // ייצוא הקובץ
    XLSX.writeFile(workbook, `${fileName}.xlsx`);
    return true;
  } catch (error) {
    console.error("שגיאה בייצוא לאקסל:", error);
    toast({
      title: "שגיאה בייצוא לאקסל",
      description: "אירעה שגיאה בתהליך ייצוא הנתונים. אנא נסה שוב מאוחר יותר.",
      variant: "destructive"
    });
    return false;
  }
};

/**
 * פונקציה לייצוא נתונים לקובץ CSV
 * @param {Array} data - מערך של אובייקטים לייצוא
 * @param {string} fileName - שם הקובץ (ללא סיומת)
 * @returns {boolean} - האם הייצוא הצליח
 */
export const exportToCSV = (data, fileName = "export") => {
  try {
    if (!data || !Array.isArray(data) || data.length === 0) {
      console.warn("אין נתונים לייצוא");
      return false;
    }
    
    // יצירת תוכן ה-CSV
    let csvContent = "data:text/csv;charset=utf-8,\uFEFF"; // הוספת BOM לתמיכה בעברית
    
    // הוספת שורת כותרות
    const headers = Object.keys(data[0]);
    csvContent += headers.join(",") + "\r\n";
    
    // הוספת שורות נתונים
    data.forEach(item => {
      const row = headers.map(header => {
        const cell = item[header] || '';
        // טיפול בפסיקים ובמרכאות בתוך התאים
        return typeof cell === 'string' && (cell.includes(',') || cell.includes('"')) 
          ? `"${cell.replace(/"/g, '""')}"` 
          : cell;
      });
      csvContent += row.join(",") + "\r\n";
    });
    
    // יצירת קישור להורדה
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${fileName}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } catch (error) {
    console.error("שגיאה בייצוא ל-CSV:", error);
    toast({
      title: "שגיאה בייצוא",
      description: "אירעה שגיאה בתהליך ייצוא הנתונים. אנא נסה שוב מאוחר יותר.",
      variant: "destructive"
    });
    return false;
  }
};