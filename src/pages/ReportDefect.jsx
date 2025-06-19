
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Apartment } from '@/api/entities';
import { ConstructionSite } from '@/api/entities';
import { Contractor } from '@/api/entities';
import { Defect } from '@/api/entities';
import { User } from '@/api/entities';
import { UploadFile } from "@/api/integrations";
import { uploadToGoogleDrive } from '@/api/functions';
import { Camera, Building, Home, AlertTriangle, X, CheckCircle2, Loader2, Info, UploadCloud, Paperclip, ExternalLink, ArrowLeft } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from "@/components/ui/use-toast";

const workTypeOptions = [
  "עבודות עפר", "עבודות בטון", "בנייה וחיפוי", "איטום ובידוד", "טיח וצבע",
  "ריצוף וחיפוי קרמי", "נגרות ומסגרות", "אלומיניום וזכוכית",
  "אינסטלציה סניטרית", "אינסטלציה חשמל", "מיזוג אוויר ואוורור",
  "מעליות", "פיתוח חוץ", "מערכות מתח נמוך", "אחר"
];

export default function ReportDefectPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef(null);

  const [project, setProject] = useState(null);
  const [apartment, setApartment] = useState(null);
  const [contractors, setContractors] = useState([]);

  const [description, setDescription] = useState('');
  const [locationDescription, setLocationDescription] = useState('');
  const [severity, setSeverity] = useState('בינונית');
  const [assignedContractorId, setAssignedContractorId] = useState('');
  const [workType, setWorkType] = useState('');
  const [images, setImages] = useState([]);

  const [isLoadingInitialData, setIsLoadingInitialData] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoadingInitialData(true);
      setFormError(null);
      try {
        const urlParams = new URLSearchParams(location.search);
        const projectId = urlParams.get('projectId');
        const apartmentId = urlParams.get('apartmentId');

        if (!projectId || !apartmentId) {
          setFormError("מזהה פרויקט או דירה חסרים בכתובת ה-URL.");
          setIsLoadingInitialData(false);
          return;
        }

        const [projData, aptData, contrData, usr] = await Promise.all([
          ConstructionSite.get(projectId),
          Apartment.get(apartmentId),
          Contractor.list(),
          User.me()
        ]);

        setProject(projData);
        setApartment(aptData);
        setContractors(contrData || []);
        setCurrentUser(usr);

      } catch (err) {
        console.error("שגיאה בטעינת נתוני פרויקט ודירה:", err);
        setFormError("שגיאה בטעינת נתונים ראשוניים. אנא נסה לרענן את הדף.");
      } finally {
        setIsLoadingInitialData(false);
      }
    };
    fetchData();
  }, [location.search]);

  // Cleanup preview URLs
  useEffect(() => {
    return () => {
      images.forEach(image => URL.revokeObjectURL(image.preview));
    };
  }, [images]);

  const handleImageChange = (event) => {
    const files = Array.from(event.target.files);
    const newImages = files.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      isLoading: false,
      error: null,
    }));
    setImages(prev => [...prev, ...newImages].slice(0, 5));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const removeImage = (indexToRemove) => {
    setImages(prev => prev.filter((_, index) => index !== indexToRemove));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    console.log("=== HandleSubmit Started ===");
    
    if (!description.trim()) {
      toast({ title: "שגיאת קלט", description: "נא למלא תיאור ליקוי.", variant: "destructive" });
      return;
    }
    if (!locationDescription.trim()) {
      toast({ title: "שגיאת קלט", description: "נא למלא מיקום ליקוי.", variant: "destructive" });
      return;
    }
    
    setIsSubmitting(true);
    setFormError(null);

    let uploadedImageBase44Urls = [];

    try {
      // 1. Upload images to base44 storage FIRST
      if (images.length > 0) {
        console.log(`[ReportDefect] Starting upload of ${images.length} images to base44 storage...`);
        
        // Update images state to show loading
        setImages(prev => prev.map(img => ({ ...img, isLoading: true, error: null })));
        
        const imageUploadPromises = images.map(async (imageObj, index) => {
          try {
            console.log(`[ReportDefect] Uploading image ${index + 1}/${images.length}:`, imageObj.file.name);
            const uploadResult = await UploadFile({ file: imageObj.file });
            console.log(`[ReportDefect] Image ${index + 1} uploaded successfully:`, uploadResult.file_url);
            
            // Update specific image state to show success
            setImages(prev => prev.map((img, i) => 
              i === index ? { ...img, isLoading: false, error: null } : img
            ));
            
            return uploadResult.file_url;
          } catch (uploadError) {
            console.error(`[ReportDefect] Failed to upload image ${index + 1}:`, uploadError);
            
            // Update specific image state to show error
            setImages(prev => prev.map((img, i) => 
              i === index ? { ...img, isLoading: false, error: 'העלאה נכשלה' } : img
            ));
            
            throw uploadError; // Re-throw to be caught by Promise.all
          }
        });
        
        try {
          uploadedImageBase44Urls = await Promise.all(imageUploadPromises);
          console.log("[ReportDefect] All images uploaded to base44 storage successfully:", uploadedImageBase44Urls);
        } catch (uploadError) {
          console.error("[ReportDefect] Some images failed to upload to base44:", uploadError);
          setFormError("שגיאה בהעלאת התמונות. נסה שוב או הסר תמונות בעייתיות.");
          setIsSubmitting(false);
          return;
        }
      } else {
        console.log("[ReportDefect] No images selected for upload.");
      }
      
      // VALIDATION BEFORE BACKEND CALL
      if (!project || !project.id || !apartment || !apartment.id) {
        setFormError("שגיאה: נתוני פרויקט או דירה אינם זמינים. נסה לרענן.");
        setIsSubmitting(false);
        return;
      }

      // 2. Prepare data for Google Drive upload function - BACK TO DYNAMIC VALUES
      const contractor = contractors.find(c => c.id === assignedContractorId);
      const contractorName = contractor ? contractor.company_name : '';
      const apartmentDisplayName = `בניין ${apartment?.building_number || 'לא ידוע'} דירה ${apartment?.apartment_number || 'לא ידועה'}`;

      const drivePayload = {
        apartmentId: apartment.id,
        projectId: project.id,
        defectDescription: description, // Back to dynamic value
        imageUrls: uploadedImageBase44Urls, 
        apartmentDisplayName, // Back to dynamic value
        contractorName: contractorName || undefined, // Back to dynamic value
        workType: workType || undefined // Back to dynamic value
      };
      console.log("[ReportDefect] Payload for uploadToGoogleDrive:", JSON.stringify(drivePayload, null, 2));

      // 3. Call the backend function to upload to Google Drive
      let driveFolderId = null;
      let driveFolderLink = null;
      try {
        console.log("[ReportDefect] Calling uploadToGoogleDrive function...");
        const driveUploadResponse = await uploadToGoogleDrive(drivePayload); 
        console.log("[ReportDefect] Drive upload response received:", driveUploadResponse);
        
        if (driveUploadResponse && driveUploadResponse.data) {
          const responseData = driveUploadResponse.data;
          console.log("[ReportDefect] Parsed data from uploadToGoogleDrive:", responseData);
          
          if (responseData.success) {
            driveFolderId = responseData.driveFolderId;
            driveFolderLink = responseData.driveFolderLink;
            console.log("[ReportDefect] Successfully uploaded to Drive. Folder ID:", driveFolderId, "Link:", driveFolderLink);
          } else {
            console.error("[ReportDefect] Drive upload failed:", responseData.error || "Unknown error", responseData);
          }
        } else {
            console.error("[ReportDefect] Drive upload response or response.data is undefined", driveUploadResponse);
        }
      } catch (driveError) {
        const errorMsg = driveError.response?.data?.error || driveError.response?.data?.message || driveError.message || "שגיאה לא ידועה";
        const errorDetails = driveError.response?.data?.detail || driveError.response?.data?.rawBodyReceived || "";
        console.error("[ReportDefect] Error calling uploadToGoogleDrive:", errorMsg, errorDetails, driveError);
        
        if (String(errorMsg).includes("Insufficient Permission") || String(errorMsg).includes("403")) {
          setFormError(`שגיאה בהעלאה ל-Drive: ${errorMsg}.\nנא לוודא שהאוטומציה מורשית לגשת לתיקיה המתאימה בדרייב (הרשאות Editor ל-Service Account).`);
        } else {
          setFormError(`שגיאה בקריאה לפונקציית Drive: ${errorMsg} ${errorDetails ? `- ${errorDetails}`: ""}.\nבדוק את ההרשאות או נסה שוב מאוחר יותר.`);
        }
      }

      // 4. Create defect record in database
      const defectData = {
        project_id: project.id,
        apartment_id: apartment.id,
        location_description: locationDescription, // Use original value here
        description: description,                 // Use original value here
        status: "דיווח חדש",
        severity: severity,
        reported_by_user_id: currentUser?.id,
        assigned_contractor_id: assignedContractorId || undefined,
        images_urls: uploadedImageBase44Urls,
        date_reported: new Date().toISOString(),
        work_type: workType || null,
      };

      console.log("[ReportDefect] Creating defect with data:", defectData);
      const newDefect = await Defect.create(defectData);
      console.log("[ReportDefect] Defect created:", newDefect);

      // 5. Success notification and cleanup
      if (driveFolderLink) {
        toast({
          title: "הליקוי דווח בהצלחה!",
          description: (
            <div className="space-y-2">
              <p>הליקוי נשמר במערכת ועלה ל-Google Drive.</p>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => window.open(driveFolderLink, '_blank')}
                className="mt-2"
              >
                <ExternalLink className="ml-2 h-4 w-4" />
                פתח תיקיית הליקוי ב-Drive
              </Button>
            </div>
          ),
          variant: "default",
        });
      } else {
        toast({
          title: "הליקוי דווח בהצלחה!",
          description: "הליקוי נשמר במערכת. ייתכנו היו בעיות בהעלאה ל-Drive. בדוק את לוג הפונקציה לפרטים.",
          variant: "default",
        });
      }

      // Clear form
      setDescription('');
      setLocationDescription('');
      setSeverity('בינונית');
      setAssignedContractorId('');
      setWorkType('');
      setImages([]);

      setTimeout(() => {
        navigate(createPageUrl('SiteManagement') + `?projectId=${project.id}`);
      }, 2000);

    } catch (error) {
      console.error("[ReportDefect] General error in handleSubmit:", error);
      const errorMsg = error?.message || "שגיאה כללית בשליחת הדיווח";
      setFormError(`שגיאה: ${errorMsg}`);
      toast({ title: "שגיאה בדיווח", description: errorMsg, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingInitialData) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-8 w-1/2" />
        <Card>
          <CardHeader><Skeleton className="h-6 w-3/4" /></CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-10 w-1/3" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (formError && !project) { // Show this error only if project data itself failed to load
    return (
      <div className="min-h-[calc(100vh-120px)] p-6 bg-red-50 flex flex-col items-center justify-center text-center">
        <AlertTriangle className="h-20 w-20 text-red-400 mb-6" />
        <h2 className="text-3xl font-bold text-red-700 mb-4">שגיאה בטעינת הדף</h2>
        <p className="text-red-600 text-lg mb-8">{formError}</p>
        <Button onClick={() => navigate(-1)} variant="destructive">
          <ArrowLeft className="ml-2 h-5 w-5" />
          חזרה
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-120px)] p-4 md:p-6 bg-gradient-to-br from-red-50 to-orange-100">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <header className="mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 flex items-center gap-3">
                <AlertTriangle className="h-10 w-10 text-red-600" />
                דיווח ליקוי
              </h1>
              <p className="text-lg text-red-700 font-medium mt-1">
                {project?.name} - {apartment ? `בניין ${apartment.building_number}, דירה ${apartment.apartment_number}` : 'טוען פרטי דירה...'}
              </p>
            </div>
            <Button 
              onClick={() => navigate(createPageUrl('SiteManagement') + `?projectId=${project?.id}`)} 
              variant="outline"
            >
              <ArrowLeft className="ml-2 h-4 w-4" />
              חזרה לניהול אתר
            </Button>
          </div>
        </header>

        {/* Error Alert for form submission */}
        {formError && project && ( // Display form-specific errors here (e.g., from Drive upload)
          <Card className="mb-6 border-red-200 bg-red-50">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-medium text-red-800 mb-1">אירעה שגיאה</h4>
                  <p className="text-red-700 text-sm whitespace-pre-line">{formError}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Main Form */}
        <Card className="shadow-xl border-0">
          <CardHeader className="bg-gradient-to-r from-red-500 to-red-600 text-white">
            <CardTitle className="text-2xl">פרטי הליקוי</CardTitle>
            <CardDescription className="text-red-100">
              מלא את כל הפרטים הנדרשים לדיווח הליקוי
            </CardDescription>
          </CardHeader>
          
          <form onSubmit={handleSubmit}>
            <CardContent className="p-6 space-y-6">
              
              {/* Location Description */}
              <div>
                <Label htmlFor="location" className="text-base font-medium">מיקום הליקוי בדירה <span className="text-red-500">*</span></Label>
                <Input
                  id="location"
                  value={locationDescription}
                  onChange={(e) => setLocationDescription(e.target.value)}
                  placeholder="לדוגמה: סלון, קיר צפוני"
                  className="mt-2"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <Label htmlFor="description" className="text-base font-medium">תיאור הליקוי <span className="text-red-500">*</span></Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="תאר את הליקוי בפירוט..."
                  className="mt-2 h-32"
                  required
                />
              </div>

              {/* Severity and Work Type */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="severity" className="text-base font-medium">חומרת הליקוי</Label>
                  <Select value={severity} onValueChange={setSeverity}>
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="נמוכה">נמוכה</SelectItem>
                      <SelectItem value="בינונית">בינונית</SelectItem>
                      <SelectItem value="גבוהה">גבוהה</SelectItem>
                      <SelectItem value="קריטית">קריטית</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="workType" className="text-base font-medium">סוג עבודה (אופציונלי)</Label>
                  <Select value={workType} onValueChange={setWorkType}>
                    <SelectTrigger id="workType" className="mt-1">
                      <SelectValue placeholder="בחר סוג עבודה" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={null}>ללא</SelectItem>
                      {workTypeOptions.map(option => (
                        <SelectItem key={option} value={option}>{option}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Assigned Contractor */}
              <div>
                <Label htmlFor="contractor" className="text-base font-medium">קבלן אחראי (אופציונלי)</Label>
                <Select value={assignedContractorId} onValueChange={setAssignedContractorId}>
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="בחר קבלן" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={null}>ללא קבלן</SelectItem>
                    {contractors.map(contractor => (
                      <SelectItem key={contractor.id} value={contractor.id}>
                        {contractor.company_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Image Upload */}
              <div>
                <Label className="text-base font-medium mb-3 block">תמונות הליקוי</Label>
                
                {/* Upload Button */}
                <div className="mb-4">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageChange}
                    className="hidden"
                    aria-label="העלה תמונות ליקוי"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={images.length >= 5 || isSubmitting}
                    className="w-full sm:w-auto"
                  >
                    <Camera className="ml-2 h-5 w-5" />
                    {images.length === 0 ? 'הוסף תמונות' : `הוסף תמונות נוספות (${images.length}/5)`}
                  </Button>
                  <p className="text-sm text-gray-500 mt-2">
                    ניתן להעלות עד 5 תמונות. פורמטים נתמכים: JPG, PNG.
                  </p>
                </div>

                {/* Image Previews */}
                {images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {images.map((imageObj, index) => (
                      <div key={index} className="relative group">
                        <div className="aspect-square rounded-lg overflow-hidden border-2 border-gray-200 bg-gray-100">
                          <img
                            src={imageObj.preview}
                            alt={`תצוגה מקדימה של תמונה ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                          
                          {/* Loading Overlay */}
                          {imageObj.isLoading && (
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                              <Loader2 className="h-6 w-6 text-white animate-spin" />
                            </div>
                          )}
                          
                          {/* Error Overlay */}
                          {imageObj.error && (
                            <div className="absolute inset-0 bg-red-500/50 flex items-center justify-center" title={imageObj.error}>
                              <AlertTriangle className="h-6 w-6 text-white" />
                            </div>
                          )}
                        </div>
                        
                        {/* Remove Button */}
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          onClick={() => removeImage(index)}
                          className="absolute -top-2 -right-2 h-6 w-6 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                          aria-label={`הסר תמונה ${index + 1}`}
                          disabled={isSubmitting}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                        
                        {/* Error Text */}
                        {imageObj.error && (
                          <p className="text-xs text-red-600 mt-1 text-center">{imageObj.error}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </CardContent>
            
            <CardFooter className="bg-gray-50 p-6">
              <div className="flex flex-col sm:flex-row gap-3 w-full">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(createPageUrl('SiteManagement') + `?projectId=${project?.id}`)}
                  className="sm:w-auto w-full"
                  disabled={isSubmitting}
                >
                  ביטול
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting || images.some(img => img.isLoading)}
                  className="sm:w-auto w-full bg-red-600 hover:bg-red-700"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                      שולח דיווח...
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="ml-2 h-4 w-4" />
                      שלח דיווח ליקוי
                    </>
                  )}
                </Button>
              </div>
            </CardFooter>
          </form>
        </Card>

        {/* Info Card */}
        <Card className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <Info className="h-6 w-6 text-blue-500 mt-1 flex-shrink-0" />
              <div>
                <h4 className="font-medium text-blue-700 mb-2">מידע חשוב</h4>
                <ul className="text-sm text-blue-600 space-y-1">
                  <li>• הליקוי יישמר במערכת ויישלח לתיקיית Google Drive של הדירה</li>
                  <li>• תמונות ומסמכים יועלו אוטומטית לתיקיית הליקויים</li>
                  <li>• הקבלן המוקצה יקבל התראה על הליקוי החדש</li>
                  <li>• ניתן לעקוב אחר סטטוס הטיפול בליקוי דרך מערכת הניהול</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
