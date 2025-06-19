
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Apartment } from '@/api/entities';
import { ConstructionSite } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Search, 
  Building, 
  Home, 
  Square, 
  BedDouble, 
  ArrowRight, 
  ExternalLink,
  FolderOpen,
  Info,
  AlertTriangle,
  FileText,
  Camera,
  Settings
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import DriveSetupHelper from '../components/DriveSetupHelper';

// Helper function to sort apartments consistently
const sortApartments = (apts) => {
  return apts.sort((a, b) => {
    if (a.building_number < b.building_number) return -1;
    if (a.building_number > b.building_number) return 1;
    if (a.floor < b.floor) return -1;
    if (a.floor > b.floor) return 1;
    if (a.apartment_number < b.apartment_number) return -1;
    if (a.apartment_number > b.apartment_number) return 1;
    return 0;
  });
};

export default function ApartmentArchivePage() {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [apartments, setApartments] = useState([]);
  const [currentProject, setCurrentProject] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [buildingFilter, setBuildingFilter] = useState('all');
  const [floorFilter, setFloorFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState('cards');
  const [availableBuildings, setAvailableBuildings] = useState([]);
  const [availableFloors, setAvailableFloors] = useState([]);

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const projectIdFromUrl = urlParams.get('projectId');
    
    if (projectIdFromUrl) {
      fetchProjectAndApartments(projectIdFromUrl);
    } else {
      setIsLoading(false);
    }
  }, [location.search]);

  const fetchProjectAndApartments = async (projectIdToFetch) => {
    setIsLoading(true);
    try {
      const [project, apartmentData] = await Promise.all([
        ConstructionSite.get(projectIdToFetch),
        Apartment.filter({ project_id: projectIdToFetch })
      ]);
      
      setCurrentProject(project);
      const apts = sortApartments(apartmentData || []);
      setApartments(apts);
      
      const buildings = [...new Set(apts.map(apt => apt.building_number))].filter(Boolean).sort();
      const floors = [...new Set(apts.map(apt => apt.floor))].filter(f => f !== null && f !== undefined).sort((a, b) => a - b);
      
      setAvailableBuildings(buildings);
      setAvailableFloors(floors);
      
    } catch (error) {
      console.error("שגיאה בטעינת נתונים:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Function to open Drive folder for specific apartment
  const openDriveFolder = (apartment) => {
    // For now, we'll use a placeholder URL structure
    // This should be replaced with actual Drive folder URLs stored in the apartment entity
    const driveUrl = apartment.drive_folder_url || 
      `https://drive.google.com/drive/folders/placeholder_folder_id_for_${apartment.id}`;
    
    window.open(driveUrl, '_blank');
  };

  // Function to navigate to defect reporting page
  const reportDefect = (apartment) => {
    navigate(createPageUrl(`ReportDefect?projectId=${currentProject.id}&apartmentId=${apartment.id}`));
  };

  const filteredApartments = apartments.filter(apt => {
    const matchesSearch = searchTerm === '' || 
                          apt.apartment_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          apt.building_number?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBuilding = buildingFilter === 'all' || apt.building_number === buildingFilter;
    const matchesFloor = floorFilter === 'all' || apt.floor === parseInt(floorFilter);
    const matchesStatus = statusFilter === 'all' || apt.status === statusFilter;
    return matchesSearch && matchesBuilding && matchesFloor && matchesStatus;
  });

  if (isLoading) {
    return (
      <div className="p-6">
        <Skeleton className="h-12 w-1/2 mb-4" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array(6).fill(0).map((_, i) => (
            <Card key={i}>
              <CardHeader><Skeleton className="h-6 w-3/4" /></CardHeader>
              <CardContent className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
              <CardFooter><Skeleton className="h-10 w-full" /></CardFooter>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!currentProject) {
    return (
      <div className="min-h-[calc(100vh-120px)] p-6 bg-red-50 flex flex-col items-center justify-center text-center">
        <AlertTriangle className="h-20 w-20 text-red-400 mb-6" />
        <h2 className="text-3xl font-bold text-red-700 mb-4">שגיאה</h2>
        <p className="text-red-600 text-lg mb-8">לא נמצא פרויקט תקין לארכיון הדירות</p>
        <Button onClick={() => navigate(createPageUrl('Plans'))} variant="destructive">
          <ArrowRight className="ml-2 h-5 w-5" />
          חזרה לעמוד התוכניות
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-120px)] p-4 md:p-6 bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <header className="mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 flex items-center gap-3">
                <Building className="h-10 w-10 text-blue-600" />
                תיקי דירות
              </h1>
              <p className="text-lg text-blue-700 font-medium mt-1">{currentProject.name}</p>
              <p className="text-gray-600 mt-1">ניהול מסמכים וליקויים של הדירות</p>
            </div>
            <div className="flex gap-3">
              <Button onClick={() => navigate(createPageUrl('Plans'))} variant="outline">
                <ArrowRight className="ml-2 h-4 w-4" />
                חזרה לתוכניות
              </Button>
            </div>
          </div>
        </header>

        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              חיפוש וסינון
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              
              {/* Search */}
              <div>
                <Label htmlFor="search">חיפוש דירה</Label>
                <Input
                  id="search"
                  placeholder="מספר דירה או בניין..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="mt-1"
                />
              </div>

              {/* Building Filter */}
              <div>
                <Label htmlFor="building-filter">בניין</Label>
                <Select value={buildingFilter} onValueChange={setBuildingFilter}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="כל הבניינים" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">כל הבניינים</SelectItem>
                    {availableBuildings.map(building => (
                      <SelectItem key={building} value={building}>בניין {building}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Floor Filter */}
              <div>
                <Label htmlFor="floor-filter">קומה</Label>
                <Select value={floorFilter} onValueChange={setFloorFilter}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="כל הקומות" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">כל הקומות</SelectItem>
                    {availableFloors.map(floor => (
                      <SelectItem key={floor} value={floor.toString()}>קומה {floor}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Status Filter */}
              <div>
                <Label htmlFor="status-filter">סטטוס</Label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="כל הסטטוסים" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">כל הסטטוסים</SelectItem>
                    <SelectItem value="תכנון">תכנון</SelectItem>
                    <SelectItem value="בבנייה">בבנייה</SelectItem>
                    <SelectItem value="גמר">גמר</SelectItem>
                    <SelectItem value="מוכן למסירה">מוכן למסירה</SelectItem>
                    <SelectItem value="נמסר">נמסר</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
            </div>
          </CardContent>
        </Card>

        {/* Results Summary */}
        <div className="mb-6 flex items-center justify-between">
          <p className="text-gray-600">
            מציג {filteredApartments.length} מתוך {apartments.length} דירות
          </p>
          <div className="flex gap-2">
            <Button
              variant={viewMode === 'cards' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('cards')}
            >
              כרטיסיות
            </Button>
            <Button
              variant={viewMode === 'table' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('table')}
            >
              טבלה
            </Button>
          </div>
        </div>

        {/* Apartments Display */}
        {filteredApartments.length === 0 ? (
          <Card className="text-center p-12">
            <Home className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-500 mb-2">לא נמצאו דירות</h3>
            <p className="text-gray-400">נסה לשנות את קריטריוני החיפוש</p>
          </Card>
        ) : viewMode === 'cards' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredApartments.map((apartment) => (
              <Card key={apartment.id} className="hover:shadow-lg transition-shadow overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
                  <CardTitle className="flex items-center justify-between">
                    <span>דירה {apartment.apartment_number}</span>
                    <Badge className="bg-white/20 text-white">
                      {apartment.status || 'לא מוגדר'}
                    </Badge>
                  </CardTitle>
                  <CardDescription className="text-blue-100">
                    בניין {apartment.building_number} • קומה {apartment.floor}
                  </CardDescription>
                </CardHeader>
                
                <CardContent className="p-4">
                  <div className="space-y-3">
                    
                    {/* Basic Info */}
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="text-gray-500">סוג:</span>
                        <span className="mr-1">{apartment.apartment_type || 'לא מוגדר'}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">שטח:</span>
                        <span className="mr-1">{apartment.size_sqm ? `${apartment.size_sqm} מ"ר` : 'לא מוגדר'}</span>
                      </div>
                    </div>

                    {/* Buyer Info */}
                    {apartment.buyer_name && (
                      <div className="text-sm">
                        <span className="text-gray-500">רוכש:</span>
                        <span className="mr-1">{apartment.buyer_name}</span>
                      </div>
                    )}

                    {/* Drive Status */}
                    <div className="flex gap-1 flex-wrap">
                      <Badge variant={apartment.drive_folder_url ? "default" : "secondary"} className="text-xs">
                        {apartment.drive_folder_url ? "Drive מחובר" : "Drive לא מחובר"}
                      </Badge>
                    </div>

                    {/* Drive Setup Component */}
                    <DriveSetupHelper 
                      apartment={apartment} 
                      onUpdate={() => fetchProjectAndApartments(currentProject.id)}
                    />
                    
                  </div>
                </CardContent>
                
                <CardFooter className="bg-gray-50 p-4 flex gap-2">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => reportDefect(apartment)}
                  >
                    <Camera className="ml-2 h-4 w-4" />
                    דווח ליקוי
                  </Button>
                  
                  {apartment.drive_folder_url && (
                    <Button 
                      size="sm" 
                      className="flex-1"
                      onClick={() => openDriveFolder(apartment)}
                    >
                      <ExternalLink className="ml-2 h-4 w-4" />
                      פתח ב-Drive
                    </Button>
                  )}
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          /* Table View - keeping existing table code but adding Drive column */
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>דירה</TableHead>
                  <TableHead>בניין</TableHead>
                  <TableHead>קומה</TableHead>
                  <TableHead>סוג</TableHead>
                  <TableHead>שטח</TableHead>
                  <TableHead>סטטוס</TableHead>
                  <TableHead>Drive</TableHead>
                  <TableHead>פעולות</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredApartments.map((apartment) => (
                  <TableRow key={apartment.id}>
                    <TableCell className="font-medium">{apartment.apartment_number}</TableCell>
                    <TableCell>{apartment.building_number}</TableCell>
                    <TableCell>{apartment.floor}</TableCell>
                    <TableCell>{apartment.apartment_type || '-'}</TableCell>
                    <TableCell>{apartment.size_sqm ? `${apartment.size_sqm} מ"ר` : '-'}</TableCell>
                    <TableCell>
                      <Badge variant={apartment.status === 'נמסר' ? 'default' : 'secondary'}>
                        {apartment.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={apartment.drive_folder_url ? "default" : "secondary"}>
                        {apartment.drive_folder_url ? "מחובר" : "לא מחובר"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button size="sm" variant="outline" onClick={() => reportDefect(apartment)}>
                          <Camera className="h-3 w-3" />
                        </Button>
                        {apartment.drive_folder_url && (
                          <Button size="sm" onClick={() => openDriveFolder(apartment)}>
                            <ExternalLink className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        )}

        {/* Info Card */}
        <Card className="mt-8 bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <Info className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />
              <div>
                <h4 className="font-medium text-green-700 mb-2">מידע חשוב על עבודה עם Google Drive</h4>
                <ul className="text-sm text-green-600 space-y-1">
                  <li>• יש להגדיר קישורי Drive עבור כל דירה כדי לאפשר ניהול מסמכים</li>
                  <li>• תמונות של ליקויים ישמרו זמנית במערכת ויש להעלות אותן ידנית ל-Drive</li>
                  <li>• מומלץ ליצור מבנה תיקיות אחיד לכל הפרויקטים</li>
                  <li>• ניתן לעדכן קישורי Drive בכל עת דרך כרטיסיית הדירה</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
