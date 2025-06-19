import React, { useState, useEffect } from 'react'; // הוספת useEffect
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  ShoppingBasket,
  ArrowRight,
  ArrowLeft,
  Trash2,
  Save,
  Calculator,
  FileText
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
// אין צורך לייבא את Product כאן אם לא טוענים מוצרים מחדש

export default function OrderBasketPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState(JSON.parse(localStorage.getItem('orderBasket') || '[]'));
  const [project, setProject] = useState(''); // אפשר לשמור גם את זה ב-localStorage אם רוצים לשמר בין sessions
  const [notes, setNotes] = useState('');
  
  useEffect(() => {
    localStorage.setItem('orderBasket', JSON.stringify(items));
  }, [items]);

  const updateQuantity = (id, quantity) => {
    const numQuantity = parseInt(quantity, 10);
    if (isNaN(numQuantity) || numQuantity < 1) {
       // אם המשתמש מחק את המספר או הכניס ערך לא תקין, אפשר להסיר את הפריט או להחזיר ל-1
       // כאן אני בוחר להסיר אם הכמות היא 0 או לא תקינה
       setItems(prevItems => prevItems.filter(item => item.id !== id));
       return;
    }
    setItems(prevItems => prevItems.map(item => 
      item.id === id ? { ...item, quantity: numQuantity } : item
    ));
  };
  
  const removeItem = (id) => {
    setItems(prevItems => prevItems.filter(item => item.id !== id));
  };
  
  const calculateTotal = () => {
    return items.reduce((total, item) => total + ((item.price || 0) * (item.quantity || 0)), 0);
  };

  const handleProceedToCompare = () => {
    // שמירת פרטי ההזמנה (פרויקט, הערות) ב-localStorage לפני הניווט
    const orderDetails = {
        basket: items,
        project,
        notes,
        totalAmount: calculateTotal()
    };
    localStorage.setItem('currentOrderDetails', JSON.stringify(orderDetails));
    navigate(createPageUrl('PriceCompare'));
  };

  return (
    <div className="min-h-[calc(100vh-120px)] p-6 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        {/* כותרת ראשית */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-3">
              <ShoppingBasket className="h-7 w-7 text-indigo-500" />
              סל הזמנות
            </h1>
            <p className="text-gray-600 mt-1">
              סקירת הפריטים שבחרת והכנה לשלב הבא
            </p>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline"
              onClick={() => navigate(createPageUrl('ItemSearch'))}
            >
              <ArrowRight className="ml-2 h-4 w-4" />
              חזרה לחיפוש
            </Button>
            <Button 
              className="bg-indigo-600 hover:bg-indigo-700"
              onClick={handleProceedToCompare}
              disabled={items.length === 0}
            >
              המשך להשוואת מחירים
              <ArrowLeft className="mr-2 h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* רשימת פריטים בסל */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader className="border-b">
                <CardTitle>פריטים בסל ההזמנות ({items.reduce((total, item) => total + (item.quantity || 0), 0)})</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {items.length === 0 ? (
                  <div className="p-8 text-center">
                    <ShoppingBasket className="h-12 w-12 mx-auto text-gray-400 mb-3" />
                    <h3 className="text-lg font-medium text-gray-900">סל הקניות ריק</h3>
                    <p className="text-gray-500 mb-4">לא נמצאו פריטים בסל שלך</p>
                    <Button 
                      onClick={() => navigate(createPageUrl('ItemSearch'))}
                      className="bg-indigo-600 hover:bg-indigo-700"
                    >
                      חזרה לחיפוש פריטים
                    </Button>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-200">
                    {items.map((item) => (
                      <div key={item.id} className="p-4 md:p-6 flex flex-col md:flex-row gap-4 items-start">
                        <div className="w-16 h-16 rounded overflow-hidden flex-shrink-0">
                          <img 
                            src={item.image_url || "https://via.placeholder.com/150?text=No+Image"} 
                            alt={item.name} 
                            className="w-full h-full object-cover" 
                          />
                        </div>
                        
                        <div className="flex-grow">
                          <h3 className="font-medium text-lg mb-1">{item.name}</h3>
                          <div className="flex flex-wrap gap-2 mb-2">
                            <Badge variant="secondary">{item.category}</Badge>
                            <Badge variant="outline">יחידה: {item.unit}</Badge>
                          </div>
                          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                            <div className="flex items-center">
                              <Label htmlFor={`quantity-${item.id}`} className="ml-2">כמות:</Label>
                              <Input 
                                id={`quantity-${item.id}`}
                                type="number"
                                min="0" // מאפשרים 0 כדי שהמשתמש יוכל למחוק
                                value={item.quantity || ''} // אם הכמות היא 0, נציג ריק כדי שיוכלו להקליד
                                onChange={(e) => updateQuantity(item.id, e.target.value)}
                                className="w-20 text-center"
                              />
                            </div>
                            <div className="text-gray-600">
                              מחיר ליחידה: <span className="font-medium">{item.price || 0} ₪</span>
                            </div>
                            <div className="text-indigo-700 font-semibold">
                              סה"כ: {((item.price || 0) * (item.quantity || 0)).toLocaleString()} ₪
                            </div>
                          </div>
                        </div>
                        
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-red-600 hover:bg-red-50 hover:text-red-700"
                          onClick={() => removeItem(item.id)}
                        >
                          <Trash2 className="h-5 w-5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
              {items.length > 0 && (
                <CardFooter className="border-t bg-gray-50 p-4 flex justify-between items-center">
                  <Button 
                    variant="outline" 
                    onClick={() => navigate(createPageUrl('ItemSearch'))}
                  >
                    הוסף פריטים נוספים
                  </Button>
                  <div className="flex items-center">
                    <Calculator className="h-5 w-5 text-gray-500 ml-2" />
                    <div className="text-lg font-semibold">סה"כ בסל: {calculateTotal().toLocaleString()} ₪</div>
                  </div>
                </CardFooter>
              )}
            </Card>
          </div>
          
          {/* פרטי הזמנה */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader className="border-b">
                <CardTitle className="flex items-center">
                  <FileText className="h-5 w-5 ml-2 text-indigo-600" />
                  פרטי הזמנה
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="project">פרויקט</Label>
                  <Select value={project} onValueChange={setProject}>
                    <SelectTrigger id="project">
                      <SelectValue placeholder="בחר פרויקט" />
                    </SelectTrigger>
                    <SelectContent>
                      {/* כאן אפשר לטעון פרויקטים מישות Projects בעתיד */}
                      <SelectItem value="project1">מגדלי שקמה - רמת גן</SelectItem>
                      <SelectItem value="project2">פסגת הירקון - תל אביב</SelectItem>
                      <SelectItem value="project3">מרכז מסחרי - ראשון לציון</SelectItem>
                      <SelectItem value="project4">מתחם דירות - הרצליה</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="notes">הערות להזמנה</Label>
                  <Input 
                    id="notes" 
                    value={notes} 
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="הערות כלליות להזמנה..."
                  />
                </div>
                
                <div className="pt-4 mt-4 border-t border-gray-200">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">מספר סוגי פריטים:</span>
                    <span className="font-medium">{items.length}</span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">סה"כ יחידות:</span>
                    <span className="font-medium">
                      {items.reduce((total, item) => total + (item.quantity || 0), 0)}
                    </span>
                  </div>
                  <div className="flex justify-between text-lg font-bold">
                    <span>סה"כ:</span>
                    <span>{calculateTotal().toLocaleString()} ₪</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-2 bg-gray-50 p-4">
                <Button 
                  className="w-full bg-indigo-600 hover:bg-indigo-700"
                  disabled={items.length === 0 || !project}
                  onClick={handleProceedToCompare}
                >
                  המשך להשוואת מחירים
                </Button>
                <Button variant="outline" className="w-full">
                  <Save className="ml-2 h-4 w-4" />
                  שמור טיוטה
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}