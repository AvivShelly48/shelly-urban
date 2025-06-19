
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Agreement } from '@/api/entities';
import { Contractor } from '@/api/entities';
import { ConstructionSite } from '@/api/entities'; // Import ConstructionSite entity
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  FileText, 
  PlusCircle, 
  Edit, 
  Trash2, 
  Search, 
  ArrowUpDown, 
  ChevronDown, 
  ChevronUp, 
  Building, 
  Briefcase,
  DollarSign,
  CalendarDays,
  MoreHorizontal,
  Filter,
  ListFilter,
  Receipt,
  CheckCircle
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { format } from "date-fns";
import { he } from "date-fns/locale";
import { withPermission } from '@/components/auth/permissions';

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

const statusColors = {
  "טיוטה": "bg-gray-100 text-gray-700 border-gray-300",
  "בהמתנה לחתימה": "bg-yellow-100 text-yellow-700 border-yellow-300",
  "בתוקף": "bg-green-100 text-green-700 border-green-300",
  "הסתיים": "bg-blue-100 text-blue-700 border-blue-300",
  "בוטל": "bg-red-100 text-red-700 border-red-300",
};

const paymentStatusColors = {
  "לא שולם": "bg-orange-100 text-orange-700 border-orange-300",
  "שולם חלקית": "bg-yellow-100 text-yellow-700 border-yellow-300",
  "שולם במלואו": "bg-green-100 text-green-700 border-green-300",
  "באיחור בתשלום": "bg-red-100 text-red-700 border-red-300",
};

