import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BookOpen, FileText, Download, PlayCircle, Award, Clock, Calendar } from 'lucide-react';
import { format } from 'date-fns';

export default function PublicStudentPortal({ studentId, onBack }) {
  const [selectedView, setSelectedView] = useState('courses');
  const [selectedTest, setSelectedTest] = useState(null);

  const { data: student } = useQuery({
    queryKey: ['student', studentId],
    queryFn: async () => {
      const users = await base44.entities.User.filter({ student_id: studentId });
      return users[0] || null;
    },
    enabled: !!studentId,
  });

  const { data: enrollments = [] } = useQuery({
    queryKey: ['enrollments', student?.email],
    queryFn: () => base44.entities.Enrollment.filter({ student_email: student?.email }),
    enabled: !!student?.email,
  });

  const { data: courses = [] } = useQuery({
    queryKey: ['courses'],
    queryFn: () => base44.entities.Course.list(),
  });

  const { data: materials = [] } = useQuery({
    queryKey: ['materials'],
    queryFn: () => base44.entities.StudyMaterial.list('order_index'),
  });

  const { data: tests = [] } = useQuery({
    queryKey: ['publishedTests'],
    queryFn: () => base44.entities.Test.filter({ is_published: true }),
  });

  const { data: attempts = [] } = useQuery({
    queryKey: ['attempts', student?.email],
    queryFn: () => base44.entities.TestAttempt.filter({ student_email: student?.email }),
    enabled: !!student?.email,
  });

  if (!student) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center p-6">
        <Card className="bg-white/90 backdrop-blur-sm border-none shadow-xl max-w-md w-full">
          <CardContent className="p-12 text-center">
            <p className="text-gray-600">Loading student data...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const enrolledCourseIds = enrollments.map(e => e.course_id);
  const myCourses = courses.filter(c => enrolledCourseIds.includes(c.id));

  const getFileIcon = (type) => {
    switch (type) {
      case 'video': return '🎥';
      case 'image': return '🖼️';
      case 'pdf': return '📄';
      default: return '📎';
    }
  };

  if (selectedTest) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-6">
        <div className="max-w-4xl mx-auto">
          <Button onClick={() => setSelectedTest(null)} variant="outline" className="mb-4">
            ← Back to Tests
          </Button>
          <Card className="bg-white/90 backdrop-blur-sm border-none shadow-xl">
            <CardContent className="p-8 text-center">
              <h2 className="text-2xl font-bold mb-4">{selectedTest.title}</h2>
              <p className="text-gray-600 mb-6">Test taking feature coming soon!</p>
              <p className="text-sm text-gray-500">Full test interface will be available in the authenticated portal</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <Card className="bg-white/90 backdrop-blur-sm border-none shadow-xl">
          <CardContent className="p-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Welcome, {student.full_name}!</h1>
                <p className="text-gray-600 mt-1">Student ID: {student.student_id}</p>
              </div>
              <Button onClick={onBack} variant="outline">
                Logout
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button
            onClick={() => setSelectedView('courses')}
            variant={selectedView === 'courses' ? 'default' : 'outline'}
            className={selectedView === 'courses' ? 'bg-gradient-to-r from-indigo-600 to-purple-600' : ''}
          >
            <BookOpen className="w-4 h-4 mr-2" />
            My Courses
          </Button>
          <Button
            onClick={() => setSelectedView('tests')}
            variant={selectedView === 'tests' ? 'default' : 'outline'}
            className={selectedView === 'tests' ? 'bg-gradient-to-r from-indigo-600 to-purple-600' : ''}
          >
            <FileText className="w-4 h-4 mr-2" />
            My Tests
          </Button>
          <Button
            onClick={() => setSelectedView('results')}
            variant={selectedView === 'results' ? 'default' : 'outline'}
            className={selectedView === 'results' ? 'bg-gradient-to-r from-indigo-600 to-purple-600' : ''}
          >
            <Award className="w-4 h-4 mr-2" />
            Results
          </Button>
        </div>

        {selectedView === 'courses' && (
          <div className="space-y-6">
            {myCourses.length > 0 ? myCourses.map(course => {
              const courseMaterials = materials.filter(m => m.course_id === course.id);
              
              return (
                <Card key={course.id} className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                      <BookOpen className="w-6 h-6 text-indigo-600" />
                      {course.name}
                      <Badge variant="secondary">{courseMaterials.length} materials</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {courseMaterials.length > 0 ? (
                      <div className="grid md:grid-cols-2 gap-4">
                        {courseMaterials.map(material => (
                          <Card key={material.id} className="bg-gradient-to-br from-gray-50 to-gray-100">
                            <CardContent className="p-4">
                              <div className="flex items-start gap-3">
                                <span className="text-2xl">{getFileIcon(material.file_type)}</span>
                                <div className="flex-1">
                                  <h4 className="font-semibold text-gray-900">{material.title}</h4>
                                  {material.topic && <Badge variant="outline" className="mt-1">{material.topic}</Badge>}
                                  {material.description && <p className="text-sm text-gray-600 mt-2">{material.description}</p>}
                                  <a
                                    href={material.file_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700 mt-3"
                                  >
                                    <Download className="w-4 h-4" />
                                    Download
                                  </a>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    ) : (
                      <p className="text-center py-8 text-gray-500">No materials available yet</p>
                    )}
                  </CardContent>
                </Card>
              );
            }) : (
              <Card className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
                <CardContent className="p-12 text-center">
                  <BookOpen className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">You're not enrolled in any courses yet</p>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {selectedView === 'tests' && (
          <div className="grid md:grid-cols-2 gap-6">
            {tests.length > 0 ? tests.map(test => {
              const hasAttempted = attempts.some(a => a.test_id === test.id);
              
              return (
                <Card key={test.id} className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
                  <CardContent className="p-6">
                    <h3 className="text-lg font-semibold mb-2">{test.title}</h3>
                    {test.description && <p className="text-sm text-gray-600 mb-4">{test.description}</p>}
                    <div className="flex gap-3 mb-4">
                      <Badge variant="outline">
                        <Clock className="w-3 h-3 mr-1" />
                        {test.duration_minutes} mins
                      </Badge>
                      <Badge variant="outline">
                        <FileText className="w-3 h-3 mr-1" />
                        {test.question_ids?.length || 0} questions
                      </Badge>
                      <Badge>{test.total_marks} marks</Badge>
                    </div>
                    <Button
                      onClick={() => setSelectedTest(test)}
                      disabled={hasAttempted}
                      className="w-full bg-gradient-to-r from-indigo-600 to-purple-600"
                    >
                      {hasAttempted ? 'Completed' : 'Start Test'}
                    </Button>
                  </CardContent>
                </Card>
              );
            }) : (
              <Card className="md:col-span-2 bg-white/80 backdrop-blur-sm border-none shadow-lg">
                <CardContent className="p-12 text-center">
                  <FileText className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">No tests available yet</p>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {selectedView === 'results' && (
          <div className="space-y-4">
            {attempts.length > 0 ? attempts.map(attempt => {
              const test = tests.find(t => t.id === attempt.test_id);
              if (!test) return null;

              return (
                <Card key={attempt.id} className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold mb-2">{test.title}</h3>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar className="w-4 h-4" />
                          {format(new Date(attempt.submitted_at), 'MMM d, yyyy h:mm a')}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-4xl font-bold text-indigo-600">{Math.round(attempt.percentage)}%</p>
                        <p className="text-sm text-gray-600">{attempt.score}/{test.total_marks} marks</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            }) : (
              <Card className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
                <CardContent className="p-12 text-center">
                  <Award className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">No test results yet. Take your first test!</p>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}