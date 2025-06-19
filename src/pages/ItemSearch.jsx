
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  ArrowRight, 
  Search, 
  Plus, 
  Eye, 
  ShoppingCart,
  Filter,
  LayoutGrid,
  List,
  Loader2
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Product } from '@/api/entities';

export default function ItemSearchPage() {
  const navigate = useNavigate();
  const [allProducts, setAllProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('הכל');
  const [viewMode, setViewMode] = useState('grid');
  const [basket, setBasket] = useState(JSON.parse(localStorage.getItem('orderBasket') || '[]'));
  const [categories, setCategories] = useState(['הכל']);

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    localStorage.setItem('orderBasket', JSON.stringify(basket));
  }, [basket]);

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const productsData = await Product.list();
      setAllProducts(productsData);
      
      const productCategories = Array.from(new Set(productsData.map(p => p.category)));
      setCategories(['הכל', ...productCategories.sort()]);

    } catch (error) {
      console.error("שגיאה בטעינת מוצרים:", error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const addToBasket = (product) => {
    setBasket(prevBasket => {
      const existingProduct = prevBasket.find(item => item.id === product.id);
      if (existingProduct) {
        return prevBasket.map(item => 
          item.id === product.id ? { ...item, quantity: (item.quantity || 0) + 1 } : item
        );
      } else {
        return [...prevBasket, { ...product, quantity: 1 }];
      }
    });
  };

  const filteredProducts = allProducts.filter(product => {
    if (!product.is_active) return false;
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (product.description && product.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         (product.sku && product.sku.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'הכל' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });
  
  const navigateToBasket = () => {
    navigate(createPageUrl('OrderBasket'));
  };

  return (
    <div className="min-h-[calc(100vh-120px)] p-6 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-3">
              <Search className="h-7 w-7 text-blue-500" />
              חיפוש פריט
            </h1>
            <p className="text-gray-600 mt-1">
              חיפוש מוצרים לפי סוג, שם או קטגוריה והוספה לסל ההזמנות
            </p>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline"
              onClick={() => navigate(createPageUrl('Orders'))}
            >
              <ArrowRight className="ml-2 h-4 w-4" />
              חזרה להזמנות
            </Button>
            <Button
              className="bg-blue-600 hover:bg-blue-700 whitespace-nowrap"
              onClick={navigateToBasket}
              disabled={basket.length === 0}
            >
              המשך לסל
              <ShoppingCart className="mr-2 h-4 w-4" />
              {basket.length > 0 && (
                <Badge className="bg-white text-blue-700 mr-2">
                  {basket.reduce((total, item) => total + (item.quantity || 0), 0)}
                </Badge>
              )}
            </Button>
          </div>
        </div>

        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  type="text"
                  placeholder="חיפוש לפי שם פריט, תיאור או מק״ט..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pr-10 flex-1"
                />
              </div>
              
              <div className="flex gap-2">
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
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                      <Filter className="ml-2 h-4 w-4" />
                      מתקדם
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56 p-4" align="end">
                    <div className="space-y-2 mb-3">
                      <h5 className="font-medium">טווח מחירים</h5>
                      <div className="flex gap-2">
                        <Input placeholder="מינימום" size="sm" type="number" />
                        <Input placeholder="מקסימום" size="sm" type="number" />
                      </div>
                    </div>
                    <div className="pt-3 border-t border-gray-200 mt-3">
                      <Button className="w-full">החל סינון</Button>
                    </div>
                  </DropdownMenuContent>
                </DropdownMenu>
                
                <div className="flex rounded-lg border">
                  <Button 
                    variant="ghost" 
                    className={`px-3 ${viewMode === 'grid' ? 'bg-gray-100' : ''}`}
                    onClick={() => setViewMode('grid')}
                  >
                    <LayoutGrid className="h-5 w-5" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    className={`px-3 ${viewMode === 'list' ? 'bg-gray-100' : ''}`}
                    onClick={() => setViewMode('list')}
                  >
                    <List className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-12 w-12 animate-spin text-blue-500" />
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white p-12 rounded-lg shadow-md text-center">
            <Search className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-1">לא נמצאו פריטים מתאימים</h3>
            <p className="text-gray-500">נסה לשנות את מילות החיפוש או להסיר את המסננים</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 mb-8">
            {filteredProducts.map(product => (
              <Card key={product.id} className="overflow-hidden h-full flex flex-col">
                <div className="h-40 overflow-hidden relative">
                  <img 
                    src={product.image_url || "https://via.placeholder.com/150?text=No+Image"} 
                    alt={product.name} 
                    className="w-full h-full object-cover" 
                  />
                  <Badge className="absolute top-2 right-2 bg-white text-gray-800 border-0 shadow-md">{product.category}</Badge>
                </div>
                <CardContent className="p-4 flex-grow">
                  <h3 className="font-medium mb-1 line-clamp-2 h-12">{product.name}</h3>
                  {product.description && <p className="text-xs text-gray-500 line-clamp-2 mb-2 h-8">{product.description}</p>}
                  <div className="flex justify-between items-center mb-2">
                    <Badge variant="outline" className="bg-blue-50 border-blue-200 text-blue-700">
                      {product.price ? `${product.price} ₪` : 'לא זמין'}
                    </Badge>
                    <small className="text-gray-500">{product.unit}</small>
                  </div>
                </CardContent>
                <CardFooter className="p-4 border-t">
                  <div className="flex justify-between items-center w-full">
                    <span className="text-sm text-gray-500">
                      ספק: {product.supplier_name || '-'}
                    </span>
                    <div className="flex gap-1">
                      <Button variant="outline" size="sm" className="px-2 py-0 h-8 w-8">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button 
                        size="sm" 
                        className="px-2 py-0 h-8"
                        onClick={() => addToBasket(product)}
                        disabled={product.stock_quantity === 0}
                      >
                        <Plus className="h-4 w-4 ml-1" />
                        הוסף לסל
                      </Button>
                    </div>
                  </div>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="bg-white shadow-md rounded-lg overflow-hidden mb-8">
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="py-3.5 px-4 text-right font-semibold text-gray-900">פריט</th>
                    <th className="py-3.5 px-4 text-right font-semibold text-gray-900">מק״ט</th>
                    <th className="py-3.5 px-4 text-right font-semibold text-gray-900">קטגוריה</th>
                    <th className="py-3.5 px-4 text-right font-semibold text-gray-900">יחידת מידה</th>
                    <th className="py-3.5 px-4 text-right font-semibold text-gray-900">מחיר</th>
                    <th className="py-3.5 px-4 text-right font-semibold text-gray-900">ספק</th>
                    <th className="py-3.5 px-4 text-center font-semibold text-gray-900 w-[120px]">פעולות</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {filteredProducts.map(product => (
                    <tr key={product.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <img 
                            src={product.image_url || "https://via.placeholder.com/40?text=N/A"} 
                            alt={product.name} 
                            className="h-10 w-10 rounded-md object-cover ml-3" 
                          />
                          <span className="font-medium">{product.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">{product.sku || '-'}</td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <Badge variant="secondary">{product.category}</Badge>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">{product.unit}</td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <Badge variant="outline" className="bg-blue-50 border-blue-200 text-blue-700">
                          {product.price ? `${product.price} ₪` : 'לא זמין'}
                        </Badge>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        {product.supplier_name || '-'}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-center">
                        <div className="flex justify-center gap-1">
                          <Button variant="outline" size="sm" className="px-2 py-0 h-8 w-8">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            className="px-2 py-0 h-8"
                            onClick={() => addToBasket(product)}
                            disabled={product.stock_quantity === 0}
                          >
                            <Plus className="h-4 w-4 ml-1" />
                            הוסף
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        
        {basket.length > 0 && (
          <div className="fixed bottom-4 left-4 z-40 w-auto">
            <Card className="shadow-lg border-blue-300">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <ShoppingCart className="h-5 w-5 text-blue-600" />
                  <span className="font-medium">
                    {basket.reduce((total, item) => total + (item.quantity || 0), 0)} פריטים בסל
                  </span>
                  <Button 
                    size="sm" 
                    className="bg-blue-600 hover:bg-blue-700"
                    onClick={navigateToBasket}
                  >
                    צפה בסל
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