function AgreementsPageComponent() {
  const [agreements, setAgreements] = useState([]);
  const [contractors, setContractors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'agreement_number', direction: 'ascending' });
  const [filters, setFilters] = useState({
    projectSite: 'all',
    workType: 'all',
    status: 'all',
  });
  const [currentProjectId, setCurrentProjectId] = useState(null);
  const [currentProjectName, setCurrentProjectName] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    fetchData();
  }, [location.search]); // Depend on location.search to re-fetch if URL changes

  const fetchData = async () => {
    setIsLoading(true);
    try {
      // קריאת projectId מה-URL
      const urlParams = new URLSearchParams(location.search);
      const projectIdFromUrl = urlParams.get('projectId');
      setCurrentProjectId(projectIdFromUrl);

      const contractorsData = await Contractor.list();
      setContractors(contractorsData);

      // טען הסכמים
      let agreementsData;
      if (projectIdFromUrl) {
        // אם יש פרויקט נבחר, סנן רק הסכמים של הפרויקט הזה
        agreementsData = await Agreement.filter({ project_site_id: projectIdFromUrl });
        
        // טען שם הפרויקט
        try {
          const project = await ConstructionSite.get(projectIdFromUrl);
          if (project) {
            setCurrentProjectName(project.name);
          } else {
            setCurrentProjectName(''); // Clear if project not found
          }
        } catch (error) {
          console.error("שגיאה בטעינת פרטי פרויקט:", error);
          setCurrentProjectName('');
        }
      } else {
        // אם אין פרויקט נבחר, טען את כל ההסכמים
        agreementsData = await Agreement.list();
        setCurrentProjectName(''); // Clear project name if no project ID in URL
      }
      
      setAgreements(agreementsData);

    } catch (error) {
      console.error("שגיאה בטעינת נתונים:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({ ...prev, [filterName]: value }));
  };

  const filteredAndSortedAgreements = useMemo(() => {
    let filteredItems = [...agreements];

    if (searchTerm) {
      filteredItems = filteredItems.filter(agreement =>
        Object.values(agreement).some(val =>
          String(val).toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }

    if (filters.projectSite !== 'all') {
      filteredItems = filteredItems.filter(a => a.project_site_id === filters.projectSite);
    }
    if (filters.workType !== 'all') {
      filteredItems = filteredItems.filter(a => a.work_type === filters.workType);
    }
    if (filters.status !== 'all') {
      filteredItems = filteredItems.filter(a => a.status === filters.status);
    }
    
    if (sortConfig.key !== null) {
      filteredItems.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return filteredItems;
  }, [agreements, searchTerm, sortConfig, filters]);

  const handleDelete = async (id) => {
    if (window.confirm('האם אתה בטוח שברצונך למחוק הסכם זה? הפעולה תמחק גם את החשבונות המשויכים אליו.')) {
      try {
        await Agreement.delete(id);
        fetchData();
      } catch (error) {
        console.error("שגיאה במחיקת הסכם:", error);
      }
    }
  };
  
  const SortableHeader = ({ columnKey, title }) => {
    const isSorted = sortConfig.key === columnKey;
    const Icon = isSorted ? (sortConfig.direction === 'ascending' ? ChevronUp : ChevronDown) : ArrowUpDown;
    return (
      <TableHead onClick={() => handleSort(columnKey)} className="cursor-pointer hover:bg-gray-50 whitespace-nowrap">
        <div className="flex items-center">
          {title}
          <Icon className="mr-2 h-4 w-4" />
        </div>
      </TableHead>
    );
  };

  const projectSites = useMemo(() => {
    const uniqueSites = new Map();
    agreements.forEach(a => {
      if (a.project_site_id && a.project_site_name) {
        uniqueSites.set(a.project_site_id, { id: a.project_site_id, name: a.project_site_name });
      }
    });
    return Array.from(uniqueSites.values());
  }, [agreements]);
  
  const statuses = useMemo(() => Array.from(new Set(agreements.map(a => a.status))), [agreements]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('he-IL', { style: 'currency', currency: 'ILS', minimumFractionDigits: 0 }).format(amount || 0);
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return format(new Date(dateString), 'dd/MM/yyyy', { locale: he });
  }
  
  const navigateToContractorDetails = (contractorId, event) => {
    event.stopPropagation();
    if (contractorId && contractorId !== "unknown") {
      navigate(createPageUrl(`ContractorDetails?id=${contractorId}`));
    } else {
      console.warn("חסר מזהה קבלן עבור ניווט");
    }
  };

  const navigateToContractorInvoices = (contractorId) => {
    if (contractorId && contractorId !== "unknown") {
      navigate(createPageUrl(`ContractorInvoices?contractorId=${contractorId}`));
    } else {
      console.warn("חסר מזהה קבלן עבור ניווט");
    }
  };
  
  const navigateToAgreementDetails = (agreementId, event) => {
    event.stopPropagation();
    navigate(createPageUrl(`AgreementDetails?id=${agreementId}`));
  };

  const workTypes = useMemo(() => {
    return budgetCategoriesWithOptions.map(cat => cat.name);
  }, []);

  return (
    <div className="p-4 md:p-8 min-h-[calc(100vh-120px)] bg-gray-50">
      <div className="max-w-full mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center">
            <FileText className="ml-3 h-7 w-7 text-blue-600" />
            ניהול הסכמי קבלנים
            {currentProjectName && (
              <span className="text-lg text-blue-600 mr-3">- {currentProjectName}</span>
            )}
          </h1>
          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            <div className="relative flex-grow sm:flex-grow-0 sm:w-64">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                type="text"
                placeholder="חיפוש הסכמים..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10 w-full"
              />
            </div>
            <Button 
              onClick={() => navigate(createPageUrl('AddAgreement'))}
              className="bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap"
            >
              <PlusCircle className="ml-2 h-5 w-5" />
              הוסף הסכם חדש
            </Button>
          </div>
        </div>

        {currentProjectId && (
          <div className="mb-4">
            <Badge variant="outline" className="bg-blue-50 text-blue-700">
              מציג הסכמים של פרויקט {currentProjectName} בלבד
            </Badge>
          </div>
        )}

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg flex items-center"><ListFilter className="ml-2 h-5 w-5" />סינון מתקדם</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Select value={filters.projectSite} onValueChange={(val) => handleFilterChange('projectSite', val)} disabled={!!currentProjectId}>
              <SelectTrigger><SelectValue placeholder="כל האתרים" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">כל האתרים</SelectItem>
                {projectSites.map(site => <SelectItem key={site.id} value={site.id}>{site.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={filters.workType} onValueChange={(val) => handleFilterChange('workType', val)}>
              <SelectTrigger><SelectValue placeholder="כל סוגי העבודות" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">כל סוגי העבודות</SelectItem>
                {workTypes.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={filters.status} onValueChange={(val) => handleFilterChange('status', val)}>
              <SelectTrigger><SelectValue placeholder="כל הסטטוסים" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">כל הסטטוסים</SelectItem>
                {statuses.map(status => <SelectItem key={status} value={status}>{status}</SelectItem>)}
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={() => setFilters({ projectSite: 'all', workType: 'all', status: 'all' })}>נקה סינונים</Button>
          </CardContent>
        </Card>

        {isLoading ? (
          <div className="space-y-4">
            {Array(5).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-lg" />
            ))}
          </div>
        ) : filteredAndSortedAgreements.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-md">
            <Building className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-lg font-medium text-gray-900">לא נמצאו הסכמים</h3>
            <p className="mt-1 text-sm text-gray-500">
              {currentProjectId ? `לא נמצאו הסכמים עבור פרויקט ${currentProjectName}` : "נסה לשנות את החיפוש או הסינון, או הוסף הסכם חדש."}
            </p>
          </div>
        ) : (
        <div className="bg-white shadow-md rounded-lg overflow-x-auto">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow>
                <SortableHeader columnKey="agreement_number" title="מס' הסכם" />
                <SortableHeader columnKey="contractor_name" title="קבלן" />
                <SortableHeader columnKey="project_site_name" title="אתר" />
                <SortableHeader columnKey="work_type" title="סוג עבודה" />
                <SortableHeader columnKey="total_amount" title="היקף חוזה (₪)" />
                <TableHead className="whitespace-nowrap">סטטוס תשלומים</TableHead>
                <SortableHeader columnKey="status" title="סטטוס הסכם" />
                <SortableHeader columnKey="start_date" title="תאריכים" />
                <TableHead className="text-center">פעולות</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAndSortedAgreements.map((agreement) => (
                <TableRow 
                  key={agreement.id} 
                  className="hover:bg-gray-50 cursor-pointer"
                  onClick={() => navigateToContractorInvoices(agreement.contractor_id)}
                >
                  <TableCell className="font-medium">{agreement.agreement_number}</TableCell>
                  <TableCell>
                    {agreement.contractor_name}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="bg-teal-100 text-teal-700 border-teal-300">
                        <Building className="ml-1 h-3 w-3" />
                        {agreement.project_site_name}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="bg-indigo-100 text-indigo-700 border-indigo-300">
                        <Briefcase className="ml-1 h-3 w-3" />
                        {agreement.work_type}
                    </Badge>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{formatCurrency(agreement.total_amount)}</TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <Badge variant="outline" className={`${paymentStatusColors[agreement.payment_status] || paymentStatusColors['לא שולם']} mb-1`}>
                        {agreement.payment_status}
                      </Badge>
                      <Progress 
                        value={(agreement.paid_amount / agreement.total_amount) * 100} 
                        className="h-1.5" 
                        indicatorClassName={agreement.payment_status === "שולם במלואו" ? "bg-green-500" : "bg-blue-500"}
                      />
                      <span className="text-xs text-gray-500 mt-0.5">
                        {formatCurrency(agreement.paid_amount)} / {formatCurrency(agreement.total_amount)}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`${statusColors[agreement.status] || statusColors['טיוטה']}`}>
                      {agreement.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-gray-600 whitespace-nowrap">
                    <div><span className="font-medium">התחלה:</span> {formatDate(agreement.start_date)}</div>
                    <div><span className="font-medium">סיום:</span> {formatDate(agreement.end_date)}</div>
                  </TableCell>
                  <TableCell className="text-center">
                    <DropdownMenu dir="rtl">
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => e.stopPropagation()}><MoreHorizontal className="h-4 w-4"/></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenuItem onClick={(e) => navigateToAgreementDetails(agreement.id, e)}>
                          <FileText className="ml-2 h-4 w-4" />
                          צפה בפרטי ההסכם
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => alert(`הצג חשבונות להסכם ${agreement.agreement_number}`)}>
                          <Receipt className="ml-2 h-4 w-4" />
                          הצג/נהל חשבונות
                        </DropdownMenuItem>
                         {agreement.document_url && 
                            <DropdownMenuItem onClick={() => window.open(agreement.document_url, '_blank')}>
                                <FileText className="ml-2 h-4 w-4" />
                                צפה בהסכם בדרייב
                            </DropdownMenuItem>
                         }
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleDelete(agreement.id)} className="text-red-600 hover:!text-red-600 hover:!bg-red-50">
                          <Trash2 className="ml-2 h-4 w-4" />
                          מחק הסכם
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        )}
      </div>
    </div>
  );
}

export default withPermission(AgreementsPageComponent, 'צפייה_בהסכמים');
