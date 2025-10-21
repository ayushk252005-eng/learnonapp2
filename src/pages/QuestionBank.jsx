import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Edit, Trash2, X, CheckCircle, Eye } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function QuestionBank() {
  const [showForm, setShowForm] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [viewingQuestion, setViewingQuestion] = useState(null);
  const [formData, setFormData] = useState({
    course_id: '',
    question_text: '',
    question_type: 'mcq_single',
    options: [
      { text: '', is_correct: false },
      { text: '', is_correct: false },
      { text: '', is_correct: false },
      { text: '', is_correct: false }
    ],
    correct_answer: '',
    marks: 1,
    negative_marks: 0,
    topic: '',
    difficulty: 'medium',
    explanation: ''
  });

  const queryClient = useQueryClient();

  const { data: courses = [] } = useQuery({
    queryKey: ['courses'],
    queryFn: () => base44.entities.Course.list(),
  });

  const { data: questions = [] } = useQuery({
    queryKey: ['questions'],
    queryFn: () => base44.entities.Question.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Question.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['questions'] });
      setShowForm(false);
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Question.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['questions'] });
      setShowForm(false);
      setEditingQuestion(null);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Question.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['questions'] });
    },
  });

  const resetForm = () => {
    setFormData({
      course_id: '',
      question_text: '',
      question_type: 'mcq_single',
      options: [
        { text: '', is_correct: false },
        { text: '', is_correct: false },
        { text: '', is_correct: false },
        { text: '', is_correct: false }
      ],
      correct_answer: '',
      marks: 1,
      negative_marks: 0,
      topic: '',
      difficulty: 'medium',
      explanation: ''
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const submitData = { ...formData };
    
    if (!formData.question_type.startsWith('mcq_')) {
      delete submitData.options;
    }
    if (formData.question_type !== 'numerical') {
      delete submitData.correct_answer;
    }

    if (editingQuestion) {
      updateMutation.mutate({ id: editingQuestion.id, data: submitData });
    } else {
      createMutation.mutate(submitData);
    }
  };

  const handleEdit = (question) => {
    setEditingQuestion(question);
    setFormData({
      course_id: question.course_id || '',
      question_text: question.question_text,
      question_type: question.question_type,
      options: question.options || [
        { text: '', is_correct: false },
        { text: '', is_correct: false },
        { text: '', is_correct: false },
        { text: '', is_correct: false }
      ],
      correct_answer: question.correct_answer || '',
      marks: question.marks,
      negative_marks: question.negative_marks || 0,
      topic: question.topic || '',
      difficulty: question.difficulty || 'medium',
      explanation: question.explanation || ''
    });
    setShowForm(true);
  };

  const updateOption = (index, field, value) => {
    const newOptions = [...formData.options];
    newOptions[index] = { ...newOptions[index], [field]: value };
    
    if (field === 'is_correct' && formData.question_type === 'mcq_single' && value) {
      newOptions.forEach((opt, i) => {
        if (i !== index) opt.is_correct = false;
      });
    }
    
    setFormData({ ...formData, options: newOptions });
  };

  const questionsByCourse = questions.reduce((acc, question) => {
    const courseId = question.course_id || 'uncategorized';
    if (!acc[courseId]) acc[courseId] = [];
    acc[courseId].push(question);
    return acc;
  }, {});

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Question Bank
          </h1>
          <p className="text-gray-600 mt-1">Build your question library</p>
        </div>
        <Button
          onClick={() => {
            resetForm();
            setEditingQuestion(null);
            setShowForm(true);
          }}
          className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Question
        </Button>
      </div>

      {showForm && (
        <Card className="bg-white/90 backdrop-blur-sm border-none shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{editingQuestion ? 'Edit Question' : 'Add New Question'}</CardTitle>
            <Button variant="ghost" size="icon" onClick={() => { setShowForm(false); setEditingQuestion(null); }}>
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="course">Course</Label>
                  <Select value={formData.course_id} onValueChange={(value) => setFormData({ ...formData, course_id: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select course (optional)" />
                    </SelectTrigger>
                    <SelectContent>
                      {courses.map(course => (
                        <SelectItem key={course.id} value={course.id}>{course.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="question_type">Question Type *</Label>
                  <Select value={formData.question_type} onValueChange={(value) => setFormData({ ...formData, question_type: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mcq_single">MCQ (Single Correct)</SelectItem>
                      <SelectItem value="mcq_multiple">MCQ (Multiple Correct)</SelectItem>
                      <SelectItem value="numerical">Numerical Answer</SelectItem>
                      <SelectItem value="subjective">Subjective/Essay</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="question_text">Question Text *</Label>
                <Textarea
                  id="question_text"
                  value={formData.question_text}
                  onChange={(e) => setFormData({ ...formData, question_text: e.target.value })}
                  placeholder="Enter your question here..."
                  rows={3}
                  required
                />
              </div>

              {formData.question_type.startsWith('mcq_') && (
                <div className="space-y-3">
                  <Label>Answer Options *</Label>
                  {formData.options.map((option, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <Checkbox
                        checked={option.is_correct}
                        onCheckedChange={(checked) => updateOption(index, 'is_correct', checked)}
                      />
                      <Input
                        value={option.text}
                        onChange={(e) => updateOption(index, 'text', e.target.value)}
                        placeholder={`Option ${index + 1}`}
                        className="flex-1"
                      />
                      {option.is_correct && <CheckCircle className="w-5 h-5 text-green-600" />}
                    </div>
                  ))}
                  <p className="text-sm text-gray-600">Check the box to mark correct answer(s)</p>
                </div>
              )}

              {formData.question_type === 'numerical' && (
                <div className="space-y-2">
                  <Label htmlFor="correct_answer">Correct Answer *</Label>
                  <Input
                    id="correct_answer"
                    type="number"
                    step="any"
                    value={formData.correct_answer}
                    onChange={(e) => setFormData({ ...formData, correct_answer: e.target.value })}
                    placeholder="Enter numerical answer"
                    required
                  />
                </div>
              )}

              <div className="grid md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="marks">Marks *</Label>
                  <Input
                    id="marks"
                    type="number"
                    value={formData.marks}
                    onChange={(e) => setFormData({ ...formData, marks: parseFloat(e.target.value) })}
                    min="0"
                    step="0.5"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="negative_marks">Negative Marks</Label>
                  <Input
                    id="negative_marks"
                    type="number"
                    value={formData.negative_marks}
                    onChange={(e) => setFormData({ ...formData, negative_marks: parseFloat(e.target.value) })}
                    min="0"
                    step="0.25"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="topic">Topic</Label>
                  <Input
                    id="topic"
                    value={formData.topic}
                    onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                    placeholder="e.g., Thermodynamics"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="difficulty">Difficulty</Label>
                  <Select value={formData.difficulty} onValueChange={(value) => setFormData({ ...formData, difficulty: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="easy">Easy</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="hard">Hard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="explanation">Explanation/Solution (Optional)</Label>
                <Textarea
                  id="explanation"
                  value={formData.explanation}
                  onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
                  placeholder="Explain the solution or concept..."
                  rows={3}
                />
              </div>

              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditingQuestion(null); }}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="bg-gradient-to-r from-indigo-600 to-purple-600"
                >
                  {createMutation.isPending || updateMutation.isPending ? 'Saving...' : (editingQuestion ? 'Update' : 'Add Question')}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* View Question Dialog */}
      {viewingQuestion && (
        <Dialog open onOpenChange={() => setViewingQuestion(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Question Details</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg mb-2">{viewingQuestion.question_text}</h3>
                <div className="flex flex-wrap gap-2 mb-4">
                  <Badge variant="outline">{viewingQuestion.question_type.replace('_', ' ')}</Badge>
                  <Badge variant="secondary">{viewingQuestion.marks} marks</Badge>
                  {viewingQuestion.difficulty && (
                    <Badge className={
                      viewingQuestion.difficulty === 'easy' ? 'bg-green-100 text-green-700' :
                      viewingQuestion.difficulty === 'hard' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    }>
                      {viewingQuestion.difficulty}
                    </Badge>
                  )}
                  {viewingQuestion.topic && <Badge variant="outline">{viewingQuestion.topic}</Badge>}
                </div>
              </div>

              {viewingQuestion.question_type.startsWith('mcq_') && viewingQuestion.options && (
                <div>
                  <h4 className="font-semibold mb-2">Options:</h4>
                  <div className="space-y-2">
                    {viewingQuestion.options.map((option, index) => (
                      <div
                        key={index}
                        className={`p-3 rounded-lg flex items-center gap-3 ${
                          option.is_correct ? 'bg-green-50 border-2 border-green-500' : 'bg-gray-50'
                        }`}
                      >
                        <span className="font-semibold">{String.fromCharCode(65 + index)}.</span>
                        <span className="flex-1">{option.text}</span>
                        {option.is_correct && <CheckCircle className="w-5 h-5 text-green-600" />}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {viewingQuestion.question_type === 'numerical' && (
                <div className="p-4 bg-green-50 rounded-lg">
                  <h4 className="font-semibold mb-2">Correct Answer:</h4>
                  <p className="text-2xl font-bold text-green-600">{viewingQuestion.correct_answer}</p>
                </div>
              )}

              {viewingQuestion.explanation && (
                <div>
                  <h4 className="font-semibold mb-2">Explanation/Solution:</h4>
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <p className="text-gray-700">{viewingQuestion.explanation}</p>
                  </div>
                </div>
              )}

              {viewingQuestion.negative_marks > 0 && (
                <p className="text-sm text-red-600">
                  Negative marking: -{viewingQuestion.negative_marks} marks for incorrect answer
                </p>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}

      <div className="space-y-6">
        {courses.map(course => {
          const courseQuestions = questionsByCourse[course.id] || [];
          if (courseQuestions.length === 0) return null;

          return (
            <Card key={course.id} className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  {course.name}
                  <Badge variant="secondary">{courseQuestions.length} questions</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {courseQuestions.map(question => (
                    <Card key={question.id} className="bg-gradient-to-br from-gray-50 to-gray-100">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start gap-4">
                          <div className="flex-1">
                            <p className="font-medium text-gray-900 mb-2">{question.question_text}</p>
                            <div className="flex flex-wrap gap-2">
                              <Badge variant="outline">{question.question_type.replace('_', ' ')}</Badge>
                              <Badge variant="secondary">{question.marks} marks</Badge>
                              {question.difficulty && (
                                <Badge className={
                                  question.difficulty === 'easy' ? 'bg-green-100 text-green-700' :
                                  question.difficulty === 'hard' ? 'bg-red-100 text-red-700' :
                                  'bg-yellow-100 text-yellow-700'
                                }>
                                  {question.difficulty}
                                </Badge>
                              )}
                              {question.topic && <Badge variant="outline">{question.topic}</Badge>}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button size="icon" variant="ghost" onClick={() => setViewingQuestion(question)}>
                              <Eye className="w-4 h-4 text-blue-600" />
                            </Button>
                            <Button size="icon" variant="ghost" onClick={() => handleEdit(question)}>
                              <Edit className="w-4 h-4 text-indigo-600" />
                            </Button>
                            <Button size="icon" variant="ghost" onClick={() => deleteMutation.mutate(question.id)}>
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}

        {questionsByCourse.uncategorized && questionsByCourse.uncategorized.length > 0 && (
          <Card className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                Uncategorized
                <Badge variant="secondary">{questionsByCourse.uncategorized.length} questions</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {questionsByCourse.uncategorized.map(question => (
                  <Card key={question.id} className="bg-gradient-to-br from-gray-50 to-gray-100">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex-1">
                          <p className="font-medium text-gray-900 mb-2">{question.question_text}</p>
                          <div className="flex flex-wrap gap-2">
                            <Badge variant="outline">{question.question_type.replace('_', ' ')}</Badge>
                            <Badge variant="secondary">{question.marks} marks</Badge>
                            {question.difficulty && (
                              <Badge className={
                                question.difficulty === 'easy' ? 'bg-green-100 text-green-700' :
                                question.difficulty === 'hard' ? 'bg-red-100 text-red-700' :
                                'bg-yellow-100 text-yellow-700'
                              }>
                                {question.difficulty}
                              </Badge>
                            )}
                            {question.topic && <Badge variant="outline">{question.topic}</Badge>}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="icon" variant="ghost" onClick={() => setViewingQuestion(question)}>
                            <Eye className="w-4 h-4 text-blue-600" />
                          </Button>
                          <Button size="icon" variant="ghost" onClick={() => handleEdit(question)}>
                            <Edit className="w-4 h-4 text-indigo-600" />
                          </Button>
                          <Button size="icon" variant="ghost" onClick={() => deleteMutation.mutate(question.id)}>
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {questions.length === 0 && (
          <Card className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
            <CardContent className="p-12 text-center">
              <Plus className="w-16 h-16 mx-auto text-gray-400 mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No questions yet</h3>
              <p className="text-gray-600 mb-4">Build your question bank to create tests</p>
              <Button onClick={() => setShowForm(true)} className="bg-gradient-to-r from-indigo-600 to-purple-600">
                <Plus className="w-4 h-4 mr-2" />
                Add First Question
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}