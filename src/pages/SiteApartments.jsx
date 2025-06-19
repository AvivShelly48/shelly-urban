
import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { 
  Camera, 
  ArrowRight, 
  Building,
  Home,
  Upload,
  Image as ImageIcon,
  Save,
  X,
  FileText,
  User,
  Phone,
  Mail,
  Calendar,
  Clock,
  CheckSquare,
  Plus,
  Search,
  Filter,
  Mic, // Added Mic icon for voice recording
  Play, // Added Play icon for audio playback
  Pause // Added Pause icon (though not used in current implementation)
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

// נתוני דוגמה למאגר מידע
const initialProjects = [ // Renamed to initialProjects to allow mutable state
  { 
    id: 'proj1', 
    name: 'מגדלי היוקרה - תל אביב',
    apartments: [
      { 
        id: 'apt1', 
        number: '101', 
        floor: 1, 
        status: 'אכלוס', 
        size: 95,
        rooms: 4,
        buyer: {
          name: 'ישראל ישראלי',
          phone: '050-1234567',
          email: 'israel@example.com',
          contract_date: '2023-05-15'
        },
        photos: [
          { 
            id: 'p1', 
            url: 'https://images.unsplash.com/photo-1606744888344-2c5e8c9d3810?auto=format&fit=crop&w=800&h=600&q=80', 
            description: 'תשתית חשמל לפני סגירת קירות', 
            date: '2023-02-10',
            stage: 'שלד'
          },
          { 
            id: 'p2', 
            url: 'https://images.unsplash.com/photo-1600566753151-384129cf4e3e?auto=format&fit=crop&w=800&h=600&q=80', 
            description: 'ריצוף סלון', 
            date: '2023-04-20',
            stage: 'גמרים'
          },
          { 
            id: 'p3', 
            url: 'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=800&h=600&q=80', 
            description: 'הרכבת מטבח', 
            date: '2023-06-15',
            stage: 'גמרים'
          }
        ],
        modifications: [
          {
            id: 'mod1',
            description: 'שינוי מיקום קיר בסלון',
            status: 'אושר',
            date: '2022-12-05',
            has_drawing: true,
            drawing_url: 'https://images.unsplash.com/photo-1574691250077-03a929faece5?auto=format&fit=crop&w=800&h=600&q=80'
          },
          {
            id: 'mod2',
            description: 'שינוי חלוקת חדרי שירותים',
            status: 'נדחה',
            date: '2023-01-10',
            rejection_reason: 'בעיות תשתית'
          }
        ],
        documents: [
          {
            id: 'doc1',
            title: 'חוזה רכישה',
            url: 'https://example.com/contract.pdf',
            date: '2022-10-20'
          },
          {
            id: 'doc2',
            title: 'מפרט טכני',
            url: 'https://example.com/specs.pdf',
            date: '2022-10-20'
          },
          {
            id: 'doc3',
            title: 'תוכנית דירה',
            url: 'https://example.com/plan.pdf',
            date: '2022-10-25'
          }
        ],
        // NEW: Site Diary entries
        siteDiary: [
          {
            id: 'sd1',
            date: '2023-07-20',
            description: 'ביקור באתר עם מנהל פרויקט לבדיקת עבודות ריצוף. הכל מתקדם כמתוכנן. נדרשת השלמה של ריצוף בחדר שינה 3.',
            source: 'manual'
          },
          {
            id: 'sd2',
            date: '2023-07-19',
            description: 'התקנת ארונות מטבח הושלמה, נראה מצוין. נדרש ניקיון יסודי לפני מסירה.',
            source: 'voice',
            audioUrl: '', // In a real app, this would be a URL to the audio file stored on a server
            transcription: 'התקנת ארונות מטבח הושלמה, נראה מצוין. נדרש ניקיון יסודי לפני מסירה.'
          }
        ]
      },
      { 
        id: 'apt2', 
        number: '102', 
        floor: 1, 
        status: 'בנייה', 
        size: 85,
        rooms: 3,
        photos: [
          { 
            id: 'p4', 
            url: 'https://images.unsplash.com/photo-1600585152220-90363fe7e115?auto=format&fit=crop&w=800&h=600&q=80', 
            description: 'עבודות איטום', 
            date: '2023-03-05',
            stage: 'שלד'
          }
        ],
        siteDiary: []
      },
      { 
        id: 'apt3', 
        number: '201', 
        floor: 2, 
        status: 'בתכנון', 
        size: 120,
        rooms: 5,
        siteDiary: []
      },
    ]
  },
  { 
    id: 'proj2', 
    name: 'גני הצפון - הרצליה',
    apartments: [
      { 
        id: 'apt4', 
        number: 'A101', 
        floor: 1, 
        status: 'בנייה', 
        size: 110,
        rooms: 4,
        siteDiary: []
      },
      { 
        id: 'apt5', 
        number: 'A102', 
        floor: 1, 
        status: 'בנייה', 
        size: 95,
        rooms: 3,
        siteDiary: []
      },
    ]
  }
];

// צבעים לסטטוס דירה
const statusColors = {
  'בתכנון': 'bg-purple-100 text-purple-800',
  'בנייה': 'bg-blue-100 text-blue-800',
  'גמרים': 'bg-orange-100 text-orange-800',
  'אכלוס': 'bg-green-100 text-green-800',
  'נמסר': 'bg-emerald-100 text-emerald-800'
};

// הגדרת קישור לתיקיית דרייב של החברה (יש להחליף בקישור האמיתי)
const COMPANY_DRIVE_CHANGES_FOLDER_URL = 'https://drive.google.com/drive/folders/1y4Kq9zg0zCwDESWkd_G6hLYJz2HHWMIH';

export default function SiteApartmentsPage() {
  const [allProjects, setAllProjects] = useState(initialProjects); // Use state for projects to allow modifications
  const [selectedProject, setSelectedProject] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showApartmentDetails, setShowApartmentDetails] = useState(false);
  const [selectedApartment, setSelectedApartment] = useState(null); // This will hold the mutable selected apartment's data for display
  const [showCamera, setShowCamera] = useState(false);
  const [showPhotoUpload, setShowPhotoUpload] = useState(false);
  const [activeTab, setActiveTab] = useState('info');
  
  // תמונות
  const [imageCapture, setImageCapture] = useState(null);
  const [capturedImage, setCapturedImage] = useState(null);
  const [photoDescription, setPhotoDescription] = useState('');
  const [photoStage, setPhotoStage] = useState('שלד');
  const videoRef = useRef(null);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const fileInputRef = useRef(null);

  // חדש: יומן אתר ותמלול קולי
  const [showVoiceRecorderDialog, setShowVoiceRecorderDialog] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudioBlob, setRecordedAudioBlob] = useState(null);
  const [recordedAudioURL, setRecordedAudioURL] = useState('');
  const [transcribedText, setTranscribedText] = useState('');
  const [diaryEntryText, setDiaryEntryText] = useState(''); // Text for diary entry, can be manual or transcribed
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  
  // מצא את הדירות של הפרויקט הנבחר
  const selectedProjectData = allProjects.find(p => p.id === selectedProject);
  const selectedProjectApartments = selectedProjectData?.apartments || [];
  
  const handleApartmentClick = (apartment) => {
    // When an apartment is clicked, find it within the current allProjects state to ensure it's a fresh reference
    const currentProject = allProjects.find(p => p.id === selectedProject);
    const currentApartment = currentProject?.apartments.find(apt => apt.id === apartment.id);
    setSelectedApartment(currentApartment); 
    setShowApartmentDetails(true);
  };
  
  // סנן דירות לפי החיפוש
  const filteredApartments = selectedProjectApartments.filter(apt => 
    apt.number.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // פתיחת המצלמה
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' }, // משתמש במצלמה האחורית בטלפונים ניידים
        audio: false 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        const track = stream.getVideoTracks()[0];
        setImageCapture(new ImageCapture(track));
        setIsCameraReady(true);
      }
    } catch (err) {
      console.error("שגיאה בהפעלת המצלמה:", err);
      alert("לא הצלחנו לגשת למצלמה. אנא ודא שיש הרשאות מתאימות או שהמכשיר תומך בפונקציונליות זו.");
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      setIsCameraReady(false);
    }
  };

  const capturePhoto = async () => {
    if (imageCapture) {
      try {
        const blob = await imageCapture.takePhoto();
        setCapturedImage(URL.createObjectURL(blob));
        stopCamera();
      } catch (err) {
        console.error("שגיאה בצילום תמונה:", err);
        alert("אירעה שגיאה בצילום התמונה");
      }
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setCapturedImage(URL.createObjectURL(file));
    }
  };

  const handleSavePhoto = async () => {
    if (!capturedImage || !selectedApartment) {
      alert("נא לוודא שיש תמונה ותיאור");
      return;
    }

    console.log("שומר תמונה:", {
      apartmentId: selectedApartment.id,
      description: photoDescription,
      stage: photoStage,
      imageUrl: capturedImage,
      date: new Date().toISOString().split('T')[0]
    });

    const newPhoto = {
      id: `p${Date.now()}`,
      url: capturedImage, // In a real app, this would be a URL to the uploaded image
      description: photoDescription,
      stage: photoStage,
      date: new Date().toISOString().split('T')[0]
    };

    // Update the state for allProjects immutably
    setAllProjects(prevProjects => {
      return prevProjects.map(project => {
        if (project.id === selectedProjectData?.id) { // Use selectedProjectData.id for consistency
          return {
            ...project,
            apartments: project.apartments.map(apt => {
              if (apt.id === selectedApartment.id) {
                return {
                  ...apt,
                  photos: [...(apt.photos || []), newPhoto]
                };
              }
              return apt;
            })
          };
        }
        return project;
      });
    });

    // Clean up the form
    setCapturedImage(null);
    setPhotoDescription('');
    setShowCamera(false);
    setShowPhotoUpload(false);
  };

  // חדש: פונקציות ליומן אתר ותמלול קולי
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioURL = URL.createObjectURL(audioBlob);
        setRecordedAudioBlob(audioBlob);
        setRecordedAudioURL(audioURL);
        // Clean up stream tracks
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setTranscribedText(''); // Clear previous transcription
      setDiaryEntryText(''); // Clear previous text
    } catch (err) {
      console.error("שגיאה בהפעלת המיקרופון:", err);
      alert("לא הצלחנו לגשת למיקרופון. אנא ודא שיש הרשאות מתאימות.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleTranscribeAudio = () => {
    if (!recordedAudioBlob) {
      alert("אין הקלטה לתמלל.");
      return;
    }
    setTranscribedText('מתמלל...'); // Show a loading state
    // Simulate transcription API call
    setTimeout(() => {
      // Mock transcription result
      const mockTranscription = "זהו תמלול לדוגמה של ההקלטה שביצעת כרגע. כאן יופיע הטקסט המלא של יומן האתר.";
      setTranscribedText(mockTranscription);
      setDiaryEntryText(mockTranscription); // Set diary entry text to transcribed text
    }, 2000); // Simulate network delay
  };

  const handleSaveDiaryEntry = () => {
    if (!diaryEntryText.trim() || !selectedApartment) {
      alert("נא להזין טקסט ליומן האתר.");
      return;
    }

    const newEntry = {
      id: `sd${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      description: diaryEntryText.trim(),
      source: recordedAudioBlob ? 'voice' : 'manual',
      audioUrl: recordedAudioURL // Store URL if it was recorded (for playback within the app)
    };

    // Update the state for allProjects immutably
    setAllProjects(prevProjects => {
      return prevProjects.map(project => {
        if (project.id === selectedProjectData?.id) { // Use selectedProjectData.id for consistency
          return {
            ...project,
            apartments: project.apartments.map(apt => {
              if (apt.id === selectedApartment.id) {
                return {
                  ...apt,
                  siteDiary: [...(apt.siteDiary || []), newEntry]
                };
              }
              return apt;
            })
          };
        }
        return project;
      });
    });

    // Reset dialog state
    setShowVoiceRecorderDialog(false);
    setRecordedAudioBlob(null);
    setRecordedAudioURL('');
    setTranscribedText('');
    setDiaryEntryText('');
  };

  useEffect(() => {
    return () => {
      stopCamera(); // ניקוי בעת יציאה מהקומפוננטה
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop(); // Stop recording if component unmounts
      }
    };
  }, []);

  // Effect to update selectedApartment when allProjects or selectedProject changes
  useEffect(() => {
    if (selectedProject) {
      const currentProject = allProjects.find(p => p.id === selectedProject);
      if (currentProject) {
        // If an apartment was previously selected, try to find its updated version
        if (selectedApartment && selectedApartment.id) {
          const updatedApartment = currentProject.apartments.find(apt => apt.id === selectedApartment.id);
          setSelectedApartment(updatedApartment || null); 
        } else {
          setSelectedApartment(null); // No apartment was selected, or project changed, so clear selection
        }
      } else {
        setSelectedApartment(null); // Selected project not found
      }
    } else {
      setSelectedApartment(null); // No project selected
    }
  }, [selectedProject, allProjects]);

  const handleOpenCompanyDriveFolder = () => {
    if (COMPANY_DRIVE_CHANGES_FOLDER_URL === 'https://drive.google.com/drive/folders/YOUR_COMPANY_CHANGES_FOLDER_ID_HERE') {
      alert("אנא הגדר את הקישור לתיקיית שינויי הדיירים בדרייב של החברה בקוד המקור (משתנה COMPANY_DRIVE_CHANGES_FOLDER_URL).");
      return;
    }
    window.open(COMPANY_DRIVE_CHANGES_FOLDER_URL, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-[calc(100vh-120px)] p-6 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
            <Home className="h-8 w-8 text-blue-500" />
            ניהול דירות ותיקי דייר
          </h1>
          <Link to={createPageUrl('SiteManagement')}>
            <Button variant="outline">
              <ArrowRight className="ml-2 h-5 w-5" />
              חזרה לניהול אתר
            </Button>
          </Link>
        </div>

        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="space-y-4">
              <div>
                <Label>בחר פרויקט</Label>
                <Select 
                  value={selectedProject} 
                  onValueChange={(value) => {
                    setSelectedProject(value);
                    setSearchTerm('');
                    setShowApartmentDetails(false);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="בחר פרויקט" />
                  </SelectTrigger>
                  <SelectContent>
                    {allProjects.map(project => (
                      <SelectItem key={project.id} value={project.id}>
                        <div className="flex items-center gap-2">
                          <Building className="h-4 w-4" />
                          {project.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedProject && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Search className="h-4 w-4 text-gray-400" />
                    <Input 
                      placeholder="חיפוש לפי מספר דירה..." 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {selectedProject && !showApartmentDetails && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredApartments.map(apartment => (
              <Card 
                key={apartment.id} 
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => handleApartmentClick(apartment)}
              >
                <CardHeader className="pb-2">
                  <div className="flex justify-between">
                    <CardTitle className="text-lg">דירה {apartment.number}</CardTitle>
                    <Badge className={statusColors[apartment.status] || 'bg-gray-100'}>{apartment.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <p className="text-gray-500">קומה {apartment.floor}</p>
                    <p className="text-gray-500">{apartment.size} מ"ר | {apartment.rooms} חדרים</p>
                    {apartment.buyer && (
                      <div className="flex items-center gap-2 mt-2">
                        <User className="h-4 w-4 text-blue-500" />
                        <span className="font-medium">{apartment.buyer.name}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 mt-2">
                      <Camera className="h-4 w-4 text-gray-500" />
                      <span>{apartment.photos?.length || 0} תמונות</span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="pt-0">
                  <Button variant="ghost" className="w-full">
                    פתח תיק דייר
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}

        {showApartmentDetails && selectedApartment && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Home className="h-6 w-6 text-blue-500" />
                <span>
                  דירה {selectedApartment.number}, קומה {selectedApartment.floor}
                  <span className="mr-2 text-sm font-normal text-gray-500">
                    ({selectedApartment.size} מ"ר, {selectedApartment.rooms} חדרים)
                  </span>
                </span>
              </h2>
              <Badge className={statusColors[selectedApartment.status] || 'bg-gray-100'}>
                {selectedApartment.status}
              </Badge>
            </div>
            
            <Button 
              variant="outline" 
              onClick={() => setShowApartmentDetails(false)}
              className="mb-4"
            >
              <ArrowRight className="ml-2 h-4 w-4" />
              חזרה לרשימת הדירות
            </Button>
            
            <Card>
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid grid-cols-5"> {/* Changed to 5 columns for new tab */}
                  <TabsTrigger value="info">מידע כללי</TabsTrigger>
                  <TabsTrigger value="photos">תמונות תיעוד</TabsTrigger>
                  <TabsTrigger value="changes">שינויי דייר</TabsTrigger>
                  <TabsTrigger value="documents">מסמכים</TabsTrigger> {/* Corrected closing tag */}
                  <TabsTrigger value="diary">יומן אתר</TabsTrigger> {/* NEW TAB */}
                </TabsList>
                
                <TabsContent value="info" className="p-6">
                  {selectedApartment.buyer ? (
                    <div className="space-y-6">
                      <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <h3 className="text-lg font-semibold text-blue-800 mb-4">פרטי רוכש</h3>
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <User className="h-5 w-5 text-blue-500" />
                            <span className="font-medium">{selectedApartment.buyer.name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Phone className="h-5 w-5 text-blue-500" />
                            <a href={`tel:${selectedApartment.buyer.phone}`} className="text-blue-600 hover:underline">
                              {selectedApartment.buyer.phone}
                            </a>
                          </div>
                          <div className="flex items-center gap-2">
                            <Mail className="h-5 w-5 text-blue-500" />
                            <a href={`mailto:${selectedApartment.buyer.email}`} className="text-blue-600 hover:underline">
                              {selectedApartment.buyer.email}
                            </a>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-5 w-5 text-blue-500" />
                            <span>תאריך חוזה: {new Date(selectedApartment.buyer.contract_date).toLocaleDateString('he-IL')}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div>
                        <h3 className="text-lg font-semibold mb-3">מידע נוסף</h3>
                        <Accordion type="single" collapsible>
                          <AccordionItem value="specs">
                            <AccordionTrigger>מפרט טכני</AccordionTrigger>
                            <AccordionContent>
                              <div className="space-y-2 p-2">
                                <p className="text-sm text-gray-600">
                                  מפרט טכני מלא זמין במסמכים המצורפים.
                                </p>
                              </div>
                            </AccordionContent>
                          </AccordionItem>
                          <AccordionItem value="timeline">
                            <AccordionTrigger>לוח זמנים משוער</AccordionTrigger>
                            <AccordionContent>
                              <div className="space-y-3">
                                <div className="flex justify-between">
                                  <span className="font-medium">תחילת בנייה:</span>
                                  <span>ינואר 2023</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="font-medium">סיום שלד:</span>
                                  <span>מאי 2023</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="font-medium">סיום גמרים:</span>
                                  <span>ספטמבר 2023</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="font-medium">מסירה צפויה:</span>
                                  <span>נובמבר 2023</span>
                                </div>
                              </div>
                            </AccordionContent>
                          </AccordionItem>
                        </Accordion>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <User className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                      <h3 className="text-lg font-medium text-gray-800">אין פרטי רוכש</h3>
                      <p className="text-gray-500 mt-1">הדירה טרם נמכרה או שפרטי הרוכש טרם הוזנו במערכת</p>
                      
                      <Button variant="outline" className="mt-4">
                        <User className="ml-2 h-4 w-4" />
                        הוסף פרטי רוכש
                      </Button>
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="photos" className="p-6">
                  <div className="mb-4 flex flex-wrap gap-2">
                    <Button 
                      onClick={() => {
                        setShowCamera(true);
                        setActiveTab('photos');
                        setTimeout(() => {
                          startCamera();
                        }, 100);
                      }}
                    >
                      <Camera className="ml-2 h-4 w-4" />
                      צלם תמונה חדשה
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        setShowPhotoUpload(true);
                        setActiveTab('photos');
                      }}
                    >
                      <Upload className="ml-2 h-4 w-4" />
                      העלה תמונה מהגלריה
                    </Button>
                  </div>
                  
                  {showCamera && (
                    <Card className="mb-6">
                      <CardContent className="p-6">
                        <div className="space-y-4">
                          <div className="relative aspect-video rounded-lg overflow-hidden bg-black">
                            <video
                              ref={videoRef}
                              autoPlay
                              playsInline
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex justify-center gap-3">
                            <Button
                              variant="outline"
                              onClick={() => {
                                stopCamera();
                                setShowCamera(false);
                              }}
                            >
                              <X className="ml-2 h-4 w-4" />
                              ביטול
                            </Button>
                            <Button
                              onClick={capturePhoto}
                              disabled={!isCameraReady}
                              className="bg-blue-600 hover:bg-blue-700"
                            >
                              <Camera className="ml-2 h-4 w-4" />
                              צלם
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                  
                  {showPhotoUpload && !capturedImage && (
                    <Card className="mb-6">
                      <CardContent className="p-6">
                        <div className="space-y-4">
                          <div 
                            className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center cursor-pointer hover:bg-gray-50"
                            onClick={() => fileInputRef.current?.click()}
                          >
                            <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-gray-700 font-medium">לחץ להעלאת תמונה</h3>
                            <p className="text-gray-500 text-sm mt-1">או גרור קובץ לאזור זה</p>
                            <input 
                              type="file" 
                              ref={fileInputRef}
                              className="hidden"
                              accept="image/*"
                              onChange={handleFileSelect}
                            />
                          </div>
                          <div className="flex justify-center">
                            <Button
                              variant="outline"
                              onClick={() => setShowPhotoUpload(false)}
                            >
                              <X className="ml-2 h-4 w-4" />
                              ביטול
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {capturedImage && (
                    <Card className="mb-6">
                      <CardContent className="p-6">
                        <div className="space-y-4">
                          <div className="relative aspect-video rounded-lg overflow-hidden">
                            <img
                              src={capturedImage}
                              alt="תמונה שצולמה"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="space-y-4">
                            <div>
                              <Label>שלב בנייה</Label>
                              <Select 
                                value={photoStage} 
                                onValueChange={setPhotoStage}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="בחר שלב בנייה" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="שלד">שלד</SelectItem>
                                  <SelectItem value="אינסטלציה">אינסטלציה</SelectItem>
                                  <SelectItem value="חשמל">חשמל</SelectItem>
                                  <SelectItem value="טיח">טיח</SelectItem>
                                  <SelectItem value="ריצוף">ריצוף</SelectItem>
                                  <SelectItem value="גמרים">גמרים</SelectItem>
                                  <SelectItem value="מסירה">מסירה</SelectItem>
                                  <SelectItem value="אחר">אחר</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label>תיאור התמונה</Label>
                              <Input
                                value={photoDescription}
                                onChange={(e) => setPhotoDescription(e.target.value)}
                                placeholder="תאר את מה שצולם..."
                              />
                            </div>
                            <div className="flex justify-end gap-3">
                              <Button
                                variant="outline"
                                onClick={() => {
                                  setCapturedImage(null);
                                  if (showCamera) {
                                    setShowCamera(true);
                                    startCamera();
                                  } else {
                                    setShowPhotoUpload(false);
                                  }
                                }}
                              >
                                <X className="ml-2 h-4 w-4" />
                                ביטול
                              </Button>
                              <Button
                                onClick={handleSavePhoto}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                <Save className="ml-2 h-4 w-4" />
                                שמור תמונה
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                  
                  {selectedApartment.photos && selectedApartment.photos.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                      {selectedApartment.photos.map((photo) => (
                        <Card key={photo.id} className="overflow-hidden">
                          <div className="relative aspect-video">
                            <img src={photo.url} alt={photo.description} className="w-full h-full object-cover" />
                          </div>
                          <CardContent className="p-3">
                            <div className="flex justify-between items-start mb-2">
                              <Badge>{photo.stage}</Badge>
                              <span className="text-xs text-gray-500">{new Date(photo.date).toLocaleDateString('he-IL')}</span>
                            </div>
                            <p className="text-sm">{photo.description}</p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 bg-gray-50 rounded-lg border border-gray-200">
                      <ImageIcon className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                      <h3 className="text-lg font-medium text-gray-700">אין תמונות</h3>
                      <p className="text-gray-500 mt-1 mb-4">לא קיימות תמונות לדירה זו</p>
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="changes" className="p-6">
                  {selectedApartment.modifications && selectedApartment.modifications.length > 0 ? (
                    <div className="space-y-4">
                      {selectedApartment.modifications.map((mod) => (
                        <Card key={mod.id}>
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start">
                              <div>
                                <h3 className="font-medium">{mod.description}</h3>
                                <p className="text-sm text-gray-500">
                                  {new Date(mod.date).toLocaleDateString('he-IL')}
                                </p>
                              </div>
                              <Badge className={mod.status === 'אושר' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                                {mod.status}
                              </Badge>
                            </div>
                            
                            {mod.has_drawing && (
                              <div className="mt-3">
                                <Button variant="outline" size="sm" className="w-full sm:w-auto">
                                  <FileText className="ml-1 h-4 w-4" />
                                  צפה בשרטוט
                                </Button>
                              </div>
                            )}
                            
                            {mod.rejection_reason && (
                              <div className="mt-3 p-2 bg-red-50 rounded-md">
                                <p className="text-sm text-red-700">סיבת דחייה: {mod.rejection_reason}</p>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      ))}
                      
                      <Button 
                        variant="outline" 
                        className="w-full mt-4"
                        onClick={handleOpenCompanyDriveFolder}
                      >
                        <Plus className="ml-2 h-4 w-4" />
                        הוסף בקשת שינוי (פתח תיקיית דרייב)
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center py-6 bg-gray-50 rounded-lg border border-gray-200">
                      <FileText className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                      <h3 className="text-lg font-medium text-gray-700">אין שינויי דייר</h3>
                      <p className="text-gray-500 mt-1 mb-4">לא קיימות בקשות שינויים לדירה זו</p>
                      
                      <Button 
                        variant="outline"
                        onClick={handleOpenCompanyDriveFolder}
                      >
                        <Plus className="ml-2 h-4 w-4" />
                        הוסף בקשת שינוי (פתח תיקיית דרייב)
                      </Button>
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="documents" className="p-6">
                  {selectedApartment.documents && selectedApartment.documents.length > 0 ? (
                    <div className="space-y-2">
                      {selectedApartment.documents.map((doc) => (
                        <Card key={doc.id}>
                          <div className="p-3 flex justify-between items-center">
                            <div className="flex items-center">
                              <FileText className="h-5 w-5 text-blue-500 ml-2" />
                              <div>
                                <h3 className="font-medium">{doc.title}</h3>
                                <p className="text-xs text-gray-500">{new Date(doc.date).toLocaleDateString('he-IL')}</p>
                              </div>
                            </div>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => window.open(doc.url, '_blank')}
                            >
                              צפה
                            </Button>
                          </div>
                        </Card>
                      ))}
                      
                      <Button 
                        variant="outline" 
                        className="w-full mt-4"
                      >
                        <Plus className="ml-2 h-4 w-4" />
                        הוסף מסמך חדש
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center py-6 bg-gray-50 rounded-lg border border-gray-200">
                      <FileText className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                      <h3 className="text-lg font-medium text-gray-700">אין מסמכים</h3>
                      <p className="text-gray-500 mt-1 mb-4">לא קיימים מסמכים לדירה זו</p>
                      
                      <Button variant="outline">
                        <Plus className="ml-2 h-4 w-4" />
                        הוסף מסמך
                      </Button>
                    </div>
                  )}
                </TabsContent>

                {/* NEW: Site Diary Tab Content */}
                <TabsContent value="diary" className="p-6">
                  <div className="mb-4">
                    <Button onClick={() => setShowVoiceRecorderDialog(true)}>
                      <Mic className="ml-2 h-4 w-4" />
                      הוסף רישום ליומן אתר (קולי/טקסט)
                    </Button>
                  </div>

                  {selectedApartment.siteDiary && selectedApartment.siteDiary.length > 0 ? (
                    <div className="space-y-4">
                      {selectedApartment.siteDiary
                        .sort((a, b) => new Date(b.date) - new Date(a.date)) // Sort by date descending (latest first)
                        .map((entry) => (
                          <Card key={entry.id}>
                            <CardContent className="p-4">
                              <div className="flex justify-between items-center mb-2">
                                <h3 className="font-medium">
                                  <Calendar className="inline-block h-4 w-4 ml-1 text-gray-500" />
                                  {new Date(entry.date).toLocaleDateString('he-IL')}
                                </h3>
                                <Badge variant="outline" className={entry.source === 'voice' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100'}>
                                  {entry.source === 'voice' ? 'הוקלט קולית' : 'נכתב ידנית'}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-700">{entry.description}</p>
                              {entry.audioUrl && (
                                <div className="mt-3 flex items-center gap-2">
                                  <audio controls src={entry.audioUrl} className="w-full" />
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 bg-gray-50 rounded-lg border border-gray-200">
                      <FileText className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                      <h3 className="text-lg font-medium text-gray-700">אין רישומי יומן אתר</h3>
                      <p className="text-gray-500 mt-1 mb-4">טרם נרשמו אירועים או עדכונים לדירה זו</p>
                      <Button onClick={() => setShowVoiceRecorderDialog(true)} variant="outline">
                        <Plus className="ml-2 h-4 w-4" />
                        הוסף רישום
                      </Button>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </Card>
          </div>
        )}

        {/* NEW: Voice Recorder Dialog */}
        <Dialog open={showVoiceRecorderDialog} onOpenChange={setShowVoiceRecorderDialog}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>הוספת רישום ליומן אתר</DialogTitle>
              <DialogDescription>
                הקלט הודעה קולית או הקלד טקסט עבור רישום חדש ביומן האתר.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="flex flex-col items-center gap-4">
                {!recordedAudioURL && (
                  <>
                    <Button
                      onClick={isRecording ? stopRecording : startRecording}
                      className={`w-32 h-32 rounded-full flex items-center justify-center ${isRecording ? 'bg-red-500 hover:bg-red-600 animate-pulse' : 'bg-blue-500 hover:bg-blue-600'}`}
                    >
                      {isRecording ? (
                        <Mic className="h-16 w-16 text-white" />
                      ) : (
                        <Mic className="h-16 w-16 text-white" />
                      )}
                    </Button>
                    <p className="text-sm text-gray-500">
                      {isRecording ? 'מקליט...' : 'לחץ להקלטה'}
                    </p>
                  </>
                )}

                {recordedAudioURL && (
                  <div className="w-full space-y-4">
                    <audio controls src={recordedAudioURL} className="w-full" />
                    <Button onClick={handleTranscribeAudio} className="w-full" disabled={transcribedText === 'מתמלל...'}>
                      <FileText className="ml-2 h-4 w-4" />
                      {transcribedText === 'מתמלל...' ? 'מתמלל...' : 'תמלל הקלטה'}
                    </Button>
                    {transcribedText && (
                      <p className="text-sm text-gray-600">
                        <span className="font-semibold">תמלול:</span> {transcribedText}
                      </p>
                    )}
                    <div className="flex justify-between items-center gap-2">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setRecordedAudioBlob(null);
                          setRecordedAudioURL('');
                          setTranscribedText('');
                          setDiaryEntryText('');
                          setIsRecording(false);
                          if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
                            mediaRecorderRef.current.stop();
                          }
                        }}
                        className="flex-grow"
                      >
                        <X className="ml-2 h-4 w-4" />
                        הקלט מחדש
                      </Button>
                    </div>
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="diaryEntry">תוכן הרישום</Label>
                <Input
                  id="diaryEntry"
                  value={diaryEntryText}
                  onChange={(e) => setDiaryEntryText(e.target.value)}
                  placeholder="הקלד כאן רישום ליומן האתר..."
                  disabled={isRecording}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowVoiceRecorderDialog(false)}>
                <X className="ml-2 h-4 w-4" />
                ביטול
              </Button>
              <Button onClick={handleSaveDiaryEntry} disabled={!diaryEntryText.trim()}>
                <Save className="ml-2 h-4 w-4" />
                שמור רישום
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
