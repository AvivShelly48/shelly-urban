
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Contractor } from '@/api/entities';
import { Agreement } from '@/api/entities'; // Assuming Agreement entity exists
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { 
  ArrowRight, 
  Building, 
  User, 
  Phone, 
  Mail, 
  Briefcase, 
  FileText, 
  Tag,
  MapPin,
  Info,
  Edit,
  DollarSign,
  CalendarDays,
  FileSignature,
  ExternalLink,
  AlertTriangle,
  ListChecks,
  Loader2
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from "date-fns";
import { he } from "date-fns/locale";
import { withPermission } from '@/components/auth/permissions'; // הוספת ייבוא

const statusColors = {
  active: "bg-green-100 text-green-700 border-green-300",
  inactive: "bg-red-100 text-red-700 border-red-300",
  pending_approval: "bg-yellow-100 text-yellow-700 border-yellow-300",
};

const statusLabels = {
  active: "פעיל",
  inactive: "לא פעיל",
  pending_approval: "ממתין לאישור"
};

function ContractorDetailsPageComponent() {
  const { id: contractorIdFromUrl } = useParams();
  const navigate = useNavigate();
  const [contractor, setContractor] = useState(null);
  const [agreements, setAgreements] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const contractorId = contractorIdFromUrl;

    if (contractorId) {
      fetchContractorAndAgreements(contractorId);
    } else {
      setError("מזהה קבלן לא סופק בכתובת ה-URL.");
      setIsLoading(false);
    }
  }, [contractorIdFromUrl]);

  const fetchContractorAndAgreements = async (id) => {
    setIsLoading(true);
    setError(null);
    try {
      const contractorData = await Contractor.get(id);
      if (!contractorData) {
        throw new Error("לא נמצא קבלן עם המזהה שסופק.");
      }
      setContractor(contractorData);
      
      // נשתמש בנתוני דוגמה כרגע עד שנטפל ביצירת הסכמים בפועל
      setTimeout(() => {
        setAgreements([
          {
            id: "agr_sample_1",
            agreement_title: "עבודות " + (contractorData.specialization || "כלליות"),
            agreement_number: "AGR-2024-" + Math.floor(Math.random() * 1000).toString().padStart(3, '0'),
            project_site_name: "מגדלי היוקרה",
            total_amount: 980000 + Math.floor(Math.random() * 500000),
            paid_amount: 350000 + Math.floor(Math.random() * 200000),
            start_date: "2023-10-15",
            end_date: "2024-08-30",
            status: "בתוקף",
            document_url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf" // Example Drive link
          }
        ]);
        setIsLoading(false);
      }, 300);
      
    } catch (err) {
      console.error("שגיאה בטעינת פרטי קבלן והסכמים:", err);
      setError(err.message || "אירעה שגיאה בטעינת הנתונים. נסה שוב מאוחר יותר.");
      setIsLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return format(new Date(dateString), 'dd/MM/yyyy', { locale: he });
    } catch (e) {
      return dateString; // Fallback if date is invalid
    }
  };
  
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('he-IL', { style: 'currency', currency: 'ILS', minimumFractionDigits: 0 }).format(amount || 0);
  }


  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-120px)] p-4 md:p-8 flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-3xl shadow-lg">
          <CardHeader className="items-center text-center border-b pb-4">
             <Loader2 className="h-12 w-12 text-blue-500 animate-spin mx-auto mb-4" />
            <Skeleton className="h-8 w-3/4 mb-2 mx-auto" />
            <Skeleton className="h-4 w-1/2 mx-auto" />
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-6 w-2/3" />
                </div>
              ))}
            </div>
            <div className="space-y-2 pt-4 border-t">
                <Skeleton className="h-5 w-1/4 mb-3" />
                <Skeleton className="h-24 w-full" />
            </div>
          </CardContent>
          <CardFooter className="flex justify-between pt-6 border-t">
            <Skeleton className="h-10 w-24" />
            <Skeleton className="h-10 w-32" />
          </CardFooter>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[calc(100vh-120px)] p-4 md:p-8 flex items-center justify-center bg-red-50 text-red-700">
        <Card className="w-full max-w-md shadow-lg border-red-200 bg-white">
          <CardHeader className="text-center">
            <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-3" />
            <CardTitle className="text-2xl text-red-700">אופס! משהו השתבש</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-gray-700">{error}</p>
          </CardContent>
          <CardFooter className="flex justify-center">
            <Button variant="outline" onClick={() => navigate(createPageUrl('Contractors'))}>
                <ArrowRight className="ml-2 h-4 w-4" />
                חזרה לרשימת הקבלנים
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  if (!contractor) {
    return (
      <div className="min-h-[calc(100vh-120px)] p-4 md:p-8 flex items-center justify-center text-center">
        <div>
            <Info className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-700">קבלן לא נמצא</h2>
            <p className="text-gray-500 mt-2">לא הצלחנו למצוא את פרטי הקבלן המבוקש.</p>
            <Button variant="outline" onClick={() => navigate(createPageUrl('Contractors'))} className="mt-6">
                <ArrowRight className="ml-2 h-4 w-4" />
                חזרה לרשימת הקבלנים
            </Button>
        </div>
      </div>
    );
  }

  const DetailItem = ({ icon: IconComponent, label, value, isLink = false, href = '#', children }) => (
    <div className="flex items-start">
      <IconComponent className="h-5 w-5 text-blue-600 mt-1 flex-shrink-0 ml-3" />
      <div>
        <p className="text-sm font-medium text-gray-500">{label}</p>
        {children ? (
            <div className="text-md text-gray-800 font-semibold">{children}</div>
        ) : isLink ? (
          <a 
            href={href} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="text-md text-blue-600 hover:text-blue-700 hover:underline font-semibold flex items-center"
          >
            {value} <ExternalLink className="h-3 w-3 mr-1"/>
          </a>
        ) : (
          <p className="text-md text-gray-800 font-semibold">{value || '-'}</p>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-[calc(100vh-120px)] p-4 md:p-8 bg-gray-100">
      <Card className="w-full max-w-4xl mx-auto shadow-xl">
        <CardHeader className="bg-gray-50 p-6 rounded-t-lg">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
            <div>
                <div className="flex items-center gap-3 mb-1">
                    <Building className="h-8 w-8 text-blue-600" />
                    <CardTitle className="text-3xl font-bold text-gray-800">{contractor.company_name}</CardTitle>
                </div>
                <CardDescription className="text-gray-600">פרטים מלאים, הסכמים ופעילות הקבלן.</CardDescription>
            </div>
            <Badge className={`${statusColors[contractor.status] || statusColors.active} py-1 px-3 text-sm mt-2 sm:mt-0`}>
              {statusLabels[contractor.status] || "לא ידוע"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-6 space-y-8">
          
          {/* פרטי קבלן */}
          <section>
            <h3 className="text-xl font-semibold text-gray-700 mb-4 pb-2 border-b flex items-center"><Info className="ml-2 h-5 w-5 text-blue-500"/>פרטים כלליים</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
              <DetailItem icon={User} label="איש קשר" value={contractor.contact_person} />
              <DetailItem icon={Phone} label="טלפון" value={contractor.phone} isLink href={`tel:${contractor.phone}`} />
              <DetailItem icon={Mail} label="דוא''ל" value={contractor.email} isLink href={`mailto:${contractor.email}`} />
              <DetailItem icon={Briefcase} label="תחום התמחות">
                <Badge variant="secondary" className="bg-indigo-100 text-indigo-700 border-indigo-300 text-sm">
                  {contractor.specialization}
                </Badge>
              </DetailItem>
              <DetailItem icon={FileText} label="מספר עוסק/ח.פ." value={contractor.business_id_number} />
              <DetailItem icon={MapPin} label="כתובת" value={contractor.address} />
            </div>
            {contractor.notes && (
                <div className="mt-6 pt-4 border-t">
                    <DetailItem icon={ListChecks} label="הערות נוספות" value={contractor.notes}/>
                </div>
            )}
          </section>

          {/* הסכמים קשורים */}
          <section>
            <h3 className="text-xl font-semibold text-gray-700 mb-4 pb-2 border-b flex items-center">
                <FileSignature className="ml-2 h-5 w-5 text-green-500"/>
                הסכמים עם הקבלן ({agreements.length})
            </h3>
            {agreements.length > 0 ? (
              <div className="space-y-4">
                {agreements.map(agreement => (
                  <Card key={agreement.id} className="bg-slate-50 hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <Link to={createPageUrl(`agreements/${agreement.id}`)} className="hover:underline">
                            <h4 className="text-md font-semibold text-blue-700">{agreement.agreement_title || `הסכם ${agreement.agreement_number}`}</h4>
                          </Link>
                          <p className="text-sm text-gray-600">אתר: {agreement.project_site_name}</p>
                          <p className="text-xs text-gray-500">מספר הסכם: {agreement.agreement_number}</p>
                        </div>
                        <Badge variant="outline" className={`text-xs ${statusColors[agreement.status?.toLowerCase()] || 'bg-gray-100 text-gray-700 border-gray-300'}`}>
                          {agreement.status || "לא ידוע"}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-3 text-sm">
                        <DetailItem icon={DollarSign} label="סכום ההסכם" value={formatCurrency(agreement.total_amount)} />
                        <DetailItem icon={DollarSign} label="שולם עד כה" value={formatCurrency(agreement.paid_amount)} />
                        <DetailItem icon={CalendarDays} label="תאריך התחלה" value={formatDate(agreement.start_date)} />
                        <DetailItem icon={CalendarDays} label="תאריך סיום" value={formatDate(agreement.end_date)} />
                      </div>
                       {agreement.document_url && (
                        <div className="mt-3">
                            <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => window.open(agreement.document_url, '_blank')}
                                className="text-blue-600 border-blue-300 hover:bg-blue-50"
                            >
                                <FileText className="ml-2 h-4 w-4" />
                                צפה בהסכם בדרייב
                            </Button>
                        </div>
                        )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">לא נמצאו הסכמים משויכים לקבלן זה.</p>
            )}
          </section>
        </CardContent>
        <CardFooter className="bg-gray-50 p-6 rounded-b-lg flex justify-between items-center">
          <Button variant="outline" onClick={() => navigate(createPageUrl('Contractors'))}>
            <ArrowRight className="ml-2 h-4 w-4" />
            חזרה לרשימת הקבלנים
          </Button>
          <Button 
            onClick={() => alert(`עריכת קבלן ${contractor.company_name} - ימומש בעתיד`)} 
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Edit className="ml-2 h-4 w-4" />
            ערוך פרטי קבלן
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

export default withPermission(ContractorDetailsPageComponent, 'ניהול_קבלנים');
