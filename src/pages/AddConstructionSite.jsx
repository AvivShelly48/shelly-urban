import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ConstructionSite } from '@/api/entities';
import { User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Building, Save, CalendarDays, UserCircle, Hash, Link2, Info } from 'lucide-react';
import { createPageUrl } from '@/utils';
import { withPermission } from '@/components/auth/permissions';

function AddConstructionSitePage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    status: 'בתכנון',
    start_date: '',
    planned_end_date: '',
    project_manager_id: '', // This will be an ID of a user
    project_manager_name: '', // This will be the name of the user, for display/storage
    description: '',
    total_units: '',
    building_permit_number: '',
    project_simulation_url: '',
  });
  const [projectManagers, setProjectManagers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchProjectManagers = async () => {
      try {
        // Fetch users who can be project managers (e.g., by role)
        // For simplicity, fetching all users for now. Refine this based on roles.
        const users = await User.list(); 
        const managers = users.filter(user => 
          user.role_type === 'מנהל_פרויקטים' || 
          user.role_type === 'מנהל_מערכת' ||
          user.role_type === 'מנהל_עבודה'
        );
        setProjectManagers(managers);
      } catch (error) {
        console.error("Error fetching project managers:", error);
      }
    };
    fetchProjectManagers();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
        setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handleSelectChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    if (name === 'project_manager_id') {
      const selectedManager = projectManagers.find(m => m.id === value);
      setFormData(prev => ({ ...prev, project_manager_name: selectedManager ? selectedManager.full_name : '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "שם פרויקט הוא שדה חובה";
    if (!formData.address.trim()) newErrors.address = "כתובת היא שדה חובה";
    if (!formData.status) newErrors.status = "סטטוס הוא שדה חובה";
    // Add more validations as needed (e.g., for dates, numbers)
    if (formData.total_units && isNaN(Number(formData.total_units))) {
        newErrors.total_units = "מספר יחידות חייב להיות מספר";
    }
    if (formData.project_simulation_url && !formData.project_simulation_url.startsWith('http')) {
        newErrors.project_simulation_url = "קישור הדמיה חייב להיות URL תקין";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setIsLoading(true);
    try {
      const dataToSave = { ...formData };
      if (dataToSave.total_units) {
        dataToSave.total_units = Number(dataToSave.total_units);
      }
      // Ensure dates are in correct format if backend expects specific format (e.g. YYYY-MM-DD)
      // For now, assuming strings are fine or handled by entity SDK
      
      await ConstructionSite.create(dataToSave);
      alert('הפרויקט נוסף בהצלחה!');
      navigate(createPageUrl('Projects'));
    } catch (error) {
      console.error("שגיאה ביצירת פרויקט:", error);
      setErrors(prev => ({...prev, form: "אירעה שגיאה בשמירת הפרויקט. נסה שוב."}));
    } finally {
      setIsLoading(false);
    }
  };

  const InputField = ({ id, label, value, onChange, placeholder, error, icon: Icon, type = "text", required = false }) => (
    <div className="space-y-2">
      <Label htmlFor={id} className="flex items-center">
        {Icon && <Icon className="ml-2 h-4 w-4 text-gray-500" />}
        {label}
        {required && <span className="text-red-500 mr-1">*</span>}
      </Label>
      <Input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={error ? "border-red-500" : ""}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
  
  const TextAreaField = ({ id, label, value, onChange, placeholder, error, icon: Icon }) => (
    <div className="space-y-2">
      <Label htmlFor={id} className="flex items-center">
        {Icon && <Icon className="ml-2 h-4 w-4 text-gray-500" />}
        {label}
      </Label>
      <Textarea
        id={id}
        name={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={error ? "border-red-500" : ""}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );


  return (
    <div className="min-h-[calc(100vh-120px)] p-4 md:p-8 flex items-center justify-center bg-gray-100" dir="rtl">
      <Card className="w-full max-w-3xl shadow-xl">
        <CardHeader className="bg-gray-50 rounded-t-lg p-6">
          <CardTitle className="text-2xl font-bold flex items-center text-gray-800">
            <Building className="ml-3 h-7 w-7 text-blue-600" />
            הוספת פרויקט (אתר בנייה) חדש
          </CardTitle>
          <CardDescription className="mt-1">
            רק למנהלי מערכת. מלא את הפרטים ליצירת פרויקט חדש במערכת.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
              <InputField id="name" label="שם פרויקט" value={formData.name} onChange={handleChange} placeholder="לדוגמה: הלילך 7, רמת גן" error={errors.name} icon={Building} required />
              <InputField id="address" label="כתובת מלאה" value={formData.address} onChange={handleChange} placeholder="לדוגמה: הלילך 7, רמת גן, 5222222" error={errors.address} icon={Building} required />
              
              <div className="space-y-2">
                <Label htmlFor="status" className="flex items-center">
                    <Info className="ml-2 h-4 w-4 text-gray-500" />
                    סטטוס פרויקט
                    <span className="text-red-500 mr-1">*</span>
                </Label>
                <Select name="status" value={formData.status} onValueChange={(value) => handleSelectChange('status', value)}>
                    <SelectTrigger id="status" className={errors.status ? "border-red-500" : ""}>
                        <SelectValue placeholder="בחר סטטוס" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="בתכנון">בתכנון</SelectItem>
                        <SelectItem value="בבנייה">בבנייה</SelectItem>
                        <SelectItem value="הסתיים">הסתיים</SelectItem>
                        <SelectItem value="מוקפא">מוקפא</SelectItem>
                    </SelectContent>
                </Select>
                {errors.status && <p className="text-xs text-red-500">{errors.status}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="project_manager_id" className="flex items-center">
                    <UserCircle className="ml-2 h-4 w-4 text-gray-500" />
                    מנהל פרויקט (משתמש מערכת)
                </Label>
                <Select name="project_manager_id" value={formData.project_manager_id} onValueChange={(value) => handleSelectChange('project_manager_id', value)}>
                    <SelectTrigger id="project_manager_id" className={errors.project_manager_id ? "border-red-500" : ""}>
                        <SelectValue placeholder="בחר מנהל פרויקט" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value={null}>ללא מנהל פרויקט משויך</SelectItem>
                        {projectManagers.map(manager => (
                            <SelectItem key={manager.id} value={manager.id}>
                                {manager.full_name} ({manager.email})
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                {errors.project_manager_id && <p className="text-xs text-red-500">{errors.project_manager_id}</p>}
              </div>

              <InputField id="start_date" label="תאריך תחילת עבודה" type="date" value={formData.start_date} onChange={handleChange} error={errors.start_date} icon={CalendarDays} />
              <InputField id="planned_end_date" label="תאריך סיום מתוכנן" type="date" value={formData.planned_end_date} onChange={handleChange} error={errors.planned_end_date} icon={CalendarDays} />
              <InputField id="total_units" label="מספר יחידות דיור" type="number" value={formData.total_units} onChange={handleChange} placeholder="לדוגמה: 20" error={errors.total_units} icon={Hash} />
              <InputField id="building_permit_number" label="מספר היתר בנייה" value={formData.building_permit_number} onChange={handleChange} placeholder="לדוגמה: 2023-1234" error={errors.building_permit_number} icon={Hash} />
            </div>
            
            <TextAreaField id="description" label="תיאור כללי של הפרויקט" value={formData.description} onChange={handleChange} placeholder="פרטים נוספים על הפרויקט, מטרות, מאפיינים מיוחדים..." error={errors.description} icon={Info} />
            <InputField id="project_simulation_url" label="קישור להדמיית הפרויקט (URL)" type="url" value={formData.project_simulation_url} onChange={handleChange} placeholder="https://example.com/simulation" error={errors.project_simulation_url} icon={Link2} />
            
            {errors.form && <p className="text-sm text-red-600 text-center bg-red-50 p-3 rounded-md">{errors.form}</p>}
          </CardContent>
          <CardFooter className="flex justify-between p-6 border-t bg-gray-50 rounded-b-lg">
            <Button type="button" variant="outline" onClick={() => navigate(createPageUrl('Projects'))} disabled={isLoading}>
              חזרה לרשימת הפרויקטים
            </Button>
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white" disabled={isLoading}>
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                  שומר...
                </>
              ) : "שמור פרויקט חדש"}
              {!isLoading && <Save className="mr-2 h-4 w-4" />}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

// הגבלת גישה למנהלי מערכת בלבד
export default withPermission(AddConstructionSitePage, 'ניהול_הרשאות_משתמשים'); 
// 'ניהול_הרשאות_משתמשים' היא הרשאה ששמורה רק למנהלי מערכת כברירת מחדל