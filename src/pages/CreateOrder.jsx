import React from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowRight, Plus, Trash2, FileUp, FileText, ShoppingCart } from 'lucide-react';

export default function CreateOrderPage() {
  const navigate = useNavigate();
  
  return (
    <div className="min-h-[calc(100vh-120px)] p-6 bg-gray-50">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-3">
            <ShoppingCart className="h-7 w-7 text-pink-500" />
            יצירת הזמנה חדשה
          </h1>
          <Button 
            variant="outline"
            onClick={() => navigate(createPageUrl('Orders'))}
          >
            <ArrowRight className="ml-2 h-4 w-4" />
            חזרה להזמנות
          </Button>
        </div>
        
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>פרטי הזמנה</CardTitle>
            <CardDescription>
              מלא את הפרטים הבאים ליצירת בקשת הזמנה חדשה למערכת
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <Tabs defaultValue="details">
              <TabsList className="grid grid-cols-3 mb-6">
                <TabsTrigger value="details">פרטי הזמנה</TabsTrigger>
                <TabsTrigger value="items">פריטים</TabsTrigger>
                <TabsTrigger value="attachments">מסמכים נלווים</TabsTrigger>
              </TabsList>
              
              <TabsContent value="details" className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="order_number">מספר הזמנה</Label>
                    <Input id="order_number" placeholder="מספר יוקצה אוטומטית" disabled />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="order_date">תאריך הזמנה</Label>
                    <Input id="order_date" type="date" defaultValue={new Date().toISOString().split('T')[0]} />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="contractor">ספק / קבלן</Label>
                    <Select>
                      <SelectTrigger id="contractor">
                        <SelectValue placeholder="בחר ספק" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="contractor1">חברת בנייה בע"מ</SelectItem>
                        <SelectItem value="contractor2">ספק חומרי גלם</SelectItem>
                        <SelectItem value="contractor3">שירותי הובלות</SelectItem>
                        <SelectItem value="contractor4">פתרונות חשמל</SelectItem>
                        <SelectItem value="contractor5">קבלן עבודות גמר</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="project">פרויקט</Label>
                    <Select>
                      <SelectTrigger id="project">
                        <SelectValue placeholder="בחר פרויקט" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="project1">מגדלי שקמה - רמת גן</SelectItem>
                        <SelectItem value="project2">פסגת הירקון - תל אביב</SelectItem>
                        <SelectItem value="project3">מרכז מסחרי - ראשון לציון</SelectItem>
                        <SelectItem value="project4">מתחם דירות - הרצליה</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="required_date">תאריך נדרש לאספקה</Label>
                    <Input id="required_date" type="date" />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="status">סטטוס</Label>
                    <Select defaultValue="draft">
                      <SelectTrigger id="status">
                        <SelectValue placeholder="בחר סטטוס" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="draft">טיוטה</SelectItem>
                        <SelectItem value="pending_approval">שלח לאישור</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="notes">הערות</Label>
                  <Textarea id="notes" placeholder="הערות להזמנה..." />
                </div>
              </TabsContent>
              
              <TabsContent value="items" className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <h3 className="text-base font-medium mb-4">פריטים בהזמנה</h3>
                  
                  {[1, 2].map(i => (
                    <div key={i} className="p-4 bg-white rounded-lg shadow-sm mb-4 border border-gray-100">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="col-span-3 md:col-span-1">
                          <Label htmlFor={`item_desc_${i}`}>תיאור פריט</Label>
                          <Input 
                            id={`item_desc_${i}`} 
                            placeholder="שם או תיאור הפריט" 
                            defaultValue={i === 1 ? "צינורות PVC" : "חוטי חשמל 2.5 ממ\"ר"} 
                          />
                        </div>
                        <div>
                          <Label htmlFor={`item_quantity_${i}`}>כמות</Label>
                          <Input 
                            id={`item_quantity_${i}`} 
                            type="number" 
                            placeholder="0" 
                            defaultValue={i === 1 ? "50" : "200"} 
                          />
                        </div>
                        <div>
                          <Label htmlFor={`item_unit_price_${i}`}>מחיר יחידה (₪)</Label>
                          <Input 
                            id={`item_unit_price_${i}`} 
                            type="number" 
                            step="0.01" 
                            placeholder="0.00" 
                            defaultValue={i === 1 ? "125" : "58.50"} 
                          />
                        </div>
                      </div>
                      <div className="flex justify-between items-center mt-4">
                        <Button variant="ghost" size="sm" className="text-red-600">
                          <Trash2 className="ml-2 h-4 w-4" />
                          הסר פריט
                        </Button>
                        <div className="text-lg font-semibold">
                          סה"כ: ₪{i === 1 ? "6,250" : "11,700"}
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  <Button variant="outline" className="w-full mt-2">
                    <Plus className="ml-2 h-4 w-4" />
                    הוסף פריט
                  </Button>
                  
                  <div className="flex justify-end mt-6">
                    <div className="bg-gray-100 p-4 rounded-lg">
                      <div className="text-gray-600">סה"כ הזמנה:</div>
                      <div className="text-2xl font-bold">₪17,950</div>
                    </div>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="attachments" className="space-y-6">
                <div className="bg-gray-50 p-6 rounded-lg border border-dashed border-gray-300 text-center">
                  <FileUp className="h-12 w-12 mx-auto text-gray-400 mb-2" />
                  <h3 className="text-lg font-medium">העלאת מסמכים</h3>
                  <p className="text-gray-600 mb-4">גרור לכאן קבצים או לחץ לבחירת קבצים</p>
                  <Button variant="outline">בחר קבצים</Button>
                  <input type="file" className="hidden" />
                </div>
                
                <div className="space-y-4">
                  <h3 className="text-base font-medium">מסמכים מצורפים</h3>
                  
                  <div className="bg-white p-4 rounded-lg border border-gray-200 flex justify-between items-center">
                    <div className="flex items-center">
                      <FileText className="h-6 w-6 text-blue-500 ml-3" />
                      <div>
                        <div className="font-medium">הצעת מחיר - ספק חומרים</div>
                        <div className="text-sm text-gray-500">PDF, 2.4MB</div>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" className="text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
            
            <div className="flex justify-between pt-6 border-t border-gray-200">
              <Button variant="outline" onClick={() => navigate(createPageUrl('Orders'))}>
                ביטול
              </Button>
              <div className="flex gap-2">
                <Button variant="outline">שמור כטיוטה</Button>
                <Button className="bg-pink-600 hover:bg-pink-700">
                  שלח לאישור
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}