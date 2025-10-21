import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Image as ImageIcon, FileText, Eye } from 'lucide-react';

import SeriesQuestionForm from '../components/testseries/SeriesQuestionForm';
import SeriesQuestionCard from '../components/testseries/SeriesQuestionCard';
import SeriesQuestionView from '../components/testseries/SeriesQuestionView';

export default function SeriesQuestionBank() {
  const [showForm, setShowForm] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [viewingQuestion, setViewingQuestion] = useState(null);

  const queryClient = useQueryClient();

  const { data: questions = [] } = useQuery({
    queryKey: ['seriesQuestions'],
    queryFn: () => base44.entities.SeriesQuestion.list('-created_date'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.SeriesQuestion.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seriesQuestions'] });
    },
  });

  const questionsBySubject = questions.reduce((acc, q) => {
    const subject = q.subject || 'Uncategorized';
    if (!acc[subject]) acc[subject] = [];
    acc[subject].push(q);
    return acc;
  }, {});

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Test Series Question Bank
          </h1>
          <p className="text-gray-600 mt-1">Create questions for test series</p>
        </div>
        <Button
          onClick={() => {
            setEditingQuestion(null);
            setShowForm(true);
          }}
          className="bg-gradient-to-r from-indigo-600 to-purple-600"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Question
        </Button>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-none shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-indigo-100 text-sm">Total Questions</p>
                <h3 className="text-4xl font-bold mt-2">{questions.length}</h3>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                <FileText className="w-7 h-7" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white border-none shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm">With Images</p>
                <h3 className="text-4xl font-bold mt-2">
                  {questions.filter(q => q.question_image_url).length}
                </h3>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                <ImageIcon className="w-7 h-7" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white border-none shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm">Subjects</p>
                <h3 className="text-4xl font-bold mt-2">{Object.keys(questionsBySubject).length}</h3>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                <FileText className="w-7 h-7" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {showForm && (
        <SeriesQuestionForm
          question={editingQuestion}
          onClose={() => {
            setShowForm(false);
            setEditingQuestion(null);
          }}
        />
      )}

      {viewingQuestion && (
        <SeriesQuestionView
          question={viewingQuestion}
          onClose={() => setViewingQuestion(null)}
        />
      )}

      <div className="space-y-6">
        {Object.entries(questionsBySubject).map(([subject, subjectQuestions]) => (
          <Card key={subject} className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                {subject}
                <span className="text-sm font-normal text-gray-600">
                  ({subjectQuestions.length} questions)
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {subjectQuestions.map(question => (
                  <SeriesQuestionCard
                    key={question.id}
                    question={question}
                    onView={() => setViewingQuestion(question)}
                    onEdit={() => {
                      setEditingQuestion(question);
                      setShowForm(true);
                    }}
                    onDelete={() => deleteMutation.mutate(question.id)}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {questions.length === 0 && (
        <Card className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
          <CardContent className="p-12 text-center">
            <FileText className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No questions yet</h3>
            <p className="text-gray-600 mb-4">Create questions to use in your test series</p>
            <Button onClick={() => setShowForm(true)} className="bg-gradient-to-r from-indigo-600 to-purple-600">
              <Plus className="w-4 h-4 mr-2" />
              Create First Question
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}