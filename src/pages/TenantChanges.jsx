import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Apartment } from '@/api/entities';
import { TenantChangeOrder } from '@/api/entities'; // הוסף import
import { ConstructionSite } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ClipboardEdit, Building, User, Phone, Mail, PlusCircle, FileText, Search, Home, Clock, CheckCircle, AlertCircle, Edit } from 'lucide-react'; // הוסף אייקונים
import { Badge } from '@/components/ui/badge';
import { withPermission } from '@/components/auth/permissions';
import { Skeleton } from '@/components/ui/skeleton';

function TenantChangesPageComponent() {
  const navigate = useNavigate();
  const location = useLocation();
  const [apartments, setApartments] = useState([]);
  const [changeOrders, setChangeOrders] = useState([]); // הוסף state לבקשות שינוי
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const projectIdFromUrl = params.get('projectId');
    setSelectedProjectId(projectIdFromUrl || '');
  }, [location.search]);

  useEffect(() => {
    const loadProjects = async () => {
      try {
        const projectData = await ConstructionSite.list();
        setProjects(projectData || []);
      } catch (error) {
        console.error("שגיאה בטעינת פרויקטים:", error);
      }
    };
    loadProjects();
  }, []);

  useEffect(() => {
    const fetchSoldApartments = async () => {
      if (!selectedProjectId) {
        setApartments([]);
        setChangeOrders([]);
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      try {
        // Fetch sold apartments and change orders in parallel
        const [apartmentData, changeOrderData] = await Promise.all([
          Apartment.filter({ project_id: selectedProjectId, status: 'נמכרה' }),
          TenantChangeOrder.filter({ project_id: selectedProjectId })
        ]);
        setApartments(apartmentData || []);
        setChangeOrders(changeOrderData || []);
      } catch (error) {
        console.error("שגיאה בטעינת נתונים:", error);
        setApartments([]);
        setChangeOrders([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSoldApartments();
  }, [selectedProjectId]);

  // Function to get change order status for an apartment
  const getApartmentChangeOrderStatus = (apartmentId) => {
    const apartmentOrders = changeOrders.filter(order => order.apartment_id === apartmentId);
    
    if (apartmentOrders.length === 0) {
      return { status: 'none', count: 0, icon: null, color: 'bg-gray-100 text-gray-600', text: 'אין בקשות' };
    }

    // Check for different statuses - priority order matters
    const hasApproved = apartmentOrders.some(order => order.status === 'אושר לביצוע');
    const hasPendingApproval = apartmentOrders.some(order => order.status === 'ממתין לאישור מנהל רישוי');
    const hasSentToClient = apartmentOrders.some(order => order.status === 'נשלח ללקוח');
    const hasInProgress = apartmentOrders.some(order => order.status === 'בביצוע');
    const hasCompleted = apartmentOrders.some(order => order.status === 'הושלם');
    const hasDrafts = apartmentOrders.some(order => order.status === 'טיוטה');

    if (hasCompleted) {
      return { 
        status: 'completed', 
        count: apartmentOrders.length, 
        icon: CheckCircle, 
        color: 'bg-green-100 text-green-700', 
        text: 'הושלמו בקשות'
      };
    }
    
    if (hasInProgress) {
      return { 
        status: 'in_progress', 
        count: apartmentOrders.length, 
        icon: Edit, 
        color: 'bg-blue-100 text-blue-700', 
        text: 'בקשות בביצוע'
      };
    }
    
    if (hasApproved) {
      return { 
        status: 'approved', 
        count: apartmentOrders.length, 
        icon: CheckCircle, 
        color: 'bg-green-100 text-green-700', 
        text: 'אושרו לביצוע'
      };
    }
    
    if (hasPendingApproval) {
      return { 
        status: 'pending_approval', 
        count: apartmentOrders.length, 
        icon: Clock, 
        color: 'bg-orange-100 text-orange-700', 
        text: 'ממתין לאישור'
      };
    }
    
    if (hasSentToClient) {
      return { 
        status: 'sent_to_client', 
        count: apartmentOrders.length, 
        icon: Mail, 
        color: 'bg-purple-100 text-purple-700', 
        text: 'נשלח ללקוח'
      };
    }
    
    if (hasDrafts) {
      return { 
        status: 'draft', 
        count: apartmentOrders.length, 
        icon: Edit, 
        color: 'bg-yellow-100 text-yellow-700', 
        text: 'טיוטות בעבודה'
      };
    }

    return { 
      status: 'unknown', 
      count: apartmentOrders.length, 
      icon: AlertCircle, 
      color: 'bg-gray-100 text-gray-600', 
      text: 'סטטוס לא ברור'
    };
  };

  const handleProjectFilterChange = (projectId) => {
    const newPath = projectId ? `${location.pathname}?projectId=${projectId}` : location.pathname;
    navigate(newPath);
  };
  
  const handleCreateOrderClick = (apartment) => {
    navigate(createPageUrl(`CreateChangeOrder?projectId=${apartment.project_id}&apartmentId=${apartment.id}`));
  };

  const handleViewApartmentFile = (apartment) => {
    // Future implementation: navigate to a detailed apartment file page
    alert(`יפתח תיק דירה עבור דירה ${apartment.apartment_number}`);
  };

  return (
    <div className="p-4 md:p-8 bg-gray-50 min-h-[calc(100vh-120px)]" dir="rtl">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center">
              <ClipboardEdit className="ml-3 h-8 w-8 text-cyan-600" />
              שינויי דיירים
            </h1>
            <p className="text-gray-600 mt-1">ניהול בקשות שינוי והצעות מחיר לדיירים</p>
          </div>
        </header>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>סינון לפי פרויקט</CardTitle>
            <CardDescription>יש לבחור פרויקט כדי להציג את הדירות שנמכרו.</CardDescription>
          </CardHeader>
          <CardContent>
            <Select value={selectedProjectId} onValueChange={handleProjectFilterChange}>
              <SelectTrigger>
                <SelectValue placeholder="בחר פרויקט..." />
              </SelectTrigger>
              <SelectContent>
                {projects.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array(3).fill(0).map((_, i) => (
              <Card key={i}><CardHeader><Skeleton className="h-6 w-3/4" /></CardHeader><CardContent><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-2/3 mt-2" /></CardContent><CardFooter><Skeleton className="h-10 w-full" /></CardFooter></Card>
            ))}
          </div>
        ) : !selectedProjectId ? (
            <div className="text-center py-12 bg-white rounded-lg shadow">
              <Building className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-lg font-medium text-gray-900">לא נבחר פרויקט</h3>
              <p className="mt-1 text-sm text-gray-500">
                אנא בחר פרויקט מהרשימה למעלה כדי להתחיל.
              </p>
            </div>
        ) : apartments.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <Search className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-lg font-medium text-gray-900">לא נמצאו דירות מכורות</h3>
            <p className="mt-1 text-sm text-gray-500">
              לא נמצאו דירות עם סטטוס "נמכרה" בפרויקט זה.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {apartments.map(apt => {
              const orderStatus = getApartmentChangeOrderStatus(apt.id);
              const StatusIcon = orderStatus.icon;
              
              return (
                <Card key={apt.id} className="flex flex-col">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          <Home className="text-cyan-700" />
                          דירה {apt.apartment_number}
                        </CardTitle>
                        <CardDescription>בניין {apt.building_number}, קומה {apt.floor}</CardDescription>
                      </div>
                      
                      {/* Status indicator */}
                      <div className="flex flex-col items-end gap-2">
                        <Badge className={`${orderStatus.color} flex items-center gap-1`}>
                          {StatusIcon && <StatusIcon className="h-3 w-3" />}
                          {orderStatus.text}
                        </Badge>
                        {orderStatus.count > 0 && (
                          <span className="text-xs text-gray-500">
                            {orderStatus.count} בקשות
                          </span>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="flex-grow">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-gray-500" />
                        <span>{apt.buyer_name || 'אין מידע על רוכש'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-gray-500" />
                        {apt.buyer_phone ? <a href={`tel:${apt.buyer_phone}`} className="text-blue-600 hover:underline">{apt.buyer_phone}</a> : 'לא זמין'}
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-gray-500" />
                        {apt.buyer_email ? <a href={`mailto:${apt.buyer_email}`} className="text-blue-600 hover:underline">{apt.buyer_email}</a> : 'לא זמין'}
                      </div>
                    </div>
                  </CardContent>
                  
                  <CardFooter className="grid grid-cols-2 gap-2 bg-gray-50 p-3">
                    <Button variant="outline" onClick={() => handleViewApartmentFile(apt)}>
                      <FileText className="ml-2 h-4 w-4" />
                      תיק דירה
                    </Button>
                    <Button className="bg-cyan-600 hover:bg-cyan-700" onClick={() => handleCreateOrderClick(apt)}>
                      <PlusCircle className="ml-2 h-4 w-4" />
                      בקשת שינוי
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default withPermission(TenantChangesPageComponent, 'ניהול_שינויי_דיירים');