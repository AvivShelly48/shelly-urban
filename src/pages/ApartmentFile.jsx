import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Folder, ExternalLink } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

// Import real entities
import { Apartment } from '@/api/entities';
import { ConstructionSite } from '@/api/entities';

export default function ApartmentFilePage() {
    const location = useLocation();
    
    // Using useMemo for stable calculation of IDs from URL search params
    const { apartmentId, projectId } = useMemo(() => {
        const params = new URLSearchParams(location.search);
        return {
            apartmentId: params.get('apartmentId'),
            projectId: params.get('projectId')
        };
    }, [location.search]);

    const [apartment, setApartment] = useState(null);
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError(null);

            if (!apartmentId || !projectId) {
                setError("Missing project ID or apartment ID in URL.");
                setLoading(false);
                return;
            }

            try {
                // Fetch data using real entities in parallel
                const [fetchedApartment, fetchedProject] = await Promise.all([
                    Apartment.get(apartmentId),
                    ConstructionSite.get(projectId)
                ]);

                setApartment(fetchedApartment);
                setProject(fetchedProject);

            } catch (err) {
                console.error("Failed to fetch data:", err);
                setError("Failed to load apartment or project data.");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [apartmentId, projectId]);

    const handleSaveChanges = async () => {
        if (!apartment || !apartment.id) return;
        try {
            await Apartment.update(apartment.id, {
                drive_folder_url: apartment.drive_folder_url,
                defects_drive_folder_url: apartment.defects_drive_folder_url
            });
            alert('קישורי Drive נשמרו בהצלחה!');
        } catch (error) {
            console.error('Error saving Drive links:', error);
            alert('שגיאה בשמירת קישורי Drive');
        }
    };
    
    const showSuggestedStructure = () => {
        if (!project || !apartment) return;
        const suggestedStructure = `פרויקטים/${project.name}/דירות/בניין_${apartment.building_number}_קומה_${apartment.floor}_דירה_${apartment.apartment_number}/`;
        alert(`מבנה תיקיות מוצע:\n\n${suggestedStructure}\n\nתת-תיקיות:\n- מסמכים\n- ליקויים\n- תוכניות\n- תמונות`);
    };

    if (loading) {
        return (
            <div className="p-8 space-y-4">
                <Skeleton className="h-8 w-1/2" />
                <Skeleton className="h-4 w-1/4" />
                <Card>
                    <CardHeader>
                        <Skeleton className="h-6 w-1/3" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-8 text-center">
                <h1 className="text-2xl font-bold text-red-600 mb-4">שגיאה: {error}</h1>
                <p className="mb-2">Project ID or Apartment ID is missing or data could not be loaded.</p>
                <p className="mb-1">Received Project ID: {projectId || "MISSING"}</p>
                <p className="mb-4">Received Apartment ID: {apartmentId || "MISSING"}</p>
                <Link to={createPageUrl('Sales')}>
                    <Button variant="outline">חזור למכירת דירות</Button>
                </Link>
            </div>
        );
    }

    if (!apartment || !project) {
        return (
            <div className="p-8 text-center">
                <h1 className="text-2xl font-bold text-red-600 mb-4">שגיאה: נתוני דירה או פרויקט לא נמצאו</h1>
                <p className="mb-2">לא ניתן היה למצוא את הדירה או הפרויקט המבוקשים.</p>
                <p className="mb-1">Project ID: {projectId || "MISSING"}</p>
                <p className="mb-4">Apartment ID: {apartmentId || "MISSING"}</p>
                <Link to={createPageUrl('Sales')}>
                    <Button variant="outline">חזור למכירת דירות</Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8" dir="rtl">
            <h1 className="text-2xl font-bold mb-4">
                תיק דירה: {project.name} / בניין {apartment.building_number}, קומה {apartment.floor}, דירה {apartment.apartment_number}
            </h1>
            <p className="mb-2 text-sm text-gray-500">Project ID: <strong>{projectId}</strong> | Apartment ID: <strong>{apartmentId}</strong></p>

            {/* Drive Links Section */}
            <Card className="mb-6">
                <CardHeader>
                    <CardTitle className="flex items-center text-lg">
                        <Folder className="ml-2 h-5 w-5 text-blue-600" />
                        קישורי Google Drive
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="drive-folder-url">תיקיית מסמכים כללית</Label>
                            <div className="flex gap-2">
                                <Input
                                    id="drive-folder-url"
                                    value={apartment.drive_folder_url || ''}
                                    onChange={(e) => setApartment({ ...apartment, drive_folder_url: e.target.value })}
                                    placeholder="https://drive.google.com/drive/folders/..."
                                    className="flex-1"
                                />
                                {apartment.drive_folder_url && (
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={() => window.open(apartment.drive_folder_url, '_blank')}
                                    >
                                        <ExternalLink className="h-4 w-4" />
                                    </Button>
                                )}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="defects-drive-folder-url">תיקיית ליקויים</Label>
                            <div className="flex gap-2">
                                <Input
                                    id="defects-drive-folder-url"
                                    value={apartment.defects_drive_folder_url || ''}
                                    onChange={(e) => setApartment({ ...apartment, defects_drive_folder_url: e.target.value })}
                                    placeholder="https://drive.google.com/drive/folders/..."
                                    className="flex-1"
                                />
                                {apartment.defects_drive_folder_url && (
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={() => window.open(apartment.defects_drive_folder_url, '_blank')}
                                    >
                                        <ExternalLink className="h-4 w-4" />
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="mt-4 flex gap-2">
                        <Button
                            onClick={handleSaveChanges}
                            size="sm"
                        >
                            שמור קישורי Drive
                        </Button>

                        <Button
                            variant="outline"
                            size="sm"
                            onClick={showSuggestedStructure}
                        >
                            הצג מבנה תיקיות מוצע
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <div className="mt-6 flex gap-2">
                <Link to={createPageUrl(`ApartmentArchive?projectId=${projectId}`)}>
                    <Button variant="outline">חזור לארכיון הדירות (לפרויקט זה)</Button>
                </Link>
                <Link to={createPageUrl('Sales')}>
                    <Button variant="outline">חזור למכירת דירות</Button>
                </Link>
            </div>
        </div>
    );
}