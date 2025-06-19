// נניח שקובץ זה קיים. אם לא, צריך ליצור אותו.
// זהו קובץ לדוגמה להמחשת הוספת כפתור האישור.
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Agreement } from '@/api/entities';
import { BudgetItem } from '@/api/entities'; // נוסיף את BudgetItem
import { User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Edit, FileText, AlertTriangle } from 'lucide-react';
import { createPageUrl } from '@/utils';
import { withPermission } from '@/components/auth/permissions';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"; // הוספת ייבואים
import { toast } from "@/components/ui/use-toast"

function AgreementDetailsPageComponent() {
  const navigate = useNavigate();
  const [agreement, setAgreement] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isApproving, setIsApproving] = useState(false);

  // קריאת ID מ-query parameters במקום מ-route parameters
  const getAgreementIdFromUrl = () => {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('id');
  };

  // פונקציה לעדכון התקציב כאשר ההסכם מאושר
  const updateBudgetOnApproval = async (approvedAgreement) => {
    if (!approvedAgreement || !approvedAgreement.project_site_id || !approvedAgreement.work_type || !approvedAgreement.total_amount) {
      console.error("נתונים חסרים לעדכון התקציב:", approvedAgreement);
      return;
    }

    try {
      // 1. מצא את כל סעיפי התקציב הרלוונטיים לפרויקט ולקטגוריה (סוג עבודה)
      const budgetItemsForProjectAndCategory = await BudgetItem.filter({
        project_id: approvedAgreement.project_site_id,
        category: approvedAgreement.work_type,
      });

      if (!budgetItemsForProjectAndCategory || budgetItemsForProjectAndCategory.length === 0) {
        console.warn(`לא נמצא סעיף תקציב תואם לפרויקט ${approvedAgreement.project_site_name} וקטגוריה ${approvedAgreement.work_type}`);
        // ניתן לשקול יצירת סעיף תקציב חדש או הצגת הודעה למשתמש
        return;
      }

      // אם יש כמה סעיפים תואמים, נניח כרגע שאנחנו מעדכנים את הראשון שנמצא.
      // במערכת מורכבת יותר, ייתכן שנצטרך מנגנון לבחירת הסעיף הספציפי.
      const budgetItemToUpdate = budgetItemsForProjectAndCategory[0];
      
      // 2. עדכן את הסכום בפועל (actual_amount) של סעיף התקציב
      // הוסף את סכום ההסכם הנוכחי לסכום שכבר קיים בפועל
      const newActualAmount = (budgetItemToUpdate.actual_amount || 0) + approvedAgreement.total_amount;

      // 3. חשב סטטוס חדש לסעיף התקציב
      let newBudgetItemStatus = 'in_budget';
      if (budgetItemToUpdate.planned_amount > 0) {
        const ratio = newActualAmount / budgetItemToUpdate.planned_amount;
        if (ratio > 1) {
          newBudgetItemStatus = 'exceeding';
        } else if (ratio > 0.9) { // קרוב לחריגה אם מעל 90%
          newBudgetItemStatus = 'warning';
        }
      } else if (newActualAmount > 0) { // אם אין תכנון אבל יש הוצאה
        newBudgetItemStatus = 'exceeding';
      }

      await BudgetItem.update(budgetItemToUpdate.id, {
        actual_amount: newActualAmount,
        status: newBudgetItemStatus,
      });

      console.log(`סעיף תקציב ${budgetItemToUpdate.id} עודכן. סכום בפועל חדש: ${newActualAmount}, סטטוס חדש: ${newBudgetItemStatus}`);

    } catch (error) {
      console.error("שגיאה בעדכון סעיף תקציב:", error);
      // הצג הודעת שגיאה למשתמש אם העדכון נכשל
      toast({
        title: "שגיאה בעדכון התקציב",
        description: "אירעה שגיאה בעת עדכון סעיף התקציב המשויך להסכם זה.",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      
      // קריאת ID מ-URL
      const agreementId = getAgreementIdFromUrl();
      
      if (!agreementId) {
        console.error("Agreement ID is undefined");
        setAgreement(null); // הגדר הסכם כ-null אם אין ID
        setIsLoading(false);
        return;
      }
      
      try {
        const user = await User.me();
        setCurrentUser(user);
        const fetchedAgreement = await Agreement.get(agreementId);
        setAgreement(fetchedAgreement);
      } catch (error) {
        console.error("Error fetching agreement details or user:", error);
        if (error.response && error.response.status === 404) {
            setAgreement(null);
        }
      }
      setIsLoading(false);
    };
    fetchData();
  }, []); // מסיר את id מהדפנדנסיז כי אנחנו קוראים אותו ישירות מה-URL

  const canApproveAgreement = () => {
    if (!currentUser) return false;
    return currentUser.role_type === 'מנהל_מערכת' || currentUser.role_type === 'מנהל_פרויקטים';
  };

  const handleApproveAgreement = async () => {
    if (!agreement || !canApproveAgreement()) return;

    setIsApproving(true);
    try {
      const updatedAgreementData = { ...agreement, status: 'בתוקף' };
      const updatedAgreement = await Agreement.update(agreement.id, updatedAgreementData);
      setAgreement(updatedAgreement);
      
      // לאחר אישור ההסכם, עדכן את התקציב
      await updateBudgetOnApproval(updatedAgreement);

      toast({
        title: "הסכם אושר בהצלחה",
        description: `הסכם מספר ${agreement.agreement_number} עבר לסטטוס "בתוקף" והתקציב עודכן.`,
        variant: "default"
      });

    } catch (error) {
      console.error("שגיאה באישור הסכם:", error);
      toast({
        title: "שגיאה באישור ההסכם",
        description: "אירעה שגיאה בעת ניסיון לאשר את ההסכם.",
        variant: "destructive",
      });
    } finally {
      setIsApproving(false);
    }
  };

  if (isLoading) {
    return <div className="p-8 text-center">טוען פרטי הסכם...</div>;
  }

  if (!agreement) {
    return <div className="p-8 text-center text-red-500">לא נמצא הסכם.</div>;
  }

  const statusColors = {
    "טיוטה": "bg-gray-100 text-gray-700",
    "בהמתנה לחתימה": "bg-yellow-100 text-yellow-700",
    "בתוקף": "bg-green-100 text-green-700",
    "הסתיים": "bg-blue-100 text-blue-700",
    "בוטל": "bg-red-100 text-red-700",
  };

  return (
    <div className="p-4 md:p-8 min-h-screen bg-gray-50">
      <Card className="max-w-3xl mx-auto">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-2xl mb-1">הסכם: {agreement?.agreement_title}</CardTitle>
              <CardDescription>מספר הסכם: {agreement?.agreement_number}</CardDescription>
            </div>
            <Badge className={`${statusColors[agreement?.status] || 'bg-gray-200'} px-3 py-1 text-sm`}>
              {agreement?.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold mb-2">פרטי ההסכם:</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <p><span className="font-medium">קבלן:</span> {agreement?.contractor_name}</p>
              <p><span className="font-medium">פרויקט:</span> {agreement?.project_site_name}</p>
              <p><span className="font-medium">סוג עבודה:</span> {agreement?.work_type}</p>
              <p><span className="font-medium">סכום כולל:</span> {agreement?.total_amount?.toLocaleString()} ₪</p>
              <p><span className="font-medium">תאריך התחלה:</span> {agreement?.start_date ? new Date(agreement.start_date).toLocaleDateString('he-IL') : ''}</p>
              {agreement?.end_date && <p><span className="font-medium">תאריך סיום:</span> {new Date(agreement.end_date).toLocaleDateString('he-IL')}</p>}
            </div>
          </div>

          {agreement?.description && (
            <div>
              <h3 className="font-semibold mb-2">תיאור:</h3>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{agreement?.description}</p>
            </div>
          )}

          {agreement?.document_url && (
            <div>
              <Button variant="outline" onClick={() => window.open(agreement.document_url, '_blank')}>
                <FileText className="ml-2 h-4 w-4" />
                צפה במסמך ההסכם
              </Button>
            </div>
          )}

          {agreement?.status !== 'בתוקף' && canApproveAgreement() && (
            <div className="pt-6 border-t">
              <h3 className="font-semibold mb-2 text-lg">פעולות ניהול:</h3>
              <Button 
                onClick={handleApproveAgreement} 
                disabled={isApproving}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                <CheckCircle className="ml-2 h-4 w-4" />
                {isApproving ? 'מאשר הסכם...' : 'אשר הסכם והפוך לבתוקף'}
              </Button>
              {agreement?.status === 'טיוטה' && (
                 <Button 
                    variant="outline" 
                    className="mr-2"
                    onClick={() => navigate(createPageUrl(`EditAgreement?id=${getAgreementIdFromUrl()}`))} // נניח שקיים דף עריכה
                >
                    <Edit className="ml-2 h-4 w-4" />
                    ערוך הסכם
                </Button>
              )}
            </div>
          )}
           {agreement?.status === 'בתוקף' && !canApproveAgreement() && (
             <div className="pt-6 border-t">
                <Alert variant="default" className="bg-green-50 border-green-200 text-green-700">
                  <CheckCircle className="h-4 w-4" />
                  <AlertTitle>הסכם זה מאושר ובתוקף.</AlertTitle>
                  <AlertDescription>
                    התקציב עודכן בהתאם לסכום ההסכם.
                  </AlertDescription>
                </Alert>
             </div>
           )}
        </CardContent>
      </Card>
    </div>
  );
}

// הגנה על הדף עם הרשאה לצפייה בהסכמים
export default withPermission(AgreementDetailsPageComponent, 'צפייה_בהסכמים');