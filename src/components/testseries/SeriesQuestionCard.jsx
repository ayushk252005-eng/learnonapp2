import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Eye, Edit, Trash2, Image } from 'lucide-react';

export default function SeriesQuestionCard({ question, onView, onEdit, onDelete }) {
  return (
    <Card className="bg-gradient-to-br from-gray-50 to-gray-100 hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-3">
          <div className="flex gap-2 flex-wrap">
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
            {question.question_image_url && (
              <Badge variant="outline" className="bg-blue-50">
                <Image className="w-3 h-3 mr-1" />
                Has Image
              </Badge>
            )}
          </div>
        </div>

        <p className="font-medium text-gray-900 mb-2 line-clamp-3">{question.question_text}</p>

        {question.question_image_url && (
          <img src={question.question_image_url} alt="Question" className="w-full h-32 object-cover rounded-lg mb-3" />
        )}

        <div className="flex justify-between items-center pt-3 border-t">
          <span className="text-sm text-gray-600">
            Negative: -{question.negative_marks || 0}
          </span>
          <div className="flex gap-2">
            <Button size="icon" variant="ghost" onClick={onView}>
              <Eye className="w-4 h-4 text-blue-600" />
            </Button>
            <Button size="icon" variant="ghost" onClick={onEdit}>
              <Edit className="w-4 h-4 text-indigo-600" />
            </Button>
            <Button size="icon" variant="ghost" onClick={onDelete}>
              <Trash2 className="w-4 h-4 text-red-600" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}