import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { createPageUrl } from '@/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { GraduationCap, LogIn, ArrowLeft, AlertCircle } from 'lucide-react';

export default function StudentLogin() {
  const [studentId, setStudentId] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setChecking(true);

    try {
      const students = await base44.entities.User.filter({ role: 'user' });
      const student = students.find(s => s.student_id === studentId.trim());

      if (student) {
        // Store student ID in localStorage for session
        localStorage.setItem('public_student_id', studentId.trim());
        localStorage.setItem('public_student_email', student.email);
        localStorage.setItem('public_student_name', student.full_name);
        
        // Redirect to public student portal
        window.location.href = createPageUrl('PublicStudentPortal');
      } else {
        setError('Student ID not found. Please check your ID and try again.');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full">
        <Button
          variant="ghost"
          onClick={() => window.location.href = createPageUrl('Home')}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Button>

        <Card className="bg-white/90 backdrop-blur-sm border-none shadow-2xl">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <GraduationCap className="w-10 h-10 text-white" />
            </div>
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
              Student Access
            </CardTitle>
            <p className="text-gray-600 mt-2">
              Enter your Student ID to access your courses
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="studentId" className="text-lg">Student ID</Label>
                <Input
                  id="studentId"
                  type="text"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="Enter your Student ID"
                  className="text-lg p-6"
                  required
                  autoFocus
                />
                <p className="text-sm text-gray-500">
                  Your Student ID was provided by your educator
                </p>
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="w-4 h-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                disabled={checking || !studentId.trim()}
                className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-lg py-6"
              >
                {checking ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Verifying...
                  </>
                ) : (
                  <>
                    <LogIn className="w-5 h-5 mr-2" />
                    Access Portal
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-900 font-semibold mb-2">
                🔒 Security Notice
              </p>
              <p className="text-sm text-blue-800">
                Keep your Student ID private. Anyone with your ID can access your courses and materials.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}