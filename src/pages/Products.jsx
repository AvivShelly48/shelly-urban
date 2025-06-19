
import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Product } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  PlusCircle, 
  Edit, 
  Trash2, 
  Search, 
  ArrowUpDown, 
  ChevronDown, 
  ChevronUp, 
  Package2, 
  Tag, 
  Info, 
  MoreHorizontal, 
  UploadCloud, 
  Download,
  ShoppingCart,
  Filter
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger, // ייבוא תקין
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/use-toast";
import { 
  Card,
  CardContent
} from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function ProductsPage() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('כל הקטגוריות');
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'ascending' });
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'grid'

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const data = await Product.list('-created_date');
      setProducts(data);
    } catch (error) {
      console.error("שגיאה בטעינת מוצרים:", error);
      toast({
        title: "שגיאה בטעינת מוצרים",
        description: error.message || "אירעה שגיאה בעת טעינת רשימת המוצרים.",
        variant: "destructive",
      });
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

  const sortedProducts = useMemo(() => {
    let sortableItems = [...products];
    if (sortConfig.key !== null) {
      sortableItems.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [products, sortConfig]);

  const categories = useMemo(() => {
    const uniqueCategories = Array.from(new Set(products.map(product => product.category)));
    return ['כל הקטגוריות', ...uniqueCategories.filter(Boolean).sort()];
  }, [products]);

  const filteredProducts = sortedProducts.filter(product =>
    (searchTerm === '' || 
      product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku?.toLowerCase().includes(searchTerm.toLowerCase())) &&
    (selectedCategory === 'כל הקטגוריות' || product.category === selectedCategory)
  );

  const handleDelete = async (id) => {
    if (window.confirm('האם אתה בטוח שברצונך למחוק מוצר זה?')) {
      try {
        await Product.delete(id);
        fetchProducts(); // רענון הרשימה
        toast({
          title: "המוצר נמחק בהצלחה",
          variant: "default",
        });
      } catch (error) {
        console.error("שגיאה במחיקת מוצר:", error);
        toast({
          title: "שגיאה במחיקת המוצר",
          description: "לא ניתן היה למחוק את המוצר, אנא נסה שוב.",
          variant: "destructive",
        });
      }
    }
  };
  
  const SortableHeader = ({ columnKey, title }) => {
    const isSorted = sortConfig.key === columnKey;
    const Icon = isSorted ? (sortConfig.direction === 'ascending' ? ChevronUp : ChevronDown) : ArrowUpDown;
    return (
      <TableHead onClick={() => handleSort(columnKey)} className="cursor-pointer hover:bg-gray-50">
        <div className="flex items-center">
          {title}
          <Icon className="mr-2 h-4 w-4" />
        </div>
      </TableHead>
    );
  };

  const handleProductNavigation = (productId, page = 'ProductDetails') => {
    if (!productId) {
      console.error('מזהה מוצר לא תקין');
      return;
    }
    navigate(createPageUrl(`${page}?id=${productId}`));
  };

  // פונקציית ייצוא לאקסל
  const exportToExcel = () => {
    try {
      // הכנת נתונים לייצוא
      const dataToExport = filteredProducts.map(product => ({
        'שם מוצר': product.name || '',
        'תיאור': product.description || '',
        'קטגוריה': product.category || '',
        'יחידת מידה': product.unit || '',
        'מחיר': product.price ? `${product.price.toLocaleString()} ₪` : '',
        'מק"ט': product.sku || '',
        'כמות במלאי': product.stock_quantity?.toString() || '0',
        'ספק': product.supplier_name || '',
        'כמות מינימום להזמנה': product.min_order_quantity?.toString() || '1',
        'סטטוס': product.is_active ? 'פעיל' : 'לא פעיל'
      }));

      // בדיקה אם ספריית SheetJS זמינה
      if (typeof window.XLSX !== 'undefined') {
        const XLSX = window.XLSX;
        const worksheet = XLSX.utils.json_to_sheet(dataToExport);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "מוצרים");

        // הגדרת רוחב עמודות
        const colWidths = [
          { wch: 25 }, // שם מוצר
          { wch: 30 }, // תיאור
          { wch: 15 }, // קטגוריה
          { wch: 12 }, // יחידת מידה
          { wch: 12 }, // מחיר
          { wch: 15 }, // מק"ט
          { wch: 12 }, // כמות במלאי
          { wch: 20 }, // ספק
          { wch: 15 }, // כמות מינימום
          { wch: 10 }  // סטטוס
        ];
        worksheet['!cols'] = colWidths;

        // ייצוא הקובץ
        XLSX.writeFile(workbook, `products_export_${new Date().toISOString().slice(0,10)}.xlsx`);

        toast({
          title: "ייצוא הושלם",
          description: `${dataToExport.length} מוצרים יוצאו בהצלחה`,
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
      link.setAttribute("download", `products_export_${new Date().toISOString().slice(0,10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast({
        title: "ייצוא הושלם",
        description: `${dataToExport.length} מוצרים יוצאו בהצלחה לקובץ CSV`,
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
  };

  // פונקציית ייבוא מאקסל
  const handleBulkImport = async (event) => {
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

            await importProductsFromData(jsonData);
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
        const productsData = rows.slice(1)
          .filter(row => row.trim())
          .map(row => {
            const values = row.split(',');
            const productData = {};
            headers.forEach((header, i) => {
              productData[header] = values[i]?.trim() || '';
            });
            return productData;
          });

        await importProductsFromData(productsData);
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
  };

  const importProductsFromData = async (productsData) => {
    try {
      // המרת הנתונים למבנה המתאים של מוצר
      const formattedProducts = productsData.map(data => ({
        name: data['שם מוצר'] || data.name,
        description: data['תיאור'] || data.description,
        category: data['קטגוריה'] || data.category,
        unit: data['יחידת מידה'] || data.unit,
        price: parseFloat(data['מחיר']?.replace(/[^\d.-]/g, '') || data.price || 0),
        sku: data['מק"ט'] || data.sku,
        stock_quantity: parseInt(data['כמות במלאי'] || data.stock_quantity || 0),
        supplier_name: data['ספק'] || data.supplier_name,
        min_order_quantity: parseInt(data['כמות מינימום להזמנה'] || data.min_order_quantity || 1),
        is_active: data['סטטוס'] === 'פעיל' || data.is_active === true
      }));

      // שמירת המוצרים
      for (const product of formattedProducts) {
        await Product.create(product);
      }

      toast({
        title: "ייבוא הושלם בהצלחה",
        description: `${formattedProducts.length} מוצרים יובאו בהצלחה`,
        variant: "default"
      });

      // רענון הרשימה
      fetchProducts();
    } catch (error) {
      throw new Error("שגיאה בשמירת המוצרים: " + error.message);
    }
  };

  return (
    <div className="p-4 md:p-8 min-h-[calc(100vh-120px)]">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
          <h1 className="text-3xl font-bold text-gray-800">ניהול מוצרים</h1>
          <div className="flex flex-wrap gap-3 items-center"> 
            <div className="relative w-full sm:w-64">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                type="text"
                placeholder="חיפוש מוצרים..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
            </div>

            {/* כפתור ייצוא */}
            <Button
              onClick={exportToExcel}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              <Download className="ml-2 h-5 w-5" />
              ייצוא לאקסל
            </Button>
            
            {/* כפתור ייבוא */}
            <label htmlFor="bulk-import-products" className="cursor-pointer">
              <Button 
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                <UploadCloud className="ml-2 h-5 w-5" />
                ייבוא מאקסל
              </Button>
              <input 
                id="bulk-import-products"
                type="file" 
                accept=".csv,.xlsx,.xls"
                onChange={handleBulkImport}
                className="hidden" 
              />
            </label>

            <Button asChild className="bg-blue-600 hover:bg-blue-700 text-white">
              <Link to={createPageUrl('AddProduct')}>
                <PlusCircle className="ml-2 h-5 w-5" />
                הוסף מוצר
              </Link>
            </Button>
          </div>
        </div>
        
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-wrap gap-4 items-center">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-gray-500" />
                <span className="text-gray-700">סינון לפי:</span>
              </div>
              
              <div className="flex-1">
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-full md:w-[180px]">
                    <SelectValue placeholder="קטגוריה" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(category => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex border rounded-lg">
                <Button 
                  type="button" 
                  variant="ghost" 
                  className={`px-3 ${viewMode === 'table' ? 'bg-gray-100' : ''}`}
                  onClick={() => setViewMode('table')}
                >
                  <ShoppingCart className="h-5 w-5" /> {/* Icon for table view */}
                </Button>
                <Button 
                  type="button" 
                  variant="ghost" 
                  className={`px-3 ${viewMode === 'grid' ? 'bg-gray-100' : ''}`}
                  onClick={() => setViewMode('grid')}
                >
                  <Package2 className="h-5 w-5" /> {/* Icon for grid view */}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {isLoading ? (
          <div className="space-y-4">
            {Array(5).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-lg" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <Package2 className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">לא נמצאו מוצרים</h3>
            <p className="mt-1 text-sm text-gray-500">נסה לשנות את החיפוש או הוסף מוצר חדש</p>
          </div>
        ) : viewMode === 'table' ? (
          <div className="bg-white shadow-md rounded-lg overflow-hidden">
            <Table>
              <TableHeader className="bg-gray-50">
                <TableRow>
                  <SortableHeader columnKey="name" title="שם מוצר" />
                  <SortableHeader columnKey="category" title="קטגוריה" />
                  <SortableHeader columnKey="price" title="מחיר" />
                  <TableHead>יחידת מידה</TableHead>
                  <TableHead>ספק</TableHead>
                  <TableHead className="text-center">פעולות</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.map((product) => (
                  <TableRow 
                    key={product.id} 
                    className="hover:bg-gray-50"
                  >
                    <TableCell 
                      className="font-medium cursor-pointer"
                      onClick={() => handleProductNavigation(product.id, 'ProductDetails')}
                    >
                      <div className="flex items-center">
                        {product.image_url && (
                          <img src={product.image_url} alt={product.name} className="w-10 h-10 rounded-md object-cover ml-3" />
                        )}
                        <div>
                          <div>{product.name}</div>
                          {product.sku && <div className="text-xs text-gray-500">מק"ט: {product.sku}</div>}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{product.category || 'לא מוגדר'}</TableCell>
                    <TableCell>{product.price ? `${product.price.toFixed(2)} ₪` : 'לא זמין'}</TableCell>
                    <TableCell>{product.unit || '-'}</TableCell>
                    <TableCell>{product.supplier_name || '-'}</TableCell>
                    <TableCell className="text-center">
                      <DropdownMenu dir="rtl">
                        <DropdownMenuTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={(e) => e.stopPropagation()} // Prevent row click
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent onClick={(e) => e.stopPropagation()}>
                          <DropdownMenuItem onClick={() => handleProductNavigation(product.id, 'ProductDetails')}>
                            <Info className="ml-2 h-4 w-4" />
                            צפה בפרטים
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleProductNavigation(product.id, 'AddProduct')}>
                            <Edit className="ml-2 h-4 w-4" />
                            ערוך
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            onClick={() => handleDelete(product.id)} 
                            className="text-red-600 hover:!text-red-600 hover:!bg-red-50"
                          >
                            <Trash2 className="ml-2 h-4 w-4" />
                            מחק
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : ( // Grid View
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProducts.map(product => (
              <Card 
                key={product.id} 
                className="overflow-hidden hover:shadow-lg transition-shadow flex flex-col"
              >
                <div 
                  className="h-48 relative bg-gray-100 cursor-pointer"
                  onClick={() => handleProductNavigation(product.id, 'ProductDetails')}
                >
                  {product.image_url ? (
                    <img 
                      src={product.image_url} 
                      alt={product.name} 
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <Package2 className="h-12 w-12 text-gray-400" />
                    </div>
                  )}
                  {product.category && (
                    <Badge className="absolute top-2 right-2 bg-white text-blue-700 border-blue-200">
                      {product.category}
                    </Badge>
                  )}
                </div>
                <CardContent className="p-4 flex flex-col flex-grow">
                  <div className="flex justify-between items-start mb-1">
                    <h3 
                      className="font-medium text-lg line-clamp-2 cursor-pointer hover:text-blue-600"
                      onClick={() => handleProductNavigation(product.id, 'ProductDetails')}
                    >
                      {product.name}
                    </h3>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      className="ml-1 shrink-0 h-8 w-8"
                      onClick={() => handleProductNavigation(product.id, 'AddProduct')}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  </div>
                  {product.sku && <div className="text-xs text-gray-500 mb-2">מק"ט: {product.sku}</div>}
                  <div className="text-sm text-gray-700 line-clamp-2 mb-3 flex-grow">
                    {product.description}
                  </div>
                  <div className="flex justify-between items-center mt-auto pt-2 border-t">
                    <Badge variant="secondary" className="text-base font-semibold">
                      {product.price ? `${product.price.toFixed(2)} ₪` : 'לא זמין'}
                    </Badge>
                    <div className="text-sm">
                       <span className="text-gray-600">ספק: {product.supplier_name || '-'}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
