
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PlusCircle, Trash2, ArrowRight, Save, ClipboardEdit, Search, DollarSign, FileText, Info } from 'lucide-react'; // Add Info icon
import { ConstructionSite } from '@/api/entities';
import { Apartment } from '@/api/entities';
import { Product } from '@/api/entities';
import { TenantChangeOrder } from '@/api/entities';
import { Textarea } from '@/components/ui/textarea';
import { withPermission } from '@/components/auth/permissions';
import { User } from '@/api/entities';
import { uploadToGoogleDrive } from '@/api/functions';

function CreateChangeOrderPageComponent() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Step is no longer needed, we'll always be on the "edit" view.
  // const [step, setStep] = useState(1);
  
  // Data state
  const [projects, setProjects] = useState([]);
  const [apartments, setApartments] = useState([]);
  const [products, setProducts] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  
  // Selection state
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [selectedApartmentId, setSelectedApartmentId] = useState('');
  
  // Order state
  const [orderItems, setOrderItems] = useState([]);
  const [notes, setNotes] = useState('');
  
  // UI state
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [productSearchTerm, setProductSearchTerm] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);
  const [orderId, setOrderId] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const projectIdFromUrl = params.get('projectId');
    const apartmentIdFromUrl = params.get('apartmentId');
    const orderIdFromUrl = params.get('orderId');

    // If no project or order is specified, we can't do anything. Redirect back.
    if (!projectIdFromUrl && !orderIdFromUrl) {
      alert("לא נבחר פרויקט או בקשה. חוזר לרשימה.");
      navigate(createPageUrl('TenantChanges'));
      return;
    }

    const loadInitialData = async () => {
      setIsLoading(true);
      try {
        const [user, projs, prods] = await Promise.all([
          User.me(),
          ConstructionSite.list(),
          Product.list()
        ]);
        setCurrentUser(user);
        setProjects(projs || []);
        setProducts(prods || []);

        if (orderIdFromUrl) {
            // Edit existing order
            setIsEditMode(true);
            setOrderId(orderIdFromUrl);
            const existingOrder = await TenantChangeOrder.get(orderIdFromUrl);
            if (existingOrder) {
                setSelectedProjectId(existingOrder.project_id);
                setSelectedApartmentId(existingOrder.apartment_id);
                setOrderItems(existingOrder.items || []);
                setNotes(existingOrder.notes || '');
                
                // Load apartments for the existing order's project
                if (existingOrder.project_id) {
                    const apts = await Apartment.filter({ project_id: existingOrder.project_id });
                    setApartments(apts || []);
                }
            }
        } else if (projectIdFromUrl && apartmentIdFromUrl) {
            // Direct creation for specific apartment
            setSelectedProjectId(projectIdFromUrl);
            setSelectedApartmentId(apartmentIdFromUrl);
            
            // Load apartments for the project
            const apts = await Apartment.filter({ project_id: projectIdFromUrl });
            setApartments(apts || []);
            
            // setStep(2); // No longer needed
        } else if (projectIdFromUrl) {
            // This case becomes less relevant, but we'll keep it for safety.
            // It might be better to enforce having an apartmentId as well.
            setSelectedProjectId(projectIdFromUrl);
            const apts = await Apartment.filter({ project_id: projectIdFromUrl });
            setApartments(apts || []);
        }

      } catch (error) {
        console.error("Error loading initial data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadInitialData();
  }, [location.search, navigate]);

  // This useEffect is now mainly for populating the apartment list in edit mode.
  // It's somewhat redundant with the initial load but safe to keep.
  useEffect(() => {
    const fetchApartments = async () => {
      // Only fetch apartments if a project is selected and we are not in edit mode (where apartments were loaded already)
      if (selectedProjectId && !isEditMode) {
        console.log("Fetching apartments for project:", selectedProjectId);
        try {
          const apts = await Apartment.filter({ project_id: selectedProjectId });
          console.log("Loaded apartments:", apts);
          setApartments(apts || []);
          // Reset apartment selection when project changes, unless it was pre-selected from URL
          if (!location.search.includes(`apartmentId=${selectedApartmentId}`)) { // Prevent resetting if pre-selected
            setSelectedApartmentId('');
          }
        } catch (error) {
          console.error("Error loading apartments:", error);
          setApartments([]);
        }
      } else if (!selectedProjectId) {
        setApartments([]);
        setSelectedApartmentId('');
      }
    };
    fetchApartments();
  }, [selectedProjectId, isEditMode, location.search]);

  // This function is no longer needed as we removed step 1
  /*
  const handleStartOrder = () => {
    if (selectedProjectId && selectedApartmentId) {
      setStep(2);
    } else {
      alert("יש לבחור פרויקט ודירה.");
    }
  };
  */
  
  const selectedApartment = useMemo(() => apartments.find(a => a.id === selectedApartmentId), [apartments, selectedApartmentId]);
  const selectedProject = useMemo(() => projects.find(p => p.id === selectedProjectId), [projects, selectedProjectId]);
  const canEditPrice = useMemo(() => currentUser?.role_type === 'מנהל_מערכת', [currentUser]);
  const canApplyDiscount = useMemo(() => currentUser?.role_type === 'מנהל_מערכת', [currentUser]);

  const addProductToOrder = (product) => {
    setOrderItems(prev => [...prev, {
      product_id: product.id,
      sku: product.sku,
      name: product.name,
      description: product.description,
      quantity: 1,
      unit_price: product.price,
      discount_percentage: 0, // Initialize discount
      item_type: 'חיוב',
      delay_days: 0, // Initialize item delay days
      total_price: product.price,
    }]);
  };

  const updateOrderItem = (index, field, value) => {
    const newItems = [...orderItems];
    const item = newItems[index];

    // Update the changed field
    item[field] = value;

    // Recalculate total_price based on all relevant fields
    const quantity = parseFloat(item.quantity) || 0;
    const unitPrice = parseFloat(item.unit_price) || 0;
    const discount = parseFloat(item.discount_percentage) || 0;
    
    if (item.item_type === 'סטנדרט') {
        item.total_price = 0;
    } else { // For 'חיוב' and 'זיכוי'
        const basePrice = quantity * unitPrice;
        if (item.item_type === 'חיוב') {
            item.total_price = basePrice * (1 - discount / 100);
        } else { // 'זיכוי' - no discount applied
            item.total_price = basePrice;
        }
    }
    setOrderItems(newItems);
  };
  
  const removeOrderItem = (index) => {
    setOrderItems(prev => prev.filter((_, i) => i !== index));
  };
  
  const totals = useMemo(() => {
    const subtotal_debit = orderItems.filter(i => i.item_type === 'חיוב').reduce((sum, i) => sum + i.total_price, 0);
    const subtotal_credit = orderItems.filter(i => i.item_type === 'זיכוי').reduce((sum, i) => sum + i.total_price, 0);
    const total_delay_days = orderItems.reduce((sum, i) => sum + (parseInt(i.delay_days) || 0), 0);
    return {
      subtotal_debit,
      subtotal_credit,
      total_amount: subtotal_debit - subtotal_credit,
      total_delay_days,
    };
  }, [orderItems]);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(productSearchTerm.toLowerCase()) ||
    p.sku?.toLowerCase().includes(productSearchTerm.toLowerCase())
  ).slice(0, 10); // Limit results for performance

  const handleSaveOrder = async (status = 'טיוטה') => {
    setIsSaving(true);
    
    try {
      // Generate unique order number if creating new order
      const orderNumber = isEditMode ? null : `CH-${Date.now()}`;
      
      const orderData = {
        order_number: orderNumber,
        project_id: selectedProjectId,
        project_name: selectedProject?.name,
        apartment_id: selectedApartmentId,
        apartment_display_name: `בניין ${selectedApartment?.building_number} דירה ${selectedApartment?.apartment_number}`,
        buyer_name: selectedApartment?.buyer_name || 'לא ידוע',
        status: status,
        items: orderItems,
        ...totals,
        notes: notes,
        order_date: new Date().toISOString().split('T')[0],
        created_by_user_id: currentUser?.id,
        created_by_user_name: currentUser?.full_name,
      };

      // Add approval fields if submitting for approval
      if (status === 'ממתין לאישור מנהל רישוי') {
        orderData.submitted_for_approval_date = new Date().toISOString();
      }
      
      let savedOrder;
      if (isEditMode && orderId) {
        await TenantChangeOrder.update(orderId, orderData);
        savedOrder = { id: orderId, ...orderData };
      } else {
        savedOrder = await TenantChangeOrder.create(orderData);
      }

      // If status indicates completion of quote, save to Drive
      if (status === 'נשלח ללקוח' || status === 'ממתין לאישור מנהל רישוי') {
        try {
          // Generate PDF content for the order (simplified version)
          const pdfContent = generateOrderPDF(savedOrder, selectedProject, selectedApartment);
          
          // Save to apartment's Drive folder
          const driveResponse = await uploadToGoogleDrive({
            apartmentId: selectedApartmentId,
            projectId: selectedProjectId,
            defectDescription: `בקשת שינוי ${orderNumber || savedOrder.id}`,
            imageUrls: [], // No images for change orders
            apartmentDisplayName: orderData.apartment_display_name,
            contractorName: 'מערכת שינויי דיירים',
            workType: 'בקשת שינוי דיירים'
          });
          
          if (driveResponse.success) {
            // Update order with Drive folder URL
            await TenantChangeOrder.update(savedOrder.id, {
              drive_folder_url: driveResponse.driveFolderLink
            });
          }
        } catch (driveError) {
          console.error('שגיאה בשמירה ל-Drive:', driveError);
          // Don't fail the entire operation if Drive save fails
        }
      }

      if (status === 'ממתין לאישור מנהל רישוי') {
        alert('בקשת השינוי נשלחה לאישור מנהל הרישוי בהצלחה!');
      } else {
        alert('בקשת השינוי נשמרה בהצלחה!');
      }
      
      navigate(createPageUrl('TenantChanges'));
    } catch(e) {
      console.error("Failed to save change order:", e);
      alert('שגיאה בשמירת הבקשה.');
    } finally {
      setIsSaving(false);
    }
  };

  // Helper function to generate PDF content (simplified)
  const generateOrderPDF = (order, project, apartment) => {
    return `
      בקשת שינוי דיירים
      ====================
      
      פרויקט: ${project?.name}
      דירה: ${apartment?.apartment_number}
      רוכש: ${apartment?.buyer_name}
      
      פריטים:
      ${order.items.map(item => 
        `- ${item.name}: ${item.quantity} יח' × ${item.unit_price}₪ = ${item.total_price}₪`
      ).join('\n')}
      
      סה"כ לתשלום: ${order.total_amount}₪
      
      הערות: ${order.notes || 'אין הערות'}
    `;
  };

  // The step 1 return block is now completely removed.

  return (
    <div className="p-4 md:p-8 bg-gray-50 min-h-[calc(10vh-120px)]" dir="rtl">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">
            {isEditMode ? `עריכת בקשת שינוי - ${selectedProject?.name}` : `בקשת שינוי - ${selectedProject?.name}`}
          </h1>
          {selectedApartment && (
             <p className="text-lg text-gray-600">דירה {selectedApartment?.building_number} | {selectedApartment?.buyer_name}</p>
          )}
        </div>
        <Button variant="outline" onClick={() => navigate(createPageUrl('TenantChanges'))}>חזור לרשימה</Button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader><CardTitle>פריטים בבקשה</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-1/3">שם פריט</TableHead>
                    <TableHead>כמות</TableHead>
                    <TableHead>מחיר יח'</TableHead>
                    <TableHead>הנחה (%)</TableHead>
                    <TableHead>סוג</TableHead>
                    <TableHead>ימי עיכוב</TableHead>
                    <TableHead>סה"כ</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orderItems.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell>{item.name}</TableCell>
                      <TableCell><Input type="number" value={item.quantity} onChange={e => updateOrderItem(index, 'quantity', e.target.value)} className="w-20" /></TableCell>
                      <TableCell>
                        <span className="font-medium">{item.unit_price.toLocaleString()} ₪</span>
                      </TableCell>
                       <TableCell>
                        <Input 
                          type="number" 
                          value={item.discount_percentage} 
                          onChange={e => updateOrderItem(index, 'discount_percentage', e.target.value)} 
                          className="w-20"
                          disabled={!canApplyDiscount || item.item_type !== 'חיוב'}
                        />
                      </TableCell>
                      <TableCell>
                        <Select value={item.item_type} onValueChange={v => updateOrderItem(index, 'item_type', v)}>
                          <SelectTrigger><SelectValue/></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="חיוב">חיוב</SelectItem>
                            <SelectItem value="זיכוי">זיכוי</SelectItem>
                            <SelectItem value="סטנדרט">סטנדרט</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          value={item.delay_days || 0}
                          onChange={e => updateOrderItem(index, 'delay_days', e.target.value)}
                          className="w-20"
                        />
                      </TableCell>
                      <TableCell>{item.total_price.toLocaleString('he-IL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₪</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="icon" onClick={() => removeOrderItem(index)}><Trash2 className="h-4 w-4 text-red-500"/></Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader><CardTitle>הוספת פריטים מהקטלוג</CardTitle></CardHeader>
            <CardContent>
              <div className="relative mb-4">
                <Search className="absolute right-3 top-2.5 h-4 w-4 text-gray-400" />
                <Input placeholder="חיפוש מוצר לפי שם או מקט..." value={productSearchTerm} onChange={e => setProductSearchTerm(e.target.value)} className="pr-10" />
              </div>
              <div className="max-h-60 overflow-y-auto border rounded-md">
                {filteredProducts.map(p => (
                  <div key={p.id} className="flex justify-between items-center p-2 hover:bg-gray-100">
                    <div>
                      <p className="font-medium">{p.name}</p>
                      <p className="text-sm text-gray-500">מק"ט: {p.sku} | מחיר: {p.price} ₪</p>
                    </div>
                    <Button size="sm" onClick={() => addProductToOrder(p)}>הוסף</Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {/* New Apartment Documents Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                מסמכי הדירה
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <h4 className="font-medium text-sm text-gray-700">מסמכים עיקריים</h4>
                
                <Button variant="outline" size="sm" className="w-full justify-start" onClick={() => alert('פתיחת הסכם רכישה - יתמומש בגרסה הבאה')}>
                  <FileText className="h-4 w-4 ml-2" />
                  הסכם רכישה חתום
                </Button>
                
                <Button variant="outline" size="sm" className="w-full justify-start" onClick={() => alert('פתיחת תשריט - יתמומש בגרסה הבאה')}>
                  <FileText className="h-4 w-4 ml-2" />
                  תשריט הדירה
                </Button>
                
                <Button variant="outline" size="sm" className="w-full justify-start" onClick={() => alert('פתיחת מפרט טכני - יתמומש בגרסה הבאה')}>
                  <FileText className="h-4 w-4 ml-2" />
                  מפרט טכני
                </Button>
              </div>
              
              <div className="border-t pt-3">
                <h4 className="font-medium text-sm text-gray-700 mb-2">פרטי הדירה</h4>
                <div className="text-sm space-y-1">
                  <div className="flex justify-between">
                    <span className="text-gray-600">שטח:</span>
                    <span>{selectedApartment?.size_sqm ? `${selectedApartment.size_sqm} מ"ר` : 'לא זמין'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">סוג:</span>
                    <span>{selectedApartment?.apartment_type || 'לא זמין'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">קומה:</span>
                    <span>{selectedApartment?.floor}</span>
                  </div>
                  {selectedApartment?.balcony_size && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">מרפסת:</span>
                      <span>{selectedApartment.balcony_size} מ"ר</span>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>סיכום ותמחור</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">סה"כ חיובים:</span>
                <span className="font-medium text-green-600">{totals.subtotal_debit.toLocaleString()} ₪</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">סה"כ זיכויים:</span>
                <span className="font-medium text-red-600">{totals.subtotal_credit.toLocaleString()} ₪</span>
              </div>
              <hr/>
              <div className="flex justify-between items-center text-xl font-bold">
                <span>לתשלום:</span>
                <span>{totals.total_amount.toLocaleString()} ₪</span>
              </div>
              {/* Total Delay Days */}
              <div className="flex justify-between items-center text-md font-medium text-orange-600 border-t pt-2 mt-2">
                <span>סה"כ ימי עיכוב:</span>
                <span>{totals.total_delay_days} ימים</span>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader><CardTitle>הערות</CardTitle></CardHeader>
            <CardContent>
               <Textarea 
                  id="notes"
                  placeholder="הערות כלליות לבקשת השינוי..." 
                  value={notes} 
                  onChange={e => setNotes(e.target.value)} 
                  className="h-24"
                />
            </CardContent>
          </Card>
          
          <div className="space-y-2">
            <Button className="w-full bg-cyan-600 hover:bg-cyan-700" onClick={() => handleSaveOrder('טיוטה')} disabled={isSaving}>
              {isSaving ? 'שומר...' : 'שמור כטיוטה'}
            </Button>
            <Button className="w-full" onClick={() => handleSaveOrder('נשלח ללקוח')} disabled={isSaving}>
              {isSaving ? 'שומר ושולח...' : 'שמור ושלח ללקוח'}
            </Button>
            <Button className="w-full bg-orange-600 hover:bg-orange-700" onClick={() => handleSaveOrder('ממתין לאישור מנהל רישוי')} disabled={isSaving}>
              {isSaving ? 'שולח לאישור...' : 'שלח לאישור מנהל רישוי'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default withPermission(CreateChangeOrderPageComponent, 'ניהול_שינויי_דיירים');
