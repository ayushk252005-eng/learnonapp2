import React from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { createPageUrl } from '@/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { GraduationCap, BookOpen, Users, ArrowRight } from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();

  const handleEducatorLogin = async () => {
    const isAuthenticated = await base44.auth.isAuthenticated();
    if (isAuthenticated) {
      const user = await base44.auth.me();
      if (user.role === 'admin') {
        window.location.href = createPageUrl('Dashboard');
      } else {
        window.location.href = createPageUrl('StudentDashboard');
      }
    } else {
      base44.auth.redirectToLogin(createPageUrl('Dashboard'));
    }
  };

  const handleStudentAccess = () => {
    window.location.href = createPageUrl('StudentLogin');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center p-6">
      <div className="max-w-6xl w-full">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-16 h-16 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-2xl">
              <GraduationCap className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Learnon
            </h1>
          </div>
          <p className="text-xl text-gray-600">
            Your Complete Education Management Platform
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Educator Portal */}
          <Card className="bg-white/80 backdrop-blur-sm border-none shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:-translate-y-2">
            <CardContent className="p-8">
              <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center mb-6 mx-auto">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 text-center mb-4">
                Educator Portal
              </h2>
              <p className="text-gray-600 text-center mb-6">
                Manage courses, create tests, track student performance, and handle finances all in one place.
              </p>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-2 text-gray-700">
                  <div className="w-2 h-2 bg-indigo-600 rounded-full"></div>
                  Create and manage courses & batches
                </li>
                <li className="flex items-center gap-2 text-gray-700">
                  <div className="w-2 h-2 bg-indigo-600 rounded-full"></div>
                  Upload study materials securely
                </li>
                <li className="flex items-center gap-2 text-gray-700">
                  <div className="w-2 h-2 bg-indigo-600 rounded-full"></div>
                  Build question banks & create tests
                </li>
                <li className="flex items-center gap-2 text-gray-700">
                  <div className="w-2 h-2 bg-indigo-600 rounded-full"></div>
                  Track finances & student performance
                </li>
              </ul>
              <Button
                onClick={handleEducatorLogin}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-lg py-6"
              >
                Educator Login
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </CardContent>
          </Card>

          {/* Student Portal */}
          <Card className="bg-white/80 backdrop-blur-sm border-none shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:-translate-y-2">
            <CardContent className="p-8">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center mb-6 mx-auto">
                <BookOpen className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 text-center mb-4">
                Student Access
              </h2>
              <p className="text-gray-600 text-center mb-6">
                Access your courses, study materials, and take tests using your Student ID.
              </p>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-2 text-gray-700">
                  <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                  Access enrolled courses & materials
                </li>
                <li className="flex items-center gap-2 text-gray-700">
                  <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                  Download study resources
                </li>
                <li className="flex items-center gap-2 text-gray-700">
                  <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                  Take online tests & assessments
                </li>
                <li className="flex items-center gap-2 text-gray-700">
                  <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                  View results & performance
                </li>
              </ul>
              <Button
                onClick={handleStudentAccess}
                className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-lg py-6"
              >
                Student Access
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <p className="text-sm text-gray-500 text-center mt-4">
                Enter with your Student ID provided by your educator
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="mt-12 text-center">
          <p className="text-gray-600">
            © 2025 Learnon. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}