
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Agreement } from '@/api/entities';
import { Contractor } from '@/api/entities';
import { ConstructionSite } from '@/api/entities';
import { BudgetItem } from '@/api/entities';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { withPermission } from '@/components/auth/permissions';
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList, // הוספת CommandList
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Check, FileText, ArrowRight, Save, AlertCircle, ChevronsUpDown, UserPlus } from 'lucide-react'; // הוספת UserPlus

function AddAgreementPageComponent() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    agreement_number: '',
    contractor_id: '',
    contractor_name: '',
    project_site_id: '',
    project_site_name: '',
    agreement_title: '',
    work_type: '', // זה צריך להיות הקטגוריה מהתקציב
    total_amount: '',
    start_date: '',
    end_date: '',
    document_url: '',
    description: '',
    status: 'טיוטה', // סטטוס התחלתי
    // נוסיף שדות רלוונטיים לתקציב
    budget_item_id: null, // ישמש לקשר לסעיף התקציבי
  });

  // קטגוריות לפי הספר הכחול של עולם הבנייה
  const budgetCategoriesWithOptions = [
    { code: "01", name: "עבודות הכנה והריסה" },
    { code: "02", name: "עבודות עפר" },
    { code: "03", name: "עבודות בטון" },
    { code: "04", name: "עבודות בנייה" },
    { code: "05", name: "עבודות איטום" },
    { code: "06", name: "עבודות בידוד תרמי" },
    { code: "07", name: "עבודות גמר - טיח" },
    { code: "08", name: "עבודות ריצוף וחיפוי" },
    { code: "09", name: "עבודות צבע" },
    { code: "10", name: "עבודות נגרות" },
    { code: "11", name: "עבודות מסגרות" },
    { code: "12", name: "עבודות זכוכית" },
    { code: "13", name: "עבודות אינסטלציה" },
    { code: "14", name: "עבודות חשמל" },
    { code: "15", name: "עבודות מיזוג אוויר" },
    { code: "16", name: "עבודות מעליות" },
    { code: "17", name: "עבודות פיתוח" },
    { code: "18", name: "עבודות תשתית" },
    { code: "19", name: "עבודות מיוחדות" },
    { code: "20", name: "ציוד וכלי עבודה" }
  ];

  // להשיג דרך קלה לדבג במקרה של שגיאות
  const safePrint = (obj) => {
    try {
      return JSON.stringify(obj);
    } catch (e) {
      return 'לא ניתן להדפיס';
    }
  };

  // מצב המערכת
  const [contractorsList, setContractorsList] = useState([]);
  const [projectsList, setProjectsList] = useState([]);
  const [budgetCategoriesList, setBudgetCategoriesList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [errors, setErrors] = useState({});
  const [createdAgreementId, setCreatedAgreementId] = useState(null);
  const [contractorSearchTerm, setContractorSearchTerm] = useState("");
  const [isContractorPopoverOpen, setIsContractorPopoverOpen] = useState(false);

  // טעינת נתונים מהמערכת בעת טעינת הדף
  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      try {
        console.log("מתחיל טעינת נתונים");

        // טעינת קבלנים
        try {
          const contractors = await Contractor.list();
          console.log("קבלנים נטענו:", safePrint(contractors));
          setContractorsList(Array.isArray(contractors) ? contractors : []);
        } catch (error) {
          console.error("שגיאה בטעינת קבלנים:", error);
          setContractorsList([]);
        }

        // טעינת פרויקטים
        try {
          const projects = await ConstructionSite.list();
          console.log("פרויקטים נטענו:", safePrint(projects));
          setProjectsList(Array.isArray(projects) ? projects : []);
        } catch (error) {
          console.error("שגיאה בטעינת פרויקטים:", error);
          setProjectsList([]);
        }

        // יצירת מספר הסכם חדש
        const today = new Date();
        const yearMonth = `${today.getFullYear()}-${(today.getMonth() + 1).toString().padStart(2, '0')}`;
        setFormData(prev => ({
          ...prev,
          agreement_number: `AGR-${yearMonth}-${Math.floor(1000 + Math.random() * 9000)}`
        }));

      } catch (error) {
        console.error("שגיאה כללית בטעינת נתונים:", error);
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchData();
  }, []);

  // טעינת קטגוריות תקציב ופריטי תקציב בעת בחירת פרויקט
  const handleProjectChange = async (projectId) => {
    try {
      const selectedProject = projectsList.find(p => p.id === projectId);
      setFormData(prev => ({
        ...prev,
        project_site_id: projectId,
        project_site_name: selectedProject ? selectedProject.name : '',
        work_type: '', // איפוס סוג העבודה
        budget_item_id: null // איפוס סעיף תקציבי
      }));
      
      if (projectId) {
        setIsLoading(true);
        try {
          const budgetItems = await BudgetItem.filter({ project_id: projectId });
          if (Array.isArray(budgetItems)) {
            // כאן נרצה לשמור את כל פריטי התקציב כדי שנוכל לקשר אליהם
            // במקום רק את שמות הקטגוריות
            setBudgetCategoriesList(budgetItems); // שומרים את כל הפריטים
          } else {
            setBudgetCategoriesList([]);
          }
        } catch (error) {
          console.error("שגיאה בטעינת פריטי תקציב:", error);
          setBudgetCategoriesList([]);
        } finally {
          setIsLoading(false);
        }
      }
    } catch (error) {
      console.error("שגיאה בטיפול בבחירת פרויקט:", error);
    }
  };

  const handleContractorInputChange = (value) => {
    setContractorSearchTerm(value);
    setFormData(prev => ({ ...prev, contractor_name: value, contractor_id: '' })); // איפוס ID אם משנים טקסט
    setIsContractorPopoverOpen(true); // פתיחת הפופאובר בעת הקלדה
  };

  const handleSelectContractor = (contractor) => {
    setFormData(prev => ({
      ...prev,
      contractor_id: contractor.id,
      contractor_name: contractor.company_name
    }));
    setContractorSearchTerm(contractor.company_name); // עדכון תיבת החיפוש
    setIsContractorPopoverOpen(false); // סגירת הפופאובר
    if (errors.contractor_id) {
      setErrors(prev => ({ ...prev, contractor_id: null }));
    }
  };

  // עדכון פרטי טופס
  const handleChange = (e) => {
    try {
      const { name, value } = e.target;
      setFormData(prev => ({ ...prev, [name]: value }));
      
      // ניקוי שגיאה אם קיימת
      if (errors[name]) {
        setErrors(prev => ({ ...prev, [name]: null }));
      }
    } catch (error) {
      console.error("שגיאה בעדכון שדה:", error);
    }
  };
  
  const handleWorkTypeChange = (budgetItemId) => {
    const selectedBudgetItem = budgetCategoriesList.find(item => item.id === budgetItemId);
    if (selectedBudgetItem) {
        // 'work_type' will now store the category name from BudgetItem, 
        // which should align with budgetCategoriesWithOptions if BudgetItem.category is set correctly.
        setFormData(prev => ({
            ...prev,
            work_type: selectedBudgetItem.category, // This should be one of the names from budgetCategoriesWithOptions
            budget_item_id: selectedBudgetItem.id 
        }));
    }
  };

  // וולידציה של הטופס
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.agreement_number.trim()) newErrors.agreement_number = "נדרש מספר הסכם";
    if (!formData.contractor_id) newErrors.contractor_id = "יש לבחור קבלן";
    if (!formData.project_site_id) newErrors.project_site_id = "יש לבחור פרויקט";
    if (!formData.agreement_title.trim()) newErrors.agreement_title = "נדרשת כותרת להסכם";
    if (!formData.work_type) newErrors.work_type = "יש לבחור סוג עבודה";
    if (!formData.total_amount) newErrors.total_amount = "יש להזין סכום הסכם";
    else if (isNaN(formData.total_amount) || Number(formData.total_amount) <= 0) {
      newErrors.total_amount = "יש להזין סכום חוקי";
    }
    if (!formData.start_date) newErrors.start_date = "יש לבחור תאריך התחלה";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveAgreement = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      setIsLoading(true);
      
      const agreementDataToSave = {
        agreement_number: formData.agreement_number,
        contractor_id: formData.contractor_id,
        contractor_name: formData.contractor_name,
        project_site_id: formData.project_site_id,
        project_site_name: formData.project_site_name,
        agreement_title: formData.agreement_title,
        work_type: formData.work_type, // זהו שם הקטגוריה התקציבית
        total_amount: Number(formData.total_amount),
        start_date: formData.start_date,
        end_date: formData.end_date,
        document_url: formData.document_url,
        description: formData.description,
        status: formData.status, // 'טיוטה' או מה שנבחר
        paid_amount: 0, // סכום ששולם עד כה, התחלתי
        payment_status: 'לא שולם', // סטטוס תשלומים התחלתי
        // אין צורך לשמור budget_item_id בתוך הישות Agreement,
        // הקשר יתבצע דרך עדכון הישות BudgetItem
      };
      
      const savedAgreement = await Agreement.create(agreementDataToSave);
      setCreatedAgreementId(savedAgreement.id);
      
      // עדכון סעיף תקציבי לאחר יצירת ההסכם, *רק אם ההסכם במצב 'בתוקף'*
      // כרגע ההסכם נשמר כ'טיוטה', אז עדכון התקציב יקרה רק באישור ההסכם.
      // אם נרצה לעדכן את התקציב מיד (גם לטיוטה), נצטרך לשנות לוגיקה זו.
      // For now, let's assume budget update happens upon approval.

      setShowSuccessDialog(true);
      
    } catch (error) {
      console.error("שגיאה בשמירת הסכם:", error);
      setErrors({ form: "אירעה שגיאה בשמירת ההסכם. אנא נסה שנית." });
    } finally {
      setIsLoading(false);
    }
  };

  // הפונקציה הזו לא תרוץ כאן יותר, אלא בעת אישור ההסכם
  // const updateBudgetForAgreement = async (agreementData, budgetItemId) => { ... }

  // חלוקה של הדף לקטע טעינה וקטע תוכן
  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-16 min-h-screen">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const filteredContractors = contractorsList.filter(contractor =>
    contractor.company_name.toLowerCase().includes(contractorSearchTerm.toLowerCase())
  );

  return (
    <div className="p-4 md:p-8 bg-gray-50">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold flex items-center">
            <FileText className="ml-2 h-6 w-6 text-blue-600" />
            הוספת הסכם חדש
          </h1>
          <Button 
            variant="outline" 
            onClick={() => navigate(createPageUrl('Agreements'))}
          >
            <ArrowRight className="ml-2 h-4 w-4" />
            חזרה להסכמים
          </Button>
        </div>

        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="text-xl">פרטי ההסכם</CardTitle>
          </CardHeader>
          <CardContent>
            {errors.form && (
              <Alert variant="destructive" className="mb-6">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>שגיאה</AlertTitle>
                <AlertDescription>{errors.form}</AlertDescription>
              </Alert>
            )}
            
            <form onSubmit={handleSaveAgreement} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* מספר הסכם */}
                <div className="space-y-2">
                  <Label htmlFor="agreement_number">מספר הסכם</Label>
                  <Input 
                    id="agreement_number" 
                    name="agreement_number"
                    value={formData.agreement_number}
                    onChange={handleChange}
                    placeholder="לדוגמה: AGR-2024-001" 
                    className={errors.agreement_number ? "border-red-500" : ""}
                  />
                  {errors.agreement_number && <p className="text-xs text-red-500">{errors.agreement_number}</p>}
                </div>
                
                {/* שדה קבלן עם חיפוש */}
                <div className="space-y-2">
                  <Label htmlFor="contractor_name_input">קבלן</Label>
                  <Popover open={isContractorPopoverOpen} onOpenChange={setIsContractorPopoverOpen}>
                    <PopoverTrigger asChild>
                      <div className="relative">
                        <Input
                          id="contractor_name_input"
                          placeholder="הקלד שם קבלן לחיפוש..."
                          value={contractorSearchTerm} // שימוש ב-contractorSearchTerm להצגה
                          onChange={(e) => handleContractorInputChange(e.target.value)}
                          onFocus={() => setIsContractorPopoverOpen(true)}
                          className={errors.contractor_id ? "border-red-500" : ""}
                        />
                        <ChevronsUpDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                      </div>
                    </PopoverTrigger>
                    <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                      <Command filter={(value, search) => {
                          // מאפשר חיפוש גמיש יותר אם רוצים
                          if (value.toLowerCase().includes(search.toLowerCase())) return 1
                          return 0
                        }}
                      >
                        {/* אין צורך ב-CommandInput פנימי אם משתמשים ב-Input חיצוני */}
                        <CommandList>
                          {isLoading && <CommandItem disabled>טוען קבלנים...</CommandItem>}
                          {!isLoading && filteredContractors.length === 0 && contractorSearchTerm && (
                            <CommandEmpty>
                              <div className="p-4 text-sm text-center">
                                <p>הקבלן "{contractorSearchTerm}" לא נמצא.</p>
                                <Button 
                                  variant="link" 
                                  className="p-0 h-auto text-blue-600 mt-2"
                                  onClick={() => {
                                    setIsContractorPopoverOpen(false);
                                    navigate(createPageUrl('AddContractor'), { state: { initialCompanyName: contractorSearchTerm } });
                                  }}
                                >
                                  <UserPlus className="ml-2 h-4 w-4" />
                                  הוסף קבלן חדש
                                </Button>
                              </div>
                            </CommandEmpty>
                          )}
                           {!isLoading && filteredContractors.length > 0 && (
                            <CommandGroup heading="בחר קבלן קיים">
                              {filteredContractors.map((contractor) => (
                                <CommandItem
                                  key={contractor.id}
                                  value={contractor.company_name} // חשוב שה-value יהיה השם כדי שהפילטור יעבוד
                                  onSelect={() => handleSelectContractor(contractor)}
                                  className="cursor-pointer"
                                >
                                  <Check
                                    className={`ml-2 h-4 w-4 ${formData.contractor_id === contractor.id ? "opacity-100" : "opacity-0"}`}
                                  />
                                  {contractor.company_name}
                                  <span className="text-xs text-gray-500 mr-2">
                                    ({contractor.specialization || 'כללי'})
                                  </span>
                                </CommandItem>
                              ))}
                            </CommandGroup>
                           )}
                          {!isLoading && contractorsList.length > 0 && !contractorSearchTerm && (
                             <CommandGroup heading="כל הקבלנים">
                              {contractorsList.slice(0, 5).map((contractor) => ( // הצג עד 5 קבלנים אם אין חיפוש
                                <CommandItem
                                  key={contractor.id}
                                  value={contractor.company_name}
                                  onSelect={() => handleSelectContractor(contractor)}
                                  className="cursor-pointer"
                                >
                                  <Check
                                    className={`ml-2 h-4 w-4 ${formData.contractor_id === contractor.id ? "opacity-100" : "opacity-0"}`}
                                  />
                                  {contractor.company_name}
                                </CommandItem>
                              ))}
                               {contractorsList.length > 5 && (
                                <CommandItem disabled className="text-xs text-center text-gray-500">
                                  הקלד כדי לראות עוד קבלנים...
                                </CommandItem>
                              )}
                            </CommandGroup>
                          )}
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                  {errors.contractor_id && !formData.contractor_id && contractorSearchTerm && (
                    <p className="text-xs text-orange-600">שים לב: הקבלן שהוקלד אינו קיים במערכת. יש לבחור קבלן מהרשימה או להוסיפו.</p>
                  )}
                   {errors.contractor_id && !formData.contractor_id && !contractorSearchTerm && (
                     <p className="text-xs text-red-500">{errors.contractor_id}</p>
                   )}
                </div>
                
                {/* פרויקט */}
                <div className="space-y-2">
                  <Label htmlFor="project_site_id">אתר פרויקט</Label>
                  <Select 
                    value={formData.project_site_id}
                    onValueChange={handleProjectChange} // שינוי כאן לקריאה לפונקציה המטפלת
                  >
                    <SelectTrigger id="project_site_id" className={errors.project_site_id ? "border-red-500" : ""}>
                      <SelectValue placeholder="בחר אתר פרויקט" />
                    </SelectTrigger>
                    <SelectContent>
                      {projectsList && projectsList.length > 0 ? projectsList.map(project => (
                        <SelectItem key={project.id} value={project.id}>
                          {project.name || "פרויקט ללא שם"}
                        </SelectItem>
                      )) : <SelectItem disabled value="">טוען פרויקטים...</SelectItem>}
                    </SelectContent>
                  </Select>
                  {errors.project_site_id && <p className="text-xs text-red-500">{errors.project_site_id}</p>}
                </div>

                {/* כותרת */}
                <div className="space-y-2">
                  <Label htmlFor="agreement_title">כותרת ההסכם</Label>
                  <Input 
                    id="agreement_title" 
                    name="agreement_title"
                    value={formData.agreement_title}
                    onChange={handleChange}
                    placeholder="לדוגמה: עבודות שלד - מגדל A" 
                    className={errors.agreement_title ? "border-red-500" : ""}
                  />
                  {errors.agreement_title && <p className="text-xs text-red-500">{errors.agreement_title}</p>}
                </div>
                
                {/* סוג עבודה (מתוך סעיפי תקציב של הפרויקט) */}
                <div className="space-y-2">
                  <Label htmlFor="work_type">סוג עבודה (סעיף תקציבי)</Label>
                  <Select 
                    value={formData.budget_item_id || ""} 
                    onValueChange={handleWorkTypeChange}
                    disabled={!formData.project_site_id || budgetCategoriesList.length === 0}
                  >
                    <SelectTrigger id="work_type" className={errors.work_type ? "border-red-500" : ""}>
                      <SelectValue placeholder={
                        !formData.project_site_id 
                          ? "יש לבחור פרויקט תחילה" 
                          : budgetCategoriesList.length === 0 && !isLoading
                            ? "אין סעיפי תקציב לפרויקט זה"
                            : isLoading && formData.project_site_id
                              ? "טוען סעיפי תקציב..."
                              : "בחר סוג עבודה/סעיף תקציבי"
                      } />
                    </SelectTrigger>
                    <SelectContent>
                      {budgetCategoriesList && budgetCategoriesList.length > 0 ? (
                        budgetCategoriesList.map(item => (
                          // The display here shows BudgetItem.category, which should be one of the standard categories
                          <SelectItem key={item.id} value={item.id}>
                            {item.category} ({item.description}) - תוכנן: {item.planned_amount?.toLocaleString()}₪
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem disabled value="empty">
                          {!formData.project_site_id ? "בחר פרויקט" : "אין סעיפי תקציב זמינים"}
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                  {errors.work_type && <p className="text-xs text-red-500">{errors.work_type}</p>}
                </div>

                {/* שדות נוספים */}
                <div className="space-y-2">
                  <Label htmlFor="total_amount">סכום ההסכם</Label>
                  <Input 
                    id="total_amount" 
                    name="total_amount"
                    type="number" 
                    value={formData.total_amount}
                    onChange={handleChange}
                    placeholder="לדוגמה: 1500000" 
                    className={errors.total_amount ? "border-red-500" : ""}
                  />
                  {errors.total_amount && <p className="text-xs text-red-500">{errors.total_amount}</p>}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="start_date">תאריך התחלה</Label>
                  <Input 
                    id="start_date" 
                    name="start_date"
                    type="date" 
                    value={formData.start_date}
                    onChange={handleChange}
                    className={errors.start_date ? "border-red-500" : ""}
                  />
                  {errors.start_date && <p className="text-xs text-red-500">{errors.start_date}</p>}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="end_date">תאריך סיום משוער</Label>
                  <Input 
                    id="end_date" 
                    name="end_date"
                    type="date" 
                    value={formData.end_date}
                    onChange={handleChange}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="status">סטטוס ההסכם</Label>
                  <Select 
                    value={formData.status || "טיוטה"}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, status: value }))}
                  >
                    <SelectTrigger id="status">
                      <SelectValue placeholder="בחר סטטוס" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="טיוטה">טיוטה</SelectItem>
                      <SelectItem value="בהמתנה לחתימה">בהמתנה לחתימה</SelectItem>
                      <SelectItem value="בתוקף">בתוקף</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2 col-span-2">
                  <Label htmlFor="document_url">
                    קישור להסכם בגוגל דרייב
                    <span className="text-sm text-gray-500 mr-2">
                      (העתק את הקישור מגוגל דרייב)
                    </span>
                  </Label>
                  <Input 
                    id="document_url"
                    name="document_url"
                    placeholder="https://drive.google.com/file/d/..."
                    value={formData.document_url}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">תיאור היקף העבודה</Label>
                <Textarea 
                  id="description" 
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="תיאור מפורט של העבודות הכלולות בהסכם..." 
                  className="h-24"
                />
              </div>

              <div className="flex justify-end pt-4">
                <Button 
                  type="submit" 
                  className="bg-blue-600 hover:bg-blue-700"
                  disabled={isLoading}
                >
                  <Save className="ml-2 h-4 w-4" />
                  {isLoading ? 'שומר...' : 'שמור הסכם'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* דיאלוג אישור יצירת הסכם חדש */}
        <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>ההסכם נשמר בהצלחה</DialogTitle>
              <DialogDescription>
                הסכם מספר {formData.agreement_number} נוצר בהצלחה וקושר לתקציב הפרויקט.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button onClick={() => navigate(createPageUrl('Agreements'))}>חזור לדף ההסכמים</Button>
              <Button 
                variant="outline" 
                onClick={() => navigate(createPageUrl(`agreements/${createdAgreementId}`))}
              >
                צפייה בהסכם
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

export default withPermission(AddAgreementPageComponent, 'עריכת_הסכמים');
