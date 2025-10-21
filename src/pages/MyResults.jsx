import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Award, TrendingUp, Calendar, Clock, Target } from 'lucide-react';
import { format } from 'date-fns';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function MyResults() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    fetchUser();
  }, []);

  const { data: attempts = [] } = useQuery({
    queryKey: ['myAttempts', user?.email],
    queryFn: () => base44.entities.TestAttempt.filter({ student_email: user?.email }),
    enabled: !!user?.email,
  });

  const { data: tests = [] } = useQuery({
    queryKey: ['tests'],
    queryFn: () => base44.entities.Test.list(),
  });

  const sortedAttempts = [...attempts].sort((a, b) => 
    new Date(b.submitted_at) - new Date(a.submitted_at)
  );

  const averageScore = attempts.length > 0
    ? attempts.reduce((sum, a) => sum + (a.percentage || 0), 0) / attempts.length
    : 0;

  const totalMarksScored = attempts.reduce((sum, a) => sum + (a.score || 0), 0);
  const totalPossibleMarks = attempts.reduce((sum, a) => {
    const test = tests.find(t => t.id === a.test_id);
    return sum + (test?.total_marks || 0);
  }, 0);

  const performanceData = sortedAttempts.slice(0, 10).reverse().map((attempt, index) => {
    const test = tests.find(t => t.id === attempt.test_id);
    return {
      name: `Test ${sortedAttempts.length - index}`,
      score: Math.round(attempt.percentage || 0)
    };
  });

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          My Results
        </h1>
        <p className="text-gray-600 mt-1">Track your performance and progress</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-none shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-indigo-100 text-sm">Average Score</p>
                <h3 className="text-4xl font-bold mt-2">{Math.round(averageScore)}%</h3>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                <Award className="w-7 h-7" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white border-none shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm">Tests Completed</p>
                <h3 className="text-4xl font-bold mt-2">{attempts.length}</h3>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                <Target className="w-7 h-7" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white border-none shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm">Total Marks</p>
                <h3 className="text-3xl font-bold mt-2">{totalMarksScored}/{totalPossibleMarks}</h3>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-7 h-7" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {performanceData.length > 0 && (
        <Card className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
          <CardHeader>
            <CardTitle>Performance Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="score" 
                  stroke="#4f46e5" 
                  strokeWidth={3}
                  dot={{ fill: '#4f46e5', r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900">Test History</h2>
        <div className="space-y-3">
          {sortedAttempts.length > 0 ? sortedAttempts.map(attempt => {
            const test = tests.find(t => t.id === attempt.test_id);
            if (!test) return null;

            return (
              <Card key={attempt.id} className="bg-white/80 backdrop-blur-sm border-none shadow-lg hover:shadow-xl transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg text-gray-900 mb-2">{test.title}</h3>
                      <div className="flex flex-wrap gap-3 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>{format(new Date(attempt.submitted_at), 'MMM d, yyyy')}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span>{attempt.time_taken_minutes} mins</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-3">
                        <div>
                          <p className="text-3xl font-bold text-gray-900">{Math.round(attempt.percentage)}%</p>
                          <p className="text-sm text-gray-600">{attempt.score}/{test.total_marks} marks</p>
                        </div>
                        <div className={`w-16 h-16 rounded-xl flex items-center justify-center ${
                          attempt.percentage >= 80 ? 'bg-gradient-to-br from-green-500 to-emerald-600' :
                          attempt.percentage >= 60 ? 'bg-gradient-to-br from-blue-500 to-cyan-600' :
                          attempt.percentage >= 40 ? 'bg-gradient-to-br from-yellow-500 to-orange-600' :
                          'bg-gradient-to-br from-red-500 to-pink-600'
                        }`}>
                          <Award className="w-8 h-8 text-white" />
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          }) : (
            <Card className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
              <CardContent className="p-12 text-center">
                <Award className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">No test results yet. Take your first test to see results!</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}