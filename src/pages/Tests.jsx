import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Edit, Trash2, X, Eye, Send, Clock, FileText } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { format } from 'date-fns';

export default function Tests() {
  const [showForm, setShowForm] = useState(false);
  const [editingTest, setEditingTest] = useState(null);
  const [formData, setFormData] = useState({
    course_id: '',
    title: '',
    description: '',
    duration_minutes: 60,
    total_marks: 0,
    start_time: '',
    end_time: '',
    question_ids: [],
    is_published: false,
    show_results_immediately: true
  });

  const queryClient = useQueryClient();

  const { data: courses = [] } = useQuery({
    queryKey: ['courses'],
    queryFn: () => base44.entities.Course.list(),
  });

  const { data: questions = [] } = useQuery({
    queryKey: ['questions'],
    queryFn: () => base44.entities.Question.list(),
  });

  const { data: tests = [] } = useQuery({
    queryKey: ['tests'],
    queryFn: () => base44.entities.Test.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Test.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tests'] });
      setShowForm(false);
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Test.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tests'] });
      setShowForm(false);
      setEditingTest(null);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Test.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tests'] });
    },
  });

  const resetForm = () => {
    setFormData({
      course_id: '',
      title: '',
      description: '',
      duration_minutes: 60,
      total_marks: 0,
      start_time: '',
      end_time: '',
      question_ids: [],
      is_published: false,
      show_results_immediately: true
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const submitData = {
      ...formData,
      start_time: formData.start_time ? new Date(formData.start_time).toISOString() : null,
      end_time: formData.end_time ? new Date(formData.end_time).toISOString() : null,
    };

    if (editingTest) {
      updateMutation.mutate({ id: editingTest.id, data: submitData });
    } else {
      createMutation.mutate(submitData);
    }
  };

  const handleEdit = (test) => {
    setEditingTest(test);
    setFormData({
      course_id: test.course_id || '',
      title: test.title,
      description: test.description || '',
      duration_minutes: test.duration_minutes,
      total_marks: test.total_marks,
      start_time: test.start_time ? format(new Date(test.start_time), "yyyy-MM-dd'T'HH:mm") : '',
      end_time: test.end_time ? format(new Date(test.end_time), "yyyy-MM-dd'T'HH:mm") : '',
      question_ids: test.question_ids || [],
      is_published: test.is_published || false,
      show_results_immediately: test.show_results_immediately !== false
    });
    setShowForm(true);
  };

  const toggleQuestionSelection = (questionId) => {
    const isSelected = formData.question_ids.includes(questionId);
    const newQuestionIds = isSelected
      ? formData.question_ids.filter(id => id !== questionId)
      : [...formData.question_ids, questionId];
    
    const totalMarks = newQuestionIds.reduce((sum, id) => {
      const question = questions.find(q => q.id === id);
      return sum + (question?.marks || 0);
    }, 0);

    setFormData({
      ...formData,
      question_ids: newQuestionIds,
      total_marks: totalMarks
    });
  };

  const availableQuestions = formData.course_id
    ? questions.filter(q => q.course_id === formData.course_id)
    : questions;

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Tests
          </h1>
          <p className="text-gray-600 mt-1">Create and manage assessments</p>
        </div>
        <Button
          onClick={() => {
            resetForm();
            setEditingTest(null);
            setShowForm(true);
          }}
          className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Test
        </Button>
      </div>

      {showForm && (
        <Card className="bg-white/90 backdrop-blur-sm border-none shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{editingTest ? 'Edit Test' : 'Create New Test'}</CardTitle>
            <Button variant="ghost" size="icon" onClick={() => { setShowForm(false); setEditingTest(null); }}>
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Test Title *</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="e.g., Midterm Exam - Physics"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="course">Course</Label>
                    <Select value={formData.course_id} onValueChange={(value) => setFormData({ ...formData, course_id: value, question_ids: [] })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select course (optional)" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={null}>All Courses</SelectItem>
                        {courses.map(course => (
                          <SelectItem key={course.id} value={course.id}>{course.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Test instructions or description..."
                    rows={3}
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="duration">Duration (minutes) *</Label>
                    <Input
                      id="duration"
                      type="number"
                      value={formData.duration_minutes}
                      onChange={(e) => setFormData({ ...formData, duration_minutes: parseInt(e.target.value) })}
                      min="1"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="total_marks">Total Marks</Label>
                    <Input
                      id="total_marks"
                      type="number"
                      value={formData.total_marks}
                      disabled
                      className="bg-gray-100"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="start_time">Start Time</Label>
                    <Input
                      id="start_time"
                      type="datetime-local"
                      value={formData.start_time}
                      onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="end_time">End Time</Label>
                    <Input
                      id="end_time"
                      type="datetime-local"
                      value={formData.end_time}
                      onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-indigo-50 rounded-lg">
                  <div>
                    <Label htmlFor="is_published" className="cursor-pointer">Publish Test</Label>
                    <p className="text-sm text-gray-600">Make test visible to students</p>
                  </div>
                  <Switch
                    id="is_published"
                    checked={formData.is_published}
                    onCheckedChange={(checked) => setFormData({ ...formData, is_published: checked })}
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                  <div>
                    <Label htmlFor="show_results" className="cursor-pointer">Show Results Immediately</Label>
                    <p className="text-sm text-gray-600">Students see results after submission</p>
                  </div>
                  <Switch
                    id="show_results"
                    checked={formData.show_results_immediately}
                    onCheckedChange={(checked) => setFormData({ ...formData, show_results_immediately: checked })}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <Label>Select Questions ({formData.question_ids.length} selected)</Label>
                <div className="max-h-96 overflow-y-auto space-y-2 border rounded-lg p-4">
                  {availableQuestions.length > 0 ? availableQuestions.map(question => (
                    <div
                      key={question.id}
                      className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                        formData.question_ids.includes(question.id)
                          ? 'bg-indigo-50 border-2 border-indigo-300'
                          : 'bg-gray-50 hover:bg-gray-100'
                      }`}
                      onClick={() => toggleQuestionSelection(question.id)}
                    >
                      <Checkbox
                        checked={formData.question_ids.includes(question.id)}
                        onCheckedChange={() => toggleQuestionSelection(question.id)}
                      />
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 mb-1">{question.question_text}</p>
                        <div className="flex gap-2">
                          <Badge variant="outline" className="text-xs">{question.marks} marks</Badge>
                          <Badge variant="secondary" className="text-xs">{question.question_type.replace('_', ' ')}</Badge>
                          {question.topic && <Badge variant="outline" className="text-xs">{question.topic}</Badge>}
                        </div>
                      </div>
                    </div>
                  )) : (
                    <p className="text-center text-gray-500 py-4">
                      No questions available{formData.course_id ? ' for this course' : ''}. Create questions first.
                    </p>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditingTest(null); }}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending || formData.question_ids.length === 0}
                  className="bg-gradient-to-r from-indigo-600 to-purple-600"
                >
                  {createMutation.isPending || updateMutation.isPending ? 'Saving...' : (editingTest ? 'Update Test' : 'Create Test')}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {tests.map(test => (
          <Card key={test.id} className="bg-white/80 backdrop-blur-sm border-none shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{test.title}</h3>
                  {test.description && (
                    <p className="text-sm text-gray-600 mb-3">{test.description}</p>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <Badge variant={test.is_published ? 'default' : 'secondary'}>
                      {test.is_published ? 'Published' : 'Draft'}
                    </Badge>
                    <Badge variant="outline" className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {test.duration_minutes} mins
                    </Badge>
                    <Badge variant="outline" className="flex items-center gap-1">
                      <FileText className="w-3 h-3" />
                      {test.question_ids?.length || 0} questions
                    </Badge>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="icon" variant="ghost" onClick={() => handleEdit(test)}>
                    <Edit className="w-4 h-4 text-indigo-600" />
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => deleteMutation.mutate(test.id)}>
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </Button>
                </div>
              </div>

              <div className="pt-4 border-t">
                <div className="flex justify-between items-center">
                  <span className="text-2xl font-bold text-indigo-600">{test.total_marks} marks</span>
                  {test.start_time && (
                    <span className="text-sm text-gray-600">
                      {format(new Date(test.start_time), 'MMM d, h:mm a')}
                    </span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {tests.length === 0 && (
          <Card className="md:col-span-2 bg-white/80 backdrop-blur-sm border-none shadow-lg">
            <CardContent className="p-12 text-center">
              <FileText className="w-16 h-16 mx-auto text-gray-400 mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No tests created yet</h3>
              <p className="text-gray-600 mb-4">Create your first test to assess students</p>
              <Button onClick={() => setShowForm(true)} className="bg-gradient-to-r from-indigo-600 to-purple-600">
                <Plus className="w-4 h-4 mr-2" />
                Create First Test
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}