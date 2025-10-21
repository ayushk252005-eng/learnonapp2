import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { X, Upload, Plus, Trash2, CheckCircle } from 'lucide-react';

export default function SeriesQuestionForm({ question, onClose }) {
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState(question || {
    question_text: '',
    question_image_url: '',
    question_type: 'mcq_single',
    options: [
      { text: '', image_url: '', is_correct: false },
      { text: '', image_url: '', is_correct: false },
      { text: '', image_url: '', is_correct: false },
      { text: '', image_url: '', is_correct: false }
    ],
    correct_answer: '',
    marks: 4,
    negative_marks: 1,
    solution_text: '',
    solution_image_url: '',
    difficulty: 'medium',
    subject: ''
  });

  const queryClient = useQueryClient();

  const saveMutation = useMutation({
    mutationFn: (data) => {
      if (question) {
        return base44.entities.SeriesQuestion.update(question.id, data);
      }
      return base44.entities.SeriesQuestion.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seriesQuestions'] });
      onClose();
    },
  });

  const handleImageUpload = async (e, field) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setFormData({ ...formData, [field]: file_url });
    setUploading(false);
  };

  const handleOptionImageUpload = async (e, index) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    const newOptions = [...formData.options];
    newOptions[index].image_url = file_url;
    setFormData({ ...formData, options: newOptions });
    setUploading(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const submitData = { ...formData };
    
    if (!formData.question_type.startsWith('mcq')) {
      delete submitData.options;
    }
    if (formData.question_type !== 'numerical' && formData.question_type !== 'integer') {
      delete submitData.correct_answer;
    }

    submitData.marks = parseFloat(formData.marks);
    submitData.negative_marks = parseFloat(formData.negative_marks);

    saveMutation.mutate(submitData);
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

  const addOption = () => {
    setFormData({
      ...formData,
      options: [...formData.options, { text: '', image_url: '', is_correct: false }]
    });
  };

  const removeOption = (index) => {
    setFormData({
      ...formData,
      options: formData.options.filter((_, i) => i !== index)
    });
  };

  return (
    <Card className="bg-white/90 backdrop-blur-sm border-none shadow-xl">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>{question ? 'Edit Question' : 'Create New Question'}</CardTitle>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </CardHeader>
      <CardContent className="max-h-[70vh] overflow-y-auto">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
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
                  <SelectItem value="integer">Integer Type</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="subject">Subject *</Label>
              <Input
                id="subject"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="e.g., Physics, Chemistry, Mathematics"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="question_text">Question Text *</Label>
            <Textarea
              id="question_text"
              value={formData.question_text}
              onChange={(e) => setFormData({ ...formData, question_text: e.target.value })}
              placeholder="Enter your question here..."
              rows={4}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="question_image">Question Image (Optional)</Label>
            <div className="flex gap-4 items-center">
              <Input
                id="question_image"
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, 'question_image_url')}
                disabled={uploading}
              />
              {formData.question_image_url && (
                <img src={formData.question_image_url} alt="Question" className="w-20 h-20 object-cover rounded" />
              )}
            </div>
          </div>

          {formData.question_type.startsWith('mcq') && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Answer Options *</Label>
                <Button type="button" size="sm" variant="outline" onClick={addOption}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Option
                </Button>
              </div>
              {formData.options.map((option, index) => (
                <Card key={index} className="bg-gray-50">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-start gap-3">
                      <Checkbox
                        checked={option.is_correct}
                        onCheckedChange={(checked) => updateOption(index, 'is_correct', checked)}
                        className="mt-2"
                      />
                      <div className="flex-1 space-y-2">
                        <Input
                          value={option.text}
                          onChange={(e) => updateOption(index, 'text', e.target.value)}
                          placeholder={`Option ${index + 1}`}
                        />
                        <div className="flex gap-2 items-center">
                          <Input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleOptionImageUpload(e, index)}
                            disabled={uploading}
                            className="text-sm"
                          />
                          {option.image_url && (
                            <img src={option.image_url} alt={`Option ${index + 1}`} className="w-12 h-12 object-cover rounded" />
                          )}
                        </div>
                      </div>
                      {option.is_correct && <CheckCircle className="w-5 h-5 text-green-600 mt-2" />}
                      {formData.options.length > 2 && (
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          onClick={() => removeOption(index)}
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
              <p className="text-sm text-gray-600">Check the box to mark correct answer(s)</p>
            </div>
          )}

          {(formData.question_type === 'numerical' || formData.question_type === 'integer') && (
            <div className="space-y-2">
              <Label htmlFor="correct_answer">Correct Answer *</Label>
              <Input
                id="correct_answer"
                type="number"
                step={formData.question_type === 'numerical' ? 'any' : '1'}
                value={formData.correct_answer}
                onChange={(e) => setFormData({ ...formData, correct_answer: e.target.value })}
                placeholder="Enter correct numerical answer"
                required
              />
            </div>
          )}

          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="marks">Marks *</Label>
              <Input
                id="marks"
                type="number"
                value={formData.marks}
                onChange={(e) => setFormData({ ...formData, marks: e.target.value })}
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
                onChange={(e) => setFormData({ ...formData, negative_marks: e.target.value })}
                min="0"
                step="0.25"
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
            <Label htmlFor="solution_text">Solution/Explanation</Label>
            <Textarea
              id="solution_text"
              value={formData.solution_text}
              onChange={(e) => setFormData({ ...formData, solution_text: e.target.value })}
              placeholder="Detailed solution..."
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="solution_image">Solution Image (Optional)</Label>
            <div className="flex gap-4 items-center">
              <Input
                id="solution_image"
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, 'solution_image_url')}
                disabled={uploading}
              />
              {formData.solution_image_url && (
                <img src={formData.solution_image_url} alt="Solution" className="w-20 h-20 object-cover rounded" />
              )}
            </div>
          </div>

          {uploading && <p className="text-sm text-gray-600">Uploading image...</p>}

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={saveMutation.isPending}
              className="bg-gradient-to-r from-indigo-600 to-purple-600"
            >
              {saveMutation.isPending ? 'Saving...' : (question ? 'Update Question' : 'Create Question')}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}