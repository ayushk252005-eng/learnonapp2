import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BookOpen, FileText, Video, Image, File, Download } from 'lucide-react';

export default function MyCourses() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    fetchUser();
  }, []);

  const { data: enrollments = [] } = useQuery({
    queryKey: ['myEnrollments', user?.email],
    queryFn: () => base44.entities.Enrollment.filter({ student_email: user?.email }),
    enabled: !!user?.email,
  });

  const { data: courses = [] } = useQuery({
    queryKey: ['courses'],
    queryFn: () => base44.entities.Course.list(),
  });

  const { data: materials = [] } = useQuery({
    queryKey: ['materials'],
    queryFn: () => base44.entities.StudyMaterial.list('order_index'),
  });

  const enrolledCourseIds = enrollments.map(e => e.course_id);
  const myCourses = courses.filter(c => enrolledCourseIds.includes(c.id));

  const getFileIcon = (type) => {
    switch (type) {
      case 'video': return Video;
      case 'image': return Image;
      case 'pdf': return FileText;
      default: return File;
    }
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          My Courses
        </h1>
        <p className="text-gray-600 mt-1">Access your study materials</p>
      </div>

      {myCourses.length > 0 ? (
        <div className="space-y-6">
          {myCourses.map(course => {
            const courseMaterials = materials.filter(m => m.course_id === course.id);

            return (
              <Card key={course.id} className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                      <BookOpen className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-xl">{course.name}</CardTitle>
                      <p className="text-sm text-gray-600">{course.subject}</p>
                    </div>
                    <Badge variant="secondary">{courseMaterials.length} materials</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {courseMaterials.length > 0 ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {courseMaterials.map(material => {
                        const Icon = getFileIcon(material.file_type);
                        return (
                          <Card key={material.id} className="bg-gradient-to-br from-gray-50 to-gray-100 hover:shadow-md transition-shadow">
                            <CardContent className="p-4">
                              <div className="flex items-start gap-3 mb-3">
                                <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                                  <Icon className="w-6 h-6 text-white" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <h4 className="font-semibold text-gray-900 mb-1 truncate">{material.title}</h4>
                                  {material.topic && (
                                    <Badge variant="outline" className="text-xs">{material.topic}</Badge>
                                  )}
                                </div>
                              </div>
                              {material.description && (
                                <p className="text-sm text-gray-600 mb-3 line-clamp-2">{material.description}</p>
                              )}
                              <a
                                href={material.file_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                              >
                                <Download className="w-4 h-4" />
                                View/Download
                              </a>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      No materials available for this course yet
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
          <CardContent className="p-12 text-center">
            <BookOpen className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Not enrolled in any courses</h3>
            <p className="text-gray-600">Contact your educator to get enrolled in courses</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}