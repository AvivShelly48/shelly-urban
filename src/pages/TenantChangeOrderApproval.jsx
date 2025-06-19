
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { TenantChangeOrder } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle, XCircle, Clock, FileText } from 'lucide-react';
import { withPermission } from '@/components/auth/permissions';
import { User } from '@/api/entities';

function TenantChangeOrderApprovalPageComponent() {
  const navigate = useNavigate();
  const [pendingOrders, setPendingOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [approvalNotes, setApprovalNotes] = useState('');
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [user, orders] = await Promise.all([
          User.me(),
          TenantChangeOrder.filter({ status: 'ממתין לאישור מנהל רישוי' })
        ]);
        setCurrentUser(user);
        setPendingOrders(orders || []);
      } catch (error) {
        console.error("שגיאה בטעינת בקשות לאישור:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const handleApproval = async (orderId, approved) => {
    try {
      const updateData = {
        approved_by_licensing_manager: approved,
        licensing_manager_approval_date: new Date().toISOString(),
        licensing_manager_notes: approvalNotes,
        status: approved ? 'אושר לביצוע' : 'נדחה'
      };

      await TenantChangeOrder.update(orderId, updateData);
      
      // Remove from pending list
      setPendingOrders(prev => prev.filter(order => order.id !== orderId));
      setSelectedOrder(null);
      setApprovalNotes('');
      
      alert(approved ? 'הבקשה אושרה בהצלחה!' : 'הבקשה נדחתה.');
    } catch (error) {
      console.error("שגיאה באישור הבקשה:", error);
      alert('שגיאה בעדכון הבקשה.');
    }
  };

  if (isLoading) {
    return <div className="p-8 text-center">טוען בקשות לאישור...</div>;
  }

  return (
    <div className="p-4 md:p-8 bg-gray-50 min-h-[calc(100vh-120px)]" dir="rtl">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 flex items-center">
            <Clock className="ml-3 h-8 w-8 text-orange-600" />
            אישור בקשות שינוי דיירים
          </h1>
          <p className="text-gray-600 mt-1">בקשות הממתינות לאישור מנהל רישוי</p>
        </header>

        {pendingOrders.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <CheckCircle className="mx-auto h-16 w-16 text-green-400 mb-4" />
              <h3 className="text-xl font-medium text-gray-700 mb-2">אין בקשות ממתינות</h3>
              <p className="text-gray-500">כל הבקשות טופלו או שאין בקשות חדשות לאישור.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Orders List */}
            <Card>
              <CardHeader>
                <CardTitle>בקשות ממתינות ({pendingOrders.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {pendingOrders.map(order => (
                    <div
                      key={order.id}
                      className={`p-4 border rounded-lg cursor-pointer transition-all ${
                        selectedOrder?.id === order.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setSelectedOrder(order)}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium">{order.project_name}</h4>
                        <Badge className="bg-orange-100 text-orange-700">
                          {order.total_amount.toLocaleString()} ₪
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-1">{order.apartment_display_name}</p>
                      <p className="text-sm text-gray-600">רוכש: {order.buyer_name}</p>
                      <p className="text-xs text-gray-500 mt-2">
                        נשלח: {new Date(order.submitted_for_approval_date).toLocaleDateString('he-IL')}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Order Details & Approval */}
            {selectedOrder && (
              <Card>
                <CardHeader>
                  <CardTitle>פרטי בקשה לאישור</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="font-medium mb-2">פרטי כלליים</h4>
                    <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                      <p><strong>פרויקט:</strong> {selectedOrder.project_name}</p>
                      <p><strong>דירה:</strong> {selectedOrder.apartment_display_name}</p>
                      <p><strong>רוכש:</strong> {selectedOrder.buyer_name}</p>
                      <p><strong>יוצר הבקשה:</strong> {selectedOrder.created_by_user_name}</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">פריטים</h4>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>פריט</TableHead>
                          <TableHead>כמות</TableHead>
                          <TableHead>סוג</TableHead>
                          <TableHead>סה"כ</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedOrder.items?.map((item, index) => (
                          <TableRow key={index}>
                            <TableCell>{item.name}</TableCell>
                            <TableCell>{item.quantity}</TableCell>
                            <TableCell>
                              <Badge variant={
                                item.item_type === 'חיוב' ? 'default' :
                                item.item_type === 'זיכוי' ? 'secondary' : 'outline'
                              }>
                                {item.item_type}
                              </Badge>
                            </TableCell>
                            <TableCell>{item.total_price.toLocaleString()} ₪</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  <div className="bg-blue-50 p-4 rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">סה"כ לתשלום:</span>
                      <span className="text-xl font-bold text-blue-600">
                        {selectedOrder.total_amount.toLocaleString()} ₪
                      </span>
                    </div>
                  </div>

                  {/* השפעה על לוח זמנים */}
                  {(selectedOrder.delay_days > 0 || selectedOrder.impact_on_schedule !== 'ללא השפעה') && (
                    <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
                      <h4 className="font-medium mb-2 text-amber-800">השפעה על לוח זמנים</h4>
                      <div className="space-y-2 text-sm">
                        {selectedOrder.delay_days > 0 && (
                          <div className="flex justify-between">
                            <span>ימי עיכוב:</span>
                            <span className="font-medium text-amber-700">{selectedOrder.delay_days} ימים</span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span>דרגת השפעה:</span>
                          <Badge className={
                            selectedOrder.impact_on_schedule === 'השפעה קריטית' ? 'bg-red-100 text-red-700' :
                            selectedOrder.impact_on_schedule === 'השפעה משמעותית' ? 'bg-orange-100 text-orange-700' :
                            selectedOrder.impact_on_schedule === 'השפעה בינונית' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-green-100 text-green-700'
                          }>
                            {selectedOrder.impact_on_schedule}
                          </Badge>
                        </div>
                        {selectedOrder.delay_reason && (
                          <div>
                            <span className="font-medium">סיבת העיכוב:</span>
                            <p className="mt-1 text-amber-700">{selectedOrder.delay_reason}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {selectedOrder.notes && (
                    <div>
                      <h4 className="font-medium mb-2">הערות</h4>
                      <p className="bg-gray-50 p-3 rounded-lg">{selectedOrder.notes}</p>
                    </div>
                  )}

                  <div>
                    <h4 className="font-medium mb-2">הערות לאישור/דחייה</h4>
                    <Textarea
                      value={approvalNotes}
                      onChange={(e) => setApprovalNotes(e.target.value)}
                      placeholder="הוסף הערות לבקשה (אופציונלי)..."
                      className="h-20"
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button
                      className="flex-1 bg-green-600 hover:bg-green-700"
                      onClick={() => handleApproval(selectedOrder.id, true)}
                    >
                      <CheckCircle className="ml-2 h-4 w-4" />
                      אשר לביצוע
                    </Button>
                    <Button
                      variant="destructive"
                      className="flex-1"
                      onClick={() => handleApproval(selectedOrder.id, false)}
                    >
                      <XCircle className="ml-2 h-4 w-4" />
                      דחה בקשה
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default withPermission(TenantChangeOrderApprovalPageComponent, 'אדריכל_רישוי');
