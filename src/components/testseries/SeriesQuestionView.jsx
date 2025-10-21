import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { CheckCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export default function SeriesQuestionView({ question, onClose }) {
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Question Details</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div>
            <div className="flex flex-wrap gap-2 mb-4">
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
              {question.subject && <Badge variant="outline">{question.subject}</Badge>}
            </div>
            
            <h3 className="text-lg font-semibold mb-3">{question.question_text}</h3>
            
            {question.question_image_url && (
              <img src={question.question_image_url} alt="Question" className="w-full max-h-64 object-contain rounded-lg mb-4 border" />
            )}
          </div>

          {question.question_type.startsWith('mcq') && question.options && (
            <div>
              <h4 className="font-semibold mb-3">Options:</h4>
              <div className="space-y-3">
                {question.options.map((option, index) => (
                  <Card
                    key={index}
                    className={option.is_correct ? 'bg-green-50 border-2 border-green-500' : 'bg-gray-50'}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <span className="font-semibold min-w-[24px]">{String.fromCharCode(65 + index)}.</span>
                        <div className="flex-1">
                          {option.text && <p className="mb-2">{option.text}</p>}
                          {option.image_url && (
                            <img src={option.image_url} alt={`Option ${index + 1}`} className="w-full max-h-32 object-contain rounded border" />
                          )}
                        </div>
                        {option.is_correct && <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {(question.question_type === 'numerical' || question.question_type === 'integer') && (
            <Card className="bg-green-50 border-2 border-green-500">
              <CardContent className="p-4">
                <h4 className="font-semibold mb-2">Correct Answer:</h4>
                <p className="text-2xl font-bold text-green-600">{question.correct_answer}</p>
              </CardContent>
            </Card>
          )}

          {question.negative_marks > 0 && (
            <p className="text-sm text-red-600">
              Negative marking: -{question.negative_marks} marks for incorrect answer
            </p>
          )}

          {question.solution_text && (
            <div>
              <h4 className="font-semibold mb-3">Solution/Explanation:</h4>
              <Card className="bg-blue-50">
                <CardContent className="p-4">
                  <p className="text-gray-700 mb-3">{question.solution_text}</p>
                  {question.solution_image_url && (
                    <img src={question.solution_image_url} alt="Solution" className="w-full max-h-64 object-contain rounded-lg border" />
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}