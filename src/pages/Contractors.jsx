
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Contractor } from '@/api/entities';
import { ConstructionSite } from '@/api/entities';
import { Agreement } from '@/api/entities'; // Added import for Agreement entity
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  PlusCircle, 
  Edit, 
  Trash2, 
  Search, 
  Building, 
  Phone, 
  Mail, 
  Briefcase,
  Info,
  FileText
} from 'lucide-react';
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function ContractorsPage() {
  const navigate = useNavigate();
  const location = useLocation(); // Added useLocation hook
  const [contractors, setContractors] = useState([]);
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedContractor, setSelectedContractor] = useState(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [currentProjectId, setCurrentProjectId] = useState(null); // New state for current project ID
  const [currentProjectName, setCurrentProjectName] = useState(''); // New state for current project name

  // טעינת נתונים
  useEffect(() => {
    const loadData = async () => {
      try {
        // קריאת projectId מה-URL
        const urlParams = new URLSearchParams(location.search);
        const projectIdFromUrl = urlParams.get('projectId');
        setCurrentProjectId(projectIdFromUrl);

        // טען פרויקטים
        const projectData = await ConstructionSite.list();
        setProjects(projectData);
        
        // אם יש פרויקט נבחר, הצג את שמו
        if (projectIdFromUrl && projectData) {
          const selectedProject = projectData.find(p => p.id === projectIdFromUrl);
          if (selectedProject) {
            setCurrentProjectName(selectedProject.name);
          } else {
            setCurrentProjectName(''); // Clear if not found
          }
        } else {
          setCurrentProjectName(''); // Clear if no projectId in URL
        }
        
        // טען קבלנים
        const contractorData = await Contractor.list();
        
        if (projectIdFromUrl) {
          // אם יש פרויקט נבחר, נצטרך לסנן את הקבלנים לפי אלו שיש להם הסכמים עם הפרויקט הזה
          // נטען את ההסכמים של הפרויקט ונמצא את הקבלנים הרלוונטיים
          const projectAgreements = await Agreement.filter({ project_site_id: projectIdFromUrl });
          const relevantContractorIds = [...new Set(projectAgreements.map(agreement => agreement.contractor_id))];
          
          // סינון הקבלנים לפי אלו שיש להם הסכמים בפרויקט
          const filteredContractors = contractorData.filter(contractor => 
            relevantContractorIds.includes(contractor.id)
          );
          setContractors(filteredContractors);
        } else {
          // אם אין פרויקט נבחר, הצג את כל הקבלנים
          setContractors(contractorData);
        }
      } catch (error) {
        console.error("שגיאה בטעינת נתונים:", error);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadData();
  }, [location.search]); // Depend on location.search to re-run when URL query changes

  // פונקציה להצגת פרטי קבלן
  const showContractorDetails = (contractor) => {
    setSelectedContractor(contractor);
    setShowDetailsDialog(true);
  };

  // פונקציה למחיקת קבלן
  const handleDeleteContractor = async (id) => {
    if (window.confirm('האם אתה בטוח שברצונך למחוק את הקבלן?')) {
      try {
        await Contractor.delete(id);
        // After deletion, re-fetch or filter the current list based on potential project filter
        // A full reload might be simpler to ensure consistency with project agreements
        // For now, simple filter assuming deletion doesn't affect other project agreements
        setContractors(contractors.filter(c => c.id !== id));
        alert('הקבלן נמחק בהצלחה');
      } catch (error) {
        console.error("שגיאה במחיקת קבלן:", error);
        alert('שגיאה במחיקת הקבלן');
      }
    }
  };

  // פילטור קבלנים לפי טקסט חיפוש
  const filteredContractors = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return contractors.filter(contractor =>
      contractor.company_name?.toLowerCase().includes(term) ||
      contractor.contact_person?.toLowerCase().includes(term) ||
      contractor.specialization?.toLowerCase().includes(term)
    );
  }, [contractors, searchTerm]);

  // טעינה
  if (isLoading) {
    return (
      <div className="p-8 flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen" dir="rtl">
      <Card className="mb-6">
        <CardHeader>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <CardTitle className="text-2xl flex items-center">
              <Building className="mr-2 h-6 w-6 text-blue-600" />
              ניהול קבלנים
              {currentProjectName && (
                <span className="text-lg text-blue-600 mr-3">- {currentProjectName}</span>
              )}
            </CardTitle>
            <div className="flex gap-3">
              <div className="relative">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="חיפוש קבלנים..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pr-10 w-[250px]"
                />
              </div>
              <Button onClick={() => navigate(createPageUrl('AddContractor'))}>
                <PlusCircle className="ml-2 h-4 w-4" />
                הוסף קבלן חדש
              </Button>
            </div>
          </div>
          {currentProjectId && (
            <div className="mt-2">
              <Badge variant="outline" className="bg-blue-50 text-blue-700">
                מציג קבלנים עם הסכמים בפרויקט זה בלבד
              </Badge>
            </div>
          )}
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>שם חברה</TableHead>
                  <TableHead>איש קשר</TableHead>
                  <TableHead>סוג</TableHead>
                  <TableHead>תחום התמחות</TableHead>
                  <TableHead>טלפון</TableHead>
                  <TableHead>סטטוס</TableHead>
                  <TableHead>פעולות</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredContractors.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-10">
                      <Building className="mx-auto h-12 w-12 text-gray-300 mb-2" />
                      <p className="text-gray-500">
                        {currentProjectId ? "לא נמצאו קבלנים עם הסכמים בפרויקט זה" : "לא נמצאו קבלנים"}
                      </p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredContractors.map(contractor => (
                    <TableRow 
                      key={contractor.id} 
                      className="hover:bg-gray-50 cursor-pointer"
                      onClick={() => showContractorDetails(contractor)}
                    >
                      <TableCell className="font-medium">{contractor.company_name}</TableCell>
                      <TableCell>{contractor.contact_person}</TableCell>
                      <TableCell>
                        <Badge className="bg-blue-100 text-blue-800 border-blue-300">
                          {contractor.company_type || "קבלן"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-indigo-50 text-indigo-700">
                          <Briefcase className="ml-1 h-3 w-3" />
                          {contractor.specialization}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <Phone className="h-4 w-4 text-gray-400 ml-2" />
                          {contractor.phone}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={
                          contractor.status === 'active' ? "bg-green-100 text-green-800" :
                          contractor.status === 'inactive' ? "bg-red-100 text-red-800" :
                          "bg-yellow-100 text-yellow-800"
                        }>
                          {contractor.status === 'active' ? 'פעיל' : 
                           contractor.status === 'inactive' ? 'לא פעיל' : 
                           'ממתין לאישור'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              showContractorDetails(contractor);
                            }}
                          >
                            <Info className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(createPageUrl(`EditContractor?id=${contractor.id}`));
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteContractor(contractor.id);
                            }}
                            className="text-red-500 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* דיאלוג פרטי קבלן */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>פרטי קבלן</DialogTitle>
            <DialogDescription>
              מידע מפורט על {selectedContractor?.company_name}
            </DialogDescription>
          </DialogHeader>
          
          {selectedContractor && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">מידע כללי</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-sm text-gray-500">שם חברה</p>
                    <p className="font-medium">{selectedContractor.company_name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">מס' עוסק</p>
                    <p className="font-medium">{selectedContractor.business_id_number || 'לא הוזן'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">איש קשר</p>
                    <p className="font-medium">{selectedContractor.contact_person}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">טלפון</p>
                    <p className="font-medium">{selectedContractor.phone}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm text-gray-500">דוא"ל</p>
                    <p className="font-medium">{selectedContractor.email}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm text-gray-500">כתובת</p>
                    <p className="font-medium">{selectedContractor.address || 'לא הוזנה כתובת'}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">פרטים מקצועיים</h3>
                <div>
                  <p className="text-sm text-gray-500">התמחות</p>
                  <Badge className="mt-1 bg-indigo-100 text-indigo-700">
                    {selectedContractor.specialization}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-gray-500">סוג</p>
                  <Badge className="mt-1 bg-blue-100 text-blue-700">
                    {selectedContractor.company_type || 'קבלן'}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-gray-500">סטטוס</p>
                  <Badge className={`mt-1 ${
                    selectedContractor.status === 'active' ? "bg-green-100 text-green-800" :
                    selectedContractor.status === 'inactive' ? "bg-red-100 text-red-800" :
                    "bg-yellow-100 text-yellow-800"
                  }`}>
                    {selectedContractor.status === 'active' ? 'פעיל' : 
                     selectedContractor.status === 'inactive' ? 'לא פעיל' : 
                     'ממתין לאישור'}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-2">פרויקטים</p>
                  {projects.map(project => (
                    <div key={project.id} className="flex items-center mb-2">
                      <input 
                        type="checkbox" 
                        id={`project-${project.id}`}
                        className="ml-2"
                        checked={project.id === currentProjectId} // Set checked based on currentProjectId
                        readOnly // Make it read-only as it's for display
                      />
                      <label htmlFor={`project-${project.id}`}>{project.name}</label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="col-span-1 md:col-span-2 border-t pt-4">
                <h3 className="text-lg font-semibold mb-3">הסכמים קשורים</h3>
                <div className="flex flex-col gap-3">
                  <div className="bg-gray-50 p-3 rounded-lg border flex items-center justify-between">
                    <div>
                      <p className="font-medium">הסכם ראשי</p>
                      <p className="text-sm text-gray-500">הועלה בתאריך 01/01/2023</p>
                    </div>
                    <Button variant="outline" size="sm">
                      <FileText className="ml-2 h-4 w-4" />
                      צפה בהסכם
                    </Button>
                  </div>
                  <Button variant="outline" className="mt-2">
                    <PlusCircle className="ml-2 h-4 w-4" />
                    הוסף הסכם חדש
                  </Button>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setShowDetailsDialog(false)}
            >
              סגור
            </Button>
            <Button 
              onClick={() => {
                setShowDetailsDialog(false);
                navigate(createPageUrl(`EditContractor?id=${selectedContractor?.id}`));
              }}
            >
              ערוך קבלן
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
