
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Apartment } from '@/api/entities';
import { PurchaseOffer } from '@/api/entities';
import { ConstructionSite } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import {
  Home,
  Search,
  Building,
  DollarSign,
  Square,
  Tag,
  PlusCircle,
  Eye,
  FileSearch,
  Layers,
  BedDouble
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { withPermission } from '@/components/auth/permissions';

const statusColors = {
  "פנויה": "bg-green-100 text-green-700",
  "במשא ומתן": "bg-yellow-100 text-yellow-700",
  "נמכרה": "bg-blue-100 text-blue-700",
};

function SalesPageComponent() {
    const navigate = useNavigate();
    const [apartments, setApartments] = useState([]);
    const [projects, setProjects] = useState([]);
    const [offers, setOffers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [projectFilter, setProjectFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [viewMode, setViewMode] = useState('cards'); // 'cards' or 'table'

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            try {
                const [apts, projs, offrs] = await Promise.all([
                    Apartment.list('-created_date'),
                    ConstructionSite.list(),
                    PurchaseOffer.list()
                ]);
                setApartments(apts || []);
                setProjects(projs || []);
                setOffers(offrs || []);
            } catch (error) {
                console.error("שגיאה בטעינת נתונים:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    const filteredApartments = apartments.filter(apt => {
        const projectMatch = projectFilter === 'all' || apt.project_id === projectFilter;
        const statusMatch = statusFilter === 'all' || apt.status === statusFilter;
        const searchMatch = searchTerm === '' ||
            apt.apartment_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            apt.project_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            apt.building_number?.toLowerCase().includes(searchTerm.toLowerCase());
        return projectMatch && statusMatch && searchMatch;
    });

    const getProjectName = (projectId) => {
        const project = projects.find(p => p.id === projectId);
        return project ? project.name : 'לא ידוע';
    };

    const handleViewApartmentFile = (apartment) => {
        // Navigate to ApartmentFile page with proper parameters
        navigate(createPageUrl(`ApartmentFile?projectId=${apartment.project_id}&apartmentId=${apartment.id}`));
    };
    
    const ApartmentCard = ({ apartment }) => (
        <Card className="overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col h-full">
            {/* Placeholder for image if exists */}
            {apartment.images?.[0] ? (
                 <img src={apartment.images[0]} alt={`דירה ${apartment.apartment_number}`} className="w-full h-48 object-cover"/>
            ) : (
                <div className="w-full h-48 bg-gray-100 flex items-center justify-center">
                    <Home className="h-16 w-16 text-gray-300" />
                </div>
            )}
            <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                    <CardTitle className="text-lg font-semibold">
                        דירה {apartment.apartment_number}
                        <span className="block text-xs text-gray-500 font-normal">
                            בניין {apartment.building_number}, קומה {apartment.floor}
                        </span>
                    </CardTitle>
                    <Badge className={`${statusColors[apartment.status] || 'bg-gray-100 text-gray-700'} whitespace-nowrap`}>
                        {apartment.status}
                    </Badge>
                </div>
                 <p className="text-sm text-blue-600 font-medium pt-1">{getProjectName(apartment.project_id)}</p>
            </CardHeader>
            <CardContent className="text-sm text-gray-600 space-y-1 flex-grow">
                <div className="flex items-center"><Square className="w-4 h-4 ml-2 text-gray-400" />{apartment.size} מ"ר | {apartment.rooms} חדרים</div>
                {apartment.balcony_size > 0 && <div className="flex items-center"><Square className="w-4 h-4 ml-2 text-gray-400" />מרפסת: {apartment.balcony_size} מ"ר</div>}
                {/* Price is still relevant on sales page */}
                <div className="flex items-center text-lg font-bold text-green-600 pt-1"><DollarSign className="w-5 h-5 ml-1" />{apartment.price?.toLocaleString()} ₪</div>
            </CardContent>
            <CardFooter className="border-t pt-3 pb-3 bg-gray-50 grid grid-cols-2 gap-2">
                <Button variant="outline" size="sm" onClick={() => handleViewApartmentFile(apartment)}>
                    <FileSearch className="w-4 h-4 ml-1" /> תיק דירה
                </Button>
                <Button variant="ghost" size="sm" onClick={() => alert("יש לממש צפייה בפרטים מלאים")} className="text-blue-600 hover:text-blue-700">
                    <Eye className="w-4 h-4 ml-1" /> צפה בפרטים
                </Button>
            </CardFooter>
        </Card>
    );

    if (isLoading) {
        return (
            <div className="p-4 md:p-8 animate-pulse bg-gradient-to-br from-slate-50 to-gray-100 min-h-screen" dir="rtl">
                <div className="flex justify-between items-center mb-6">
                    <Skeleton className="h-10 w-1/4" />
                    <Skeleton className="h-10 w-24" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-72 w-full rounded-lg" />)}
                </div>
            </div>
        );
    }
    
    return (
        <div className="p-4 md:p-8 bg-gradient-to-br from-slate-50 to-gray-100 min-h-screen" dir="rtl">
            <header className="mb-8">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-bold text-gray-800 flex items-center">
                            <Home className="ml-3 h-8 w-8 text-teal-600" />
                            ניהול מכירת דירות
                        </h1>
                        <p className="text-gray-600 mt-1">מעקב אחר סטטוס דירות, מחירים והצעות רכש.</p>
                    </div>
                    <Button className="bg-teal-600 hover:bg-teal-700 text-white" onClick={() => alert("הוספת דירה חדשה")}>
                        <PlusCircle className="ml-2 h-5 w-5" />
                        הוסף דירה חדשה
                    </Button>
                </div>
            </header>

            <Card className="mb-6 shadow-lg border-0">
                <CardContent className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                        <div className="space-y-1">
                            <Label htmlFor="search-apartments" className="text-xs font-medium text-gray-700 flex items-center">
                                <Search className="inline-block ml-1 h-3 w-3" />חיפוש
                            </Label>
                            <Input
                                id="search-apartments"
                                placeholder="מספר דירה, בניין, שם פרויקט..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="project-filter" className="text-xs font-medium text-gray-700 flex items-center">
                                <Building className="inline-block ml-1 h-3 w-3" />סנן לפי פרויקט
                            </Label>
                            <Select value={projectFilter} onValueChange={setProjectFilter}>
                                <SelectTrigger id="project-filter"><SelectValue placeholder="כל הפרויקטים" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">כל הפרויקטים</SelectItem>
                                    {projects.map(proj => <SelectItem key={proj.id} value={proj.id}>{proj.name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="status-filter" className="text-xs font-medium text-gray-700 flex items-center">
                                <Tag className="inline-block ml-1 h-3 w-3" />סנן לפי סטטוס
                            </Label>
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger id="status-filter"><SelectValue placeholder="כל הסטטוסים" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">כל הסטטוסים</SelectItem>
                                    {Object.keys(statusColors).map(status => <SelectItem key={status} value={status}>{status}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                     <div className="mt-4 flex justify-end">
                        <Button variant={viewMode === 'cards' ? "secondary" : "ghost"} onClick={() => setViewMode('cards')} size="sm" className="ml-2">כרטיסיות</Button>
                        <Button variant={viewMode === 'table' ? "secondary" : "ghost"} onClick={() => setViewMode('table')} size="sm">טבלה</Button>
                    </div>
                </CardContent>
            </Card>

            {filteredApartments.length === 0 ? (
                 <Card className="shadow-lg border-0">
                    <CardContent className="p-10 text-center">
                        <FileSearch className="mx-auto h-16 w-16 text-gray-400 mb-6" />
                        <h3 className="text-2xl font-semibold text-gray-700 mb-2">לא נמצאו דירות</h3>
                        <p className="text-gray-500 text-lg">
                            נסה לשנות את תנאי החיפוש או הסינון.
                        </p>
                    </CardContent>
                </Card>
            ) : viewMode === 'cards' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    {filteredApartments.map(apt => <ApartmentCard key={apt.id} apartment={apt} />)}
                </div>
            ) : (
                <Card className="shadow-lg border-0 overflow-hidden">
                    <div className="overflow-x-auto">
                    <Table>
                        <TableHeader className="bg-gray-50">
                            <TableRow>
                                <TableHead>פרויקט</TableHead>
                                <TableHead>בניין</TableHead>
                                <TableHead>קומה</TableHead>
                                <TableHead>דירה</TableHead>
                                <TableHead>חדרים</TableHead>
                                <TableHead>שטח (מ"ר)</TableHead>
                                <TableHead>מחיר (₪)</TableHead>
                                <TableHead>סטטוס</TableHead>
                                <TableHead className="text-center">פעולות</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredApartments.map(apt => (
                                <TableRow key={apt.id} className="hover:bg-slate-50">
                                    <TableCell className="font-medium">{getProjectName(apt.project_id)}</TableCell>
                                    <TableCell>{apt.building_number}</TableCell>
                                    <TableCell>{apt.floor}</TableCell>
                                    <TableCell>{apt.apartment_number}</TableCell>
                                    <TableCell>{apt.rooms}</TableCell>
                                    <TableCell>{apt.size}</TableCell>
                                    <TableCell>{apt.price?.toLocaleString()}</TableCell> {/* Price kept in table view on sales page */}
                                    <TableCell><Badge className={`${statusColors[apt.status] || 'bg-gray-100 text-gray-700'}`}>{apt.status}</Badge></TableCell>
                                    <TableCell className="text-center">
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600 hover:text-blue-700" onClick={() => handleViewApartmentFile(apt)}>
                                            <FileSearch className="h-4 w-4" />
                                        </Button>
                                        {/* Add more actions like edit/delete if needed */}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                    </div>
                </Card>
            )}
        </div>
    );
}

export default withPermission(SalesPageComponent, 'צפייה_בדירות');
