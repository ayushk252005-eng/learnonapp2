import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Trophy, Clock, Target, TrendingUp, CheckCircle2, XCircle, MinusCircle } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

export default function TestResultView({ attempt, onClose }) {
  const [test, setTest] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [showSolutions, setShowSolutions] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      const testData = await base44.entities.SeriesTest.list();
      const foundTest = testData.find(t => t.id === attempt.test_id);
      setTest(foundTest);

      if (foundTest) {
        const allQuestions = await base44.entities.SeriesQuestion.list();
        const testQuestions = [];
        
        if (foundTest.sections) {
          foundTest.sections.forEach(section => {
            const sectionQuestions = allQuestions.filter(q => 
              section.question_ids?.includes(q.id)
            );
            testQuestions.push(...sectionQuestions);
          });
        }
        
        setQuestions(testQuestions);
      }
    };
    
    loadData();
  }, [attempt]);

  const { data: allAttempts = [] } = useQuery({
    queryKey: ['testAttempts', attempt.test_id],
    queryFn: () => base44.entities.SeriesAttempt.filter({ test_id: attempt.test_id }),
  });

  if (!test) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const totalParticipants = allAttempts.length;
  const avgScore = allAttempts.length > 0
    ? allAttempts.reduce((sum, a) => sum + (a.percentage || 0), 0) / allAttempts.length
    : 0;

  const correctAnswers = attempt.answers?.filter(a => {
    const question = questions.find(q => q.id === a.question_id);
    if (!question) return false;

    if (question.question_type === 'mcq_single') {
      const correctOption = question.options?.findIndex(opt => opt.is_correct);
      return a.selected_options?.[0] === correctOption;
    } else if (question.question_type === 'mcq_multiple') {
      const correctOptions = question.options?.map((opt, i) => opt.is_correct ? i : -1).filter(i => i !== -1);
      const selectedOptions = a.selected_options || [];
      return correctOptions?.length === selectedOptions.length && 
             correctOptions?.every(opt => selectedOptions.includes(opt));
    } else if (question.question_type === 'numerical' || question.question_type === 'integer') {
      return parseFloat(a.answer) === parseFloat(question.correct_answer);
    }
    return false;
  }).length || 0;

  const wrongAnswers = attempt.answers?.filter(a => {
    const question = questions.find(q => q.id === a.question_id);
    if (!question) return false;

    if (question.question_type === 'mcq_single') {
      const correctOption = question.options?.findIndex(opt => opt.is_correct);
      return a.selected_options?.[0] !== correctOption && a.selected_options?.[0] !== undefined;
    } else if (question.question_type === 'mcq_multiple') {
      const correctOptions = question.options?.map((opt, i) => opt.is_correct ? i : -1).filter(i => i !== -1);
      const selectedOptions = a.selected_options || [];
      return selectedOptions.length > 0 && !(correctOptions?.length === selectedOptions.length && 
             correctOptions?.every(opt => selectedOptions.includes(opt)));
    } else if (question.question_type === 'numerical' || question.question_type === 'integer') {
      return a.answer && parseFloat(a.answer) !== parseFloat(question.correct_answer);
    }
    return false;
  }).length || 0;

  const unattempted = questions.length - correctAnswers - wrongAnswers;

  const pieData = [
    { name: 'Correct', value: correctAnswers, color: '#10b981' },
    { name: 'Wrong', value: wrongAnswers, color: '#ef4444' },
    { name: 'Unattempted', value: unattempted, color: '#9ca3af' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={onClose}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{test.title}</h1>
            <p className="text-gray-600">Test Result & Analysis</p>
          </div>
        </div>

        {/* Score Cards */}
        <div className="grid md:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white border-none shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm">Your Score</p>
                  <h3 className="text-4xl font-bold mt-2">{Math.round(attempt.percentage)}%</h3>
                  <p className="text-green-100 text-sm mt-1">{attempt.score}/{test.total_marks}</p>
                </div>
                <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                  <Target className="w-7 h-7" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-none shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-indigo-100 text-sm">Your Rank</p>
                  <h3 className="text-4xl font-bold mt-2">#{attempt.rank}</h3>
                  <p className="text-indigo-100 text-sm mt-1">out of {totalParticipants}</p>
                </div>
                <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                  <Trophy className="w-7 h-7" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white border-none shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100 text-sm">Percentile</p>
                  <h3 className="text-4xl font-bold mt-2">{attempt.percentile}</h3>
                  <p className="text-orange-100 text-sm mt-1">Top performer</p>
                </div>
                <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-7 h-7" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white border-none shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm">Time Taken</p>
                  <h3 className="text-4xl font-bold mt-2">{attempt.time_taken_minutes}</h3>
                  <p className="text-blue-100 text-sm mt-1">minutes</p>
                </div>
                <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                  <Clock className="w-7 h-7" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Performance Analysis */}
        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
            <CardHeader>
              <CardTitle>Performance Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>

              <div className="mt-6 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                    <span>Correct Answers</span>
                  </div>
                  <span className="font-semibold text-green-600">{correctAnswers}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <XCircle className="w-5 h-5 text-red-600" />
                    <span>Wrong Answers</span>
                  </div>
                  <span className="font-semibold text-red-600">{wrongAnswers}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MinusCircle className="w-5 h-5 text-gray-600" />
                    <span>Unattempted</span>
                  </div>
                  <span className="font-semibold text-gray-600">{unattempted}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section-wise Analysis */}
          {attempt.section_wise_scores && attempt.section_wise_scores.length > 0 && (
            <Card className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
              <CardHeader>
                <CardTitle>Section-wise Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {attempt.section_wise_scores.map((section, idx) => (
                    <div key={idx} className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="font-semibold text-gray-900">{section.section_name}</h4>
                        <Badge variant="secondary">
                          {section.correct}/{section.attempted} correct
                        </Badge>
                      </div>
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>Score: {section.score}</span>
                        <span>Attempted: {section.attempted}</span>
                      </div>
                      <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-indigo-600 to-purple-600 h-2 rounded-full"
                          style={{ width: `${(section.correct / section.attempted) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Comparison with Average */}
        <Card className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
          <CardHeader>
            <CardTitle>How You Compare</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-2">Your Score</p>
                <p className="text-3xl font-bold text-green-600">{Math.round(attempt.percentage)}%</p>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg">
                <p className="text-sm text-gray-600 mb-2">Average Score</p>
                <p className="text-3xl font-bold text-gray-600">{Math.round(avgScore)}%</p>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-2">Difference</p>
                <p className={`text-3xl font-bold ${attempt.percentage > avgScore ? 'text-green-600' : 'text-red-600'}`}>
                  {attempt.percentage > avgScore ? '+' : ''}{Math.round(attempt.percentage - avgScore)}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Solutions Section */}
        {test.show_solutions && (
          <Card className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Detailed Solutions</CardTitle>
              <Button
                variant="outline"
                onClick={() => setShowSolutions(!showSolutions)}
              >
                {showSolutions ? 'Hide Solutions' : 'Show Solutions'}
              </Button>
            </CardHeader>
            {showSolutions && (
              <CardContent>
                <div className="space-y-6">
                  {questions.map((question, idx) => {
                    const studentAnswer = attempt.answers?.find(a => a.question_id === question.id);
                    const isCorrect = (() => {
                      if (!studentAnswer) return null;
                      
                      if (question.question_type === 'mcq_single') {
                        const correctOption = question.options?.findIndex(opt => opt.is_correct);
                        return studentAnswer.selected_options?.[0] === correctOption;
                      } else if (question.question_type === 'mcq_multiple') {
                        const correctOptions = question.options?.map((opt, i) => opt.is_correct ? i : -1).filter(i => i !== -1);
                        const selectedOptions = studentAnswer.selected_options || [];
                        return correctOptions?.length === selectedOptions.length && 
                               correctOptions?.every(opt => selectedOptions.includes(opt));
                      } else {
                        return parseFloat(studentAnswer.answer) === parseFloat(question.correct_answer);
                      }
                    })();

                    return (
                      <div key={idx} className={`p-5 rounded-lg border-2 ${
                        isCorrect === null ? 'border-gray-300 bg-gray-50' :
                        isCorrect ? 'border-green-500 bg-green-50' : 
                        'border-red-500 bg-red-50'
                      }`}>
                        <div className="flex items-start justify-between mb-3">
                          <h4 className="font-semibold text-gray-900">Question {idx + 1}</h4>
                          <Badge variant={isCorrect === null ? 'secondary' : isCorrect ? 'default' : 'destructive'}>
                            {isCorrect === null ? 'Not Attempted' : isCorrect ? 'Correct' : 'Wrong'}
                          </Badge>
                        </div>

                        <p className="text-gray-800 mb-3">{question.question_text}</p>
                        
                        {question.question_image_url && (
                          <img src={question.question_image_url} alt="Question" className="max-w-md rounded mb-3" />
                        )}

                        {question.question_type.startsWith('mcq') && question.options && (
                          <div className="space-y-2 mb-4">
                            {question.options.map((option, optIdx) => {
                              const isSelected = studentAnswer?.selected_options?.includes(optIdx);
                              const isCorrectOption = option.is_correct;
                              
                              return (
                                <div
                                  key={optIdx}
                                  className={`p-3 rounded ${
                                    isCorrectOption ? 'bg-green-100 border-2 border-green-500' :
                                    isSelected ? 'bg-red-100 border-2 border-red-500' :
                                    'bg-white'
                                  }`}
                                >
                                  <div className="flex items-center gap-2">
                                    <span className="font-semibold">{String.fromCharCode(65 + optIdx)}.</span>
                                    <span>{option.text}</span>
                                    {isCorrectOption && <CheckCircle2 className="w-5 h-5 text-green-600 ml-auto" />}
                                    {isSelected && !isCorrectOption && <XCircle className="w-5 h-5 text-red-600 ml-auto" />}
                                  </div>
                                  {option.image_url && (
                                    <img src={option.image_url} alt={`Option ${optIdx + 1}`} className="mt-2 max-w-xs rounded" />
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {(question.question_type === 'numerical' || question.question_type === 'integer') && (
                          <div className="space-y-2 mb-4">
                            <div className="flex items-center gap-4">
                              <span className="text-gray-700">Your Answer:</span>
                              <span className={`font-semibold ${isCorrect ? 'text-green-600' : 'text-red-600'}`}>
                                {studentAnswer?.answer || 'Not Attempted'}
                              </span>
                            </div>
                            <div className="flex items-center gap-4">
                              <span className="text-gray-700">Correct Answer:</span>
                              <span className="font-semibold text-green-600">{question.correct_answer}</span>
                            </div>
                          </div>
                        )}

                        {question.solution_text && (
                          <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                            <h5 className="font-semibold text-blue-900 mb-2">Solution:</h5>
                            <p className="text-gray-700 mb-2">{question.solution_text}</p>
                            {question.solution_image_url && (
                              <img src={question.solution_image_url} alt="Solution" className="max-w-md rounded" />
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}