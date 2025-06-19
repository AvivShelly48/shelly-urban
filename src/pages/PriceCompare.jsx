import React, { useState, useEffect } from 'react'; // הוספת useEffect
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { BarChart2, ArrowRight, ArrowLeft, Check, ShoppingCart, ThumbsUp, Send, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from '@/components/ui/textarea';
// נייבא את ישות הספקים כדי לקבל מידע אמיתי
import { Contractor } from '@/api/entities'; 

// נתוני דוגמה של הצעות מחיר מספקים (יוחלפו בטעינה דינמית)
const initialSuppliersOffers = [
  // ספקים אלה יתעדכנו ממידע אמיתי
];

export default function PriceComparePage() {
  const navigate = useNavigate();
  const [orderItems, setOrderItems] = useState([]);
  const [projectDetails, setProjectDetails] = useState(null);
  const [suppliersOffers, setSuppliersOffers] = useState(initialSuppliersOffers);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSupplierId, setSelectedSupplierId] = useState(null);
  const [showSendDialog, setShowSendDialog] = useState(false);
  const [approvalNote, setApprovalNote] = useState('');
  const [priorityLevel, setPriorityLevel] = useState('normal');
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    // טעינת פרטי ההזמנה מ-localStorage
    const storedOrderDetails = localStorage.getItem('currentOrderDetails');
    if (storedOrderDetails) {
      const parsedDetails = JSON.parse(storedOrderDetails);
      setOrderItems(parsedDetails.basket || []);
      setProjectDetails({ project: parsedDetails.project, notes: parsedDetails.notes });
      // כעת נטען הצעות מחיר אמיתיות
      fetchSupplierOffers(parsedDetails.basket || []);
    } else {
      // אם אין פרטי הזמנה, נחזיר לעמוד הסל
      navigate(createPageUrl('OrderBasket'));
    }
  }, [navigate]);

  const fetchSupplierOffers = async (currentOrderItems) => {
    setIsLoading(true);
    try {
      const allContractors = await Contractor.list(); 
      // נסנן רק קבלנים רלוונטיים (לדוגמה, לפי התמחות או תגיות - למימוש עתידי)
      // כרגע ניקח את כולם לצורך הדגמה

      // יצירת הצעות מחיר מדומות לכל ספק עבור הפריטים בסל
      const offers = allContractors.map(contractor => {
        let totalPrice = 0;
        const itemPrices = {};

        currentOrderItems.forEach(item => {
          // מחיר אקראי לכל פריט מהספק (בטווח של +- 15% ממחיר הבסיס של הפריט)
          const basePrice = item.price || 20; // מחיר בסיס אם לא קיים
          const priceFluctuation = (Math.random() * 0.3 - 0.15) * basePrice; // +-15%
          const supplierPrice = Math.max(1, Math.round(basePrice + priceFluctuation)); // מחיר מינימלי 1
          const itemTotal = supplierPrice * (item.quantity || 1);
          
          itemPrices[item.id] = {
            price: supplierPrice,
            total: itemTotal,
            // זמינות אקראית
            stockStatus: Math.random() > 0.2 ? "במלאי" : (Math.random() > 0.5 ? "במלאי חלקי" : "חסר במלאי - 7 ימים")
          };
          totalPrice += itemTotal;
        });

        return {
          id: contractor.id,
          name: contractor.company_name || "ספק לא ידוע",
          rating: Math.round((Math.random() * 1.5 + 3.5) * 10) / 10, // דירוג אקראי בין 3.5 ל-5
          deliveryTime: `${Math.floor(Math.random() * 5) + 1}-${Math.floor(Math.random() * 3) + 5} ימי עסקים`,
          prices: itemPrices,
          totalPrice: totalPrice,
          notes: Math.random() > 0.7 ? (Math.random() > 0.5 ? "ספק מועדף - הנחת קבע" : "משלוח חינם מעל 500₪") : ""
        };
      }).sort((a,b) => a.totalPrice - b.totalPrice); // מיין לפי המחיר הנמוך ביותר

      setSuppliersOffers(offers);
      if (offers.length > 0) {
        // בחירה אוטומטית של הספק הזול ביותר כברירת מחדל
        setSelectedSupplierId(offers[0].id);
      }

    } catch (error) {
      console.error("שגיאה בטעינת הצעות מספקים:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // מצא את הספק הזול ביותר
  const cheapestSupplierId = suppliersOffers.length > 0 
    ? suppliersOffers.reduce(
        (minId, supplier) => supplier.totalPrice < suppliersOffers.find(s => s.id === minId).totalPrice ? supplier.id : minId,
        suppliersOffers[0].id
      )
    : null;

  const handleSupplierSelect = (supplierId) => {
    setSelectedSupplierId(supplierId);
  };

  const handleSendToApproval = () => {
    setIsLoading(true); // הצג טעינה בזמן השליחה
    // בשלב זה ניתן לבצע שמירה לבסיס הנתונים
    // או הפעלת אינטגרציה לשליחת הודעות
    
    // לדוגמה: יצירת רשומת Order עם הנתונים הרלוונטיים
    const selectedSupplierData = suppliersOffers.find(s => s.id === selectedSupplierId);
    const orderDataToSave = {
        project_id: projectDetails?.project, // צריך לוודא שזה מזהה תקין של פרויקט
        project_name: projectDetails?.project, // או שם הפרויקט אם זה מה ששמור
        contractor_id: selectedSupplierId,
        contractor_name: selectedSupplierData?.name,
        order_date: new Date().toISOString().split('T')[0], // תאריך נוכחי
        status: 'pending_approval', // סטטוס ראשוני
        total_amount: selectedSupplierData?.totalPrice,
        items: orderItems.map(item => ({
            product_id: item.id, // מזהה המוצר
            name: item.name,
            quantity: item.quantity,
            unit_price: selectedSupplierData?.prices[item.id]?.price,
            total_price: selectedSupplierData?.prices[item.id]?.total
        })),
        notes: `הערות מנהל: ${approvalNote}. דחיפות: ${priorityLevel}. ${projectDetails?.notes ? `הערות הזמנה: ${projectDetails.notes}` : ''}`
    };

    console.log("שולח לאישור:", orderDataToSave);
    // כאן תבוא הקריאה ל-Order.create(orderDataToSave)

    // הדמיית שליחה
    setTimeout(() => {
      setIsSuccess(true);
      setIsLoading(false);
      // סגירת הדיאלוג אחרי 2 שניות והמשך לעמוד ההזמנות
      setTimeout(() => {
        setShowSendDialog(false);
        setIsSuccess(false);
        localStorage.removeItem('currentOrderDetails'); // ניקוי פרטי ההזמנה מהאחסון
        localStorage.removeItem('orderBasket'); // ניקוי הסל
        navigate(createPageUrl('Orders')); // ניווט לעמוד ההזמנות הראשי
      }, 2000);
    }, 1500);
  };

  const selectedSupplier = suppliersOffers.find(s => s.id === selectedSupplierId);


  if (isLoading && orderItems.length === 0) { // אם אין פריטים והכל טוען - זה המצב הראשוני
      return (
        <div className="min-h-[calc(100vh-120px)] p-6 bg-gray-50 flex justify-center items-center">
          <Loader2 className="h-12 w-12 animate-spin text-orange-500" />
        </div>
      );
  }

  return (
    <div className="min-h-[calc(100vh-120px)] p-6 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* כותרת ראשית */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-3">
              <BarChart2 className="h-7 w-7 text-orange-500" />
              השוואת מחירים בין ספקים
            </h1>
            <p className="text-gray-600 mt-1">
              השווה מחירים בין הספקים השונים ובחר את ההצעה המתאימה ביותר
            </p>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline"
              onClick={() => navigate(createPageUrl('OrderBasket'))}
            >
              <ArrowRight className="ml-2 h-4 w-4" />
              חזרה לסל
            </Button>
            <Button
              className="bg-orange-600 hover:bg-orange-700"
              onClick={() => selectedSupplierId && setShowSendDialog(true)}
              disabled={!selectedSupplierId || isLoading}
            >
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              שלח לאישור מנהל
              <Send className="mr-2 h-4 w-4" />
            </Button>
          </div>
        </div>

        <Card className="mb-6">
          <CardHeader className="border-b">
            <CardTitle className="text-xl">פרטי ההזמנה לפרויקט: {projectDetails?.project || "לא נבחר פרויקט"}</CardTitle>
          </CardHeader>
          {orderItems.length === 0 && !isLoading ? (
            <CardContent className="p-6 text-center text-gray-500">
                אין פריטים בסל להשוואה.
            </CardContent>
          ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[40%]">פריט</TableHead>
                  <TableHead>קטגוריה</TableHead>
                  <TableHead className="text-center">יחידת מידה</TableHead>
                  <TableHead className="text-center">כמות</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orderItems.map(item => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="font-normal">
                        {item.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">{item.unit}</TableCell>
                    <TableCell className="text-center font-semibold">{item.quantity}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          )}
        </Card>

        <div className="mb-10">
          <h2 className="text-xl font-semibold mb-4">הצעות מחיר מספקים</h2>
          {isLoading && suppliersOffers.length === 0 ? (
             <div className="flex justify-center items-center h-40">
                <Loader2 className="h-10 w-10 animate-spin text-orange-500" />
             </div>
          ) : suppliersOffers.length === 0 ? (
            <div className="bg-white p-8 rounded-xl shadow-md text-center text-gray-500">
              לא נמצאו הצעות מספקים עבור הפריטים שבסל.
            </div>
          ) : (
          <div className="space-y-4">
            <RadioGroup value={selectedSupplierId?.toString()} onValueChange={value => handleSupplierSelect(value)}>
              {suppliersOffers.map(supplier => (
                <div 
                  key={supplier.id}
                  className={`bg-white rounded-xl shadow-md border transition-all
                    ${selectedSupplierId === supplier.id 
                      ? 'ring-2 ring-orange-500 border-orange-300' 
                      : supplier.id === cheapestSupplierId && !selectedSupplierId
                        ? 'ring-1 ring-blue-400 border-blue-200'
                        : 'border-gray-200'
                    }`}
                >
                  <div className="p-4 border-b border-gray-100 flex items-center">
                    <RadioGroupItem value={supplier.id.toString()} id={`supplier-${supplier.id}`} className="ml-3" />
                    <Label 
                      htmlFor={`supplier-${supplier.id}`} 
                      className="flex-1 font-bold text-lg cursor-pointer"
                    >
                      {supplier.name}
                    </Label>
                    <div className="flex items-center">
                      {supplier.id === cheapestSupplierId && (
                        <Badge className="ml-2 bg-blue-100 text-blue-800 border-blue-200">
                          <ThumbsUp className="ml-1 h-3 w-3" /> המחיר הזול ביותר
                        </Badge>
                      )}
                      <Badge className="ml-2 bg-amber-100 text-amber-800 border-amber-200">
                        {supplier.rating} ★
                      </Badge>
                      <div className="mr-4 text-sm text-gray-500">
                        זמן אספקה: {supplier.deliveryTime}
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[35%]">פריט</TableHead>
                          <TableHead className="text-center">כמות</TableHead>
                          <TableHead className="text-center">מחיר ליחידה</TableHead>
                          <TableHead className="text-center">סה"כ</TableHead>
                          <TableHead className="text-center">זמינות</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {orderItems.map(item => {
                          const priceInfo = supplier.prices[item.id];
                          if (!priceInfo) return ( // טיפול במקרה שאין מידע מחיר לפריט מהספק
                            <TableRow key={`${supplier.id}-${item.id}-error`}>
                              <TableCell>{item.name}</TableCell>
                              <TableCell className="text-center" colSpan={4}>לא זמין מספק זה</TableCell>
                            </TableRow>
                          );
                          
                          // מצא את המחיר הנמוך ביותר לפריט זה מכל הספקים
                          let minPriceForItem = Infinity;
                          suppliersOffers.forEach(s => {
                              if(s.prices[item.id] && s.prices[item.id].price < minPriceForItem) {
                                  minPriceForItem = s.prices[item.id].price;
                              }
                          });

                          return (
                            <TableRow key={`${supplier.id}-${item.id}`}>
                              <TableCell>{item.name}</TableCell>
                              <TableCell className="text-center">{item.quantity}</TableCell>
                              <TableCell className={`text-center font-semibold ${
                                priceInfo.price === minPriceForItem ? 'text-green-600' : ''
                              }`}>
                                {priceInfo.price}₪
                              </TableCell>
                              <TableCell className="text-center">{priceInfo.total}₪</TableCell>
                              <TableCell className="text-center">
                                <Badge variant="outline" className={
                                  priceInfo.stockStatus.includes("במלאי") && !priceInfo.stockStatus.includes("חלקי")
                                    ? "bg-green-50 text-green-700 border-green-200"
                                    : priceInfo.stockStatus.includes("חלקי")
                                      ? "bg-yellow-50 text-yellow-700 border-yellow-200"
                                      : "bg-red-50 text-red-700 border-red-200"
                                }>
                                  {priceInfo.stockStatus}
                                </Badge>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                        <TableRow className="bg-gray-50">
                          <TableCell colSpan={3} className="text-left font-semibold">סה"כ עלות הזמנה</TableCell>
                          <TableCell className="text-center font-bold text-lg">
                            {supplier.totalPrice.toLocaleString()}₪
                          </TableCell>
                          <TableCell></TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                    
                    {supplier.notes && (
                      <div className="mt-3 p-2 bg-gray-50 border border-gray-100 rounded text-sm">
                        <span className="font-medium">הערות: </span>
                        {supplier.notes}
                      </div>
                    )}
                    
                    {selectedSupplierId === supplier.id && (
                      <div className="mt-4 flex justify-end">
                        <Button 
                          className="bg-orange-600 hover:bg-orange-700"
                          onClick={() => setShowSendDialog(true)}
                        >
                          בחר ספק זה
                          <Check className="mr-2 h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </RadioGroup>
          </div>
          )}
        </div>
      </div>
      
      {/* דיאלוג שליחה לאישור */}
      <Dialog open={showSendDialog} onOpenChange={setShowSendDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>שליחה לאישור מנהל פרויקט</DialogTitle>
            <DialogDescription>
              ההזמנה תישלח לאישור מנהל הפרויקט. ניתן להוסיף הערות לגבי דחיפות ההזמנה או פרטים חשובים אחרים.
            </DialogDescription>
          </DialogHeader>
          
          {isLoading && !isSuccess ? ( // אם טוען באמצע השליחה
             <div className="py-6 text-center">
                <Loader2 className="h-16 w-16 text-green-500 mx-auto mb-4 animate-spin" />
                <h3 className="text-lg font-semibold text-gray-700">שולח לאישור...</h3>
            </div>
          ) : isSuccess ? (
            <div className="py-6 text-center">
              <ThumbsUp className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-green-700">ההזמנה נשלחה לאישור בהצלחה!</h3>
              <p className="text-gray-600 mt-1">תקבל הודעה כאשר ההזמנה תאושר</p>
            </div>
          ) : (
            <>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="note">הערות למנהל</Label>
                  <Textarea
                    id="note"
                    placeholder="הוסף הערות או מידע נוסף..."
                    value={approvalNote}
                    onChange={(e) => setApprovalNote(e.target.value)}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>רמת דחיפות</Label>
                  <RadioGroup defaultValue="normal" value={priorityLevel} onValueChange={setPriorityLevel}>
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <RadioGroupItem value="low" id="priority-low" />
                      <Label htmlFor="priority-low">נמוכה</Label>
                    </div>
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <RadioGroupItem value="normal" id="priority-normal" />
                      <Label htmlFor="priority-normal">רגילה</Label>
                    </div>
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <RadioGroupItem value="high" id="priority-high" />
                      <Label htmlFor="priority-high">גבוהה</Label>
                    </div>
                  </RadioGroup>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium mb-2">פרטי ספק נבחר:</h4>
                  <div className="bg-gray-50 p-3 rounded-md">
                    <p className="font-semibold">
                      {selectedSupplier?.name}
                    </p>
                    <p className="text-sm text-gray-600">
                      סכום כולל: {selectedSupplier?.totalPrice.toLocaleString()}₪
                    </p>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setShowSendDialog(false)}>
                  ביטול
                </Button>
                <Button 
                  className="bg-green-600 hover:bg-green-700"
                  onClick={handleSendToApproval}
                  disabled={isLoading}
                >
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  שלח לאישור
                  <Send className="mr-2 h-4 w-4" />
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}