import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookOpen, FileText, Award, Clock, Calendar, PlayCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { format, isBefore, isAfter } from 'date-fns';

export default function StudentDashboard() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    let isMounted = true;
    
    const fetchUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        if (isMounted) {
          setUser(currentUser);
        }
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    };
    
    fetchUser();
    
    return () => {
      isMounted = false;
    };
  }, []);

  const { data: enrollments = [] } = useQuery({
    queryKey: ['myEnrollments', user?.email],
    queryFn: () => base44.entities.Enrollment.filter({ student_email: user?.email }),
    enabled: !!user?.email,
  });

  const { data: tests = [] } = useQuery({
    queryKey: ['publishedTests'],
    queryFn: () => base44.entities.Test.filter({ is_published: true }),
  });

  const { data: attempts = [] } = useQuery({
    queryKey: ['myAttempts', user?.email],
    queryFn: () => base44.entities.TestAttempt.filter({ student_email: user?.email }),
    enabled: !!user?.email,
  });

  const { data: courses = [] } = useQuery({
    queryKey: ['courses'],
    queryFn: () => base44.entities.Course.list(),
  });

  const upcomingTests = tests.filter(test => {
    const hasAttempted = attempts.some(a => a.test_id === test.id);
    if (hasAttempted) return false;
    
    if (!test.start_time) return true;
    
    const now = new Date();
    const start = new Date(test.start_time);
    const end = test.end_time ? new Date(test.end_time) : null;
    
    return !isBefore(now, start) && (!end || !isAfter(now, end));
  }).slice(0, 3);

  const enrolledCourses = enrollments.map(enrollment => 
    courses.find(c => c.id === enrollment.course_id)
  ).filter(Boolean);

  const recentAttempts = [...attempts]
    .sort((a, b) => new Date(b.submitted_at) - new Date(a.submitted_at))
    .slice(0, 3);

  const averageScore = attempts.length > 0
    ? attempts.reduce((sum, a) => sum + (a.percentage || 0), 0) / attempts.length
    : 0;

  return (
    <div className="p-6 lg:p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          Welcome back, {user?.full_name || 'Student'}!
        </h1>
        <p className="text-gray-600 mt-1">Here's your learning progress</p>
        {user?.student_id && (
          <div className="mt-2">
            <span className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 rounded-lg">
              <span className="text-sm text-gray-600">Your Student ID:</span>
              <span className="text-lg font-bold text-indigo-600">{user.student_id}</span>
            </span>
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-none shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-indigo-100 text-sm">Enrolled Courses</p>
                <h3 className="text-4xl font-bold mt-2">{enrolledCourses.length}</h3>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                <BookOpen className="w-7 h-7" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white border-none shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm">Tests Completed</p>
                <h3 className="text-4xl font-bold mt-2">{attempts.length}</h3>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                <FileText className="w-7 h-7" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white border-none shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm">Average Score</p>
                <h3 className="text-4xl font-bold mt-2">{Math.round(averageScore)}%</h3>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                <Award className="w-7 h-7" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Upcoming Tests</span>
              <Link to={createPageUrl('MyTests')}>
                <Button variant="ghost" size="sm">View All</Button>
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {upcomingTests.length > 0 ? (
              <div className="space-y-3">
                {upcomingTests.map(test => (
                  <Card key={test.id} className="bg-gradient-to-br from-indigo-50 to-purple-50">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900 mb-2">{test.title}</h4>
                          <div className="flex gap-3 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {test.duration_minutes} mins
                            </div>
                            <div className="flex items-center gap-1">
                              <FileText className="w-4 h-4" />
                              {test.question_ids?.length || 0} questions
                            </div>
                          </div>
                        </div>
                        <Link to={createPageUrl('MyTests')}>
                          <Button size="sm" className="bg-gradient-to-r from-indigo-600 to-purple-600">
                            <PlayCircle className="w-4 h-4 mr-1" />
                            Start
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                No upcoming tests. Check back later!
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Recent Results</span>
              <Link to={createPageUrl('MyResults')}>
                <Button variant="ghost" size="sm">View All</Button>
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentAttempts.length > 0 ? (
              <div className="space-y-3">
                {recentAttempts.map(attempt => {
                  const test = tests.find(t => t.id === attempt.test_id);
                  if (!test) return null;

                  return (
                    <Card key={attempt.id} className="bg-gradient-to-br from-green-50 to-emerald-50">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900 mb-2">{test.title}</h4>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Calendar className="w-4 h-4" />
                              {format(new Date(attempt.submitted_at), 'MMM d, yyyy')}
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-3xl font-bold text-green-600">{Math.round(attempt.percentage)}%</p>
                            <p className="text-sm text-gray-600">{attempt.score}/{test.total_marks}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                No test results yet. Take your first test!
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
        <CardHeader>
          <CardTitle>My Courses</CardTitle>
        </CardHeader>
        <CardContent>
          {enrolledCourses.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-4">
              {enrolledCourses.map(course => (
                <Card key={course.id} className="bg-gradient-to-br from-gray-50 to-gray-100 hover:shadow-md transition-shadow">
                  <CardContent className="p-5">
                    <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center mb-3">
                      <BookOpen className="w-6 h-6 text-white" />
                    </div>
                    <h4 className="font-semibold text-gray-900 mb-1">{course.name}</h4>
                    <p className="text-sm text-gray-600 mb-3">{course.subject}</p>
                    <Link to={createPageUrl('MyCourses')}>
                      <Button variant="outline" size="sm" className="w-full">
                        View Materials
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              You're not enrolled in any courses yet
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}