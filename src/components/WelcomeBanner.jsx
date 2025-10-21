import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Info, UserCircle } from 'lucide-react';

export default function WelcomeBanner() {
  return (
    <Card className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white border-none shadow-xl mb-6">
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
            <Info className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-xl mb-2">Welcome to Learnon!</h3>
            <div className="space-y-2 text-white/90">
              <p className="text-sm">
                <strong>For Educators:</strong> You have full access to create courses, upload materials, build question banks, create tests, manage students, track finances, and view analytics.
              </p>
              <p className="text-sm">
                <strong>For Students:</strong> Log in with your credentials to access your enrolled courses, study materials, take tests, and view your results.
              </p>
              <div className="flex items-center gap-2 mt-3 p-3 bg-white/10 rounded-lg">
                <UserCircle className="w-5 h-5" />
                <p className="text-sm">
                  <strong>Student Login:</strong> Students are invited by educators via email. Once invited, students can log in and will automatically see their personalized dashboard with assigned student ID.
                </p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}