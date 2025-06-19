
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
  Mic, // New import for microphone icon
  ClipboardList // New import for log icon
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from '@/components/ui/badge';

// נתוני דוגמה לפרויקטים ודירות
const projects = [
  { 
    id: 'proj1', 
    name: 'מגדלי היוקרה - תל אביב',
    apartments: [
      { id: 'apt1', number: '101', floor: 1 },
      { id: 'apt2', number: '102', floor: 1 },
      { id: 'apt3', number: '201', floor: 2 },
    ]
  },
  { 
    id: 'proj2', 
    name: 'גני הצפון - הרצליה',
    apartments: [
      { id: 'apt4', number: 'A101', floor: 1 },
      { id: 'apt5', number: 'A102', floor: 1 },
    ]
  }
];

export default function SitePhotosPage() {
  const [selectedProject, setSelectedProject] = useState('');
  const [selectedApartment, setSelectedApartment] = useState('');
  const [showCamera, setShowCamera] = useState(false);
  const [imageCapture, setImageCapture] = useState(null);
  const [capturedImage, setCapturedImage] = useState(null);
  const [photoDescription, setPhotoDescription] = useState('');
  const videoRef = useRef(null);
  const [isCameraReady, setIsCameraReady] = useState(false);

  // New state variables for Site Log
  const [logEntry, setLogEntry] = useState('');
  // `siteLogEntries` will store entries associated with the currently selected apartment
  const [siteLogEntries, setSiteLogEntries] = useState([]); 

  // New state variables for Voice Transcription
  const [showVoiceInputDialog, setShowVoiceInputDialog] = useState(false);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [transcribedText, setTranscribedText] = useState('');
  const [targetFieldForVoice, setTargetFieldForVoice] = useState(''); // 'photoDescription' or 'logEntry'

  // Simulate loading log entries when selectedApartment changes
  // In a real application, this would fetch data from a backend based on selectedProject and selectedApartment
  useEffect(() => {
    if (selectedApartment) {
      // Dummy data for demonstration. Replace with actual API call.
      const dummyLogs = [
        { id: 'log1', text: 'ביקורת קונסטרוקציה עברה בהצלחה.', timestamp: '2023-10-26 10:00' },
        { id: 'log2', text: 'התחלה של עבודות גמר בקומת כניסה.', timestamp: '2023-10-25 14:30' },
      ].filter(log => log.apartmentId === selectedApartment); // Filter for specific apartment if you make dummy logs more complex
      setSiteLogEntries(dummyLogs);
    } else {
      setSiteLogEntries([]); // Clear logs if no apartment is selected
    }
  }, [selectedApartment]);


  // מצא את הדירות של הפרויקט הנבחר
  const selectedProjectApartments = projects.find(p => p.id === selectedProject)?.apartments || [];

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
      alert("לא הצלחנו לגשת למצלמה. אנא ודא שיש הרשאות מתאימות.");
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

  const handleSavePhoto = async () => {
    if (!capturedImage || !selectedProject || !selectedApartment) {
      alert("נא לבחור פרויקט, דירה ולצלם תמונה");
      return;
    }

    // כאן יתבצע השמירה בפועל - לדוגמה:
    console.log("שומר תמונה:", {
      projectId: selectedProject,
      apartmentId: selectedApartment,
      description: photoDescription,
      imageUrl: capturedImage
    });

    // ניקוי הטופס
    setCapturedImage(null);
    setPhotoDescription('');
    setShowCamera(false);
  };

  const handleAddLogEntry = () => {
    if (!logEntry.trim() || !selectedProject || !selectedApartment) {
      alert("נא לבחור פרויקט, דירה ולהזין טקסט ליומן");
      return;
    }
    const newEntry = {
      id: Date.now().toString(), // Simple unique ID
      text: logEntry.trim(),
      timestamp: new Date().toLocaleString(),
      projectId: selectedProject,
      apartmentId: selectedApartment,
    };
    setSiteLogEntries(prevEntries => [...prevEntries, newEntry]);
    console.log("הוספת כניסה ליומן:", newEntry);
    setLogEntry(''); // Clear input
  };

  // --- Voice Transcription Functions ---
  const startVoiceRecording = () => {
    // This is a placeholder for actual Web Speech API recognition.
    // A real implementation would involve SpeechRecognition API.
    setIsRecordingVoice(true);
    setTranscribedText('...האזנה');
    console.log("מתחיל הקלטה קולית...");

    // Simulate transcription after a delay
    setTimeout(() => {
      const simulatedText = "העבודה מתקדמת לפי לוח הזמנים, אין חריגות.";
      setTranscribedText(simulatedText);
      setIsRecordingVoice(false);
      console.log("הקלטה קולית הסתיימה.");
    }, 3000); // Simulate 3 seconds of recording
  };

  const stopVoiceRecording = () => {
    // This is a placeholder for stopping actual Web Speech API recognition.
    setIsRecordingVoice(false);
    console.log("מפסיק הקלטה קולית.");
  };

  const openVoiceInputDialog = (target) => {
    setTargetFieldForVoice(target);
    setTranscribedText(''); // Clear previous transcription
    setShowVoiceInputDialog(true);
  };

  const handleApplyTranscribedText = () => {
    if (targetFieldForVoice === 'photoDescription') {
      setPhotoDescription(transcribedText);
    } else if (targetFieldForVoice === 'logEntry') {
      setLogEntry(transcribedText);
    }
    setShowVoiceInputDialog(false);
    setTranscribedText('');
    setTargetFieldForVoice('');
  };
  // --- End Voice Transcription Functions ---


  useEffect(() => {
    return () => {
      stopCamera(); // ניקוי בעת יציאה מהקומפוננטה
    };
  }, []);

  return (
    <div className="min-h-[calc(100vh-120px)] p-6 bg-gray-50">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
            <Camera className="h-8 w-8 text-blue-500" />
            תיעוד ותמונות דירה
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
                <Select value={selectedProject} onValueChange={setSelectedProject}>
                  <SelectTrigger>
                    <SelectValue placeholder="בחר פרויקט" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map(project => (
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
                  <Label>בחר דירה</Label>
                  <Select 
                    value={selectedApartment} 
                    onValueChange={setSelectedApartment}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="בחר דירה" />
                    </SelectTrigger>
                    <SelectContent>
                      {selectedProjectApartments.map(apt => (
                        <SelectItem key={apt.id} value={apt.id}>
                          <div className="flex items-center gap-2">
                            <Home className="h-4 w-4" />
                            דירה {apt.number} - קומה {apt.floor}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {selectedApartment && !showCamera && !capturedImage && (
                <Button 
                  onClick={() => {
                    setShowCamera(true);
                    startCamera();
                  }}
                  className="w-full"
                >
                  <Camera className="ml-2 h-5 w-5" />
                  צלם תמונה חדשה
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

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
                    <Label htmlFor="photoDescriptionInput">תיאור התמונה</Label>
                    <div className="flex gap-2">
                      <Input
                        id="photoDescriptionInput"
                        value={photoDescription}
                        onChange={(e) => setPhotoDescription(e.target.value)}
                        placeholder="תאר את מה שצולם..."
                      />
                      <Button 
                        variant="outline" 
                        size="icon" 
                        onClick={() => openVoiceInputDialog('photoDescription')}
                        title="תמלול קולי"
                      >
                        <Mic className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="flex justify-end gap-3">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setCapturedImage(null);
                        setShowCamera(true);
                        startCamera();
                      }}
                    >
                      <Camera className="ml-2 h-4 w-4" />
                      צלם שוב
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

        {/* Site Log Section */}
        {selectedApartment && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ClipboardList className="h-6 w-6 text-blue-500" />
                יומן אתר
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="logEntryInput">הוסף כניסה חדשה ליומן</Label>
                  <div className="flex gap-2">
                    <Input
                      id="logEntryInput"
                      value={logEntry}
                      onChange={(e) => setLogEntry(e.target.value)}
                      placeholder="רשום פרטים חשובים..."
                    />
                    <Button 
                      variant="outline" 
                      size="icon" 
                      onClick={() => openVoiceInputDialog('logEntry')}
                      title="תמלול קולי"
                    >
                      <Mic className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <Button 
                  onClick={handleAddLogEntry} 
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  disabled={!logEntry.trim()}
                >
                  <Save className="ml-2 h-4 w-4" />
                  הוסף ליומן
                </Button>

                {siteLogEntries.length > 0 && (
                  <div className="space-y-3 pt-4 border-t mt-4">
                    <h3 className="text-lg font-semibold text-gray-700">כניסות קודמות:</h3>
                    {siteLogEntries.map((entry) => (
                      <div key={entry.id} className="p-3 bg-gray-100 rounded-md shadow-sm">
                        <p className="text-sm text-gray-800">{entry.text}</p>
                        <p className="text-xs text-gray-500 mt-1 text-right">{entry.timestamp}</p>
                      </div>
                    ))}
                  </div>
                )}
                {siteLogEntries.length === 0 && (
                  <p className="text-gray-500 text-center py-4">אין עדיין כניסות ליומן עבור דירה זו.</p>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Voice Input Dialog */}
        <Dialog open={showVoiceInputDialog} onOpenChange={setShowVoiceInputDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>תמלול קולי</DialogTitle>
              <DialogDescription>
                לחץ על כפתור המיקרופון כדי להתחיל להקליט.
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col items-center justify-center p-4">
              <Button
                variant={isRecordingVoice ? "destructive" : "default"}
                size="icon"
                className="w-16 h-16 rounded-full"
                onClick={isRecordingVoice ? stopVoiceRecording : startVoiceRecording}
                title={isRecordingVoice ? "הפסק הקלטה" : "התחל הקלטה"}
              >
                <Mic className="w-8 h-8" />
              </Button>
              <p className="mt-4 text-center text-lg font-medium">
                {isRecordingVoice ? "מקליט..." : (transcribedText || "מוכן להקלטה")}
              </p>
              {transcribedText && !isRecordingVoice && (
                <div className="mt-4 p-3 border rounded-md w-full bg-gray-50">
                  <p className="text-sm text-gray-700">
                    <span className="font-semibold">תמליל:</span> {transcribedText}
                  </p>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => {
                setShowVoiceInputDialog(false);
                setIsRecordingVoice(false); // Ensure recording stops if dialog closed
                setTranscribedText(''); // Clear text on cancel
              }}>
                ביטול
              </Button>
              <Button 
                onClick={handleApplyTranscribedText} 
                disabled={!transcribedText || isRecordingVoice}
              >
                החל
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </div>
    </div>
  );
}
