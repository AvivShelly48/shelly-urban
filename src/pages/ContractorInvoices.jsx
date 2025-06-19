
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Agreement } from '@/api/entities';
import { Contractor } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Receipt, 
  ArrowRight, 
  Plus, 
  Edit, 
  Check, 
  X, 
  Clock,
  DollarSign,
  FileText,
  Calendar,
  AlertCircle,
  CheckCircle // הוספת אייקון
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { format } from "date-fns";
import { he } from "date-fns/locale";
import { withPermission } from '@/components/auth/permissions';
import { Progress } from '@/components/ui/progress'; // הוספת Progress

const invoiceStatusColors = {
  "הוגש": "bg-blue-100 text-blue-700 border-blue-300",
  "אושר לתשלום": "bg-green-100 text-green-700 border-green-300", 
  "שולם": "bg-emerald-100 text-emerald-700 border-emerald-300",
  "נדחה": "bg-red-100 text-red-700 border-red-300",
};

function ContractorInvoicesPageComponent() {
  const navigate = useNavigate();
  const location = useLocation();
  const [contractor, setContractor] = useState(null);
  const [agreements, setAgreements] = useState([]);
  const [activeAgreement, setActiveAgreement] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddInvoiceDialog, setShowAddInvoiceDialog] = useState(false);
  
  const [newInvoice, setNewInvoice] = useState({
    invoice_number: '',
    invoice_date: '',
    file_url: '',
    description: ''
  });
  const [newInvoiceItems, setNewInvoiceItems] = useState([]);

  const contractorId = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.get('contractorId');
  }, [location.search]);

  useEffect(() => {
    const loadContractorData = async () => {
      if (!contractorId) {
        navigate(createPageUrl('Agreements'));
        return;
      }

      setIsLoading(true);
      try {
        const contractorData = await Contractor.get(contractorId);
        setContractor(contractorData);

        const agreementsData = await Agreement.filter({ contractor_id: contractorId });
        setAgreements(agreementsData || []);

        if (agreementsData && agreementsData.length > 0) {
          // As per the request, we assume one relevant agreement. Take the first one.
          const currentAgreement = agreementsData[0];
           // For testing, adding dummy milestones if they don't exist. In production this data should come from the agreement creation process.
           if (!currentAgreement.payment_milestones || currentAgreement.payment_milestones.length === 0) {
              currentAgreement.payment_milestones = [
                  { name: 'גמר שלד', amount: (currentAgreement.total_amount || 500000) * 0.3, percentage_billed: 0 },
                  { name: 'אינסטלציה וחשמל', amount: (currentAgreement.total_amount || 500000) * 0.4, percentage_billed: 0 },
                  { name: 'גמרים ומסירה', amount: (currentAgreement.total_amount || 500000) * 0.3, percentage_billed: 0 },
              ];
          }
          setActiveAgreement(currentAgreement);
        } else {
          setActiveAgreement(null);
        }

        const allInvoices = [];
        (agreementsData || []).forEach(agreement => {
          if (agreement.invoices && Array.isArray(agreement.invoices)) {
            agreement.invoices.forEach(invoice => {
              allInvoices.push({
                ...invoice,
                agreement_id: agreement.id,
                agreement_number: agreement.agreement_number,
                agreement_title: agreement.agreement_title,
                project_name: agreement.project_site_name
              });
            });
          }
        });
        setInvoices(allInvoices);

      } catch (error) {
        console.error("שגיאה בטעינת נתוני קבלן:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadContractorData();
  }, [contractorId, navigate]);

  const openAddInvoiceDialog = () => {
    if (activeAgreement && activeAgreement.payment_milestones) {
        setNewInvoiceItems(
            activeAgreement.payment_milestones.map(milestone => ({
                milestone_name: milestone.name,
                milestone_amount: milestone.amount,
                percentage_billed: milestone.percentage_billed || 0,
                percentage_to_bill: 0 // User will fill this
            }))
        );
        setNewInvoice({ invoice_number: '', invoice_date: '', file_url: '', description: '' });
        setShowAddInvoiceDialog(true);
    } else {
        alert('לא הוגדרו אבני דרך לתשלום עבור הסכם זה. לא ניתן להפיק חשבון.');
    }
  };

  const handleItemChange = (index, value) => {
    const updatedItems = [...newInvoiceItems];
    const percentage = parseFloat(value) || 0;
    const maxAllowed = 100 - updatedItems[index].percentage_billed;
    
    updatedItems[index].percentage_to_bill = Math.min(Math.max(0, percentage), maxAllowed);
    
    setNewInvoiceItems(updatedItems);
  };

  const newInvoiceTotal = useMemo(() => {
    return newInvoiceItems.reduce((total, item) => {
        const itemAmount = (item.milestone_amount * (item.percentage_to_bill / 100));
        return total + itemAmount;
    }, 0);
  }, [newInvoiceItems]);

  const handleAddInvoice = async () => {
    if (!newInvoice.invoice_number || !newInvoice.invoice_date) {
        alert("יש למלא מספר חשבון ותאריך.");
        return;
    }

    const itemsToSave = newInvoiceItems
        .filter(item => item.percentage_to_bill > 0)
        .map(item => ({
            milestone_name: item.milestone_name,
            percentage_in_invoice: item.percentage_to_bill,
            amount_in_invoice: (item.milestone_amount * (item.percentage_to_bill / 100))
        }));

    if (itemsToSave.length === 0) {
        alert("יש למלא ביצוע עבור לפחות סעיף אחד.");
        return;
    }

    const totalAmount = itemsToSave.reduce((sum, item) => sum + item.amount_in_invoice, 0);

    const invoiceToAdd = {
        ...newInvoice,
        amount: totalAmount,
        status: 'הוגש',
        items: itemsToSave,
        payment_date: null
    };

    const updatedAgreement = JSON.parse(JSON.stringify(activeAgreement));
    
    if (!updatedAgreement.invoices) {
        updatedAgreement.invoices = [];
    }
    updatedAgreement.invoices.push(invoiceToAdd);

    itemsToSave.forEach(billedItem => {
        const milestoneToUpdate = updatedAgreement.payment_milestones.find(m => m.name === billedItem.milestone_name);
        if (milestoneToUpdate) {
            milestoneToUpdate.percentage_billed = (milestoneToUpdate.percentage_billed || 0) + billedItem.percentage_in_invoice;
        }
    });

    try {
        await Agreement.update(updatedAgreement.id, updatedAgreement);
        window.location.reload();
    } catch (error) {
        console.error("שגיאה בהוספת חשבון:", error);
        alert("שגיאה בהוספת חשבון");
    }
  };

  const handleUpdateInvoiceStatus = async (agreementId, invoiceIndex, newStatus) => {
    try {
      const agreement = agreements.find(a => a.id === agreementId);
      if (!agreement) return;

      const updatedInvoices = [...agreement.invoices];
      updatedInvoices[invoiceIndex] = {
        ...updatedInvoices[invoiceIndex],
        status: newStatus,
        payment_date: newStatus === 'שולם' ? new Date().toISOString().split('T')[0] : null
      };

      await Agreement.update(agreementId, {
        ...agreement,
        invoices: updatedInvoices
      });

      // Reload data
      window.location.reload();

    } catch (error) {
      console.error("שגיאה בעדכון סטטוס חשבון:", error);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('he-IL', { style: 'currency', currency: 'ILS', minimumFractionDigits: 0 }).format(amount || 0);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return format(new Date(dateString), 'dd/MM/yyyy', { locale: he });
  };

  const totalInvoiced = useMemo(() => 
    invoices.reduce((sum, inv) => sum + (parseFloat(inv.amount) || 0), 0), [invoices]
  );

  const totalApproved = useMemo(() => 
    invoices.filter(inv => inv.status === 'אושר לתשלום' || inv.status === 'שולם').reduce((sum, inv) => sum + (parseFloat(inv.amount) || 0), 0), [invoices]
  );

  const totalPaid = useMemo(() => 
    invoices.filter(inv => inv.status === 'שולם').reduce((sum, inv) => sum + (parseFloat(inv.amount) || 0), 0), [invoices]
  );

  const totalContractValue = useMemo(() => 
    agreements.reduce((sum, agreement) => sum + (parseFloat(agreement.total_amount) || 0), 0), [agreements]
  );

  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-16 min-h-screen">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!contractor) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
        <h3 className="mt-2 text-lg font-medium text-gray-900">קבלן לא נמצא</h3>
        <Button className="mt-4" onClick={() => navigate(createPageUrl('Agreements'))}>
          <ArrowRight className="ml-2 h-4 w-4" />
          חזרה להסכמים
        </Button>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 bg-gray-50 min-h-[calc(100vh-120px)]" dir="rtl">
      <div className="max-w-7xl mx-auto">
        <header className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center">
              <Receipt className="ml-3 h-7 w-7 text-green-600" />
              ניהול חשבונות - {contractor.company_name}
            </h1>
            <p className="text-gray-600 mt-1">
              איש קשר: {contractor.contact_person} | טלפון: {contractor.phone}
            </p>
          </div>
          <div className="flex gap-3">
            <Button 
              onClick={openAddInvoiceDialog}
              className="bg-green-600 hover:bg-green-700"
              disabled={!activeAgreement}
            >
              <Plus className="ml-2 h-4 w-4" />
              הוסף חשבון
            </Button>
            <Button 
              variant="outline"
              onClick={() => navigate(createPageUrl('Agreements'))}
            >
              <ArrowRight className="ml-2 h-4 w-4" />
              חזרה להסכמים
            </Button>
          </div>
        </header>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center">
                <FileText className="h-8 w-8 text-blue-500" />
                <div className="mr-4">
                  <p className="text-sm font-medium text-gray-600">סה"כ הסכמים</p>
                  <p className="text-2xl font-bold">{formatCurrency(totalContractValue)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center">
                <Receipt className="h-8 w-8 text-orange-500" />
                <div className="mr-4">
                  <p className="text-sm font-medium text-gray-600">סה"כ חשבונות</p>
                  <p className="text-2xl font-bold">{formatCurrency(totalInvoiced)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center">
                <CheckCircle className="h-8 w-8 text-cyan-500" />
                <div className="mr-4">
                  <p className="text-sm font-medium text-gray-600">חשבון מצטבר (מאושר)</p>
                  <p className="text-2xl font-bold">{formatCurrency(totalApproved)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center">
                <DollarSign className="h-8 w-8 text-green-500" />
                <div className="mr-4">
                  <p className="text-sm font-medium text-gray-600">סה"כ שולם</p>
                  <p className="text-2xl font-bold">{formatCurrency(totalPaid)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center">
                <Clock className="h-8 w-8 text-red-500" />
                <div className="mr-4">
                  <p className="text-sm font-medium text-gray-600">יתרה לתשלום</p>
                  <p className="text-2xl font-bold">{formatCurrency(totalInvoiced - totalPaid)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Invoices Table */}
        <Card>
          <CardHeader>
            <CardTitle>רשימת חשבונות</CardTitle>
          </CardHeader>
          <CardContent>
            {invoices.length === 0 ? (
              <div className="text-center py-12">
                <Receipt className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-lg font-medium text-gray-900">אין חשבונות</h3>
                <p className="mt-1 text-sm text-gray-500">
                  לא הוגשו עדיין חשבונות עבור קבלן זה.
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>מס' חשבון</TableHead>
                    <TableHead>הסכם</TableHead>
                    <TableHead>פרויקט</TableHead>
                    <TableHead>תאריך הגשה</TableHead>
                    <TableHead>סכום</TableHead>
                    <TableHead>סטטוס</TableHead>
                    <TableHead>תאריך תשלום</TableHead>
                    <TableHead>פעולות</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices.map((invoice, index) => (
                    <TableRow key={`${invoice.agreement_id}-${index}`}>
                      <TableCell className="font-medium">{invoice.invoice_number}</TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{invoice.agreement_number}</p>
                          <p className="text-sm text-gray-500">{invoice.agreement_title}</p>
                        </div>
                      </TableCell>
                      <TableCell>{invoice.project_name}</TableCell>
                      <TableCell>{formatDate(invoice.invoice_date)}</TableCell>
                      <TableCell className="font-medium">{formatCurrency(invoice.amount)}</TableCell>
                      <TableCell>
                        <Badge className={`${invoiceStatusColors[invoice.status] || invoiceStatusColors['הוגש']}`}>
                          {invoice.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatDate(invoice.payment_date)}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          {invoice.file_url && (
                            <Button variant="outline" size="sm" onClick={() => window.open(invoice.file_url, '_blank')}>
                              <FileText className="h-4 w-4" />
                            </Button>
                          )}
                          <Select 
                            value={invoice.status} 
                            onValueChange={(newStatus) => handleUpdateInvoiceStatus(invoice.agreement_id, index, newStatus)}
                          >
                            <SelectTrigger className="w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="הוגש">הוגש</SelectItem>
                              <SelectItem value="אושר לתשלום">אושר לתשלום</SelectItem>
                              <SelectItem value="שולם">שולם</SelectItem>
                              <SelectItem value="נדחה">נדחה</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Add Invoice Dialog */}
        <Dialog open={showAddInvoiceDialog} onOpenChange={setShowAddInvoiceDialog}>
          <DialogContent className="sm:max-w-[800px]">
            <DialogHeader>
              <DialogTitle>הוספת חשבון חדש</DialogTitle>
              <DialogDescription>הוסף חשבון חדש עבור {contractor?.company_name} לפי התקדמות</DialogDescription>
            </DialogHeader>
            <div className="grid gap-6 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="invoice_number">מס' חשבון</Label>
                  <Input
                    id="invoice_number"
                    value={newInvoice.invoice_number}
                    onChange={(e) => setNewInvoice({...newInvoice, invoice_number: e.target.value})}
                    placeholder="לדוגמה: INV-2024-001"
                  />
                </div>
                <div>
                  <Label htmlFor="invoice_date">תאריך הגשה</Label>
                  <Input
                    id="invoice_date"
                    type="date"
                    value={newInvoice.invoice_date}
                    onChange={(e) => setNewInvoice({...newInvoice, invoice_date: e.target.value})}
                  />
                </div>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>סעיפי תשלום</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>סעיף (אבן דרך)</TableHead>
                        <TableHead className="text-right">סכום הסעיף</TableHead>
                        <TableHead className="text-right">ביצוע קודם</TableHead>
                        <TableHead className="w-[120px] text-right">ביצוע נוכחי (%)</TableHead>
                        <TableHead className="text-right">סכום לחיוב</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {newInvoiceItems.map((item, index) => {
                        const amountToBill = (item.milestone_amount * (item.percentage_to_bill / 100));
                        const maxAllowed = 100 - item.percentage_billed;
                        return (
                          <TableRow key={index}>
                            <TableCell className="font-medium">{item.milestone_name}</TableCell>
                            <TableCell className="text-right">{formatCurrency(item.milestone_amount)}</TableCell>
                            <TableCell className="text-right">
                               <div className="flex items-center justify-end gap-2">
                                  <span>{item.percentage_billed.toFixed(1)}%</span>
                                  <Progress value={item.percentage_billed} className="w-20 h-1.5" />
                               </div>
                            </TableCell>
                            <TableCell className="text-right">
                              <Input 
                                type="number"
                                value={item.percentage_to_bill}
                                onChange={(e) => handleItemChange(index, e.target.value)}
                                min="0"
                                max={maxAllowed}
                                disabled={maxAllowed <= 0}
                              />
                            </TableCell>
                            <TableCell className="text-right font-bold">{formatCurrency(amountToBill)}</TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              <div className="text-left">
                <p className="text-lg font-bold">סה"כ חשבון נוכחי: {formatCurrency(newInvoiceTotal)}</p>
              </div>

              <div>
                <Label htmlFor="file_url">קישור לקובץ (אופציונלי)</Label>
                <Input
                  id="file_url"
                  value={newInvoice.file_url}
                  onChange={(e) => setNewInvoice({...newInvoice, file_url: e.target.value})}
                  placeholder="https://drive.google.com/..."
                />
              </div>
              
              <div>
                <Label htmlFor="description">הערות (אופציונלי)</Label>
                <Textarea
                  id="description"
                  value={newInvoice.description}
                  onChange={(e) => setNewInvoice({...newInvoice, description: e.target.value})}
                  placeholder="הערות נוספות..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAddInvoiceDialog(false)}>
                ביטול
              </Button>
              <Button onClick={handleAddInvoice} className="bg-green-600 hover:bg-green-700">
                הוסף חשבון
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

export default withPermission(ContractorInvoicesPageComponent, 'צפייה_בהסכמים');
