import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Clock, Flag, BookmarkCheck, AlertCircle, CheckCircle2, Circle } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function NTATestInterface({ test, user, onSubmit }) {
  const [currentSection, setCurrentSection] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(test.total_duration_minutes * 60);
  const [sectionTimeRemaining, setSectionTimeRemaining] = useState(
    test.sections?.[0]?.duration_minutes ? test.sections[0].duration_minutes * 60 : test.total_duration_minutes * 60
  );
  const [answers, setAnswers] = useState({});
  const [markedForReview, setMarkedForReview] = useState(new Set());
  const [visited, setVisited] = useState(new Set([0]));
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  const queryClient = useQueryClient();

  useEffect(() => {
    const loadQuestions = async () => {
      const allQuestions = await base44.entities.SeriesQuestion.list();
      const testQuestions = [];
      
      if (test.sections && test.sections.length > 0) {
        test.sections.forEach(section => {
          const sectionQuestions = allQuestions.filter(q => 
            section.question_ids?.includes(q.id)
          );
          testQuestions.push(...sectionQuestions);
        });
      }
      
      setQuestions(testQuestions);
      setLoading(false);
    };
    
    loadQuestions();
  }, [test]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
      
      if (test.sections && test.sections.length > 0) {
        setSectionTimeRemaining(prev => {
          if (prev <= 1) {
            if (currentSection < test.sections.length - 1) {
              setCurrentSection(currentSection + 1);
              setCurrentQuestion(getSectionStartIndex(currentSection + 1));
              return test.sections[currentSection + 1].duration_minutes * 60;
            }
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [currentSection, test.sections]);

  const submitMutation = useMutation({
    mutationFn: async (attemptData) => {
      const attempt = await base44.entities.SeriesAttempt.create(attemptData);
      
      let totalScore = 0;
      const correctAnswers = [];
      const wrongAnswers = [];
      
      questions.forEach((question, index) => {
        const studentAnswer = answers[index];
        if (!studentAnswer) return;

        if (question.question_type === 'mcq_single') {
          const correctOption = question.options?.findIndex(opt => opt.is_correct);
          if (studentAnswer.selected_options?.[0] === correctOption) {
            totalScore += question.marks;
            correctAnswers.push(index);
          } else {
            totalScore -= question.negative_marks || 0;
            wrongAnswers.push(index);
          }
        } else if (question.question_type === 'mcq_multiple') {
          const correctOptions = question.options?.map((opt, i) => opt.is_correct ? i : -1).filter(i => i !== -1);
          const selectedOptions = studentAnswer.selected_options || [];
          const isCorrect = correctOptions?.length === selectedOptions.length && 
                           correctOptions?.every(opt => selectedOptions.includes(opt));
          
          if (isCorrect) {
            totalScore += question.marks;
            correctAnswers.push(index);
          } else if (selectedOptions.length > 0) {
            totalScore -= question.negative_marks || 0;
            wrongAnswers.push(index);
          }
        } else if (question.question_type === 'numerical' || question.question_type === 'integer') {
          if (parseFloat(studentAnswer.answer) === parseFloat(question.correct_answer)) {
            totalScore += question.marks;
            correctAnswers.push(index);
          } else {
            totalScore -= question.negative_marks || 0;
            wrongAnswers.push(index);
          }
        }
      });

      const percentage = (totalScore / test.total_marks) * 100;
      const timeTaken = test.total_duration_minutes - Math.floor(timeRemaining / 60);

      const sectionWiseScores = test.sections?.map((section, idx) => {
        const startIdx = getSectionStartIndex(idx);
        const endIdx = startIdx + (section.question_ids?.length || 0);
        const sectionQuestions = questions.slice(startIdx, endIdx);
        
        let sectionScore = 0;
        let attempted = 0;
        let correct = 0;

        sectionQuestions.forEach((q, i) => {
          const globalIdx = startIdx + i;
          if (answers[globalIdx]) {
            attempted++;
            if (correctAnswers.includes(globalIdx)) {
              correct++;
              sectionScore += q.marks;
            } else if (wrongAnswers.includes(globalIdx)) {
              sectionScore -= q.negative_marks || 0;
            }
          }
        });

        return {
          section_name: section.name,
          score: sectionScore,
          attempted,
          correct
        };
      });

      await base44.entities.SeriesAttempt.update(attempt.id, {
        score: totalScore,
        percentage,
        time_taken_minutes: timeTaken,
        section_wise_scores: sectionWiseScores,
        submitted_at: new Date().toISOString()
      });

      const allAttempts = await base44.entities.SeriesAttempt.filter({ test_id: test.id });
      const sortedAttempts = allAttempts.sort((a, b) => (b.score || 0) - (a.score || 0));
      const rank = sortedAttempts.findIndex(a => a.id === attempt.id) + 1;
      const percentile = ((allAttempts.length - rank + 1) / allAttempts.length) * 100;

      await base44.entities.SeriesAttempt.update(attempt.id, {
        rank,
        percentile: Math.round(percentile * 100) / 100
      });

      return attempt;
    },
    onSuccess: (attempt) => {
      queryClient.invalidateQueries({ queryKey: ['seriesAttempts'] });
      onSubmit(attempt);
    },
  });

  const handleAutoSubmit = () => {
    handleSubmit();
  };

  const handleSubmit = () => {
    const answersArray = Object.keys(answers).map(questionIndex => ({
      question_id: questions[parseInt(questionIndex)]?.id,
      ...answers[questionIndex],
      is_marked_for_review: markedForReview.has(parseInt(questionIndex))
    }));

    submitMutation.mutate({
      test_id: test.id,
      student_email: user.email,
      answers: answersArray,
      started_at: new Date(Date.now() - (test.total_duration_minutes * 60 - timeRemaining) * 1000).toISOString()
    });
  };

  const getSectionStartIndex = (sectionIdx) => {
    if (!test.sections) return 0;
    let startIdx = 0;
    for (let i = 0; i < sectionIdx; i++) {
      startIdx += test.sections[i].question_ids?.length || 0;
    }
    return startIdx;
  };

  const getSectionEndIndex = (sectionIdx) => {
    return getSectionStartIndex(sectionIdx) + (test.sections?.[sectionIdx]?.question_ids?.length || 0);
  };

  const getCurrentSectionQuestions = () => {
    if (!test.sections) return questions;
    const startIdx = getSectionStartIndex(currentSection);
    const endIdx = getSectionEndIndex(currentSection);
    return questions.slice(startIdx, endIdx);
  };

  const navigateToQuestion = (index) => {
    setCurrentQuestion(index);
    setVisited(new Set([...visited, index]));
  };

  const handleAnswer = (answer) => {
    setAnswers({ ...answers, [currentQuestion]: answer });
  };

  const handleMarkForReview = () => {
    const newMarked = new Set(markedForReview);
    if (newMarked.has(currentQuestion)) {
      newMarked.delete(currentQuestion);
    } else {
      newMarked.add(currentQuestion);
    }
    setMarkedForReview(newMarked);
  };

  const getQuestionStatus = (index) => {
    if (answers[index] && markedForReview.has(index)) return 'answered-marked';
    if (answers[index]) return 'answered';
    if (markedForReview.has(index)) return 'marked';
    if (visited.has(index)) return 'not-answered';
    return 'not-visited';
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const currentQuestionData = questions[currentQuestion];
  const sectionQuestions = getCurrentSectionQuestions();
  const localQuestionIndex = currentQuestion - getSectionStartIndex(currentSection);

  const stats = {
    answered: Object.keys(answers).filter(k => !markedForReview.has(parseInt(k))).length,
    notAnswered: visited.size - Object.keys(answers).length - markedForReview.size,
    marked: Array.from(markedForReview).filter(k => !answers[k]).length,
    answeredMarked: Array.from(markedForReview).filter(k => answers[k]).length,
    notVisited: questions.length - visited.size
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading test...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-screen-2xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div>
                <h2 className="font-bold text-gray-900">{test.title}</h2>
                <p className="text-sm text-gray-600">{user.full_name}</p>
              </div>
            </div>

            <div className="flex items-center gap-6">
              {test.sections && test.sections.length > 0 && (
                <div className="text-center">
                  <div className="flex items-center gap-2 text-orange-600">
                    <Clock className="w-5 h-5" />
                    <span className="text-lg font-bold">{formatTime(sectionTimeRemaining)}</span>
                  </div>
                  <p className="text-xs text-gray-600">Section Time</p>
                </div>
              )}
              
              <div className="text-center">
                <div className={`flex items-center gap-2 ${timeRemaining < 300 ? 'text-red-600 animate-pulse' : 'text-indigo-600'}`}>
                  <Clock className="w-5 h-5" />
                  <span className="text-xl font-bold">{formatTime(timeRemaining)}</span>
                </div>
                <p className="text-xs text-gray-600">Time Remaining</p>
              </div>

              <Button
                onClick={() => setShowSubmitDialog(true)}
                className="bg-green-600 hover:bg-green-700"
              >
                Submit Test
              </Button>
            </div>
          </div>

          {/* Section Tabs */}
          {test.sections && test.sections.length > 1 && (
            <div className="flex gap-2 mt-4 border-t pt-3">
              {test.sections.map((section, idx) => (
                <Button
                  key={idx}
                  variant={currentSection === idx ? 'default' : 'outline'}
                  onClick={() => {
                    setCurrentSection(idx);
                    setCurrentQuestion(getSectionStartIndex(idx));
                  }}
                  className={currentSection === idx ? 'bg-indigo-600' : ''}
                >
                  {section.name}
                </Button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-screen-2xl mx-auto p-4">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr,400px] gap-4">
          {/* Question Panel */}
          <Card className="bg-white">
            <CardContent className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-semibold">
                    Question {currentQuestion + 1} of {questions.length}
                  </h3>
                  {test.sections && (
                    <p className="text-sm text-gray-600">
                      Section: {test.sections[currentSection]?.name} 
                      {' '}({localQuestionIndex + 1} of {sectionQuestions.length})
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  <Badge variant="outline">+{currentQuestionData?.marks} marks</Badge>
                  {currentQuestionData?.negative_marks > 0 && (
                    <Badge variant="destructive">-{currentQuestionData.negative_marks}</Badge>
                  )}
                </div>
              </div>

              {currentQuestionData && (
                <div className="space-y-6">
                  <div className="prose max-w-none">
                    <p className="text-gray-900 text-lg mb-4">{currentQuestionData.question_text}</p>
                    {currentQuestionData.question_image_url && (
                      <img
                        src={currentQuestionData.question_image_url}
                        alt="Question"
                        className="max-w-full h-auto rounded-lg border mb-4"
                      />
                    )}
                  </div>

                  {/* Answer Options */}
                  <div className="space-y-3">
                    {currentQuestionData.question_type === 'mcq_single' && (
                      <div className="space-y-3">
                        {currentQuestionData.options?.map((option, idx) => (
                          <Card
                            key={idx}
                            className={`cursor-pointer transition-all ${
                              answers[currentQuestion]?.selected_options?.[0] === idx
                                ? 'border-2 border-indigo-600 bg-indigo-50'
                                : 'hover:bg-gray-50'
                            }`}
                            onClick={() => handleAnswer({ selected_options: [idx] })}
                          >
                            <CardContent className="p-4">
                              <div className="flex items-start gap-3">
                                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                                  answers[currentQuestion]?.selected_options?.[0] === idx
                                    ? 'border-indigo-600 bg-indigo-600'
                                    : 'border-gray-300'
                                }`}>
                                  {answers[currentQuestion]?.selected_options?.[0] === idx && (
                                    <div className="w-3 h-3 bg-white rounded-full"></div>
                                  )}
                                </div>
                                <div className="flex-1">
                                  <span className="font-semibold mr-2">{String.fromCharCode(65 + idx)}.</span>
                                  {option.text && <span>{option.text}</span>}
                                  {option.image_url && (
                                    <img src={option.image_url} alt={`Option ${idx + 1}`} className="mt-2 max-w-sm rounded" />
                                  )}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}

                    {currentQuestionData.question_type === 'mcq_multiple' && (
                      <div className="space-y-3">
                        <p className="text-sm text-gray-600 mb-2">Select all correct answers:</p>
                        {currentQuestionData.options?.map((option, idx) => (
                          <Card
                            key={idx}
                            className={`cursor-pointer transition-all ${
                              answers[currentQuestion]?.selected_options?.includes(idx)
                                ? 'border-2 border-indigo-600 bg-indigo-50'
                                : 'hover:bg-gray-50'
                            }`}
                            onClick={() => {
                              const current = answers[currentQuestion]?.selected_options || [];
                              const newSelection = current.includes(idx)
                                ? current.filter(i => i !== idx)
                                : [...current, idx];
                              handleAnswer({ selected_options: newSelection });
                            }}
                          >
                            <CardContent className="p-4">
                              <div className="flex items-start gap-3">
                                <div className={`w-6 h-6 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                                  answers[currentQuestion]?.selected_options?.includes(idx)
                                    ? 'border-indigo-600 bg-indigo-600'
                                    : 'border-gray-300'
                                }`}>
                                  {answers[currentQuestion]?.selected_options?.includes(idx) && (
                                    <CheckCircle2 className="w-4 h-4 text-white" />
                                  )}
                                </div>
                                <div className="flex-1">
                                  <span className="font-semibold mr-2">{String.fromCharCode(65 + idx)}.</span>
                                  {option.text && <span>{option.text}</span>}
                                  {option.image_url && (
                                    <img src={option.image_url} alt={`Option ${idx + 1}`} className="mt-2 max-w-sm rounded" />
                                  )}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}

                    {(currentQuestionData.question_type === 'numerical' || currentQuestionData.question_type === 'integer') && (
                      <div className="space-y-3">
                        <p className="text-sm text-gray-600 mb-2">
                          Enter your answer (numerical value only):
                        </p>
                        <Input
                          type="number"
                          step={currentQuestionData.question_type === 'numerical' ? 'any' : '1'}
                          value={answers[currentQuestion]?.answer || ''}
                          onChange={(e) => handleAnswer({ answer: e.target.value })}
                          placeholder="Enter your answer"
                          className="text-lg p-4"
                        />
                      </div>
                    )}
                  </div>

                  {/* Navigation Buttons */}
                  <div className="flex justify-between items-center pt-6 border-t">
                    <div className="flex gap-3">
                      <Button
                        variant="outline"
                        onClick={handleMarkForReview}
                        className={markedForReview.has(currentQuestion) ? 'bg-yellow-50 border-yellow-500' : ''}
                      >
                        <Flag className="w-4 h-4 mr-2" />
                        {markedForReview.has(currentQuestion) ? 'Unmark' : 'Mark for Review'}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => handleAnswer(null)}
                      >
                        Clear Response
                      </Button>
                    </div>

                    <div className="flex gap-3">
                      <Button
                        variant="outline"
                        onClick={() => {
                          if (answers[currentQuestion]) {
                            handleMarkForReview();
                          }
                          if (currentQuestion < questions.length - 1) {
                            navigateToQuestion(currentQuestion + 1);
                          }
                        }}
                      >
                        Save & Next
                      </Button>
                      {currentQuestion < questions.length - 1 && (
                        <Button
                          onClick={() => navigateToQuestion(currentQuestion + 1)}
                          className="bg-indigo-600"
                        >
                          Next
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Right Panel - Question Palette */}
          <div className="space-y-4">
            {/* Stats Summary */}
            <Card className="bg-white sticky top-[180px]">
              <CardContent className="p-4">
                <h3 className="font-semibold mb-4">Question Palette</h3>
                
                <div className="space-y-3 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-green-500 rounded"></div>
                      <span>Answered</span>
                    </div>
                    <span className="font-semibold">{stats.answered}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-red-500 rounded"></div>
                      <span>Not Answered</span>
                    </div>
                    <span className="font-semibold">{stats.notAnswered}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-gray-300 rounded"></div>
                      <span>Not Visited</span>
                    </div>
                    <span className="font-semibold">{stats.notVisited}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-purple-500 rounded"></div>
                      <span>Marked for Review</span>
                    </div>
                    <span className="font-semibold">{stats.marked}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-green-500 rounded border-2 border-purple-500"></div>
                      <span>Answered & Marked</span>
                    </div>
                    <span className="font-semibold">{stats.answeredMarked}</span>
                  </div>
                </div>

                {/* Question Numbers Grid */}
                <div className="grid grid-cols-5 gap-2">
                  {questions.map((_, index) => {
                    const status = getQuestionStatus(index);
                    return (
                      <button
                        key={index}
                        onClick={() => navigateToQuestion(index)}
                        className={`w-full aspect-square rounded flex items-center justify-center font-semibold text-sm transition-all ${
                          index === currentQuestion
                            ? 'ring-2 ring-indigo-600 ring-offset-2'
                            : ''
                        } ${
                          status === 'answered'
                            ? 'bg-green-500 text-white'
                            : status === 'answered-marked'
                            ? 'bg-green-500 text-white border-4 border-purple-500'
                            : status === 'marked'
                            ? 'bg-purple-500 text-white'
                            : status === 'not-answered'
                            ? 'bg-red-500 text-white'
                            : 'bg-gray-300 text-gray-700'
                        }`}
                      >
                        {index + 1}
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Submit Confirmation Dialog */}
      <AlertDialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Submit Test?</AlertDialogTitle>
            <AlertDialogDescription>
              <div className="space-y-3 mt-4">
                <p>Are you sure you want to submit the test? You cannot change your answers after submission.</p>
                <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Answered:</span>
                    <span className="font-semibold text-green-600">{stats.answered}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Not Answered:</span>
                    <span className="font-semibold text-red-600">{stats.notAnswered}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Not Visited:</span>
                    <span className="font-semibold text-gray-600">{stats.notVisited}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Marked for Review:</span>
                    <span className="font-semibold text-purple-600">{stats.marked + stats.answeredMarked}</span>
                  </div>
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleSubmit}
              className="bg-green-600 hover:bg-green-700"
              disabled={submitMutation.isPending}
            >
              {submitMutation.isPending ? 'Submitting...' : 'Submit Test'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}