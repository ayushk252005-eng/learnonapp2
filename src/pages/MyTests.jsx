import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, FileText, Calendar, PlayCircle, CheckCircle } from 'lucide-react';
import { format, isBefore, isAfter } from 'date-fns';

import TestTaking from '../components/student/TestTaking';

export default function MyTests() {
  const [user, setUser] = useState(null);
  const [selectedTest, setSelectedTest] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    fetchUser();
  }, []);

  const { data: tests = [] } = useQuery({
    queryKey: ['publishedTests'],
    queryFn: () => base44.entities.Test.filter({ is_published: true }),
  });

  const { data: attempts = [] } = useQuery({
    queryKey: ['myAttempts', user?.email],
    queryFn: () => base44.entities.TestAttempt.filter({ student_email: user?.email }),
    enabled: !!user?.email,
  });

  if (selectedTest) {
    return <TestTaking test={selectedTest} user={user} onClose={() => setSelectedTest(null)} />;
  }

  const getTestStatus = (test) => {
    const hasAttempted = attempts.some(a => a.test_id === test.id);
    if (hasAttempted) return 'completed';

    if (!test.start_time || !test.end_time) return 'available';

    const now = new Date();
    const start = new Date(test.start_time);
    const end = new Date(test.end_time);

    if (isBefore(now, start)) return 'upcoming';
    if (isAfter(now, end)) return 'expired';
    return 'active';
  };

  const availableTests = tests.filter(t => ['available', 'active'].includes(getTestStatus(t)));
  const upcomingTests = tests.filter(t => getTestStatus(t) === 'upcoming');
  const completedTests = tests.filter(t => getTestStatus(t) === 'completed');

  const renderTestCard = (test) => {
    const status = getTestStatus(test);
    const canTake = ['available', 'active'].includes(status);

    return (
      <Card key={test.id} className="bg-white/80 backdrop-blur-sm border-none shadow-lg hover:shadow-xl transition-all">
        <CardContent className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{test.title}</h3>
              {test.description && (
                <p className="text-sm text-gray-600 mb-3">{test.description}</p>
              )}
            </div>
            <Badge variant={
              status === 'completed' ? 'default' :
              status === 'active' ? 'destructive' :
              status === 'upcoming' ? 'secondary' : 'outline'
            } className={
              status === 'active' ? 'bg-gradient-to-r from-green-500 to-emerald-600' : ''
            }>
              {status === 'completed' ? 'Completed' :
               status === 'active' ? 'Live Now' :
               status === 'upcoming' ? 'Upcoming' : 'Available'}
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
            <div className="flex items-center gap-2 text-gray-600">
              <Clock className="w-4 h-4" />
              <span>{test.duration_minutes} mins</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <FileText className="w-4 h-4" />
              <span>{test.question_ids?.length || 0} questions</span>
            </div>
          </div>

          {test.start_time && (
            <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
              <Calendar className="w-4 h-4" />
              <span>{format(new Date(test.start_time), 'MMM d, yyyy h:mm a')}</span>
            </div>
          )}

          <div className="flex justify-between items-center pt-4 border-t">
            <span className="text-lg font-bold text-indigo-600">
              {test.total_marks} marks
            </span>
            {canTake ? (
              <Button
                onClick={() => setSelectedTest(test)}
                className="bg-gradient-to-r from-indigo-600 to-purple-600"
              >
                <PlayCircle className="w-4 h-4 mr-2" />
                Start Test
              </Button>
            ) : status === 'completed' ? (
              <Button variant="outline" disabled>
                <CheckCircle className="w-4 h-4 mr-2" />
                Completed
              </Button>
            ) : (
              <Button variant="outline" disabled>
                {status === 'upcoming' ? 'Not Started Yet' : 'Expired'}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          My Tests
        </h1>
        <p className="text-gray-600 mt-1">Take tests and practice</p>
      </div>

      {availableTests.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900">Available Tests</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {availableTests.map(renderTestCard)}
          </div>
        </div>
      )}

      {upcomingTests.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900">Upcoming Tests</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {upcomingTests.map(renderTestCard)}
          </div>
        </div>
      )}

      {completedTests.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900">Completed Tests</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {completedTests.map(renderTestCard)}
          </div>
        </div>
      )}

      {tests.length === 0 && (
        <Card className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
          <CardContent className="p-12 text-center">
            <FileText className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No tests available</h3>
            <p className="text-gray-600">Check back later for new tests</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}