import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createPageUrl } from '@/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Clock, ChevronLeft, ChevronRight, Send, CheckCircle, ArrowLeft } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function PublicTestTaking() {
  const [testId, setTestId] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const queryClient = useQueryClient();

  useEffect(() => {
    const storedTestId = localStorage.getItem('selected_test_id');
    const storedEmail = localStorage.getItem('public_student_email');

    if (!storedTestId || !storedEmail) {
      window.location.href = createPageUrl('PublicStudentPortal');
      return;
    }

    setTestId(storedTestId);
    setStudentEmail(storedEmail);
  }, []);

  const { data: test } = useQuery({
    queryKey: ['test', testId],
    queryFn: async () => {
      const tests = await base44.entities.Test.list();
      return tests.find(t => t.id === testId);
    },
    enabled: !!testId,
  });

  const { data: questions = [] } = useQuery({
    queryKey: ['testQuestions', testId],
    queryFn: async () => {
      const allQuestions = await base44.entities.Question.list();
      return test?.question_ids?.map(id => allQuestions.find(q => q.id === id)).filter(Boolean) || [];
    },
    enabled: !!test,
  });

  useEffect(() => {
    if (test && !timeLeft) {
      setTimeLeft(test.duration_minutes * 60);
    }
  }, [test]);

  const submitMutation = useMutation({
    mutationFn: async (attemptData) => {
      return await base44.entities.TestAttempt.create(attemptData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attempts'] });
      setSubmitted(true);
      localStorage.removeItem('selected_test_id');
    },
  });

  useEffect(() => {
    if (submitted || timeLeft <= 0 || !test) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [submitted, timeLeft, test]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAnswerChange = (questionId, answer, selectedOptions) => {
    setAnswers({
      ...answers,
      [questionId]: {
        answer: answer || '',
        selected_options: selectedOptions || []
      }
    });
  };

  const calculateScore = () => {
    let score = 0;
    questions.forEach(question => {
      const userAnswer = answers[question.id];
      if (!userAnswer) return;

      if (question.question_type === 'mcq_single') {
        const correctIndex = question.options?.findIndex(opt => opt.is_correct);
        if (userAnswer.selected_options[0] === correctIndex) {
          score += question.marks;
        } else {
          score -= question.negative_marks || 0;
        }
      } else if (question.question_type === 'mcq_multiple') {
        const correctIndices = question.options?.map((opt, idx) => opt.is_correct ? idx : null).filter(i => i !== null) || [];
        const userIndices = userAnswer.selected_options || [];
        const isCorrect = correctIndices.length === userIndices.length && 
                         correctIndices.every(idx => userIndices.includes(idx));
        if (isCorrect) {
          score += question.marks;
        } else {
          score -= question.negative_marks || 0;
        }
      } else if (question.question_type === 'numerical') {
        if (parseFloat(userAnswer.answer) === parseFloat(question.correct_answer)) {
          score += question.marks;
        } else {
          score -= question.negative_marks || 0;
        }
      }
    });
    return Math.max(0, score);
  };

  const handleSubmit = () => {
    const score = calculateScore();
    const percentage = test.total_marks > 0 ? (score / test.total_marks) * 100 : 0;
    const timeTaken = test.duration_minutes - Math.floor(timeLeft / 60);

    const attemptData = {
      test_id: test.id,
      student_email: studentEmail,
      answers: Object.entries(answers).map(([question_id, answerData]) => ({
        question_id,
        answer: answerData.answer,
        selected_options: answerData.selected_options
      })),
      score,
      percentage,
      time_taken_minutes: timeTaken,
      started_at: new Date().toISOString(),
      submitted_at: new Date().toISOString(),
      is_graded: true
    };

    submitMutation.mutate(attemptData);
  };

  const handleBack = () => {
    localStorage.removeItem('selected_test_id');
    window.location.href = createPageUrl('PublicStudentPortal');
  };

  if (!test || questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600" />
      </div>
    );
  }

  if (submitted) {
    const score = calculateScore();
    const percentage = test.total_marks > 0 ? (score / test.total_marks) * 100 : 0;

    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-6 flex items-center justify-center">
        <Card className="bg-white/90 backdrop-blur-sm border-none shadow-xl max-w-2xl w-full">
          <CardHeader>
            <CardTitle className="text-center text-2xl">Test Submitted Successfully!</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-6">
            <div className="w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
              <span className="text-5xl font-bold text-white">{Math.round(percentage)}%</span>
            </div>
            <div className="space-y-2">
              <p className="text-3xl font-bold text-gray-900">{score} / {test.total_marks}</p>
              <p className="text-gray-600">Your Score</p>
            </div>
            <Alert className="bg-green-50 border-green-200">
              <AlertDescription className="text-center">
                {percentage >= 80 ? '🎉 Excellent work! Outstanding performance!' :
                 percentage >= 60 ? '👍 Good job! Keep practicing!' :
                 percentage >= 40 ? '📚 You can do better! Keep studying!' :
                 '💪 Don\'t give up! Practice more and you\'ll improve!'}
              </AlertDescription>
            </Alert>
            <Button onClick={handleBack} className="bg-gradient-to-r from-green-600 to-emerald-600">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Portal
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const userAnswer = answers[currentQuestion?.id] || { answer: '', selected_options: [] };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-6">
      <Card className="bg-white/90 backdrop-blur-sm border-none shadow-xl max-w-4xl mx-auto">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{test.title}</h2>
              <p className="text-gray-600 mt-1">
                Question {currentQuestionIndex + 1} of {questions.length}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="text-lg px-4 py-2">
                <Clock className="w-5 h-5 mr-2" />
                {formatTime(timeLeft)}
              </Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="bg-green-50 rounded-lg p-6">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-semibold text-gray-900 flex-1">
                {currentQuestion.question_text}
              </h3>
              <Badge variant="secondary">{currentQuestion.marks} marks</Badge>
            </div>

            {currentQuestion.question_type.startsWith('mcq_') && currentQuestion.options && (
              <div className="space-y-3 mt-4">
                {currentQuestion.options.map((option, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-white rounded-lg hover:bg-gray-50 transition-colors">
                    <Checkbox
                      checked={userAnswer.selected_options.includes(index)}
                      onCheckedChange={(checked) => {
                        let newSelected;
                        if (currentQuestion.question_type === 'mcq_single') {
                          newSelected = checked ? [index] : [];
                        } else {
                          newSelected = checked 
                            ? [...userAnswer.selected_options, index]
                            : userAnswer.selected_options.filter(i => i !== index);
                        }
                        handleAnswerChange(currentQuestion.id, '', newSelected);
                      }}
                    />
                    <label className="flex-1 cursor-pointer text-gray-900">
                      {option.text}
                    </label>
                  </div>
                ))}
              </div>
            )}

            {currentQuestion.question_type === 'numerical' && (
              <Input
                type="number"
                step="any"
                value={userAnswer.answer}
                onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value, [])}
                placeholder="Enter your answer"
                className="mt-4"
              />
            )}

            {currentQuestion.question_type === 'subjective' && (
              <Textarea
                value={userAnswer.answer}
                onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value, [])}
                placeholder="Write your answer here..."
                rows={6}
                className="mt-4"
              />
            )}
          </div>

          <div className="flex justify-between items-center pt-4 border-t">
            <Button
              variant="outline"
              onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
              disabled={currentQuestionIndex === 0}
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>

            <div className="flex gap-2">
              {questions.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentQuestionIndex(index)}
                  className={`w-8 h-8 rounded-lg font-semibold transition-colors ${
                    index === currentQuestionIndex
                      ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white'
                      : answers[questions[index].id]
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {index + 1}
                </button>
              ))}
            </div>

            {currentQuestionIndex === questions.length - 1 ? (
              <Button
                onClick={handleSubmit}
                className="bg-gradient-to-r from-green-600 to-emerald-600"
              >
                <Send className="w-4 h-4 mr-2" />
                Submit Test
              </Button>
            ) : (
              <Button
                onClick={() => setCurrentQuestionIndex(Math.min(questions.length - 1, currentQuestionIndex + 1))}
                className="bg-gradient-to-r from-green-600 to-emerald-600"
              >
                Next
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}