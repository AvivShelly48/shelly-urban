
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { SiteLogEntry } from '@/api/entities';
import { ConstructionSite } from '@/api/entities';
import { Apartment } from '@/api/entities';
import { Contractor } from '@/api/entities';
import { Agreement } from '@/api/entities'; // To fetch project-specific contractors
import { User } from '@/api/entities';
import { UploadFile, SendEmail } from '@/api/integrations'; // InvokeLLM removed

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from '@/components/ui/badge';
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toast } from "@/components/ui/use-toast";
import { Label } from "@/components/ui/label";
import { format } from "date-fns";
import { he } from "date-fns/locale";
import { Skeleton } from '@/components/ui/skeleton';
import {
  PlusCircle,
  ListOrdered,
  Search,
  Filter,
  CalendarIcon,
  Paperclip,
  Image as ImageIcon, 
  FileText,
  Trash2,
  Edit,
  HardHat,
  Home,
  UserSquare,
  Mic,
  StopCircle,
  Loader2,
  UploadCloud,
  X,
  Building,
  Users as UsersIcon,
  ShieldCheck as ShieldCheckIcon,
  Mail as MailIcon,
  UserCheck as UserCheckIcon,
  MailOpen,
  Briefcase,
  Building2 as ShellyBuilding2Icon, // Aliased to avoid conflict if 'Building2' is used elsewhere from a different context
  Wand2, // Keeping Wand2 for potential future AI features
  PlayCircle,
  Download
} from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const workTypeOptions = [
  "עבודות הכנה והריסה", "עבודות עפר", "עבודות בטון", "עבודות בנייה", "עבודות איטום",
  "עבודות בידוד תרמי", "עבודות גמר - טיח", "עבודות ריצוף וחיפוי", "עבודות צבע",
  "עבודות נגרות", "עבודות מסגרות", "עבודות זכוכית", "עבודות אינסטלציה",
  "עבודות חשמל", "עבודות מיזוג אוויר", "עבודות מעליות", "עבודות פיתוח",
  "עבודות תשתית", "עבודות מיוחדות", "ציוד וכלי עבודה", "בדיקות ומדידות", "בטיחות", "אחר"
];

const attachmentCategoryOptions = [
  "תמונה מהשטח", "מסמך טכני", "דוח יומי", "תעודת משלוח", "אישור בטיחות", "אחר"
];

const entryCategoryOptions = [
  "התקדמות עבודה", "בטיחות", "איכות", "ליקוי", "ליקוי חוזר", "אספקה", "תיאום", "אחר"
];

// NEW: Icons and Colors for Entry Categories
const entryCategoryIcons = {
  "התקדמות עבודה": ListOrdered,
  "בטיחות": ShieldCheckIcon,
  "איכות": UserCheckIcon,
  "ליקוי": MailIcon,
  "ליקוי חוזר": MailOpen,
  "אספקה": HardHat,
  "תיאום": UsersIcon,
  "אחר": Paperclip,
};

const entryCategoryColors = {
  "התקדמות עבודה": "border-blue-300 text-blue-700 bg-blue-50",
  "בטיחות": "border-green-300 text-green-700 bg-green-50",
  "איכות": "border-purple-300 text-purple-700 bg-purple-50",
  "ליקוי": "border-red-300 text-red-700 bg-red-50",
  "ליקוי חוזר": "border-red-500 text-red-900 bg-red-100",
  "אספקה": "border-yellow-300 text-yellow-700 bg-yellow-50",
  "תיאום": "border-indigo-300 text-indigo-700 bg-indigo-50",
  "אחר": "border-gray-300 text-gray-700 bg-gray-50",
};


function SiteJournalPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentUser, setCurrentUser] = useState(null);
  const [currentProjectId, setCurrentProjectId] = useState(null);
  const [currentProjectName, setCurrentProjectName] = useState('');

  const [projects, setProjects] = useState([]);
  const [logEntries, setLogEntries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddEntryDialog, setShowAddEntryDialog] = useState(false);

  // Initial state for new entry, using useMemo to prevent unnecessary re-creations
  const initialNewEntryState = useMemo(() => ({
    entry_date: new Date(),
    title: '',
    description: '',
    entry_category: entryCategoryOptions[0],
    apartment_id: '', // Can be 'public_area'
    apartment_display_name: '',
    contractor_id: '',
    contractor_name: '',
    work_type: '',
    tags: [],
    attachments: [], // Stored attachments from the saved entry
    audio_recording_url: '',
    transcription_status: 'לא רלוונטי', // Still useful for general audio file status
  }), []);

  const [newEntry, setNewEntry] = useState(initialNewEntryState);
  const [tagInput, setTagInput] = useState('');
  const [apartmentsInProject, setApartmentsInProject] = useState([]);
  const [contractorsForProject, setContractorsForProject] = useState([]);

  const [pendingAttachments, setPendingAttachments] = useState([]);
  const fileInputRef = useRef(null);

  const [recordedAudioUrl, setRecordedAudioUrl] = useState(''); // For local preview of recorded audio
  const [isUploadingAudio, setIsUploadingAudio] = useState(false);

  // Enhanced notification recipients state
  const [notificationRecipients, setNotificationRecipients] = useState({
    selected_contractors: [],
    selected_users: [],
    system_admins: false,
  });

  // State for available recipients for selection
  const [availableContractorsForNotification, setAvailableContractorsForNotification] = useState([]);
  const [availableUsersForNotification, setAvailableUsersForNotification] = useState([]);

  // Filters - Consolidated into a single state object
  const [filters, setFilters] = useState({
    dateRange: { from: null, to: null },
    searchTerm: '',
    apartment: 'all',
    contractor: 'all',
    workType: 'all',
    entryCategory: 'all',
  });

  // Audio Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [audioChunks, setAudioChunks] = useState([]);
  const mediaRecorderRef = useRef(null);

  const [isSubmittingEntry, setIsSubmittingEntry] = useState(false);
  const [error, setError] = useState(null);

  const userRoleTranslations = {
    'מנהל_פרויקטים': 'מנהל פרויקט',
    'אדריכל_רישוי': 'אדריכל רישוי',
    'מנהל_עבודה': 'מנהל עבודה',
    'שינויי_דיירים': 'שינויי דיירים',
    'מנהל_מערכת': 'מנהל מערכת',
    'מכירות': 'איש מכירות',
    // Add other roles as needed
  };

  useEffect(() => {
    const initializePage = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const user = await User.me();
        setCurrentUser(user);

        const allProjects = await ConstructionSite.list();
        setProjects(allProjects || []);

        const urlParams = new URLSearchParams(location.search);
        let projectIdFromUrl = urlParams.get('projectId');

        // If no project in URL, or not found, try to select the first one.
        if (!projectIdFromUrl && allProjects.length > 0) {
            projectIdFromUrl = allProjects[0].id;
            // Update URL to reflect the selected project, but replace state to avoid history clutter
            navigate(`${location.pathname}?projectId=${projectIdFromUrl}`, { replace: true });
        }
        
        if (!projectIdFromUrl) {
          toast({ title: "שגיאה", description: "מזהה פרויקט חסר. בחר פרויקט מהרשימה.", variant: "destructive" });
          setIsLoading(false);
          return;
        }

        setCurrentProjectId(projectIdFromUrl);
        setNewEntry(prev => ({ ...prev, project_id: projectIdFromUrl }));

        const project = allProjects.find(p => p.id === projectIdFromUrl);
        if (project) {
          setCurrentProjectName(project.name);
        } else {
          toast({ title: "שגיאה", description: `פרויקט עם מזהה ${projectIdFromUrl} לא נמצא.`, variant: "destructive" });
          navigate(createPageUrl('Projects'));
          return;
        }

        // Fetch ALL users with relevant roles for notifications
        const allUsers = await User.list().catch(() => []);
        const relevantUserRoles = ['מנהל_פרויקטים', 'אדריכל_רישוי', 'מנהל_עבודה', 'שינויי_דיירים', 'מנהל_מערכת'];
        
        const relevantUsersForNotifications = allUsers.filter(u => 
          relevantUserRoles.includes(u.role_type) || 
          (u.assigned_projects && u.assigned_projects.some(p => p.id === projectIdFromUrl))
        );
        setAvailableUsersForNotification(relevantUsersForNotifications);

        await fetchLogEntries(projectIdFromUrl);
        await fetchProjectRelatedData(projectIdFromUrl);

      } catch (err) {
        console.error("Error initializing page:", err);
        setError("שגיאה בטעינת נתוני יומן: " + err.message);
        toast({ title: "שגיאה בטעינת הדף", description: err.message, variant: "destructive" });
      } finally {
        setIsLoading(false);
      }
    };
    initializePage();
  }, [location.search, navigate, initialNewEntryState]);

  const fetchLogEntries = async (projectId) => {
    if (!projectId) return;
    try {
      const entries = await SiteLogEntry.filter({ project_id: projectId }, '-entry_date');
      setLogEntries(entries);
    } catch (error) {
      console.error("Error fetching log entries:", error);
      toast({ title: "שגיאה בטעינת רשומות יומן", description: error.message, variant: "destructive" });
    }
  };

  const fetchProjectRelatedData = async (projectId) => {
    if (!projectId) return;
    try {
      const apartments = await Apartment.filter({ project_id: projectId });
      setApartmentsInProject(apartments);

      const projectAgreements = await Agreement.filter({ project_site_id: projectId });
      const contractorIdsInProject = [...new Set(projectAgreements.map(ag => ag.contractor_id))];

      let allProjectContractors = [];
      if (contractorIdsInProject.length > 0) {
        const relevantContractors = await Promise.all(
          contractorIdsInProject.map(id => Contractor.get(id).catch(() => null))
        );
        allProjectContractors = relevantContractors.filter(Boolean);
      }
      setContractorsForProject(allProjectContractors);
      setAvailableContractorsForNotification(allProjectContractors);

    } catch (error) {
      console.error("Error fetching project related data:", error);
      toast({ title: "שגיאה בטעינת נתוני פרויקט נלווים", description: error.message, variant: "destructive" });
    }
  };

  // NEW: Handler for project selection dropdown
  const handleProjectChange = (projectId) => {
    const currentParams = new URLSearchParams(location.search);
    currentParams.set('projectId', projectId);
    navigate(`${location.pathname}?${currentParams.toString()}`);
  };

  // Consolidated handler for all newEntry changes
  const handleNewEntryChange = (field, value) => {
    setNewEntry(prev => ({ ...prev, [field]: value }));
    if (field === 'apartment_id') {
        if (value === 'public_area') {
            setNewEntry(prev => ({ ...prev, apartment_display_name: 'שטח ציבורי / כללי' }));
        } else if (value) {
            const selectedApt = apartmentsInProject.find(apt => apt.id === value);
            setNewEntry(prev => ({ ...prev, apartment_display_name: selectedApt ? `בניין ${selectedApt.building_number}, קומה ${selectedApt.floor}, דירה ${selectedApt.apartment_number}` : '' }));
        } else {
             setNewEntry(prev => ({ ...prev, apartment_display_name: '' }));
        }
    }
    if (field === 'contractor_id' && value) {
        const selectedCont = contractorsForProject.find(c => c.id === value);
        setNewEntry(prev => ({ ...prev, contractor_name: selectedCont ? selectedCont.company_name : '' }));
        if ((newEntry.entry_category === "ליקוי" || newEntry.entry_category === "ליקוי חוזר") &&
            !notificationRecipients.selected_contractors.includes(value)) {
          handleContractorNotificationToggle(value, true);
        }
    } else if (field === 'contractor_id' && !value) {
        setNewEntry(prev => ({ ...prev, contractor_name: ''}));
        setNotificationRecipients(prev => ({
          ...prev,
          selected_contractors: prev.selected_contractors.filter(id => id !== value)
        }));
    }
    if (field === 'entry_category') {
        // Removed the conditional reset of notification recipients here as they can now be set for any category.
        // The email sending logic will still respect the category for sending emails.
    }
  };

  // Enhanced notification handlers - KEEP EXISTING
  const handleContractorNotificationToggle = (contractorId, checked) => {
    setNotificationRecipients(prev => ({
      ...prev,
      selected_contractors: checked
        ? [...new Set([...prev.selected_contractors, contractorId])]
        : prev.selected_contractors.filter(id => id !== contractorId)
    }));
  };

  const handleUserNotificationToggle = (userId, checked) => {
    setNotificationRecipients(prev => ({
      ...prev,
      selected_users: checked
        ? [...new Set([...prev.selected_users, userId])]
        : prev.selected_users.filter(id => id !== userId)
    }));
  };

  const handleSystemAdminsToggle = (checked) => {
    setNotificationRecipients(prev => ({
      ...prev,
      system_admins: checked
    }));
  };

  const handleAddTag = () => {
    if (tagInput && !newEntry.tags.includes(tagInput)) {
      setNewEntry(prev => ({ ...prev, tags: [...prev.tags, tagInput] }));
    }
    setTagInput('');
  };

  const handleRemoveTag = (tagToRemove) => {
    setNewEntry(prev => ({ ...prev, tags: prev.tags.filter(tag => tag !== tagToRemove) }));
  };

  // NEW: Attachment selection for pending uploads
  const handleAttachmentSelection = (event) => {
    const files = Array.from(event.target.files);
    const newFiles = files.map(file => ({
      file,
      category: attachmentCategoryOptions[0], // Default category
      id: crypto.randomUUID() // Temporary ID for list key
    }));
    setPendingAttachments(prev => [...prev, ...newFiles]);
    event.target.value = null; // Reset file input
  };

  // NEW: Change category for a pending attachment
  const handlePendingAttachmentCategoryChange = (fileId, category) => {
    setPendingAttachments(prev => prev.map(f => f.id === fileId ? {...f, category} : f));
  };

  // NEW: Remove a pending attachment
  const removePendingAttachment = (fileId) => {
    setPendingAttachments(prev => prev.filter(f => f.id !== fileId));
  };

  // Audio recording logic for general audio attachment
  const startRecording = async () => {
    if (isRecording) {
        toast({ title: "שגיאה", description: "הקלטה אחרת כבר פעילה.", variant: "warning" });
        return;
    }
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: 'audio/webm' });
        setAudioChunks([]);
        setRecordedAudioUrl('');
        setNewEntry(prev => ({ ...prev, audio_recording_url: '', transcription_status: 'לא רלוונטי' })); // Reset transcription status

        mediaRecorderRef.current.ondataavailable = (event) => {
          setAudioChunks(prev => [...prev, event.data]);
        };

        mediaRecorderRef.current.onstop = async () => {
            const audioBlob = new Blob(audioChunks, { type: mediaRecorderRef.current.mimeType || 'audio/webm' });
            const localAudioUrl = URL.createObjectURL(audioBlob);
            setRecordedAudioUrl(localAudioUrl); // For local preview
            setAudioChunks([]); // Clear chunks

            stream.getTracks().forEach(track => track.stop()); // Stop mic access

            if (audioBlob.size > 0) {
                setIsUploadingAudio(true);
                // Update transcription status for the audio file attachment
                setNewEntry(prev => ({...prev, transcription_status: 'ממתין להעלאה'}));
                try {
                    const audioFile = new File([audioBlob], `journal-audio-${Date.now()}.webm`, { type: 'audio/webm' });
                    const { file_url } = await UploadFile({ file: audioFile });
                    setNewEntry(prev => ({...prev, audio_recording_url: file_url, transcription_status: 'הועלה - ממתין לתמלול ידני'})); // User can manually transcribe or future feature
                    toast({ title: "הקלטה הועלתה", description: "קובץ השמע צורף לרשומה." });
                } catch (error) {
                    console.error("Error during audio file upload:", error);
                    toast({ title: "שגיאת העלאת שמע", description: error.message, variant: "destructive" });
                    setNewEntry(prev => ({...prev, transcription_status: 'העלאה נכשלה'}));
                } finally {
                    setIsUploadingAudio(false);
                    setIsRecording(false); // Ensure this is reset
                }
            } else {
                toast({ title: "הקלטה ריקה", description: "לא נקלט אודיו.", variant: "warning" });
                setIsRecording(false); // Ensure this is reset
            }
        };
        mediaRecorderRef.current.start();
        setIsRecording(true);
        toast({ title: "ההקלטה החלה", description: "לחץ על עצור בסיום." });
      } catch (err) {
        console.error("Error accessing microphone:", err);
        toast({ title: "שגיאת מיקרופון", description: "לא ניתן לגשת למיקרופון. בדוק הרשאות.", variant: "destructive" });
      }
    } else {
      toast({ title: "תכונה לא נתמכת", description: "הקלטת אודיו אינה נתמכת בדפדפן זה.", variant: "warning" });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
      // Toast for processing is now handled inside onstop
    } else if (isRecording) { // If somehow recorder is null but isRecording is true
        setIsRecording(false);
        toast({ title: "הקלטה הופסקה", description: "לא זוהה מקליט פעיל.", variant: "warning"});
    }
  };


  const handleSaveEntry = async () => {
    if (!newEntry.description.trim() && !newEntry.audio_recording_url && pendingAttachments.length === 0) {
      toast({ title: "שגיאה", description: "תיאור הרשומה, הקלטה קולית או קובץ מצורף הם שדות חובה.", variant: "destructive" });
      return;
    }
    if (!newEntry.entry_category) {
         toast({ title: "שגיאה", description: "קטגוריית רשומה היא שדה חובה.", variant: "destructive" });
      return;
    }

    setIsSubmittingEntry(true);
    const uploadedAttachments = [];

    try {
      // Upload pending attachments
      for (const attachmentFile of pendingAttachments) {
        const { file_url } = await UploadFile({ file: attachmentFile.file });
        uploadedAttachments.push({
          file_url,
          file_name: attachmentFile.file.name,
          file_type: attachmentFile.file.type,
          attachment_category: attachmentFile.category
        });
      }

      const entryToSave = {
        ...newEntry,
        attachments: uploadedAttachments,
        project_id: currentProjectId,
        created_by_user_name: currentUser?.full_name || "לא ידוע",
        entry_date: newEntry.entry_date.toISOString(),
        apartment_id: newEntry.apartment_id === 'public_area' ? null : newEntry.apartment_id,
      };

      await SiteLogEntry.create(entryToSave);
      toast({ title: "הצלחה", description: "רשומת יומן נשמרה בהצלחה!" });


      // --- Enhanced Email Notification Logic ---
      // This condition remains, so emails are only sent for "defect" categories, even if options are shown for all.
      if ((entryToSave.entry_category === "ליקוי" || entryToSave.entry_category === "ליקוי חוזר")) {
        const recipientsData = [];

        // 1. Selected Contractors
        for (const contractorId of notificationRecipients.selected_contractors) {
          try {
            const contractor = await Contractor.get(contractorId);
            if (contractor && contractor.email) {
              recipientsData.push({
                email: contractor.email,
                name: contractor.contact_person || contractor.company_name,
                type: 'קבלן',
                company: contractor.company_name
              });
            }
          } catch (error) {
            console.error(`Error fetching contractor ${contractorId} for notification:`, error);
          }
        }

        // 2. Selected Users (Project Managers, Architects, etc.)
        for (const userId of notificationRecipients.selected_users) {
          try {
            const user = await User.get(userId);
            if (user && user.email) {
              const roleDisplayName = userRoleTranslations[user.role_type] || user.role_type || 'משתמש';

              recipientsData.push({
                email: user.email,
                name: user.full_name,
                type: roleDisplayName
              });
            }
          } catch (error) {
            console.error(`Error fetching user ${userId} for notification:`, error);
          }
        }

        // 3. System Admins
        if (notificationRecipients.system_admins) {
          try {
            const admins = await User.filter({ role_type: 'מנהל_מערכת' });
            admins.forEach(admin => {
              if (admin.email) {
                recipientsData.push({
                  email: admin.email,
                  name: admin.full_name,
                  type: 'מנהל מערכת'
                });
              }
            });
          } catch (error) {
            console.error('Error fetching system admins for notification:', error);
          }
        }

        const uniqueRecipients = Array.from(new Map(recipientsData.map(item => [item.email, item])).values());

        if (uniqueRecipients.length > 0) {
          const mailSubject = `התראת ליקוי חדש בפרויקט: ${currentProjectName}`;
          let mailBodyBase = `
            <p>זוהה ליקוי חדש הדורש תשומת לב בפרויקט: <strong>${currentProjectName}</strong>.</p>
            <ul>
              <li><strong>מיקום הליקוי:</strong> ${entryToSave.apartment_display_name || 'לא צוין מיקום ספציפי'}</li>
              <li><strong>קטגוריה:</strong> ${entryToSave.entry_category}</li>
              <li><strong>תיאור הליקוי:</strong><pre style="white-space: pre-wrap; font-family: inherit;">${entryToSave.description}</pre></li>
              <li><strong>תאריך דיווח:</strong> ${format(new Date(entryToSave.entry_date), "dd/MM/yyyy HH:mm", {locale: he})}</li>
              <li><strong>דווח על ידי:</strong> ${entryToSave.created_by_user_name}</li>
              ${entryToSave.contractor_name ? `<li><strong>קבלן ראשי משויך לליקוי:</strong> ${entryToSave.contractor_name}</li>` : ''}
            </ul>
          `;
          if (uploadedAttachments.length > 0) {
              mailBodyBase += "<p><strong>קבצים מצורפים:</strong></p><ul>";
              uploadedAttachments.forEach(att => {
                  mailBodyBase += `<li><a href="${att.file_url}" target="_blank" rel="noopener noreferrer">${att.file_name}</a> (${att.attachment_category})</li>`;
              });
              mailBodyBase += "</ul>";
          }
          if (entryToSave.audio_recording_url) {
              mailBodyBase += `<p><strong>הקלטת שמע:</strong> <a href="${entryToSave.audio_recording_url}" target="_blank" rel="noopener noreferrer">האזן להקלטה</a></p>`;
          }
          mailBodyBase += `<p>ניתן לצפות בפרטי הליקוי במערכת.</p>
                           <p>בברכה,<br/>צוות פרויקט ${currentProjectName}</p>`;

          let emailsSentCount = 0;
          for (const recipient of uniqueRecipients) {
            try {
              const personalizedGreeting = `<p>שלום ${recipient.name},</p>`;
              await SendEmail({
                to: recipient.email,
                subject: mailSubject,
                body: personalizedGreeting + mailBodyBase,
              });
              emailsSentCount++;
            } catch (emailError) {
              console.error(`Error sending defect notification email to ${recipient.email}:`, emailError);
              toast({ title: "שגיאה בשליחת התראה", description: `לא הצלחנו לשלוח מייל התראה ל ${recipient.email}. ${emailError.message}`, variant: "destructive" });
            }
          }
          if (emailsSentCount > 0) {
            toast({ title: "התראות נשלחו", description: `${emailsSentCount} מיילים על הליקוי נשלחו בהצלחה.` });
          }
        } else {
            toast({ title: "אין נמענים", description: "לא נבחרו נמענים להתראת הליקוי, לכן לא נשלחו מיילים.", variant: "info" });
        }
      }

      setShowAddEntryDialog(false);
      resetNewEntryForm();
      await fetchLogEntries(currentProjectId);

    } catch (error) {
      console.error("Error saving log entry:", error);
      setError("שגיאה בשמירת הרשומה: " + error.message);
      toast({ title: "שגיאה בשמירת הרשומה", description: error.message, variant: "destructive" });
    } finally {
      setIsSubmittingEntry(false);
      setPendingAttachments([]);
      setRecordedAudioUrl('');
      setIsUploadingAudio(false);
    }
  };

  const resetNewEntryForm = () => {
    setNewEntry({
      ...initialNewEntryState,
      project_id: currentProjectId,
    });
    setTagInput('');
    setPendingAttachments([]);
    setRecordedAudioUrl('');
    setIsUploadingAudio(false);
    if (isRecording) { // If a recording is still active, stop it
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop();
        }
        setIsRecording(false); // Ensure flag is reset
    }
    setNotificationRecipients({
        selected_contractors: [],
        selected_users: [],
        system_admins: false,
    });
  };

  // Memoized filtering and sorting logic
  const filteredAndSortedEntries = useMemo(() => {
    let items = [...logEntries];

    // Apply search filter
    if (filters.searchTerm) {
      items = items.filter(entry =>
        entry.title?.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        entry.description.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        entry.tags?.some(tag => tag.toLowerCase().includes(filters.searchTerm.toLowerCase()))
      );
    }

    // Apply date filter
    if (filters.dateRange.from) {
      items = items.filter(entry => new Date(entry.entry_date) >= filters.dateRange.from);
    }
    if (filters.dateRange.to) {
      const endOfDay = new Date(filters.dateRange.to);
      endOfDay.setHours(23, 59, 59, 999);
      items = items.filter(entry => new Date(entry.entry_date) <= endOfDay);
    }

    // Apply entry category filter
    if (filters.entryCategory !== 'all') {
      items = items.filter(entry => entry.entry_category === filters.entryCategory);
    }

    // Apply apartment filter
    if (filters.apartment !== 'all') {
        if (filters.apartment === 'public_area') {
            items = items.filter(entry => entry.apartment_id === null || entry.apartment_display_name === 'שטח ציבורי / כללי');
        } else {
            items = items.filter(entry => entry.apartment_id === filters.apartment);
        }
    }

    // Apply contractor filter
    if (filters.contractor !== 'all') {
      items = items.filter(entry => entry.contractor_id === filters.contractor);
    }

    // Apply work type filter
    if (filters.workType !== 'all') {
      items = items.filter(entry => entry.work_type === filters.workType);
    }
    
    // Sort by entry_date descending (newest first)
    items.sort((a, b) => {
        const dateA = new Date(a.entry_date);
        const dateB = new Date(b.entry_date);
        return dateB.getTime() - dateA.getTime();
    });

    return items;
  }, [logEntries, filters]);

  // Render function for each log entry card
  const renderEntryCard = (entry) => (
    <Card key={entry.id} className="shadow-sm hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              {entryCategoryIcons[entry.entry_category] ? React.createElement(entryCategoryIcons[entry.entry_category], { className: "h-5 w-5 text-gray-500" }) : <ListOrdered className="h-5 w-5 text-gray-500" />}
              {entry.title || (entry.entry_category ? `${entry.entry_category} מיום ${format(new Date(entry.entry_date), "dd/MM/yyyy", {locale: he})}` : `רשומה מיום ${format(new Date(entry.entry_date), "dd/MM/yyyy", {locale: he})}`)}
            </CardTitle>
            <CardDescription className="text-xs text-gray-500">
              נוצר ב: {format(new Date(entry.entry_date), "dd/MM/yyyy HH:mm", {locale: he})} | על ידי: {entry.created_by_user_name}
            </CardDescription>
          </div>
          <Badge variant="outline" className={`text-xs ${entryCategoryColors[entry.entry_category] || 'border-gray-300 text-gray-700'}`}>
            {entry.entry_category}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-gray-700 whitespace-pre-wrap mb-3">{entry.description}</p>

        {(entry.apartment_display_name || entry.contractor_name || entry.work_type) && (
            <div className="mb-3 flex flex-wrap gap-2 text-xs">
                {entry.apartment_display_name && (
                  entry.apartment_display_name === 'שטח ציבורי / כללי' ?
                  <Badge variant="outline" className="bg-blue-50 border-blue-200 text-blue-700"><Building className="h-3 w-3 ml-1"/>{entry.apartment_display_name}</Badge> :
                  <Badge variant="outline" className="bg-blue-50 border-blue-200 text-blue-700"><Home className="h-3 w-3 ml-1"/>{entry.apartment_display_name}</Badge>
                )}
                {entry.contractor_name && <Badge variant="outline" className="bg-purple-50 border-purple-200 text-purple-700"><UserSquare className="h-3 w-3 ml-1"/>{entry.contractor_name}</Badge>}
                {entry.work_type && <Badge variant="outline" className="bg-orange-50 border-orange-200 text-orange-700"><HardHat className="h-3 w-3 ml-1"/>{entry.work_type}</Badge>}
            </div>
        )}

        {entry.tags && entry.tags.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-1">
            {entry.tags.map(tag => <Badge key={tag} variant="secondary">{tag}</Badge>)}
          </div>
        )}

        {entry.attachments && entry.attachments.length > 0 && (
          <div className="mt-3">
            <h4 className="text-sm font-medium text-gray-600 mb-1">קבצים מצורפים:</h4>
            <div className="flex flex-wrap gap-2">
              {entry.attachments.map((att, idx) => (
                <a
                    key={idx}
                    href={att.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline text-xs p-2 bg-gray-50 rounded-md border hover:bg-gray-100 flex items-center"
                >
                  {att.file_type?.startsWith('image/') ? <ImageIcon className="h-4 w-4 ml-1 text-green-600"/> : <FileText className="h-4 w-4 ml-1 text-indigo-600"/>}
                  {att.file_name} <span className="text-gray-400 mr-1">({att.attachment_category})</span>
                </a>
              ))}
            </div>
          </div>
        )}
        {entry.audio_recording_url && (
            <div className="mt-3">
                <h4 className="text-sm font-medium text-gray-600 mb-1">הקלטת שמע:</h4>
                <audio controls src={entry.audio_recording_url} className="w-full h-10">
                    Your browser does not support the audio element.
                </audio>
                {entry.transcription_status && entry.transcription_status !== 'לא רלוונטי' && (
                    <p className="text-xs text-gray-500 mr-2">(סטטוס תמלול: {entry.transcription_status})</p>
                )}
            </div>
        )}
      </CardContent>
      <CardFooter className="text-xs border-t pt-3 justify-end">
      </CardFooter>
    </Card>
  );


  if (isLoading && !currentProjectId) {
    return (
        <div className="flex items-center justify-center h-screen bg-gray-100" dir="rtl">
            <Loader2 className="h-12 w-12 animate-spin text-blue-500" />
            <p className="ml-4 text-gray-600">טוען נתוני יומן אתר...</p>
        </div>
    );
  }


  return (
    <div className="min-h-[calc(100vh-120px)] p-4 md:p-6 bg-gray-100" dir="rtl">
      <header className="mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div className="flex items-center gap-3">
                <ListOrdered className="h-8 w-8 text-blue-600" />
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
                        יומן אתר {currentProjectName ? `- ${currentProjectName}` : projects.length > 0 ? '- בחר פרויקט' : ''}
                    </h1>
                    <p className="text-gray-500 text-sm">תיעוד ומעקב אחר התקדמות העבודה בפרויקטים.</p>
                </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
                {projects.length > 0 && (
                    <Select value={currentProjectId || ''} onValueChange={handleProjectChange}>
                        <SelectTrigger className="w-full sm:w-[200px] bg-white">
                            <SelectValue placeholder="בחר פרויקט" />
                        </SelectTrigger>
                        <SelectContent>
                            {projects.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                        </SelectContent>
                    </Select>
                )}
                <Button onClick={() => { resetNewEntryForm(); setShowAddEntryDialog(true); }} disabled={!currentProjectId || isSubmittingEntry}>
                    <PlusCircle className="ml-2 h-5 w-5" />
                    הוסף רשומת יומן
                </Button>
                 <Link to={`${createPageUrl('SiteManagement')}?projectId=${currentProjectId}`}>
                    <Button variant="outline">חזרה לניהול אתר</Button>
                </Link>
            </div>
        </div>
      </header>

      {/* Filters Section */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg flex items-center"><Filter className="ml-2 h-5 w-5 text-gray-600" />סינון רשומות</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-full justify-start text-left font-normal">
                <CalendarIcon className="ml-2 h-4 w-4" />
                {filters.dateRange.from ?
                    (filters.dateRange.to ? `${format(filters.dateRange.from, "dd/MM/yy", {locale:he})} - ${format(filters.dateRange.to, "dd/MM/yy", {locale:he})}` : format(filters.dateRange.from, "PPP", {locale:he}))
                    : "בחר טווח תאריכים"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="range"
                selected={filters.dateRange}
                onSelect={(range) => setFilters(prev => ({ ...prev, dateRange: range || {from:null, to:null} }))}
                locale={he}
                numberOfMonths={2}
              />
            </PopoverContent>
          </Popover>
          <Input
            placeholder="חיפוש חופשי..."
            value={filters.searchTerm}
            onChange={(e) => setFilters(prev => ({ ...prev, searchTerm: e.target.value }))}
            className="[&_input]:placeholder:text-right"
          />
          <Select value={filters.entryCategory} onValueChange={(val) => setFilters(prev => ({ ...prev, entryCategory: val }))}>
            <SelectTrigger><SelectValue placeholder="סינון לפי קטגוריה" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">כל הקטגוריות</SelectItem>
              {entryCategoryOptions.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filters.apartment} onValueChange={(val) => setFilters(prev => ({ ...prev, apartment: val }))}>
            <SelectTrigger><SelectValue placeholder="סינון לפי דירה/שטח" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">כל הדירות והשטחים</SelectItem>
              <SelectItem value="public_area">
                <div className="flex items-center">
                  <Building className="ml-2 h-4 w-4 text-gray-500" /> שטח ציבורי / כללי
                </div>
              </SelectItem>
              {apartmentsInProject.map(apt => (
                <SelectItem key={apt.id} value={apt.id}>
                  בניין {apt.building_number}, קומה {apt.floor}, דירה {apt.apartment_number}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filters.contractor} onValueChange={(val) => setFilters(prev => ({ ...prev, contractor: val }))}>
            <SelectTrigger><SelectValue placeholder="סינון לפי קבלן" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">כל הקבלנים</SelectItem>
              {contractorsForProject.map(con => (
                <SelectItem key={con.id} value={con.id}>{con.company_name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filters.workType} onValueChange={(val) => setFilters(prev => ({ ...prev, workType: val }))}>
            <SelectTrigger><SelectValue placeholder="סינון לפי סוג עבודה" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">כל סוגי העבודות</SelectItem>
              {workTypeOptions.map(wt => <SelectItem key={wt} value={wt}>{wt}</SelectItem>)}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Log Entries Display */}
      <div className="space-y-4">
        {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-48 w-full rounded-lg" />)}
            </div>
        ) : (!currentProjectId) ? (
             <Card className="text-center py-10">
                <CardContent>
                    <ShellyBuilding2Icon className="h-12 w-12 text-gray-400 mx-auto mb-4"/>
                    <p className="text-lg text-gray-600">יש לבחור פרויקט כדי להציג את יומן האתר.</p>
                </CardContent>
            </Card>
        ) : filteredAndSortedEntries.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <ListOrdered className="h-16 w-16 mx-auto text-gray-300 mb-4" />
              <h3 className="text-xl font-semibold text-gray-700">לא נמצאו רשומות יומן</h3>
              <p className="text-gray-500">נסה לשנות את הסינון או להוסיף רשומה חדשה.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAndSortedEntries.map(renderEntryCard)}
          </div>
        )}
      </div>

      {/* Add/Edit Entry Dialog */}
      <Dialog open={showAddEntryDialog} onOpenChange={(isOpen) => {
          setShowAddEntryDialog(isOpen);
          if (!isOpen) resetNewEntryForm();
      }}>
        <DialogContent className="bg-slate-50 text-slate-950 p-6 fixed left-[50%] top-[50%] z-50 grid max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg sm:max-w-xl md:max-w-2xl lg:max-w-3xl w-[95vw]">
          <DialogHeader>
            <DialogTitle className="text-xl text-center sm:text-right">הוספת רשומת יומן חדשה</DialogTitle>
            <DialogDescription className="text-center sm:text-right">
              מלא את פרטי הרשומה לתיעוד ההתקדמות באתר, או נסה את עוזר ה-AI.
            </DialogDescription>
          </DialogHeader>
          
          {/* Button for AI Assistant Placeholder */}
          <Button 
            variant="outline" 
            className="w-full flex items-center justify-center gap-2 border-blue-500 text-blue-600 hover:bg-blue-50 hover:text-blue-700"
            onClick={() => {
              toast({
                title: "בקרוב!",
                description: "הזנת רשומה חכמה בעזרת AI תהיה זמינה בקרוב.",
                variant: "info",
              });
            }}
          >
            <Wand2 className="h-5 w-5" />
            הזנת רשומה בעזרת AI (בפיתוח)
          </Button>
          
          <div className="py-4 space-y-3 max-h-[60vh] sm:max-h-[65vh] overflow-y-auto pr-3 pl-1">
            <Accordion type="single" collapsible defaultValue="item-1" className="w-full">
                <AccordionItem value="item-1">
                    <AccordionTrigger className="font-semibold text-md hover:no-underline">פרטי הרשומה (ידני)</AccordionTrigger>
                    <AccordionContent className="space-y-4 pt-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-3">
                            <div>
                                <Label htmlFor="entry_date">תאריך ושעה</Label>
                                <Popover>
                                    <PopoverTrigger asChild>
                                    <Button variant="outline" className="w-full justify-start text-left font-normal">
                                        <CalendarIcon className="ml-2 h-4 w-4" />
                                        {newEntry.entry_date ? format(newEntry.entry_date, "PPP HH:mm", {locale: he}) : <span>בחר תאריך ושעה</span>}
                                    </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0">
                                    <Calendar mode="single" selected={newEntry.entry_date} onSelect={(date) => handleNewEntryChange('entry_date', date || new Date())} initialFocus locale={he} />
                                    <Input type="time" value={format(newEntry.entry_date || new Date(), "HH:mm")}
                                        onChange={(e) => {
                                            const [hours, minutes] = e.target.value.split(':');
                                            const newDate = new Date(newEntry.entry_date || new Date());
                                            newDate.setHours(parseInt(hours,10), parseInt(minutes,10));
                                            handleNewEntryChange('entry_date', newDate);
                                        }}
                                        className="mt-2" />
                                    </PopoverContent>
                                </Popover>
                            </div>
                            <div>
                                <Label htmlFor="title">כותרת (אופציונלי)</Label>
                                <Input id="title" name="title" value={newEntry.title} onChange={(e) => handleNewEntryChange('title', e.target.value)} />
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="description" className="flex items-center">תיאור מפורט <span className="text-red-500 mr-1">*</span>
                                {(!newEntry.description && !newEntry.audio_recording_url && pendingAttachments.length === 0) && <span className="text-xs text-red-400 mr-2">(חובה אם אין הקלטה או קבצים)</span>}
                            </Label>
                            <Textarea 
                                id="description" 
                                name="description" 
                                value={newEntry.description} 
                                onChange={(e) => handleNewEntryChange('description', e.target.value)} 
                                rows={newEntry.description && newEntry.description.length > 100 ? 6 : 4}
                                placeholder="פרט את הפעילות, התקדמות, בעיות, החלטות וכו'." 
                            />
                        </div>
                        
                        {/* Audio Recording for general audio attachment */}
                        <div className="space-y-2 border p-3 rounded-md bg-white">
                            <Label className="flex items-center text-sm font-medium">
                                <Mic className="ml-2 h-4 w-4 text-blue-600"/>
                                הקלטת שמע (קובץ מצורף)
                            </Label>
                            {!isRecording && (
                                <Button 
                                    type="button" 
                                    variant="outline" 
                                    onClick={startRecording} 
                                    className="w-full flex items-center justify-center"
                                    disabled={isUploadingAudio}
                                >
                                    <PlayCircle className="ml-2 h-4 w-4"/> {isUploadingAudio ? 'מעלה...' : 'התחל הקלטת קובץ שמע'}
                                    {isUploadingAudio && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                </Button>
                            )}
                            {isRecording && (
                                <Button type="button" variant="destructive" onClick={stopRecording} className="w-full flex items-center justify-center">
                                    <StopCircle className="ml-2 h-4 w-4"/> הפסק הקלטת קובץ שמע
                                    {isUploadingAudio && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                </Button>
                            )}
                            {recordedAudioUrl && !isUploadingAudio && newEntry.audio_recording_url && (
                                 <div className="mt-2">
                                    <p className="text-xs text-green-600">הקלטה (קובץ) הועלתה וקובץ השמע צורף.</p>
                                    <audio controls src={newEntry.audio_recording_url} className="w-full h-10 mt-1">
                                        הדפדפן שלך אינו תומך בהשמעת אודיו. <a href={newEntry.audio_recording_url} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">הורד קובץ שמע</a>
                                    </audio>
                                    {newEntry.transcription_status && newEntry.transcription_status !== 'לא רלוונטי' && (
                                        <p className="text-xs text-gray-500 mr-2">(סטטוס: {newEntry.transcription_status})</p>
                                    )}
                                </div>
                            )}
                             {recordedAudioUrl && !newEntry.audio_recording_url && !isUploadingAudio && (
                                <div className="mt-2">
                                    <p className="text-xs text-orange-600">תצוגה מקדימה של ההקלטה (עדיין לא נשמרה).</p>
                                    <audio controls src={recordedAudioUrl} className="w-full h-10 mt-1">
                                        הדפדפן שלך אינו תומך בהשמעת אודיו.
                                    </audio>
                                </div>
                            )}
                        </div>
                    </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-2">
                    <AccordionTrigger className="font-semibold text-md hover:no-underline">סיווג ושיוך</AccordionTrigger>
                    <AccordionContent className="space-y-4 pt-3">
                        <div>
                            <Label htmlFor="entry_category">קטגוריית רשומה <span className="text-red-500 mr-1">*</span></Label>
                            <Select name="entry_category" value={newEntry.entry_category} onValueChange={(val) => handleNewEntryChange('entry_category', val)}>
                                <SelectTrigger><SelectValue placeholder="בחר קטגוריה" /></SelectTrigger>
                                <SelectContent>
                                    {entryCategoryOptions.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-3">
                            <div>
                                <Label htmlFor="apartment_id">שייך לדירה/שטח</Label>
                                <Select name="apartment_id" value={newEntry.apartment_id} onValueChange={(val) => handleNewEntryChange('apartment_id', val)}>
                                    <SelectTrigger><SelectValue placeholder="בחר דירה או שטח" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value={null}>ללא שיוך ספציפי</SelectItem>
                                        <SelectItem value="public_area"><div className="flex items-center"><Building className="ml-2 h-4 w-4" /> שטח ציבורי / כללי</div></SelectItem>
                                        {apartmentsInProject.map(apt => (<SelectItem key={apt.id} value={apt.id}>בניין {apt.building_number}, קומה {apt.floor}, דירה {apt.apartment_number}</SelectItem>))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label htmlFor="contractor_id">קבלן ראשי משויך</Label>
                                <Select name="contractor_id" value={newEntry.contractor_id} onValueChange={(val) => handleNewEntryChange('contractor_id', val)}>
                                    <SelectTrigger><SelectValue placeholder="בחר קבלן" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value={null}>ללא שיוך לקבלן</SelectItem>
                                        {contractorsForProject.map(con => (<SelectItem key={con.id} value={con.id}>{con.company_name}</SelectItem>))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div>
                            <Label htmlFor="work_type">סוג עבודה ספציפי</Label>
                            <Select name="work_type" value={newEntry.work_type} onValueChange={(val) => handleNewEntryChange('work_type', val)}>
                                <SelectTrigger><SelectValue placeholder="בחר סוג עבודה" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value={null}>ללא סיווג</SelectItem>
                                    {workTypeOptions.map(wt => <SelectItem key={wt} value={wt}>{wt}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                    </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-3">
                    <AccordionTrigger className="font-semibold text-md hover:no-underline">מדיה ותגיות</AccordionTrigger>
                    <AccordionContent className="space-y-4 pt-3">
                        <div>
                            <Label htmlFor="tags">תגיות (הפרד עם Enter או פסיק)</Label>
                            <div className="flex items-center gap-2">
                                <Input id="tags" value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); handleAddTag(); }}} />
                                <Button type="button" variant="outline" onClick={handleAddTag} size="sm">הוסף</Button>
                            </div>
                            <div className="flex flex-wrap gap-1 mt-2">
                                {newEntry.tags.map(tag => (
                                    <Badge key={tag} variant="secondary" className="flex items-center">{tag}
                                    <button type="button" onClick={() => handleRemoveTag(tag)} className="mr-1 text-red-500 hover:text-red-700"><X className="h-3 w-3" /></button>
                                    </Badge>
                                ))}
                            </div>
                        </div>
                        {/* Attachments Section */}
                        <div>
                            <Label>העלאת תמונות / קבצים</Label>
                            <div className="mt-1 border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-500 transition-colors bg-gray-50">
                                <label htmlFor="file-upload" className="cursor-pointer text-blue-600 hover:text-blue-800 flex flex-col items-center justify-center">
                                    <UploadCloud className="h-10 w-10 text-gray-400 mb-2"/>
                                    <span className="font-medium">גרור קבצים לכאן או לחץ לבחירה</span>
                                    <span className="text-xs text-gray-500 mt-1">(תמונות, PDF, וידאו. במובייל: פתח מצלמה או בחר קובץ)</span>
                                    <Input id="file-upload" type="file" multiple onChange={handleAttachmentSelection} className="hidden" accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx,video/*" capture="environment" ref={fileInputRef} />
                                </label>
                            </div>
                            {pendingAttachments.length > 0 && (
                                <div className="mt-3 space-y-2">
                                    {pendingAttachments.map((attFile) => (
                                        <div key={attFile.id} className="flex items-center justify-between p-2 border rounded-md bg-white shadow-sm">
                                            <div className="flex items-center gap-2 overflow-hidden flex-1 min-w-0">
                                                {attFile.file.type.startsWith('image/') ? <ImageIcon className="h-5 w-5 text-green-500 flex-shrink-0"/> : <FileText className="h-5 w-5 text-indigo-500 flex-shrink-0"/>}
                                                <span className="text-sm truncate" title={attFile.file.name}>{attFile.file.name}</span>
                                            </div>
                                            <div className="flex items-center gap-2 flex-shrink-0">
                                                <Select value={attFile.category} onValueChange={(val) => handlePendingAttachmentCategoryChange(attFile.id, val)}>
                                                    <SelectTrigger className="text-xs h-8 w-[120px] sm:w-[130px]"><SelectValue /></SelectTrigger>
                                                    <SelectContent>
                                                        {attachmentCategoryOptions.map(opt => <SelectItem key={opt} value={opt} className="text-xs">{opt}</SelectItem>)}
                                                    </SelectContent>
                                                </Select>
                                                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => removePendingAttachment(attFile.id)}><Trash2 className="h-4 w-4 text-red-500"/></Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </AccordionContent>
                </AccordionItem>
                
                {/* This item will now always be visible */}
                    <AccordionItem value="item-4">
                        <AccordionTrigger className="font-semibold text-md text-gray-700 hover:no-underline">
                            <div className="flex items-center">
                                <UsersIcon className="ml-2 h-5 w-5 text-gray-600"/>
                                יידוע גורמים נוספים
                            </div>
                        </AccordionTrigger>
                        <AccordionContent className="space-y-5 pt-4 pb-2">
                            {/* Contractors Notification Card */}
                            {availableContractorsForNotification.length > 0 && (
                              <Card className="bg-orange-50 border-orange-200">
                                <CardHeader className="pb-2 pt-3 px-4">
                                  <CardTitle className="text-base flex items-center text-orange-700">
                                    <HardHat className="ml-2 h-5 w-5" /> {/* Changed icon to HardHat for contractors */}
                                    יידוע קבלנים
                                  </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-2 px-4 pb-3 max-h-40 overflow-y-auto">
                                  {availableContractorsForNotification.map(contractor => (
                                    <div key={`notify-contractor-${contractor.id}`} className="flex items-center space-x-2 space-x-reverse p-1.5 rounded hover:bg-orange-100 transition-colors">
                                      <Checkbox id={`notify-contractor-${contractor.id}`} checked={notificationRecipients.selected_contractors.includes(contractor.id)} onCheckedChange={(checked) => handleContractorNotificationToggle(contractor.id, !!checked)} className="h-5 w-5"/>
                                      <label htmlFor={`notify-contractor-${contractor.id}`} className="text-sm cursor-pointer flex-1">{contractor.company_name} <span className="text-xs text-gray-600">({contractor.specialization || 'כללי'})</span></label>
                                    </div>
                                  ))}
                                </CardContent>
                              </Card>
                            )}

                            {/* Team Members Notification Card */}
                            {availableUsersForNotification.length > 0 && (
                              <Card className="bg-sky-50 border-sky-200">
                                <CardHeader className="pb-2 pt-3 px-4">
                                  <CardTitle className="text-base flex items-center text-sky-700">
                                    <UserCheckIcon className="ml-2 h-5 w-5" />
                                    יידוע אנשי צוות ומנהלים
                                  </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-2 px-4 pb-3 max-h-40 overflow-y-auto">
                                  {availableUsersForNotification.map(user => (
                                    <div key={`notify-user-${user.id}`} className="flex items-center space-x-2 space-x-reverse p-1.5 rounded hover:bg-sky-100 transition-colors">
                                      <Checkbox id={`notify-user-${user.id}`} checked={notificationRecipients.selected_users.includes(user.id)} onCheckedChange={(checked) => handleUserNotificationToggle(user.id, !!checked)} className="h-5 w-5" />
                                      <label htmlFor={`notify-user-${user.id}`} className="text-sm cursor-pointer flex-1">{user.full_name} <span className="text-xs text-gray-600">({userRoleTranslations[user.role_type] || user.role_type || 'משתמש'})</span></label>
                                    </div>
                                  ))}
                                </CardContent>
                              </Card>
                            )}
                            
                            {/* System Admins Notification Card */}
                            <Card className="bg-purple-50 border-purple-200">
                               <CardHeader className="pb-2 pt-3 px-4">
                                  <CardTitle className="text-base flex items-center text-purple-700">
                                    <ShieldCheckIcon className="ml-2 h-5 w-5" />
                                    יידוע מנהלי מערכת
                                  </CardTitle>
                                </CardHeader>
                                <CardContent className="px-4 pb-3">
                                  <div className="flex items-center space-x-2 space-x-reverse p-1.5 rounded hover:bg-purple-100 transition-colors">
                                    <Checkbox id="notifySystemAdmins" checked={notificationRecipients.system_admins} onCheckedChange={handleSystemAdminsToggle} className="h-5 w-5" />
                                    <label htmlFor="notifySystemAdmins" className="text-sm cursor-pointer flex-1">שלח התראה לכל מנהלי המערכת</label>
                                  </div>
                                </CardContent>
                            </Card>
                        </AccordionContent>
                    </AccordionItem>
            </Accordion>
          </div>
          <DialogFooter className="pt-4 border-t flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 sm:space-x-reverse gap-2 px-3 pb-3">
            <DialogClose asChild>
                <Button variant="outline" disabled={isSubmittingEntry || isUploadingAudio || isRecording} className="w-full sm:w-auto">ביטול</Button>
            </DialogClose>
            <Button onClick={handleSaveEntry} disabled={isSubmittingEntry || isRecording || isUploadingAudio} className="bg-blue-600 hover:bg-blue-700 text-white w-full sm:w-auto">
              {(isSubmittingEntry || isUploadingAudio) && <Loader2 className="h-4 w-4 animate-spin ml-2" />}
              שמור רשומה
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default SiteJournalPage;
