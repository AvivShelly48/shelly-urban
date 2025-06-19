
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Contractor } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { ArrowRight, Save, Building, User, Phone, Mail, Briefcase, FileText, Tag } from 'lucide-react';
import { createPageUrl } from '@/utils';
import { withPermission } from '@/components/auth/permissions'; // הוספת ייבוא

function AddContractorPageComponent() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    company_name: '',
    contact_person: '',
    phone: '',
    email: '',
    specialization: '',
    business_id_number: '',
    address: '',
    notes: '',
    status: 'active',
    company_type: 'קבלן',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
        setErrors(prev => ({ ...prev, [name]: null}));
    }
  };

  const handleSelectChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const validateForm = () => {
    const newErrors = {};
    if (!formData.company_name.trim()) newErrors.company_name = "שם חברה הוא שדה חובה";
    if (!formData.contact_person.trim()) newErrors.contact_person = "איש קשר הוא שדה חובה";
    if (!formData.phone.trim()) newErrors.phone = "טלפון הוא שדה חובה";
    else if (!/^\d{9,10}$/.test(formData.phone.replace(/-/g, ''))) newErrors.phone = "מספר טלפון לא תקין";
    if (!formData.email.trim()) newErrors.email = "אימייל הוא שדה חובה";
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = "כתובת אימייל לא תקינה";
    if (!formData.specialization.trim()) newErrors.specialization = "תחום התמחות הוא שדה חובה";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setIsLoading(true);
    try {
      await Contractor.create(formData);
      navigate(createPageUrl('Contractors'));
    } catch (error) {
      console.error("שגיאה ביצירת קבלן:", error);
      setErrors(prev => ({...prev, form: "אירעה שגיאה בשמירת הקבלן. נסה שוב."}));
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

  return (
    <div className="min-h-[calc(100vh-120px)] p-4 md:p-8 flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-2xl shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold flex items-center text-gray-800">
            <Building className="ml-3 h-6 w-6 text-blue-600" />
            הוספת קבלן/ספק חדש
          </CardTitle>
          <CardDescription>מלא את הפרטים הבאים כדי להוסיף קבלן או ספק חדש למערכת.</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6 pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputField id="company_name" label="שם חברה/עסק" value={formData.company_name} onChange={handleChange} placeholder="לדוגמה: פלוני בע''מ" error={errors.company_name} icon={Building} required />
              <InputField id="contact_person" label="איש קשר" value={formData.contact_person} onChange={handleChange} placeholder="לדוגמה: ישראל ישראלי" error={errors.contact_person} icon={User} required />
              <InputField id="phone" label="טלפון" type="tel" value={formData.phone} onChange={handleChange} placeholder="לדוגמה: 0501234567" error={errors.phone} icon={Phone} required />
              <InputField id="email" label="דוא''ל" type="email" value={formData.email} onChange={handleChange} placeholder="לדוגמה: example@example.com" error={errors.email} icon={Mail} required />
              
              <div className="space-y-2">
                <Label htmlFor="company_type" className="flex items-center">
                  <Tag className="ml-2 h-4 w-4 text-gray-500" />
                  סוג חברה
                  <span className="text-red-500 mr-1">*</span>
                </Label>
                <Select name="company_type" value={formData.company_type || 'קבלן'} onValueChange={(value) => handleSelectChange('company_type', value)}>
                    <SelectTrigger id="company_type">
                        <SelectValue placeholder="בחר סוג חברה" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="קבלן">קבלן (נותן שירות)</SelectItem>
                        <SelectItem value="ספק">ספק (מספק מוצרים)</SelectItem>
                        <SelectItem value="שניהם">שניהם</SelectItem>
                    </SelectContent>
                </Select>
                {errors.company_type && <p className="text-xs text-red-500">{errors.company_type}</p>}
              </div>
              
              <InputField id="specialization" label="תחום התמחות" value={formData.specialization} onChange={handleChange} placeholder="לדוגמה: חשמלאות" error={errors.specialization} icon={Briefcase} required />
              <InputField id="business_id_number" label="מספר עוסק/ח.פ." value={formData.business_id_number} onChange={handleChange} placeholder="לדוגמה: 123456789" error={errors.business_id_number} icon={FileText} />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="address" className="flex items-center">
                <Mail className="ml-2 h-4 w-4 text-gray-500" />
                כתובת
              </Label>
              <Textarea
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="כתובת מלאה של העסק"
                className={errors.address ? "border-red-500" : ""}
              />
              {errors.address && <p className="text-xs text-red-500">{errors.address}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes" className="flex items-center">
                <FileText className="ml-2 h-4 w-4 text-gray-500" />
                הערות
              </Label>
              <Textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="הערות נוספות על הקבלן"
              />
            </div>
            
            <div className="space-y-2">
                <Label htmlFor="status" className="flex items-center">
                    <Tag className="ml-2 h-4 w-4 text-gray-500" />
                    סטטוס
                </Label>
                <Select name="status" value={formData.status} onValueChange={(value) => handleSelectChange('status', value)}>
                    <SelectTrigger id="status">
                        <SelectValue placeholder="בחר סטטוס" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="active">פעיל</SelectItem>
                        <SelectItem value="inactive">לא פעיל</SelectItem>
                        <SelectItem value="pending_approval">ממתין לאישור</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            {errors.form && <p className="text-sm text-red-600 text-center">{errors.form}</p>}
          </CardContent>
          <CardFooter className="flex justify-between pt-6">
            <Button type="button" variant="outline" onClick={() => navigate(createPageUrl('Contractors'))} disabled={isLoading}>
              ביטול
            </Button>
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white" disabled={isLoading}>
              {isLoading ? 'שומר...' : 'שמור קבלן'}
              {!isLoading && <Save className="mr-2 h-4 w-4" />}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

export default withPermission(AddContractorPageComponent, 'ניהול_קבלנים');
