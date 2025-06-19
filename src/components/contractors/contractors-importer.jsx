import { Contractor } from '@/api/entities';

/**
 * פונקציה לבדיקת כפילויות בקבלנים לפי מזהה ייחודי (business_id_number)
 * @param {Array} contractors - מערך של אובייקטי קבלנים לבדיקה
 * @param {Array} existingContractors - מערך של קבלנים קיימים
 * @returns {Object} אובייקט עם הקבלנים החדשים ומספר הכפילויות
 */
export const checkForDuplicates = async (contractors, existingContractors) => {
  try {
    console.log('בודק כפילויות עבור', contractors.length, 'קבלנים לפי business_id_number.');
    
    // יצירת Set של כל ה-business_id_number הקיימים לחיפוש מהיר
    const existingBusinessIds = new Set(existingContractors.map(c => c.business_id_number).filter(Boolean));

    const newContractors = contractors.filter(newContractor => {
      // אם אין business_id_number, נניח שהוא חדש (או שצריך לוגיקה אחרת אם זה לא רצוי)
      if (!newContractor.business_id_number || newContractor.business_id_number.trim() === '') {
        console.log(`קבלן "${newContractor.company_name}" ללא business_id_number, ייחשב כחדש.`);
        return true; 
      }

      if (existingBusinessIds.has(newContractor.business_id_number)) {
        console.log(`נמצאה כפילות לפי business_id_number: ${newContractor.business_id_number} עבור "${newContractor.company_name}".`);
        return false; // נמצאה כפילות
      }
      
      return true; // אין כפילות
    });

    return {
      newContractors,
      duplicates: contractors.length - newContractors.length
    };
  } catch (error) {
    console.error('שגיאה בבדיקת כפילויות:', error);
    throw error;
  }
};

/**
 * פונקציה לייבוא קבלנים עם בדיקת כפילויות
 * @param {Array} data -  מערך של אובייקטי קבלנים (לאחר המרה מ-CSV)
 * @returns {Object} תוצאות הייבוא
 */
export const importContractorsWithDuplicateCheck = async (contractorsToImport) => {
  try {
    console.log('התחלת תהליך ייבוא קבלנים עם בדיקת כפילויות פשוטה לפי business_id_number');
    
    if (!Array.isArray(contractorsToImport)) {
        console.error('הקלט ל-importContractorsWithDuplicateCheck חייב להיות מערך.');
        return {
            success: false,
            message: 'שגיאה פנימית: נתוני הקלט אינם מערך.',
            duplicatesCount: 0,
            importedCount: 0
        };
    }
    
    const existingContractors = await Contractor.list();
    
    const { newContractors, duplicates } = await checkForDuplicates(contractorsToImport, existingContractors);
    
    console.log('לאחר בדיקת כפילויות:', newContractors.length, 'קבלנים חדשים,', duplicates, 'כפילויות');
    
    if (newContractors.length === 0) {
      return {
        success: false,
        message: `לא נמצאו קבלנים חדשים לייבוא (לפי business_id_number). ${duplicates} קבלנים עם business_id_number זהה כבר קיימים.`,
        duplicatesCount: duplicates,
        importedCount: 0
      };
    }
    
    // מומלץ להשתמש ב-bulkCreate אם ה-SDK תומך בכך והכמות גדולה
    // await Contractor.bulkCreate(newContractors);
    // אם לא, נשתמש בלולאה:
    for (const contractor of newContractors) {
      await Contractor.create(contractor);
      console.log('נוצר קבלן חדש:', contractor.company_name, contractor.business_id_number);
    }
    
    return {
      success: true,
      message: `יובאו ${newContractors.length} קבלנים חדשים. ${duplicates} קבלנים לא יובאו בגלל business_id_number כפול.`,
      importedCount: newContractors.length,
      duplicatesCount: duplicates
    };
  } catch (error) {
    console.error('שגיאה בייבוא קבלנים:', error);
    throw error; // חשוב להשליך את השגיאה כדי שה-toast יציג הודעת שגיאה כללית
  }
};