import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UserPlus, Mail, Phone, GraduationCap, X, Search, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function Students() {
  const [showEnrollForm, setShowEnrollForm] = useState(false);
  const [showAddStudentForm, setShowAddStudentForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [enrollData, setEnrollData] = useState({
    student_email: '',
    course_id: '',
    batch_id: '',
    fee_paid: 0,
    status: 'active',
    student_id: ''
  });
  const [newStudentData, setNewStudentData] = useState({
    email: '',
    full_name: '',
    student_id: '',
    phone: '',
    parent_name: '',
    parent_phone: '',
    grade: ''
  });

  const queryClient = useQueryClient();

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.User.filter({ role: 'user' }),
  });

  const { data: courses = [] } = useQuery({
    queryKey: ['courses'],
    queryFn: () => base44.entities.Course.list(),
  });

  const { data: batches = [] } = useQuery({
    queryKey: ['batches'],
    queryFn: () => base44.entities.Batch.list(),
  });

  const { data: enrollments = [] } = useQuery({
    queryKey: ['enrollments'],
    queryFn: () => base44.entities.Enrollment.list(),
  });

  const enrollMutation = useMutation({
    mutationFn: async (data) => {
      if (data.student_id && data.student_email) {
        const student = students.find(s => s.email === data.student_email);
        if (student) {
          await base44.entities.User.update(student.id, { student_id: data.student_id });
        }
      }
      const { student_id, ...enrollmentData } = data;
      return base44.entities.Enrollment.create(enrollmentData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['enrollments'] });
      queryClient.invalidateQueries({ queryKey: ['students'] });
      setShowEnrollForm(false);
      setEnrollData({ student_email: '', course_id: '', batch_id: '', fee_paid: 0, status: 'active', student_id: '' });
    },
  });

  const inviteStudentMutation = useMutation({
    mutationFn: async (data) => {
      // Send email invitation using base44's email integration
      const inviteMessage = `
        Welcome to Learnon!
        
        You have been invited as a student. Please use the following credentials to log in:
        
        Student ID: ${data.student_id}
        Email: ${data.email}
        
        You will receive a separate email to set your password.
        
        Best regards,
        Learnon Team
      `;
      
      await base44.integrations.Core.SendEmail({
        to: data.email,
        subject: 'Welcome to Learnon - Student Invitation',
        body: inviteMessage
      });
      
      return data;
    },
    onSuccess: () => {
      setShowAddStudentForm(false);
      setNewStudentData({
        email: '',
        full_name: '',
        student_id: '',
        phone: '',
        parent_name: '',
        parent_phone: '',
        grade: ''
      });
      alert('Invitation sent! The student will receive an email to set up their account.');
    },
  });

  const handleEnroll = (e) => {
    e.preventDefault();
    const course = courses.find(c => c.id === enrollData.course_id);
    enrollMutation.mutate({
      ...enrollData,
      enrollment_date: new Date().toISOString().split('T')[0],
      fee_paid: parseFloat(enrollData.fee_paid),
      fee_pending: (course?.fee_amount || 0) - parseFloat(enrollData.fee_paid)
    });
  };

  const handleAddStudent = (e) => {
    e.preventDefault();
    inviteStudentMutation.mutate(newStudentData);
  };

  const filteredStudents = students.filter(student =>
    student.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.student_id?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const availableBatches = enrollData.course_id
    ? batches.filter(b => b.course_id === enrollData.course_id)
    : [];

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Students
          </h1>
          <p className="text-gray-600 mt-1">Manage student enrollments</p>
        </div>
        <div className="flex gap-3">
          <Button
            onClick={() => setShowAddStudentForm(true)}
            className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
          >
            <Users className="w-4 h-4 mr-2" />
            Add New Student
          </Button>
          <Button
            onClick={() => setShowEnrollForm(true)}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Enroll Student
          </Button>
        </div>
      </div>

      {showAddStudentForm && (
        <Card className="bg-white/90 backdrop-blur-sm border-none shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Add New Student</CardTitle>
            <Button variant="ghost" size="icon" onClick={() => setShowAddStudentForm(false)}>
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddStudent} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="new_full_name">Full Name *</Label>
                  <Input
                    id="new_full_name"
                    value={newStudentData.full_name}
                    onChange={(e) => setNewStudentData({ ...newStudentData, full_name: e.target.value })}
                    placeholder="Enter student name"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="new_email">Email *</Label>
                  <Input
                    id="new_email"
                    type="email"
                    value={newStudentData.email}
                    onChange={(e) => setNewStudentData({ ...newStudentData, email: e.target.value })}
                    placeholder="student@example.com"
                    required
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="new_student_id">Student ID *</Label>
                  <Input
                    id="new_student_id"
                    value={newStudentData.student_id}
                    onChange={(e) => setNewStudentData({ ...newStudentData, student_id: e.target.value })}
                    placeholder="e.g., STU2024001"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="new_phone">Phone</Label>
                  <Input
                    id="new_phone"
                    value={newStudentData.phone}
                    onChange={(e) => setNewStudentData({ ...newStudentData, phone: e.target.value })}
                    placeholder="Phone number"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="new_grade">Grade/Class</Label>
                  <Input
                    id="new_grade"
                    value={newStudentData.grade}
                    onChange={(e) => setNewStudentData({ ...newStudentData, grade: e.target.value })}
                    placeholder="e.g., 12th Grade"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="new_parent_name">Parent/Guardian Name</Label>
                  <Input
                    id="new_parent_name"
                    value={newStudentData.parent_name}
                    onChange={(e) => setNewStudentData({ ...newStudentData, parent_name: e.target.value })}
                    placeholder="Parent name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="new_parent_phone">Parent Phone</Label>
                  <Input
                    id="new_parent_phone"
                    value={newStudentData.parent_phone}
                    onChange={(e) => setNewStudentData({ ...newStudentData, parent_phone: e.target.value })}
                    placeholder="Parent contact"
                  />
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-blue-800">
                  📧 An invitation email will be sent to the student with their Student ID and instructions to set up their account.
                </p>
              </div>

              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setShowAddStudentForm(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={inviteStudentMutation.isPending}
                  className="bg-gradient-to-r from-green-500 to-emerald-600"
                >
                  {inviteStudentMutation.isPending ? 'Sending Invitation...' : 'Add & Send Invitation'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {showEnrollForm && (
        <Card className="bg-white/90 backdrop-blur-sm border-none shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Enroll Student in Course</CardTitle>
            <Button variant="ghost" size="icon" onClick={() => setShowEnrollForm(false)}>
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleEnroll} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="student_email">Student *</Label>
                <Select value={enrollData.student_email} onValueChange={(value) => {
                  const selectedStudent = students.find(s => s.email === value);
                  setEnrollData({ 
                    ...enrollData, 
                    student_email: value,
                    student_id: selectedStudent?.student_id || ''
                  });
                }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select student" />
                  </SelectTrigger>
                  <SelectContent>
                    {students.map(student => (
                      <SelectItem key={student.email} value={student.email}>
                        {student.full_name} ({student.email})
                        {student.student_id && ` - ID: ${student.student_id}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="student_id">Student ID (Optional - assign unique ID)</Label>
                <Input
                  id="student_id"
                  value={enrollData.student_id}
                  onChange={(e) => setEnrollData({ ...enrollData, student_id: e.target.value })}
                  placeholder="e.g., STU2024001"
                />
                <p className="text-xs text-gray-500">Assign a unique student ID for easy identification. This will be saved to the student's profile.</p>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="course">Course *</Label>
                  <Select value={enrollData.course_id} onValueChange={(value) => setEnrollData({ ...enrollData, course_id: value, batch_id: '' })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select course" />
                    </SelectTrigger>
                    <SelectContent>
                      {courses.map(course => (
                        <SelectItem key={course.id} value={course.id}>
                          {course.name} - ₹{course.fee_amount || 0}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="batch">Batch (Optional)</Label>
                  <Select value={enrollData.batch_id} onValueChange={(value) => setEnrollData({ ...enrollData, batch_id: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select batch" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={null}>No specific batch</SelectItem>
                      {availableBatches.map(batch => (
                        <SelectItem key={batch.id} value={batch.id}>{batch.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fee_paid">Fee Paid (₹)</Label>
                  <Input
                    id="fee_paid"
                    type="number"
                    value={enrollData.fee_paid}
                    onChange={(e) => setEnrollData({ ...enrollData, fee_paid: e.target.value })}
                    min="0"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select value={enrollData.status} onValueChange={(value) => setEnrollData({ ...enrollData, status: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="dropped">Dropped</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setShowEnrollForm(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={!enrollData.student_email || !enrollData.course_id || enrollMutation.isPending}
                  className="bg-gradient-to-r from-indigo-600 to-purple-600"
                >
                  {enrollMutation.isPending ? 'Enrolling...' : 'Enroll Student'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Search className="w-5 h-5 text-gray-400" />
            <Input
              placeholder="Search students by name, email, or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredStudents.length > 0 ? filteredStudents.map(student => {
              const studentEnrollments = enrollments.filter(e => e.student_email === student.email);
              
              return (
                <Card key={student.email} className="bg-gradient-to-br from-gray-50 to-gray-100">
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <Avatar className="w-16 h-16">
                        <AvatarImage src={student.profile_image} />
                        <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-lg">
                          {student.full_name?.charAt(0) || 'S'}
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">{student.full_name}</h3>
                            <div className="flex items-center gap-3 mt-1">
                              {student.student_id && (
                                <Badge variant="outline" className="bg-indigo-50 text-indigo-700">
                                  ID: {student.student_id}
                                </Badge>
                              )}
                              {student.grade && (
                                <Badge variant="outline">{student.grade}</Badge>
                              )}
                            </div>
                          </div>
                          <Badge variant="secondary">
                            <GraduationCap className="w-3 h-3 mr-1" />
                            {studentEnrollments.length} courses
                          </Badge>
                        </div>

                        <div className="grid md:grid-cols-2 gap-3 text-sm text-gray-600 mb-3">
                          <div className="flex items-center gap-2">
                            <Mail className="w-4 h-4" />
                            {student.email}
                          </div>
                          {student.phone && (
                            <div className="flex items-center gap-2">
                              <Phone className="w-4 h-4" />
                              {student.phone}
                            </div>
                          )}
                        </div>

                        {studentEnrollments.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {studentEnrollments.map(enrollment => {
                              const course = courses.find(c => c.id === enrollment.course_id);
                              return course ? (
                                <Badge key={enrollment.id} variant="outline">
                                  {course.name}
                                </Badge>
                              ) : null;
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            }) : (
              <div className="text-center py-12">
                <GraduationCap className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">
                  {searchTerm ? 'No students found matching your search' : 'No students yet'}
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}