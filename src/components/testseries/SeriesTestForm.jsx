import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { X, Plus, Trash2 } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';

export default function SeriesTestForm({ test, seriesId, onClose }) {
  const [formData, setFormData] = useState(test || {
    title: '',
    description: '',
    sections: [
      { name: 'Physics', duration_minutes: 60, question_ids: [] },
      { name: 'Chemistry', duration_minutes: 60, question_ids: [] },
      { name: 'Mathematics', duration_minutes: 60, question_ids: [] }
    ],
    total_duration_minutes: 180,
    total_marks: 300,
    start_time: '',
    end_time: '',
    is_published: false,
    show_leaderboard: true,
    show_solutions: true,
    passing_marks: 100
  });

  const queryClient = useQueryClient();

  const { data: allQuestions = [] } = useQuery({
    queryKey: ['seriesQuestions'],
    queryFn: () => base44.entities.SeriesQuestion.list(),
  });

  const saveMutation = useMutation({
    mutationFn: (data) => {
      if (test) {
        return base44.entities.SeriesTest.update(test.id, data);
      }
      return base44.entities.SeriesTest.create({ ...data, series_id: seriesId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seriesTests', seriesId] });
      onClose();
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const submitData = {
      ...formData,
      total_duration_minutes: parseInt(formData.total_duration_minutes),
      total_marks: parseFloat(formData.total_marks),
      passing_marks: parseFloat(formData.passing_marks) || 0
    };
    saveMutation.mutate(submitData);
  };

  const addSection = () => {
    setFormData({
      ...formData,
      sections: [...formData.sections, { name: '', duration_minutes: 60, question_ids: [] }]
    });
  };

  const updateSection = (index, field, value) => {
    const newSections = [...formData.sections];
    newSections[index] = { ...newSections[index], [field]: value };
    setFormData({ ...formData, sections: newSections });
  };

  const removeSection = (index) => {
    setFormData({
      ...formData,
      sections: formData.sections.filter((_, i) => i !== index)
    });
  };

  const toggleQuestion = (sectionIndex, questionId) => {
    const newSections = [...formData.sections];
    const section = newSections[sectionIndex];
    const questionIds = section.question_ids || [];
    
    if (questionIds.includes(questionId)) {
      section.question_ids = questionIds.filter(id => id !== questionId);
    } else {
      section.question_ids = [...questionIds, questionId];
    }
    
    setFormData({ ...formData, sections: newSections });
  };

  return (
    <Card className="bg-white/90 backdrop-blur-sm border-none shadow-xl">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>{test ? 'Edit Test' : 'Create New Test'}</CardTitle>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </CardHeader>
      <CardContent className="max-h-[70vh] overflow-y-auto">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Test Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., JEE Main Mock Test 1"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="total_duration">Total Duration (minutes) *</Label>
              <Input
                id="total_duration"
                type="number"
                value={formData.total_duration_minutes}
                onChange={(e) => setFormData({ ...formData, total_duration_minutes: e.target.value })}
                min="1"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Test description..."
              rows={3}
            />
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="total_marks">Total Marks *</Label>
              <Input
                id="total_marks"
                type="number"
                value={formData.total_marks}
                onChange={(e) => setFormData({ ...formData, total_marks: e.target.value })}
                min="1"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="passing_marks">Passing Marks</Label>
              <Input
                id="passing_marks"
                type="number"
                value={formData.passing_marks}
                onChange={(e) => setFormData({ ...formData, passing_marks: e.target.value })}
                min="0"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="start_time">Start Time</Label>
              <Input
                id="start_time"
                type="datetime-local"
                value={formData.start_time}
                onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-lg font-semibold">Test Sections</Label>
              <Button type="button" size="sm" variant="outline" onClick={addSection}>
                <Plus className="w-4 h-4 mr-2" />
                Add Section
              </Button>
            </div>

            {formData.sections.map((section, sectionIndex) => (
              <Card key={sectionIndex} className="bg-gray-50">
                <CardContent className="p-4 space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="flex-1 grid md:grid-cols-3 gap-4">
                      <Input
                        placeholder="Section Name (e.g., Physics)"
                        value={section.name}
                        onChange={(e) => updateSection(sectionIndex, 'name', e.target.value)}
                      />
                      <Input
                        type="number"
                        placeholder="Duration (minutes)"
                        value={section.duration_minutes}
                        onChange={(e) => updateSection(sectionIndex, 'duration_minutes', parseInt(e.target.value))}
                      />
                      <div className="text-sm text-gray-600 flex items-center">
                        {section.question_ids?.length || 0} questions selected
                      </div>
                    </div>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() => removeSection(sectionIndex)}
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </Button>
                  </div>

                  <div className="space-y-2 max-h-60 overflow-y-auto border rounded-lg p-3 bg-white">
                    <Label className="text-sm font-semibold">Select Questions:</Label>
                    {allQuestions.length > 0 ? (
                      allQuestions.map(question => (
                        <div key={question.id} className="flex items-start gap-3 p-2 hover:bg-gray-50 rounded">
                          <Checkbox
                            checked={section.question_ids?.includes(question.id)}
                            onCheckedChange={() => toggleQuestion(sectionIndex, question.id)}
                          />
                          <div className="flex-1">
                            <p className="text-sm font-medium line-clamp-2">{question.question_text}</p>
                            <div className="flex gap-2 mt-1">
                              <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded">
                                {question.marks} marks
                              </span>
                              {question.subject && (
                                <span className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded">
                                  {question.subject}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-gray-500 text-center py-4">
                        No questions available. Create questions first in Question Bank.
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div className="flex items-center justify-between p-4 bg-indigo-50 rounded-lg">
              <div>
                <Label htmlFor="is_published">Publish Test</Label>
                <p className="text-xs text-gray-600">Make visible to students</p>
              </div>
              <Switch
                id="is_published"
                checked={formData.is_published}
                onCheckedChange={(checked) => setFormData({ ...formData, is_published: checked })}
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
              <div>
                <Label htmlFor="show_leaderboard">Show Leaderboard</Label>
                <p className="text-xs text-gray-600">Display rankings</p>
              </div>
              <Switch
                id="show_leaderboard"
                checked={formData.show_leaderboard}
                onCheckedChange={(checked) => setFormData({ ...formData, show_leaderboard: checked })}
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
              <div>
                <Label htmlFor="show_solutions">Show Solutions</Label>
                <p className="text-xs text-gray-600">After submission</p>
              </div>
              <Switch
                id="show_solutions"
                checked={formData.show_solutions}
                onCheckedChange={(checked) => setFormData({ ...formData, show_solutions: checked })}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={saveMutation.isPending}
              className="bg-gradient-to-r from-indigo-600 to-purple-600"
            >
              {saveMutation.isPending ? 'Saving...' : (test ? 'Update Test' : 'Create Test')}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}