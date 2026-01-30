
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { BudgetItem } from '@/api/entities';
import { ConstructionSite } from '@/api/entities';
import { User } from '@/api/entities';
import { Agreement } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import {
  BarChart3, 
  ArrowRight, 
  Search, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  Info,
  Edit,
  Briefcase,
  PieChart,
  ListFilter,
  Upload,
  Download,
  Plus
} from 'lucide-react';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { withPermission } from '@/components/auth/permissions';

const budgetStructure = [
  {
    code: "01", name: "עבודות הכנה והריסה",
    subCategories: [
      { subCode: "01", name: "פירוק אלמנטים מבטון לא מזוין", itemsPrefix: "01.01" },
      { subCode: "02", name: "פירוק אלמנטים מבטון מזוין", itemsPrefix: "01.02" },
      { subCode: "03", name: "פירוק קירות בנויים", itemsPrefix: "01.03" },
      { subCode: "04", name: "הריסת מבנים", itemsPrefix: "01.04" }
    ]
  },
  {
    code: "02", name: "עבודות עפר",
    subCategories: [
      { subCode: "01", name: "חפירה כללית (לרבות מילוי חוזר)", itemsPrefix: "02.01" },
      { subCode: "02", name: "חפירת יסודות", itemsPrefix: "02.02" },
      { subCode: "03", name: "מילוי ומצעים", itemsPrefix: "02.03" }
    ]
  },
  {
    code: "03", name: "עבודות בטון",
    subCategories: [
      { subCode: "01", name: "בטון רזה", itemsPrefix: "03.01" },
      { subCode: "02", name: "בטון ביסוסות", itemsPrefix: "03.02" },
      { subCode: "03", name: "בטון בקירות", itemsPrefix: "03.03" },
      { subCode: "04", name: "בטון בתקרות ורצפות", itemsPrefix: "03.04" },
      { subCode: "05", name: "בטון בקורות ועמודים", itemsPrefix: "03.05" },
      { subCode: "06", name: "פלדה לזיון בטון", itemsPrefix: "03.06" },
      { subCode: "07", name: "טפסנות", itemsPrefix: "03.07" }
    ]
  },
  {
    code: "13", name: "עבודות אינסטלציה",
    subCategories: [
      { subCode: "01", name: "צנרת מים קרים וחמים", itemsPrefix: "13.01" },
      { subCode: "02", name: "צנרת ביוב ודלוחין", itemsPrefix: "13.02" },
      { subCode: "03", name: "כלים סניטריים ואביזרים", itemsPrefix: "13.03" }
    ]
  },
  {
    code: "14", name: "עבודות חשמל",
    subCategories: [
      { subCode: "01", name: "לוחות חשמל", itemsPrefix: "14.01" },
      { subCode: "02", name: "כבלים ומוליכים", itemsPrefix: "14.02" },
      { subCode: "03", name: "אביזרי קצה (שקעים, מפסקים)", itemsPrefix: "14.03" },
      { subCode: "04", name: "גופי תאורה", itemsPrefix: "14.04" }
    ]
  },
  { code: "04", name: "עבודות בנייה", subCategories: [{ subCode: "01", name: "בניית קירות בלוקים", itemsPrefix: "04.01" }] },
  { code: "05", name: "עבודות איטום", subCategories: [{ subCode: "01", name: "איטום מרתפים", itemsPrefix: "05.01" }] },
  { code: "06", name: "עבודות בידוד תרמי", subCategories: [{ subCode: "01", name: "בידוד קירות חוץ", itemsPrefix: "06.01" }] },
  { code: "07", name: "עבודות גמר - טיח", subCategories: [{ subCode: "01", name: "טיח פנים", itemsPrefix: "07.01" }] },
  { code: "08", name: "עבודות ריצוף וחיפוי", subCategories: [{ subCode: "01", name: "ריצוף גרניט פורצלן", itemsPrefix: "08.01" }] },
  { code: "09", name: "עבודות צבע", subCategories: [{ subCode: "01", name: "צביעה אקרילית", itemsPrefix: "09.01" }] },
  { code: "10", name: "עבודות נגרות", subCategories: [{ subCode: "01", name: "דלתות פנים", itemsPrefix: "10.01" }] },
  { code: "11", name: "עבודות מסגרות", subCategories: [{ subCode: "01", name: "מעקות", itemsPrefix: "11.01" }] },
  { code: "12", name: "עבודות זכוכית", subCategories: [{ subCode: "01", name: "מקלחונים", itemsPrefix: "12.01" }] },
  { code: "15", name: "עבודות מיזוג אוויר", subCategories: [{ subCode: "01", name: "מערכות VRF", itemsPrefix: "15.01" }] },
  { code: "16", name: "עבודות מעליות", subCategories: [{ subCode: "01", name: "מעלית נוסעים", itemsPrefix: "16.01" }] },
  { code: "17", name: "עבודות פיתוח", subCategories: [{ subCode: "01", name: "שבילים ומשטחים", itemsPrefix: "17.01" }] },
  { code: "18", name: "עבודות תשתית", subCategories: [{ subCode: "01", name: "תשתיות מים וביוב", itemsPrefix: "18.01" }] },
  { code: "19", name: "עבודות מיוחדות", subCategories: [{ subCode: "01", name: "מערכות כיבוי אש", itemsPrefix: "19.01" }] },
  { code: "20", name: "ציוד וכלי עבודה", subCategories: [{ subCode: "01", name: "שכירות ציוד", itemsPrefix: "20.01" }] }
];

const mainCategoriesList = budgetStructure.map(c => ({ code: c.code, name: c.name }));

