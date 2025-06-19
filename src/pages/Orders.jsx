
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { 
  ShoppingCart, 
  ArrowRight, 
  ArrowLeft, 
  Search,
  ShoppingBasket,
  FileText,
  BarChart2,
  Check,
  SendHorizontal,
  Download,
  UploadCloud,
  Package2 // הוספת אייקון לניהול מוצרים
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { withPermission } from '@/components/auth/permissions'; // הוספת ייבוא
import { toast } from "@/components/ui/use-toast"; // הוספת ייבוא תקין ל-toast

// שלבי התהליך המעודכנים
const workflowSteps = [
  {
    id: 'search',
    title: 'חיפוש פריט',
    description: 'חיפוש מוצרים, שירותים או ציוד לפי מפרט טכני או דרישות',
    icon: Search,
    color: 'bg-blue-500',
    link: 'ItemSearch',
    buttonText: 'חיפוש פריטים'
  },
  {
    id: 'basket',
    title: 'הוספה לסל',
    description: 'הוספת פריטים נבחרים לסל הקניות להזמנה',
    icon: ShoppingBasket,
    color: 'bg-indigo-500',
    link: 'OrderBasket',
    buttonText: 'סל הקניות'
  },
  {
    id: 'summary',
    title: 'סיכום הזמנה',
    description: 'סקירת פרטי ההזמנה והכמויות לפני השלב הבא',
    icon: FileText,
    color: 'bg-purple-500',
    link: 'OrderSummary',
    buttonText: 'סיכום הזמנה'
  },
  {
    id: 'compare',
    title: 'השוואת מחירים בין ספקים',
    description: 'השוואת מחירי הפריטים בין ספקים שונים לקבלת ההצעה המשתלמת ביותר',
    icon: BarChart2,
    color: 'bg-orange-500',
    link: 'PriceCompare',
    buttonText: 'השוואת מחירים'
  },
  {
    id: 'choose',
    title: 'בחירת הספק הזול ביותר',
    description: 'בחירת הספק המיטבי בהתאם לתמחור, זמינות ושירות',
    icon: Check,
    color: 'bg-green-500',
    link: 'ChooseSupplier',
    buttonText: 'בחירת ספק'
  },
  {
    id: 'approve',
    title: 'שליחה לאישור מנהל פרויקט',
    description: 'העברת ההזמנה לאישור סופי על ידי מנהל הפרויקט',
    icon: SendHorizontal,
    color: 'bg-red-500',
    link: 'ApprovalRequest',
    buttonText: 'שליחה לאישור'
  }
];

const orderStatusData = [
  { status: 'draft', label: 'טיוטה', count: 4, color: 'bg-gray-100 text-gray-800 border-gray-300' },
  { status: 'waiting_for_prices', label: 'ממתין למחירים', count: 7, color: 'bg-blue-100 text-blue-800 border-blue-300' },
  { status: 'price_comparison', label: 'בהשוואת מחירים', count: 3, color: 'bg-indigo-100 text-indigo-800 border-indigo-300' },
  { status: 'pending_approval', label: 'ממתין לאישור מנהל', count: 9, color: 'bg-yellow-100 text-yellow-800 border-yellow-300' },
  { status: 'approved', label: 'אושר', count: 6, color: 'bg-green-100 text-green-800 border-green-300' },
  { status: 'ordered', label: 'הוזמן מספק', count: 12, color: 'bg-purple-100 text-purple-800 border-purple-300' },
  { status: 'delivered', label: 'סופק', count: 15, color: 'bg-teal-100 text-teal-800 border-teal-300' },
  { status: 'cancelled', label: 'בוטל', count: 2, color: 'bg-red-100 text-red-800 border-red-300' }
];

function OrdersPageComponent() {
  const [activeTab, setActiveTab] = useState('workflow');
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [filteredItems, setFilteredItems] = useState([]); // צריך להגדיר את המשתנה הזה כראוי
  // const { toast } = {}; //  הסרת הגדרה לא נכונה של toast
  const Order = { create: () => Promise.resolve() }; // צריך להגדיר את המודל הזה כראוי
  const fetchOrders = () => Promise.resolve(); // צריך להגדיר את הפונקציה הזו כראוי


  async function exportToExcel() {
    try {
      // נשתמש בדוגמאות נתונים קשיחים כאשר filteredItems ריק
      const ordersSampleData = [
        {
          order_number: "ORD-001",
          order_date: "2023-11-05",
          status: "pending_approval",
          project_name: "מגדלי השקמה",
          supplier_name: "אלמוג בנייה בע\"מ",
          total_amount: 48500,
          notes: "חומרי בנייה ואינסטלציה לשלב א'"
        },
        {
          order_number: "ORD-002",
          order_date: "2023-11-08",
          status: "approved",
          project_name: "בית הירקון",
          supplier_name: "חשמל ישיר",
          total_amount: 35400,
          notes: "ציוד חשמל לקומות 3-5"
        },
        {
          order_number: "ORD-003",
          order_date: "2023-11-10",
          status: "ordered",
          project_name: "מתחם המרינה",
          supplier_name: "אינסטלציה צפון",
          total_amount: 62300,
          notes: "ציוד אינסטלציה ומיזוג אוויר"
        }
      ];

      // הכנת נתונים לייצוא - נשתמש בנתונים שיש או בדוגמאות
      const dataToExport = (filteredItems && filteredItems.length > 0 ? filteredItems : ordersSampleData).map(order => ({
        'מספר הזמנה': order.order_number || '',
        'תאריך': order.order_date || '',
        'סטטוס': orderStatusData.find(s => s.status === order.status)?.label || order.status || '',
        'פרויקט': order.project_name || '',
        'ספק': order.supplier_name || '',
        'סה"כ': (order.total_amount ? order.total_amount.toLocaleString() + ' ₪' : ''),
        'הערות': order.notes || ''
      }));

      // בדיקה אם ספריית SheetJS זמינה
      if (typeof window.XLSX !== 'undefined') {
        const XLSX = window.XLSX;
        const worksheet = XLSX.utils.json_to_sheet(dataToExport);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "הזמנות");

        // הגדרת רוחב עמודות
        const colWidths = [
          { wch: 15 }, // מספר הזמנה
          { wch: 12 }, // תאריך
          { wch: 15 }, // סטטוס
          { wch: 20 }, // פרויקט
          { wch: 20 }, // ספק
          { wch: 15 }, // סה"כ
          { wch: 30 }  // הערות
        ];
        worksheet['!cols'] = colWidths;

        // ייצוא הקובץ
        XLSX.writeFile(workbook, `orders_export_${new Date().toISOString().slice(0,10)}.xlsx`);

        toast({
          title: "ייצוא הושלם",
          description: `${dataToExport.length} הזמנות יוצאו בהצלחה`,
          variant: "default"
        });
        return;
      }

      // אם הספרייה לא זמינה, ייצוא ל-CSV
      let csvContent = "data:text/csv;charset=utf-8,\uFEFF";
      const headers = Object.keys(dataToExport[0]);
      csvContent += headers.join(",") + "\r\n";
      dataToExport.forEach(row => {
        const rowContent = headers.map(header => {
          const cell = row[header] || '';
          return typeof cell === 'string' && (cell.includes(',') || cell.includes('"')) 
            ? `"${cell.replace(/"/g, '""')}"` 
            : cell;
        });
        csvContent += rowContent.join(",") + "\r\n";
      });

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `orders_export_${new Date().toISOString().slice(0,10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast({
        title: "ייצוא הושלם",
        description: `${dataToExport.length} הזמנות יוצאו בהצלחה לקובץ CSV`,
        variant: "default"
      });
    } catch (error) {
      console.error("שגיאה בייצוא נתונים:", error);
      toast({
        title: "שגיאה בייצוא",
        description: "אירעה שגיאה בתהליך ייצוא הנתונים",
        variant: "destructive"
      });
    }
  }

  async function handleBulkImport(event) {
    const file = event.target.files[0];
    if (!file) return;

    setIsLoading(true);
    try {
      if ((file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) && typeof window.XLSX !== 'undefined') {
        const reader = new FileReader();
        reader.onload = async (e) => {
          try {
            const data = new Uint8Array(e.target.result);
            const workbook = window.XLSX.read(data, { type: 'array' });
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            const jsonData = window.XLSX.utils.sheet_to_json(worksheet);

            await importOrdersFromData(jsonData);
          } catch (error) {
            console.error("שגיאה בקריאת קובץ Excel:", error);
            toast({
              title: "שגיאה בקריאת קובץ",
              description: "קובץ ה-Excel לא תקין או שאינו בפורמט המתאים",
              variant: "destructive"
            });
          }
        };
        reader.readAsArrayBuffer(file);
      } else {
        const text = await file.text();
        const rows = text.split('\n');
        if (rows.length < 2) throw new Error("הקובץ ריק או לא תקין");
        
        const headers = rows[0].split(',').map(h => h.trim());
        const ordersData = rows.slice(1)
          .filter(row => row.trim())
          .map(row => {
            const values = row.split(',');
            const orderData = {};
            headers.forEach((header, i) => {
              orderData[header] = values[i]?.trim() || '';
            });
            return orderData;
          });

        await importOrdersFromData(ordersData);
      }
    } catch (error) {
      console.error("שגיאה בייבוא:", error);
      toast({
        title: "שגיאה בייבוא",
        description: error.message || "אירעה שגיאה בתהליך הייבוא",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
      event.target.value = null;
    }
  }

  async function importOrdersFromData(ordersData) {
    try {
      // כאן תוכל להוסיף לוגיקה לעיבוד ואימות הנתונים לפני השמירה
      for (const orderData of ordersData) {
        // המרת הנתונים למבנה המתאים של הזמנה
        const order = {
          order_number: orderData['מספר הזמנה'],
          order_date: orderData['תאריך'],
          project_name: orderData['פרויקט'],
          supplier_name: orderData['ספק'],
          total_amount: parseFloat(orderData['סה"כ']?.replace(/[^\d.-]/g, '') || 0),
          notes: orderData['הערות'],
          status: 'draft' // סטטוס ברירת מחדל
        };

        // שמירת ההזמנה
        await Order.create(order);
      }

      toast({
        title: "ייבוא הושלם בהצלחה",
        description: `${ordersData.length} הזמנות יובאו בהצלחה`,
        variant: "default"
      });

      // רענון הרשימה
      fetchOrders();
    } catch (error) {
      throw new Error("שגיאה בשמירת ההזמנות: " + error.message);
    }
  }

  return (
    <div className="min-h-[calc(100vh-120px)] p-6 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
              <ShoppingCart className="h-8 w-8 text-pink-500" />
              עמוד הזמנות
            </h1>
            <p className="text-gray-600 mt-1">
              מערכת מקיפה להזמנת מוצרים וציוד לפרויקטים השונים
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Link to={createPageUrl('Dashboard')}>
              <Button variant="outline" size="sm">
                <ArrowRight className="ml-2 h-4 w-4" />
                חזרה לדשבורד
              </Button>
            </Link>

            {/* כפתור ניהול קטלוג מוצרים */}
            <Link to={createPageUrl('Products')}>
              <Button variant="outline" size="sm" className="text-blue-600 border-blue-600 hover:bg-blue-50 hover:text-blue-700">
                <Package2 className="ml-2 h-4 w-4" />
                ניהול קטלוג מוצרים
              </Button>
            </Link>

            {/* כפתור ייצוא */}
            <Button
              onClick={exportToExcel}
              className="bg-green-600 hover:bg-green-700 text-white"
              size="sm"
            >
              <Download className="ml-2 h-4 w-4" />
              ייצוא הזמנות
            </Button>

            {/* כפתור ייבוא */}
            <label htmlFor="bulk-import-orders" className="cursor-pointer">
              <Button 
                className="bg-purple-600 hover:bg-purple-700 text-white"
                size="sm"
              >
                <UploadCloud className="ml-2 h-4 w-4" />
                ייבוא הזמנות
              </Button>
              <input 
                id="bulk-import-orders"
                type="file" 
                accept=".csv,.xlsx,.xls"
                onChange={handleBulkImport}
                className="hidden" 
              />
            </label>

            <Link to={createPageUrl('ItemSearch')}>
              <Button className="bg-pink-600 hover:bg-pink-700">
                <ArrowLeft className="mr-2 h-4 w-4" />
                התחל הזמנה חדשה
              </Button>
            </Link>
          </div>
        </div>

        <Tabs defaultValue="workflow" value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-3 mb-8">
            <TabsTrigger value="workflow">תהליך עבודה</TabsTrigger>
            <TabsTrigger value="stats">סטטיסטיקה</TabsTrigger>
            <TabsTrigger value="recent">הזמנות אחרונות</TabsTrigger>
          </TabsList>
          
          <TabsContent value="workflow" className="mt-0">
            <div className="space-y-8">
              {/* תיאור תהליך העבודה */}
              <div className="bg-white p-6 rounded-xl shadow-md">
                <h2 className="text-xl font-semibold mb-4">תהליך הזמנת מוצרים</h2>
                <p className="text-gray-600 mb-6">
                  תהליך הזמנת מוצרים מתחיל בחיפוש הפריט הנדרש, הוספתו לסל הקניות, השוואת מחירים בין ספקים שונים,
                  בחירת הספק המתאים ביותר, ולבסוף שליחה לאישור מנהל הפרויקט.
                </p>

                <div className="relative">
                  {/* קו תהליך */}
                  <div className="absolute right-[60px] top-0 bottom-0 w-1 bg-gray-200 z-0 hidden md:block"></div>
                  
                  {/* שלבי התהליך */}
                  <div className="space-y-8 relative z-10">
                    {workflowSteps.map((step, index) => (
                      <div key={step.id} className="flex flex-col md:flex-row">
                        <div className={`${step.color} text-white p-4 rounded-full flex items-center justify-center h-16 w-16 md:mr-4 self-center mb-4 md:mb-0 shadow-lg`}>
                          <step.icon className="h-8 w-8" />
                        </div>
                        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex-1 md:mr-8">
                          <h3 className="text-lg font-semibold mb-2 flex items-center">
                            <span>{step.title}</span>
                            <span className="mr-3 bg-gray-100 text-gray-800 text-xs font-medium px-2 py-1 rounded">
                              שלב {index + 1}
                            </span>
                          </h3>
                          <p className="text-gray-600 mb-4">{step.description}</p>
                          <Button 
                            onClick={() => navigate(createPageUrl(step.link))} 
                            className={`${step.color.replace('bg-', 'bg-opacity-90 bg-')} hover:${step.color} text-white`}
                          >
                            {step.buttonText}
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="stats">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* סיכום לפי סטטוס */}
              <Card>
                <CardContent className="pt-6">
                  <h3 className="text-xl font-semibold mb-4">הזמנות לפי סטטוס</h3>
                  <div className="space-y-4">
                    {orderStatusData.map(status => (
                      <div key={status.status} className="flex items-center justify-between">
                        <div className="flex items-center">
                          <Badge className={`${status.color} mr-2`}>{status.label}</Badge>
                        </div>
                        <div className="flex items-center">
                          <span className="font-medium text-lg">{status.count}</span>
                          <span className="text-xs text-gray-500 mr-2">הזמנות</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
              
              {/* סטטיסטיקה נוספת */}
              <Card>
                <CardContent className="pt-6">
                  <h3 className="text-xl font-semibold mb-4">נתונים כלליים</h3>
                  <div className="space-y-6">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-gray-600">סה"כ הזמנות נוכחיות</span>
                        <span className="font-semibold">56</span>
                      </div>
                      <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full" style={{ width: '70%' }}></div>
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-gray-600">הזמנות בתהליך השוואת מחירים</span>
                        <span className="font-semibold">19</span>
                      </div>
                      <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-orange-500 rounded-full" style={{ width: '30%' }}></div>
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-gray-600">הזמנות שאושרו</span>
                        <span className="font-semibold">33</span>
                      </div>
                      <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-green-500 rounded-full" style={{ width: '55%' }}></div>
                      </div>
                    </div>
                    
                    <div className="pt-4 border-t border-gray-200">
                      <div className="flex justify-between">
                        <div>
                          <p className="text-gray-600 text-sm">סה"כ שווי הזמנות</p>
                          <p className="text-2xl font-bold">₪2,456,890</p>
                        </div>
                        <div>
                          <p className="text-gray-600 text-sm">ממוצע להזמנה</p>
                          <p className="text-2xl font-bold">₪43,873</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          
          <TabsContent value="recent">
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="p-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold">הזמנות אחרונות</h3>
                <p className="text-sm text-gray-500">הזמנות שנוצרו או עודכנו לאחרונה</p>
              </div>
              
              <div className="divide-y divide-gray-200">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center">
                          <h4 className="font-medium">הזמנה #{i.toString().padStart(5, '0')}</h4>
                          <Badge className="mr-2 bg-blue-100 text-blue-800 border-blue-300">
                            {['בהשוואת מחירים', 'ממתין לאישור', 'אושר', 'הוזמן מספק', 'סופק'][i - 1]}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          פריטים: {['חומרי בניה ואינסטלציה', 'ציוד חשמל', 'ריהוט וגופי תאורה', 'ציוד בטיחות', 'חומרי גמר'][i - 1]} ({(i * 3 + 2)} פריטים)
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          יוצר: {new Date(2023, 10, 5 + i).toLocaleDateString('he-IL')} | פרויקט: {['מגדלי השקמה', 'בית הירקון', 'מתחם המרינה', 'מגדל המאה', 'שכונת הפארק'][i - 1]}
                        </p>
                      </div>
                      <div className="text-lg font-bold text-gray-800">
                        ₪{(i * 35000 + 13500).toLocaleString()}
                      </div>
                    </div>
                    <div className="flex justify-end mt-4">
                      <Button variant="outline" size="sm" className="ml-2">צפייה</Button>
                      <Button variant="outline" size="sm" className="ml-2">השוואת מחירים</Button>
                      <Button size="sm" className="bg-pink-600 hover:bg-pink-700">המשך תהליך</Button>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="p-4 border-t border-gray-200 bg-gray-50 text-center">
                <Button variant="outline" className="w-full">
                  צפה בכל ההזמנות
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default withPermission(OrdersPageComponent, 'צפייה_בהזמנות');
