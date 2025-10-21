import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy, Medal, Award, TrendingUp } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

export default function TestLeaderboard() {
  const urlParams = new URLSearchParams(window.location.search);
  const testId = urlParams.get('test_id');

  const { data: test } = useQuery({
    queryKey: ['seriesTest', testId],
    queryFn: async () => {
      const allTests = await base44.entities.SeriesTest.list();
      return allTests.find(t => t.id === testId);
    },
    enabled: !!testId,
  });

  const { data: attempts = [] } = useQuery({
    queryKey: ['testLeaderboard', testId],
    queryFn: () => base44.entities.SeriesAttempt.filter({ test_id: testId }),
    enabled: !!testId,
  });

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: () => base44.entities.User.list(),
  });

  const sortedAttempts = [...attempts].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.time_taken_minutes - b.time_taken_minutes;
  });

  const topScorer = sortedAttempts[0];
  const averageScore = attempts.length > 0
    ? attempts.reduce((sum, a) => sum + (a.percentage || 0), 0) / attempts.length
    : 0;

  const getUser = (email) => {
    return users.find(u => u.email === email);
  };

  if (!test) {
    return (
      <div className="p-6 lg:p-8">
        <div className="text-center py-12">
          <p className="text-gray-600">Loading leaderboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          {test.title}
        </h1>
        <p className="text-gray-600 mt-1">Leaderboard & Rankings</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-yellow-500 to-orange-600 text-white border-none shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-100 text-sm">Top Score</p>
                <h3 className="text-4xl font-bold mt-2">{topScorer ? Math.round(topScorer.percentage) : 0}%</h3>
                {topScorer && (
                  <p className="text-yellow-100 text-sm mt-1">
                    {getUser(topScorer.student_email)?.full_name || 'Student'}
                  </p>
                )}
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                <Trophy className="w-7 h-7" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-none shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-indigo-100 text-sm">Total Participants</p>
                <h3 className="text-4xl font-bold mt-2">{attempts.length}</h3>
                <p className="text-indigo-100 text-sm mt-1">students appeared</p>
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
                <p className="text-green-100 text-sm">Average Score</p>
                <h3 className="text-4xl font-bold mt-2">{Math.round(averageScore)}%</h3>
                <p className="text-green-100 text-sm mt-1">class average</p>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-7 h-7" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top 3 Podium */}
      {sortedAttempts.length >= 3 && (
        <div className="flex justify-center items-end gap-6 py-8">
          {/* Second Place */}
          <Card className="w-48 bg-gradient-to-br from-gray-300 to-gray-400 border-none shadow-xl">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-white rounded-full flex items-center justify-center">
                <Medal className="w-10 h-10 text-gray-500" />
              </div>
              <h3 className="text-6xl font-bold text-white mb-2">2</h3>
              <Avatar className="w-16 h-16 mx-auto mb-3 border-4 border-white">
                <AvatarFallback className="bg-gray-600 text-white text-xl">
                  {getUser(sortedAttempts[1].student_email)?.full_name?.charAt(0) || 'S'}
                </AvatarFallback>
              </Avatar>
              <h4 className="font-semibold text-white text-lg mb-1">
                {getUser(sortedAttempts[1].student_email)?.full_name || 'Student'}
              </h4>
              <p className="text-3xl font-bold text-white">
                {Math.round(sortedAttempts[1].percentage)}%
              </p>
              <p className="text-white/80 text-sm">
                {sortedAttempts[1].score}/{test.total_marks}
              </p>
            </CardContent>
          </Card>

          {/* First Place */}
          <Card className="w-56 bg-gradient-to-br from-yellow-400 to-orange-500 border-none shadow-2xl transform -translate-y-8">
            <CardContent className="p-8 text-center">
              <div className="w-20 h-20 mx-auto mb-4 bg-white rounded-full flex items-center justify-center">
                <Trophy className="w-12 h-12 text-yellow-500" />
              </div>
              <h3 className="text-7xl font-bold text-white mb-2">1</h3>
              <Avatar className="w-20 h-20 mx-auto mb-4 border-4 border-white">
                <AvatarFallback className="bg-yellow-600 text-white text-2xl">
                  {getUser(sortedAttempts[0].student_email)?.full_name?.charAt(0) || 'S'}
                </AvatarFallback>
              </Avatar>
              <h4 className="font-bold text-white text-xl mb-2">
                {getUser(sortedAttempts[0].student_email)?.full_name || 'Student'}
              </h4>
              <p className="text-4xl font-bold text-white">
                {Math.round(sortedAttempts[0].percentage)}%
              </p>
              <p className="text-white/90">
                {sortedAttempts[0].score}/{test.total_marks}
              </p>
            </CardContent>
          </Card>

          {/* Third Place */}
          <Card className="w-48 bg-gradient-to-br from-orange-300 to-orange-500 border-none shadow-xl">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-white rounded-full flex items-center justify-center">
                <Award className="w-10 h-10 text-orange-600" />
              </div>
              <h3 className="text-6xl font-bold text-white mb-2">3</h3>
              <Avatar className="w-16 h-16 mx-auto mb-3 border-4 border-white">
                <AvatarFallback className="bg-orange-700 text-white text-xl">
                  {getUser(sortedAttempts[2].student_email)?.full_name?.charAt(0) || 'S'}
                </AvatarFallback>
              </Avatar>
              <h4 className="font-semibold text-white text-lg mb-1">
                {getUser(sortedAttempts[2].student_email)?.full_name || 'Student'}
              </h4>
              <p className="text-3xl font-bold text-white">
                {Math.round(sortedAttempts[2].percentage)}%
              </p>
              <p className="text-white/80 text-sm">
                {sortedAttempts[2].score}/{test.total_marks}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Full Leaderboard */}
      <Card className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
        <CardHeader>
          <CardTitle>Complete Rankings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {sortedAttempts.map((attempt, index) => {
              const user = getUser(attempt.student_email);
              const isTop3 = index < 3;
              
              return (
                <div
                  key={attempt.id}
                  className={`flex items-center justify-between p-4 rounded-lg transition-all ${
                    isTop3 ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-300' : 'bg-gray-50 hover:bg-gray-100'
                  }`}
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl ${
                      index === 0 ? 'bg-gradient-to-br from-yellow-400 to-orange-500 text-white' :
                      index === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-white' :
                      index === 2 ? 'bg-gradient-to-br from-orange-300 to-orange-500 text-white' :
                      'bg-indigo-100 text-indigo-700'
                    }`}>
                      {index + 1}
                    </div>

                    <Avatar className="w-12 h-12">
                      <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                        {user?.full_name?.charAt(0) || 'S'}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">
                        {user?.full_name || 'Student'}
                        {isTop3 && (
                          <span className="ml-2">
                            {index === 0 ? '🏆' : index === 1 ? '🥈' : '🥉'}
                          </span>
                        )}
                      </h4>
                      <p className="text-sm text-gray-600">{user?.email}</p>
                    </div>

                    <div className="text-right">
                      <p className="text-2xl font-bold text-gray-900">
                        {Math.round(attempt.percentage)}%
                      </p>
                      <p className="text-sm text-gray-600">
                        {attempt.score}/{test.total_marks} marks
                      </p>
                    </div>

                    <div className="text-right">
                      <Badge variant="outline">
                        Percentile: {attempt.percentile}
                      </Badge>
                      <p className="text-sm text-gray-600 mt-1">
                        Time: {attempt.time_taken_minutes}m
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {attempts.length === 0 && (
        <Card className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
          <CardContent className="p-12 text-center">
            <Trophy className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600">No attempts yet. Be the first to take the test!</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}