const stages = [
  "הכנת השטח",
  "יסודות ותשתית", 
  "שלד גס - קומת מרתף",
  "שלד גס - קומת קרקע",
  "שלד גס - קומות עליונות",
  "שלד דק - מחיצות",
  "מערכות - גמר שלב א'",
  "מערכות - גמר שלב ב'", 
  "גמר פנים",
  "גמר חוץ",
  "פיתוח וסביבה",
  "השלמות וגימורים"
];

const statusColors = {
  in_budget: "bg-green-100 text-green-700 border-green-300",
  warning: "bg-yellow-100 text-yellow-700 border-yellow-300",
  exceeding: "bg-red-100 text-red-700 border-red-300"
};

const statusLabels = {
  in_budget: "בתקציב",
  warning: "קרוב לחריגה",
  exceeding: "חריגה מהתקציב"
};

function BudgetPageComponent() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStage, setSelectedStage] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  const [budgetData, setBudgetData] = useState([]);
  const [agreements, setAgreements] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [importErrors, setImportErrors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedMainCategoryCode, setSelectedMainCategoryCode] = useState("");
  const [availableSubCategories, setAvailableSubCategories] = useState([]);

  const [newBudgetItem, setNewBudgetItem] = useState({
    project_id: "",
    category_code: "",
    category_name: "",
    sub_category_code: "",
    sub_category_name: "",
    item_code: "",
    stage: stages[0],
    description: "",
    unit_of_measure: "",
    planned_amount: 0,
    actual_amount: 0,
    status: "in_budget",
    notes: ""
  });

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const user = await User.me();
        setIsAdmin(user.role_type === 'מנהל_מערכת');
        
        const allProjects = await ConstructionSite.list();
        setProjects(allProjects || []);
        
        const urlParams = new URLSearchParams(window.location.search);
        const projectIdFromUrl = urlParams.get('projectId');
        
        let currentProjectId = selectedProject;

        if (projectIdFromUrl) {
          currentProjectId = projectIdFromUrl;
        } else if (!currentProjectId && allProjects && allProjects.length > 0) {
          currentProjectId = allProjects[0].id;
        }
        
        if (currentProjectId) {
          setSelectedProject(currentProjectId);
          await loadBudgetItems(currentProjectId);
          await loadAgreements(currentProjectId);
        } else {
           setBudgetData([]);
           setAgreements([]);
        }
      } catch (error) {
        console.error("שגיאה בטעינת נתונים:", error);
        setBudgetData([]);
        setAgreements([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [selectedProject]); // Only re-run if selectedProject changes programmatically or by user

  const loadAgreements = async (projectId) => {
    try {
      if (!projectId) {
        setAgreements([]);
        return;
      }
      
      const projectAgreements = await Agreement.filter({ project_site_id: projectId });
      setAgreements(Array.isArray(projectAgreements) ? projectAgreements : []);
    } catch (error) {
      console.error("שגיאה בטעינת הסכמים:", error);
      setAgreements([]);
    }
  };

  const calculateItemStatusWithAgreements = (budgetItem, relatedAgreements) => {
    const plannedAmount = Number(budgetItem.planned_amount) || 0;
    
    const totalAgreementsAmount = relatedAgreements
      .filter(agreement => agreement.work_type === (budgetItem.category_name || budgetItem.category))
      .reduce((sum, agreement) => sum + (Number(agreement.total_amount) || 0), 0);
    
    if (plannedAmount === 0 && totalAgreementsAmount > 0) return 'exceeding';
    if (totalAgreementsAmount > plannedAmount && plannedAmount > 0) return 'exceeding';
    
    if (plannedAmount === 0) return 'in_budget'; // No budget, no agreements, so in_budget

    const ratio = totalAgreementsAmount / plannedAmount;

    if (ratio > 1) return 'exceeding'; // Explicitly exceeding
    if (ratio > 0.9) return 'warning'; // More than 90% used is a warning
    
    return 'in_budget';
  };


  const loadBudgetItems = async (projectId) => {
    try {
      if (!projectId) {
        setBudgetData([]);
        return;
      }
      
      setIsLoading(true);
      let items = await BudgetItem.filter({ project_id: projectId });
      
      if (!items || !Array.isArray(items)) {
          items = [];
      }
      
      const projectMap = {};
      (projects || []).forEach(project => {
        projectMap[project.id] = project.name;
      });
      
      // It's better to fetch agreements for the project once and pass it around
      const projectAgreementsForStatus = agreements.length > 0 ? agreements : (await Agreement.filter({ project_site_id: projectId }) || []);
      
      const processedItems = items.map(item => {
        const relatedAgreementsForThisItem = projectAgreementsForStatus.filter(agreement => 
          agreement.work_type === (item.category_name || item.category) // Match by category name
          // Potentially add more specific matching logic if item_code or sub_category is involved in linking
        );
        
        const totalAgreementsAmount = relatedAgreementsForThisItem.reduce((sum, agreement) => 
          sum + (Number(agreement.total_amount) || 0), 0
        );
        
        return {
          ...item,
          project_name: projectMap[item.project_id] || "פרויקט לא ידוע",
          status_calculated: calculateItemStatusWithAgreements(item, projectAgreementsForStatus), // Pass all agreements for the project
          agreements_amount: totalAgreementsAmount,
          agreements_count: relatedAgreementsForThisItem.length,
          related_agreements: relatedAgreementsForThisItem, // Store related agreements for display if needed
        };
      });
      
      setBudgetData(processedItems);
    } catch (error) {
      console.error("שגיאה בטעינת פריטי תקציב:", error);
      setBudgetData([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleProjectChange = async (projectId) => {
    if (!projectId) return;
    
    navigate(`${createPageUrl('Budget')}?projectId=${projectId}`); // Update URL
    setSelectedProject(projectId);
    setSelectedCategory('');
    setSelectedStage('');
    setSearchQuery('');
    
    // Data loading is handled by useEffect due to selectedProject change
  };

  const handleMainCategoryChange = (mainCategoryCode) => {
    const selectedCategoryObj = budgetStructure.find(cat => cat.code === mainCategoryCode);
    if (selectedCategoryObj) {
      setSelectedMainCategoryCode(mainCategoryCode);
      setAvailableSubCategories(selectedCategoryObj.subCategories || []);
      setNewBudgetItem(prev => ({
        ...prev,
        category_code: selectedCategoryObj.code,
        category_name: selectedCategoryObj.name,
        sub_category_code: "", // Reset sub category
        sub_category_name: "", // Reset sub category name
        item_code: selectedCategoryObj.code + "." // Start item code
      }));
    } else {
      setSelectedMainCategoryCode("");
      setAvailableSubCategories([]);
      setNewBudgetItem(prev => ({
        ...prev,
        category_code: "",
        category_name: "",
        sub_category_code: "",
        sub_category_name: "",
        item_code: ""
      }));
    }
  };

  const handleSubCategoryChange = (subCategoryItemPrefix) => {
    const selectedSubCategoryObj = availableSubCategories.find(subCat => subCat.itemsPrefix === subCategoryItemPrefix);

    if (selectedSubCategoryObj) {
      setNewBudgetItem(prev => ({
        ...prev,
        sub_category_code: selectedSubCategoryObj.subCode,
        sub_category_name: selectedSubCategoryObj.name,
        // item_code will be generated by generateItemCode effect
      }));
    } else {
       setNewBudgetItem(prev => ({
        ...prev,
        sub_category_code: "",
        sub_category_name: "",
      }));
    }
  };
  
  const generateItemCode = () => {
    if (!newBudgetItem.category_code || !newBudgetItem.sub_category_code) return "";

    const mainCategory = budgetStructure.find(cat => cat.code === newBudgetItem.category_code);
    if (!mainCategory) return "";

    const subCategory = mainCategory.subCategories.find(sub => sub.subCode === newBudgetItem.sub_category_code);
    if (!subCategory) return "";

    const prefix = subCategory.itemsPrefix;
    const existingItemsWithPrefix = budgetData.filter(
        item => item.project_id === newBudgetItem.project_id && item.item_code?.startsWith(prefix + ".")
    );
    
    const existingNumbers = existingItemsWithPrefix
      .map(item => {
        const parts = item.item_code.split('.');
        return parseInt(parts[parts.length - 1], 10);
      })
      .filter(num => !isNaN(num));
      
    const nextNumber = existingNumbers.length > 0 ? Math.max(...existingNumbers) + 1 : 1;
    const nextRunningNumber = nextNumber.toString().padStart(3, '0');
      
    return `${prefix}.${nextRunningNumber}`;
  };

  useEffect(() => {
    if (newBudgetItem.category_code && newBudgetItem.sub_category_code && newBudgetItem.project_id) {
        const code = generateItemCode();
        setNewBudgetItem(prev => ({...prev, item_code: code}));
    }
  }, [newBudgetItem.category_code, newBudgetItem.sub_category_code, newBudgetItem.project_id, budgetData]);

  const filteredItems = useMemo(() => budgetData.filter(item => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = item.description?.toLowerCase().includes(searchLower) ||
        (item.category_name || item.category)?.toLowerCase().includes(searchLower) ||
        item.project_name?.toLowerCase().includes(searchLower) ||
        item.item_code?.toLowerCase().includes(searchLower);

    const matchesStage = !selectedStage || item.stage === selectedStage;
    const matchesCategory = !selectedCategory || (item.category_name === selectedCategory);

    return matchesSearch && matchesStage && matchesCategory;
  }), [budgetData, searchQuery, selectedStage, selectedCategory]);

  const { totalPlannedBudget, totalActualSpent, remainingBudget, budgetPercentage } = useMemo(() => {
    const planned = filteredItems.reduce((acc, item) => acc + (Number(item.planned_amount) || 0), 0);
    const actual = filteredItems.reduce((acc, item) => acc + (Number(item.agreements_amount) || 0), 0);
    const remaining = planned - actual;
    const percentage = planned > 0 ? (actual / planned) * 100 : (actual > 0 ? 100 : 0);
    return { totalPlannedBudget: planned, totalActualSpent: actual, remainingBudget: remaining, budgetPercentage: percentage };
  }, [filteredItems]);

  const categoryData = useMemo(() => {
    const result = {};
    mainCategoriesList.forEach(category => {
      const itemsInCategory = filteredItems.filter(item => (item.category_name === category.name || item.category === category.name));
      result[category.name] = {
        planned: itemsInCategory.reduce((acc, item) => acc + (Number(item.planned_amount) || 0), 0),
        actual: itemsInCategory.reduce((acc, item) => acc + (Number(item.agreements_amount) || 0), 0)
      };
    });
    return result;
  }, [filteredItems]);

  const handleEditItem = (item) => {
    setCurrentItem({...item}); // Spread to create a new object for editing
    setShowEditDialog(true);
  };

  const handleSaveItem = async () => {
    if (!currentItem || !currentItem.id) {
      console.error("No current item or item ID to update.");
      alert("שגיאה: לא נבחר פריט לעדכון או שחסר מזהה פריט.");
      return;
    }
  
    try {
      const itemToUpdate = { ...currentItem }; // Work with a copy
  
      // Recalculate status based on potentially changed planned_amount and existing agreements
      // Ensure agreements data for the project is available; might need to reload if not already present
      const projectAgreements = agreements.length > 0 ? agreements : (await Agreement.filter({ project_site_id: itemToUpdate.project_id }) || []);
      itemToUpdate.status = calculateItemStatusWithAgreements(itemToUpdate, projectAgreements);
  
      // Remove any client-side calculated fields before sending to backend
      delete itemToUpdate.status_calculated;
      delete itemToUpdate.project_name; 
      delete itemToUpdate.agreements_amount;
      delete itemToUpdate.agreements_count;
      delete itemToUpdate.related_agreements;
      // The backend schema should handle id, created_date, updated_date, created_by
      
      await BudgetItem.update(itemToUpdate.id, itemToUpdate);
      
      await loadBudgetItems(selectedProject); 
      
      setShowEditDialog(false);
      setCurrentItem(null);
    } catch (error) {
      console.error("שגיאה בעדכון פריט תקציב:", error);
      alert(`שגיאה בעדכון פריט: ${error.message || 'אירעה שגיאה לא צפויה.'}`);
    }
  };
  

  const handleAddBudgetItem = async () => {
    try {
      if (!newBudgetItem.project_id) {
        alert("יש לבחור פרויקט");
        return;
      }
      if (!newBudgetItem.category_code || !newBudgetItem.category_name) {
        alert("יש לבחור קטגוריה ראשית");
        return;
      }
      if (!newBudgetItem.sub_category_code || !newBudgetItem.sub_category_name) {
        alert("יש לבחור תת-קטגוריה");
        return;
      }
      
      const finalItemCode = generateItemCode(); 
       if (!finalItemCode) {
           alert("לא ניתן היה ליצור קוד פריט. בדוק בחירת קטגוריות ופרויקט.");
           return;
       }

      if (!newBudgetItem.description.trim()) {
        alert("יש להזין תיאור פריט");
        return;
      }
      if (!newBudgetItem.unit_of_measure.trim()) {
        alert("יש להזין יחידת מידה");
        return;
      }
      
      // Agreements for current project (might be empty if none exist or not loaded yet)
      const projectAgreements = agreements.length > 0 ? agreements : (await Agreement.filter({ project_site_id: newBudgetItem.project_id }) || []);
      const initialStatus = calculateItemStatusWithAgreements(newBudgetItem, projectAgreements);
      
      const newItemToSave = {
        project_id: newBudgetItem.project_id,
        category_code: newBudgetItem.category_code,
        category_name: newBudgetItem.category_name,
        sub_category_code: newBudgetItem.sub_category_code,
        sub_category_name: newBudgetItem.sub_category_name,
        item_code: finalItemCode,
        stage: newBudgetItem.stage,
        description: newBudgetItem.description,
        unit_of_measure: newBudgetItem.unit_of_measure,
        planned_amount: parseFloat(newBudgetItem.planned_amount) || 0,
        actual_amount: 0, // New items usually start with 0 actual_amount (direct cost). Agreements are separate.
        status: initialStatus, 
        notes: newBudgetItem.notes
      };
      
      await BudgetItem.create(newItemToSave);
      
      await loadBudgetItems(newBudgetItem.project_id);
      
      setNewBudgetItem({
        project_id: selectedProject, 
        category_code: "",
        category_name: "",
        sub_category_code: "",
        sub_category_name: "",
        item_code: "",
        stage: stages[0],
        description: "",
        unit_of_measure: "",
        planned_amount: 0,
        actual_amount: 0,
        status: "in_budget",
        notes: ""
      });
      setSelectedMainCategoryCode(""); 
      setAvailableSubCategories([]); 
      setShowAddDialog(false); 
    } catch (error) {
      console.error("שגיאה בהוספת פריט תקציב:", error);
      alert(`שגיאה בהוספת פריט: ${error.message || 'אירעה שגיאה לא צפויה.'}`);
    }
  };

  const handleExcelUpload = (event) => {
    console.log("Excel upload triggered", event.target.files);
    setImportErrors(["פונקציונליות ייבוא מאקסל עדיין בפיתוח."]);
  };

  const handleExportToExcel = () => {
    console.log("Excel export triggered");
    alert("פונקציונליות ייצוא לאקסל עדיין בפיתוח.");
  };

  return (
    <div className="min-h-[calc(100vh-120px)] p-6 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-3">
              <Briefcase className="h-7 w-7 text-orange-500" />
              ניהול תקציב פרויקט
            </h1>
            <p className="text-gray-600 mt-1">
              מעקב וניהול תקציבי פרויקט, זיהוי חריגות והשוואה לפרויקטים דומים
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button 
              variant="outline"
              onClick={() => navigate(createPageUrl('Dashboard'))}
            >
              <ArrowRight className="ml-2 h-4 w-4" />
              חזרה לדשבורד
            </Button>
            
            {isAdmin && (
              <>
                <Button 
                  variant="outline" 
                  className="bg-green-50 text-green-700 border-green-200 hover:bg-green-100"
                  onClick={handleExportToExcel}
                >
                  <Download className="ml-2 h-4 w-4" />
                  ייצוא לאקסל
                </Button>
                
                <Button 
                  variant="outline" 
                  className="bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
                  onClick={() => setShowImportDialog(true)}
                >
                  <Upload className="ml-2 h-4 w-4" />
                  ייבוא מאקסל
                </Button>
                
                <Button 
                  className="bg-orange-600 hover:bg-orange-700 text-white"
                  onClick={() => {
                    setNewBudgetItem({...newBudgetItem, project_id: selectedProject || (projects[0]?.id || "")}); 
                    setShowAddDialog(true);
                  }}
                >
                  <Plus className="ml-2 h-4 w-4" />
                  הוסף פריט תקציב
                </Button>
              </>
            )}
          </div>
        </div>

        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
              <div className="font-medium min-w-[100px]">בחר פרויקט:</div>
              <Select value={selectedProject} onValueChange={handleProjectChange}>
                <SelectTrigger className="w-full md:w-[300px]">
                  <SelectValue placeholder="בחר פרויקט" />
                </SelectTrigger>
                <SelectContent>
                  {projects.map(project => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card className="bg-white">
            <CardContent className="p-4 flex flex-col items-center">
              <p className="text-sm text-gray-500 mb-1">סה"כ תקציב מתוכנן</p>
              <p className="text-2xl font-bold">₪{totalPlannedBudget.toLocaleString()}</p>
            </CardContent>
          </Card>
          
          <Card className="bg-white">
            <CardContent className="p-4 flex flex-col items-center">
              <p className="text-sm text-gray-500 mb-1">סה"כ התחייבויות (הסכמים)</p>
              <p className="text-2xl font-bold">₪{totalActualSpent.toLocaleString()}</p>
            </CardContent>
          </Card>
          
          <Card className={`${remainingBudget >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
            <CardContent className="p-4 flex flex-col items-center">
              <p className="text-sm text-gray-500 mb-1">יתרה תקציבית (מול הסכמים)</p>
              <p className={`text-2xl font-bold ${remainingBudget >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ₪{remainingBudget.toLocaleString()}
              </p>
            </CardContent>
          </Card>
          
          <Card className="bg-white">
            <CardContent className="p-4 flex flex-col items-center">
              <p className="text-sm text-gray-500 mb-1">ניצול תקציבי (עפ\"י הסכמים)</p>
              <p className="text-2xl font-bold">{budgetPercentage.toFixed(1)}%</p>
              <Progress 
                value={budgetPercentage > 100 ? 100 : budgetPercentage} 
                className="h-2 mt-2" 
                indicatorClassName={
                  budgetPercentage > 100 ? "bg-red-500" : 
                  budgetPercentage > 90 ? "bg-yellow-500" : "bg-green-500"
                }
              />
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="table" value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="table">טבלת תקציב</TabsTrigger>
            <TabsTrigger value="chart">תרשים השוואתי</TabsTrigger>
            <TabsTrigger value="exceeding">חריגות תקציב</TabsTrigger>
          </TabsList>
          
          <div className="flex flex-col md:flex-row gap-4 mb-4 items-center">
            <div className="relative flex-1 w-full">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input 
                placeholder="חיפוש לפי תיאור, קטגוריה, קוד או פרויקט..." 
                className="pr-10 w-full"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            <Select value={selectedStage} onValueChange={setSelectedStage}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="סנן לפי שלב" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={null}>כל השלבים</SelectItem>
                {stages.map(stage => (
                  <SelectItem key={stage} value={stage}>{stage}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full md:w-[220px]">
                <SelectValue placeholder="סנן לפי קטגוריה ראשית" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={null}>כל הקטגוריות</SelectItem>
                {mainCategoriesList.map(category => (
                  <SelectItem key={category.code} value={category.name}>{category.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <TabsContent value="table" className="space-y-4">
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader className="bg-gray-50">
                      <TableRow>
                        <TableHead>קוד סעיף</TableHead>
                        <TableHead>שלב</TableHead>
                        <TableHead>קטגוריה ראשית</TableHead>
                        <TableHead>תת-קטגוריה</TableHead>
                        <TableHead>תיאור</TableHead>
                        <TableHead className="text-center">תקציב מתוכנן</TableHead>
                        <TableHead className="text-center">סך הסכמים</TableHead>
                        <TableHead className="text-center">יתרה/חריגה</TableHead>
                        <TableHead className="text-center">ניצול מהסכמים</TableHead>
                        <TableHead className="text-center">סטטוס (מול הסכמים)</TableHead>
                        <TableHead className="text-center">פעולות</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoading ? (
                        <TableRow>
                          <TableCell colSpan={11} className="text-center py-8">
                            <div className="flex flex-col items-center">
                              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-2"></div>
                              <p className="text-gray-500">טוען נתונים...</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : filteredItems.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={11} className="text-center py-8">
                            <div className="flex flex-col items-center">
                              <Info className="h-12 w-12 text-gray-300 mb-2" />
                              <p className="text-gray-500">לא נמצאו פריטים מתאימים</p>
                              {!selectedProject && <p className="text-sm text-gray-400 mt-1">יש לבחור פרויקט כדי להציג נתונים.</p>}
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredItems.map(item => {
                          const plannedAmount = Number(item.planned_amount) || 0;
                          const agreementsAmount = Number(item.agreements_amount) || 0;
                          const difference = plannedAmount - agreementsAmount;
                          const percentage = plannedAmount > 0 
                            ? (agreementsAmount / plannedAmount) * 100 
                            : (agreementsAmount > 0 ? 100 : 0); 
                          const currentStatusToDisplay = item.status_calculated; 
                            
                          return (
                            <TableRow key={item.id}>
                              <TableCell className="font-mono text-xs">{item.item_code}</TableCell>
                              <TableCell>{item.stage}</TableCell>
                              <TableCell>{item.category_name || item.category}</TableCell>
                              <TableCell>{item.sub_category_name || item.sub_category || '-'}</TableCell>
                              <TableCell className="font-medium max-w-xs truncate" title={item.description}>
                                {item.description}
                                {item.agreements_count > 0 && (
                                  <Badge variant="secondary" className="text-xs text-blue-600 mt-1 block w-fit">
                                    {item.agreements_count} הסכמים
                                  </Badge>
                                )}
                              </TableCell>
                              <TableCell className="text-center">₪{plannedAmount.toLocaleString()}</TableCell>
                              <TableCell className="text-center">₪{agreementsAmount.toLocaleString()}</TableCell>
                              <TableCell className={`text-center font-medium ${difference >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {difference >= 0 ? '+' : ''}{difference.toLocaleString()} ₪
                              </TableCell>
                              <TableCell className="text-center">{percentage.toFixed(0)}%</TableCell>
                              <TableCell className="text-center">
                                <Badge variant="outline" className={`${statusColors[currentStatusToDisplay] || statusColors['in_budget']} whitespace-nowrap`}>
                                  {statusLabels[currentStatusToDisplay] || statusLabels['in_budget']}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-center">
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => handleEditItem(item)}
                                  disabled={!isAdmin} 
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="chart" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">התפלגות תקציב והתחייבויות לפי קטגוריות</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-center">
                <div className="flex items-center justify-center w-full h-80 text-center">
                  <BarChart3 className="w-32 h-32 text-blue-500" /> 
                  <p className="ml-4 text-gray-500">תרשים עמודות יתווסף כאן (הצגה של תקציב מול התחייבויות לכל קטגוריה)</p>
                </div>
                
                <div className="w-full mt-8">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>קטגוריה</TableHead>
                        <TableHead className="text-center">תקציב מתוכנן</TableHead>
                        <TableHead className="text-center">התחייבויות (הסכמים)</TableHead>
                        <TableHead className="text-center">ניצול באחוזים</TableHead>
                        <TableHead className="text-center">התקדמות</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {Object.entries(categoryData)
                        .filter(([categoryName, data]) => data.planned > 0 || data.actual > 0) 
                        .map(([categoryName, data]) => {
                          const percentage = data.planned > 0 ? (data.actual / data.planned) * 100 : (data.actual > 0 ? 100 : 0);
                          return (
                            <TableRow key={categoryName}>
                              <TableCell className="font-medium">{categoryName}</TableCell>
                              <TableCell className="text-center">₪{data.planned.toLocaleString()}</TableCell>
                              <TableCell className="text-center">₪{data.actual.toLocaleString()}</TableCell>
                              <TableCell className="text-center">{percentage.toFixed(1)}%</TableCell>
                              <TableCell>
                                <Progress 
                                  value={percentage > 100 ? 100 : percentage} 
                                  className="h-2"
                                  indicatorClassName={
                                    percentage > 100 ? 'bg-red-500' : 
                                    percentage > 90 ? 'bg-yellow-500' : 'bg-green-500'
                                  }
                                />
                              </TableCell>
                            </TableRow>
                          );
                        })}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="exceeding" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">
                  <div className="flex items-center">
                    <AlertTriangle className="h-5 w-5 text-red-500 ml-2" />
                    חריגות תקציביות (תקציב מול הסכמים)
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {filteredItems.filter(item => item.status_calculated !== 'in_budget').length === 0 ? (
                  <div className="text-center py-12">
                    <CheckCircle className="h-16 w-16 mx-auto text-green-500 mb-4" />
                    <h3 className="text-xl font-medium text-green-700">אין חריגות תקציביות!</h3>
                    <p className="text-gray-600 mt-2">כל ההסכמים נמצאים במסגרת התקציב המתוכנן</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="space-y-4">
                      {filteredItems
                        .filter(item => item.status_calculated === 'exceeding')
                        .map(item => {
                          const planned = Number(item.planned_amount) || 0;
                          const agreements = Number(item.agreements_amount) || 0;
                          const percentage = planned > 0 ? (agreements / planned) * 100 : (agreements > 0 ? Infinity : 0);
                          const difference = agreements - planned;
                          
                          return (
                            <Card key={item.id} className="border-red-300 bg-red-50">
                              <CardContent className="p-4">
                                <div className="flex flex-col md:flex-row justify-between">
                                  <div>
                                    <h4 className="font-semibold">{item.description}</h4>
                                    <div className="text-sm text-gray-600">
                                      {item.category_name || item.category} | {item.stage}
                                    </div>
                                    <div className="text-sm text-blue-600 mt-1">
                                      {item.agreements_count} הסכמים פעילים בקטגוריה זו
                                    </div>
                                  </div>
                                  
                                  <div className="mt-2 md:mt-0 flex flex-col md:items-end">
                                    <div className="flex items-center text-red-700 font-medium">
                                      <XCircle className="h-4 w-4 ml-1" />
                                      חריגה של ₪{difference.toLocaleString()} {planned > 0 ? `(${(percentage - 100).toFixed(1)}%)` : ''}
                                    </div>
                                    <div className="text-sm mt-1">
                                      תקציב: ₪{planned.toLocaleString()} | 
                                      הסכמים: ₪{agreements.toLocaleString()}
                                    </div>
                                  </div>
                                </div>
                                
                                <div className="mt-3">
                                  <div className="flex justify-between text-sm mb-1">
                                    <span>ניצול תקציבי על ידי הסכמים:</span>
                                    <span>{percentage === Infinity ? "אין תקציב" : `${percentage.toFixed(1)}%`}</span>
                                  </div>
                                  <Progress 
                                    value={percentage === Infinity ? 100 : (percentage > 100 ? 100 : percentage)}
                                    className="h-2 bg-gray-200"
                                    indicatorClassName="bg-red-500"
                                  />
                                </div>

                                {item.related_agreements && item.related_agreements.length > 0 && (
                                  <div className="mt-4 p-3 bg-white rounded border">
                                    <h5 className="font-medium text-sm mb-2">הסכמים בקטגוריה זו:</h5>
                                    <div className="space-y-1">
                                      {item.related_agreements.map(agreement => (
                                        <div key={agreement.id} className="flex justify-between text-xs">
                                          <span>{agreement.agreement_title || agreement.contractor_name}</span>
                                          <span>₪{(Number(agreement.total_amount) || 0).toLocaleString()}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </CardContent>
                            </Card>
                          );
                        })}
                    </div>
                    
                    <div>
                      <h3 className="text-lg font-semibold mb-3 flex items-center">
                        <AlertTriangle className="h-5 w-5 text-yellow-500 ml-2" />
                        קטגוריות בסיכון לחריגה (מעל 90% ניצול)
                      </h3>
                      
                      <div className="space-y-3">
                        {filteredItems
                          .filter(item => item.status_calculated === 'warning')
                          .map(item => {
                            const planned = Number(item.planned_amount) || 0;
                            const agreements = Number(item.agreements_amount) || 0;
                            const percentage = planned > 0 ? (agreements / planned) * 100 : (agreements > 0 ? 100 : 0);
                            
                            return (
                              <Card key={item.id} className="border-yellow-300 bg-yellow-50">
                                <CardContent className="p-4">
                                  <div className="flex flex-col md:flex-row justify-between">
                                    <div>
                                      <h4 className="font-semibold">{item.description}</h4>
                                      <div className="text-sm text-gray-600">
                                        {item.category_name || item.category} | {item.stage}
                                      </div>
                                      <div className="text-sm text-blue-600 mt-1">
                                        {item.agreements_count} הסכמים פעילים בקטגוריה זו
                                      </div>
                                    </div>
                                    
                                    <div className="mt-2 md:mt-0 flex flex-col md:items-end">
                                      <div className="flex items-center text-yellow-700 font-medium">
                                        <AlertTriangle className="h-4 w-4 ml-1" />
                                        ניצול של {percentage.toFixed(1)}% מהתקציב
                                      </div>
                                      <div className="text-sm mt-1">
                                        תקציב: ₪{planned.toLocaleString()} | 
                                        הסכמים: ₪{agreements.toLocaleString()}
                                      </div>
                                    </div>
                                  </div>
                                  
                                  <div className="mt-3">
                                    <Progress value={percentage} className="h-2 bg-yellow-200" indicatorClassName="bg-yellow-500" />
                                  </div>
                                </CardContent>
                              </Card>
                            );
                          })}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      
      {currentItem && (
        <Dialog open={showEditDialog} onOpenChange={(isOpen) => { setShowEditDialog(isOpen); if (!isOpen) setCurrentItem(null); }}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>עריכת פריט תקציב: {currentItem.description}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4 max-h-[70vh] overflow-y-auto pr-2 pl-2">
              <div className="space-y-1">
                <Label>קטגוריה</Label>
                <Input value={`${currentItem.category_name || ''} (${currentItem.category_code || ''})`} readOnly disabled className="bg-gray-100" />
              </div>
               <div className="space-y-1">
                <Label>תת-קטגוריה</Label>
                <Input value={`${currentItem.sub_category_name || currentItem.sub_category || ''} (${currentItem.sub_category_code || ''})`} readOnly disabled className="bg-gray-100" />
              </div>
              <div className="space-y-1">
                <Label>קוד סעיף</Label>
                <Input value={currentItem.item_code || ''} readOnly disabled className="bg-gray-100" />
              </div>
              <div className="space-y-1">
                <Label htmlFor="edit_description">תיאור</Label>
                <Input 
                  id="edit_description"
                  value={currentItem.description || ''} 
                  onChange={(e) => setCurrentItem({...currentItem, description: e.target.value})} 
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="edit_unit_of_measure">יחידת מידה</Label>
                <Input 
                  id="edit_unit_of_measure"
                  value={currentItem.unit_of_measure || ''} 
                  onChange={(e) => setCurrentItem({...currentItem, unit_of_measure: e.target.value})} 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="edit_planned_amount">תקציב מתוכנן</Label>
                  <Input 
                    id="edit_planned_amount"
                    type="number" 
                    value={currentItem.planned_amount || 0} 
                    onChange={(e) => setCurrentItem({...currentItem, planned_amount: Number(e.target.value)})} 
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="edit_actual_amount">סך הסכמים</Label>
                  <Input 
                    id="edit_actual_amount"
                    type="number" 
                    value={currentItem.agreements_amount || 0} 
                    disabled 
                    className="bg-gray-100"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor="edit_stage">שלב</Label>
                <Select 
                  value={currentItem.stage || ''} 
                  onValueChange={(value) => setCurrentItem({...currentItem, stage: value})}
                >
                  <SelectTrigger id="edit_stage">
                    <SelectValue placeholder="בחר שלב" />
                  </SelectTrigger>
                  <SelectContent>
                    {stages.map(stage => <SelectItem key={stage} value={stage}>{stage}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="edit_notes">הערות</Label>
                <Textarea 
                  id="edit_notes"
                  value={currentItem.notes || ''} 
                  onChange={(e) => setCurrentItem({...currentItem, notes: e.target.value})} 
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setShowEditDialog(false); setCurrentItem(null);}}>ביטול</Button>
              <Button onClick={handleSaveItem}>שמור שינויים</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* דיאלוג הוספת פריט תקציב חדש */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>הוספת פריט תקציב חדש</DialogTitle>
            <DialogDescription>
              מלא את הפרטים הבאים כדי להוסיף פריט תקציב חדש לפרויקט
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4 max-h-[70vh] overflow-y-auto pr-2 pl-2">
            {/* ... keep existing code (Project selection, Main Category, Sub Category, Item Code, Description) ... */}
            <div className="space-y-2">
              <Label htmlFor="add_project_id">פרויקט</Label>
              <Select
                value={newBudgetItem.project_id}
                onValueChange={(value) => {
                  setNewBudgetItem({ 
                    ...newBudgetItem, 
                    project_id: value, 
                    category_code: "", 
                    category_name: "", 
                    sub_category_code: "", 
                    sub_category_name: "", 
                    item_code: "" 
                  });
                  setSelectedMainCategoryCode("");
                  setAvailableSubCategories([]);
                }}
              >
                <SelectTrigger id="add_project_id" className={!newBudgetItem.project_id ? "border-red-500" : ""}>
                  <SelectValue placeholder="בחר פרויקט" />
                </SelectTrigger>
                <SelectContent>
                  {projects.map(project => (
                    <SelectItem key={project.id} value={project.id}>{project.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="add_main_category_code">קטגוריה ראשית</Label>
                <Select
                  value={selectedMainCategoryCode}
                  onValueChange={handleMainCategoryChange}
                  disabled={!newBudgetItem.project_id}
                >
                  <SelectTrigger id="add_main_category_code" className={!selectedMainCategoryCode && !!newBudgetItem.project_id ? "border-red-500" : ""}>
                    <SelectValue placeholder="בחר קטגוריה ראשית" />
                  </SelectTrigger>
                  <SelectContent>
                    {mainCategoriesList.map(category => (
                      <SelectItem key={category.code} value={category.code}>
                        {category.name} ({category.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="add_sub_category_code">תת-קטגוריה</Label>
                <Select
                  value={newBudgetItem.sub_category_code ? availableSubCategories.find(sub => sub.subCode === newBudgetItem.sub_category_code)?.itemsPrefix || "" : ""}
                  onValueChange={handleSubCategoryChange}
                  disabled={availableSubCategories.length === 0 || !selectedMainCategoryCode}
                >
                  <SelectTrigger id="add_sub_category_code" className={!newBudgetItem.sub_category_code && availableSubCategories.length > 0 && selectedMainCategoryCode ? "border-red-500" : ""}>
                    <SelectValue placeholder={!selectedMainCategoryCode ? "בחר קטגוריה ראשית תחילה" : "בחר תת-קטגוריה"} />
                  </SelectTrigger>
                  <SelectContent>
                    {availableSubCategories.map(subCategory => (
                      <SelectItem key={subCategory.itemsPrefix} value={subCategory.itemsPrefix}>
                        {subCategory.name} ({subCategory.itemsPrefix})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="add_item_code">קוד סעיף (יחושב אוטומטית)</Label>
              <Input
                id="add_item_code"
                value={newBudgetItem.item_code}
                readOnly
                className="bg-gray-100"
                placeholder="לדוגמה: 01.01.001"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="add_description">תיאור הפריט</Label>
              <Input
                id="add_description"
                value={newBudgetItem.description || ''}
                onChange={(e) => setNewBudgetItem({ ...newBudgetItem, description: e.target.value })}
                placeholder="תיאור מפורט של הפריט"
                className={!newBudgetItem.description.trim() && newBudgetItem.project_id ? "border-red-500" : ""}
              />
            </div>
            
            {/* This is the problematic grid according to the error line */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="add_unit_of_measure">יחידת מידה</Label>
                <Input
                  id="add_unit_of_measure"
                  value={newBudgetItem.unit_of_measure || ''}
                  onChange={(e) => setNewBudgetItem({ ...newBudgetItem, unit_of_measure: e.target.value })}
                  placeholder="לדוגמה: מטר, יחידה, קג" // Changed placeholder
                  className={!newBudgetItem.unit_of_measure.trim() && newBudgetItem.project_id ? "border-red-500" : ""}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="add_stage">שלב בפרויקט</Label>
                <Select
                  value={newBudgetItem.stage}
                  onValueChange={(value) => setNewBudgetItem({ ...newBudgetItem, stage: value })}
                >
                  <SelectTrigger id="add_stage">
                    <SelectValue placeholder="בחר שלב" />
                  </SelectTrigger>
                  <SelectContent>
                    {stages.map(stage => (
                      <SelectItem key={stage} value={stage}>{stage}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="add_planned_amount">תקציב מתוכנן (₪)</Label>
              <Input
                id="add_planned_amount"
                type="number"
                value={newBudgetItem.planned_amount}
                onChange={(e) => setNewBudgetItem({ ...newBudgetItem, planned_amount: Number(e.target.value) || 0 })}
                placeholder="סכום"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="add_notes">הערות</Label>
              <Textarea
                id="add_notes"
                value={newBudgetItem.notes || ''}
                onChange={(e) => setNewBudgetItem({ ...newBudgetItem, notes: e.target.value })}
                placeholder="הערות נוספות..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>
              ביטול
            </Button>
            <Button onClick={handleAddBudgetItem}>
              הוסף פריט
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ... keep existing code (Import Dialog, and the rest of the component export) ... */}
      <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>ייבוא פריטי תקציב מאקסל</DialogTitle>
            <DialogDescription>
              העלה קובץ אקסל עם פריטי תקציב לפרויקט הנבחר
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <h3 className="font-medium mb-2">הנחיות פורמט:</h3>
              <ul className="list-disc list-inside text-sm space-y-1">
                <li>הקובץ צריך להכיל את העמודות הבאות (עם כותרות זהות באנגלית): category_code, category_name, sub_category_code, sub_category_name, item_code, description, unit_of_measure, planned_amount, stage</li>
                <li>עמודות אופציונליות: notes</li>
                <li>שורת הכותרת חייבת להופיע בשורה הראשונה</li>
                <li>קוד קטגוריה ותת-קטגוריה צריכים להיות תואמים לקודים המוגדרים במערכת</li>
              </ul>
            </div>
            
            <div className="p-2 border rounded">
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="w-8 h-8 mb-3 text-gray-500" />
                  <p className="mb-2 text-sm text-gray-500">
                    <span className="font-semibold">לחץ להעלאת קובץ</span> או גרור לכאן
                  </p>
                  <p className="text-xs text-gray-500">XLSX, XLS</p>
                </div>
                <input 
                  type="file" 
                  className="hidden" 
                  accept=".xlsx,.xls" 
                  onChange={handleExcelUpload}
                />
              </label>
            </div>
            
            {importErrors.length > 0 && (
              <div className="bg-red-50 p-3 rounded border border-red-200">
                <h4 className="font-medium text-red-800 mb-2">שגיאות בקובץ:</h4>
                <ul className="list-disc list-inside text-sm text-red-700 space-y-1">
                  {importErrors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowImportDialog(false)}>סגור</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default withPermission(BudgetPageComponent, 'צפייה_בתקציב');
