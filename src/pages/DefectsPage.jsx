import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { ShieldAlert, ArrowRight, Construction } from 'lucide-react';

export default function DefectsPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)] bg-gradient-to-br from-red-50 to-pink-100 p-8 text-center">
      <div className="bg-white p-10 rounded-xl shadow-2xl max-w-md w-full">
        <ShieldAlert className="mx-auto h-16 w-16 text-red-500 mb-6" />
        <h1 className="text-3xl font-bold text-gray-800 mb-6">
          ניהול ליקויים
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          עמוד זה בפיתוח. כאן ינוהלו ליקויים המתגלים בדירות ובפרויקטים.
        </p>
        <Construction className="mx-auto h-12 w-12 text-yellow-500 mb-6 animate-bounce" />
        <Link to={createPageUrl('SiteManagement')}>
          <Button variant="outline" size="lg">
            <ArrowRight className="ml-2 h-5 w-5" />
            חזרה לניהול אתר בנייה
          </Button>
        </Link>
      </div>
    </div>
  );
}