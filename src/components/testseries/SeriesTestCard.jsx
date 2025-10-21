import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2, Clock, FileText, Trophy, Eye } from 'lucide-react';
import { format } from 'date-fns';

export default function SeriesTestCard({ test, seriesId, onEdit, onDelete }) {
  return (
    <Card className="bg-white/80 backdrop-blur-sm border-none shadow-lg hover:shadow-xl transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <Badge variant={test.is_published ? 'default' : 'secondary'}>
            {test.is_published ? 'Published' : 'Draft'}
          </Badge>
          <div className="flex gap-2">
            {test.show_leaderboard && (
              <Badge variant="outline" className="bg-green-50">
                <Trophy className="w-3 h-3 mr-1" />
                Leaderboard
              </Badge>
            )}
          </div>
        </div>

        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
          {test.title}
        </h3>

        {test.description && (
          <p className="text-sm text-gray-600 mb-4 line-clamp-2">
            {test.description}
          </p>
        )}

        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Clock className="w-4 h-4" />
            <span>{test.total_duration_minutes} minutes</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <FileText className="w-4 h-4" />
            <span>{test.sections?.length || 0} sections • {test.total_marks} marks</span>
          </div>
          {test.start_time && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span>Starts: {format(new Date(test.start_time), 'MMM d, h:mm a')}</span>
            </div>
          )}
        </div>

        {test.sections && test.sections.length > 0 && (
          <div className="mb-4">
            <p className="text-xs font-semibold text-gray-700 mb-2">Sections:</p>
            <div className="flex flex-wrap gap-2">
              {test.sections.map((section, idx) => (
                <Badge key={idx} variant="outline" className="text-xs">
                  {section.name}: {section.question_ids?.length || 0}Q
                </Badge>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-between items-center pt-4 border-t">
          <div>
            <span className="text-sm text-gray-600">Passing: </span>
            <span className="font-semibold text-indigo-600">{test.passing_marks || 0}</span>
          </div>
          <div className="flex gap-2">
            <Link to={createPageUrl('TestLeaderboard') + `?test_id=${test.id}`}>
              <Button size="icon" variant="ghost" title="View Leaderboard">
                <Trophy className="w-4 h-4 text-green-600" />
              </Button>
            </Link>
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