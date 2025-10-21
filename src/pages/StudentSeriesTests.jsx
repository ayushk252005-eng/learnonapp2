import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, FileText, Trophy, PlayCircle, CheckCircle, IndianRupee } from 'lucide-react';
import { format, isBefore, isAfter } from 'date-fns';

import NTATestInterface from '../components/testseries/NTATestInterface';
import TestResultView from '../components/testseries/TestResultView';

export default function StudentSeriesTests() {
  const [user, setUser] = useState(null);
  const [selectedTest, setSelectedTest] = useState(null);
  const [testResult, setTestResult] = useState(null);
  const [selectedSeries, setSelectedSeries] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    fetchUser();
  }, []);

  const { data: allSeries = [] } = useQuery({
    queryKey: ['publishedTestSeries'],
    queryFn: () => base44.entities.TestSeries.filter({ is_published: true }),
  });

  const { data: purchases = [] } = useQuery({
    queryKey: ['myPurchases', user?.email],
    queryFn: () => base44.entities.SeriesPurchase.filter({ 
      student_email: user?.email,
      payment_status: 'completed'
    }),
    enabled: !!user?.email,
  });

  const { data: allTests = [] } = useQuery({
    queryKey: ['seriesTests'],
    queryFn: () => base44.entities.SeriesTest.filter({ is_published: true }),
  });

  const { data: attempts = [] } = useQuery({
    queryKey: ['mySeriesAttempts', user?.email],
    queryFn: () => base44.entities.SeriesAttempt.filter({ student_email: user?.email }),
    enabled: !!user?.email,
  });

  const purchasedSeriesIds = purchases.map(p => p.series_id);
  const availableSeries = allSeries.filter(s => s.is_free || purchasedSeriesIds.includes(s.id));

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

  if (testResult) {
    return (
      <TestResultView
        attempt={testResult}
        onClose={() => {
          setTestResult(null);
          setSelectedTest(null);
        }}
      />
    );
  }

  if (selectedTest) {
    return (
      <NTATestInterface
        test={selectedTest}
        user={user}
        onSubmit={(attempt) => setTestResult(attempt)}
      />
    );
  }

  const testsForSeries = selectedSeries 
    ? allTests.filter(t => t.series_id === selectedSeries.id)
    : [];

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          Test Series
        </h1>
        <p className="text-gray-600 mt-1">Take tests and compete with others</p>
      </div>

      {!selectedSeries ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {availableSeries.map(series => {
            const seriesTests = allTests.filter(t => t.series_id === series.id);
            const completedTests = seriesTests.filter(t => 
              attempts.some(a => a.test_id === t.id)
            ).length;

            return (
              <Card key={series.id} className="bg-white/80 backdrop-blur-sm border-none shadow-lg hover:shadow-xl transition-all overflow-hidden">
                {series.thumbnail_url && (
                  <div className="h-48 overflow-hidden">
                    <img 
                      src={series.thumbnail_url} 
                      alt={series.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-3">
                    <Badge variant="secondary">{series.category}</Badge>
                    {series.is_free ? (
                      <Badge className="bg-green-100 text-green-700">FREE</Badge>
                    ) : (
                      <Badge className="bg-indigo-100 text-indigo-700 flex items-center gap-1">
                        <IndianRupee className="w-3 h-3" />
                        {series.discount_price || series.price}
                      </Badge>
                    )}
                  </div>

                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {series.title}
                  </h3>

                  {series.description && (
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {series.description}
                    </p>
                  )}

                  <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                    <div className="flex items-center gap-1">
                      <FileText className="w-4 h-4" />
                      <span>{seriesTests.length} Tests</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" />
                      <span>{completedTests} Completed</span>
                    </div>
                  </div>

                  <Button
                    onClick={() => setSelectedSeries(series)}
                    className="w-full bg-gradient-to-r from-indigo-600 to-purple-600"
                  >
                    View Tests
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => setSelectedSeries(null)}
            >
              ← Back to Series
            </Button>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{selectedSeries.title}</h2>
              <p className="text-gray-600">{testsForSeries.length} Tests Available</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {testsForSeries.map(test => {
              const status = getTestStatus(test);
              const canTake = ['available', 'active'].includes(status);
              const attempt = attempts.find(a => a.test_id === test.id);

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
                        <span>{test.total_duration_minutes} mins</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <FileText className="w-4 h-4" />
                        <span>{test.total_marks} marks</span>
                      </div>
                      {test.sections && (
                        <div className="col-span-2 flex items-center gap-2 text-gray-600">
                          <span>{test.sections.length} sections</span>
                        </div>
                      )}
                    </div>

                    {test.start_time && (
                      <p className="text-sm text-gray-600 mb-4">
                        {format(new Date(test.start_time), 'MMM d, yyyy h:mm a')}
                      </p>
                    )}

                    {attempt && (
                      <div className="bg-green-50 p-3 rounded-lg mb-4">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-700">Your Score:</span>
                          <span className="text-xl font-bold text-green-600">
                            {Math.round(attempt.percentage)}%
                          </span>
                        </div>
                        <div className="flex justify-between items-center mt-1">
                          <span className="text-sm text-gray-600">Rank:</span>
                          <span className="font-semibold text-gray-900">#{attempt.rank}</span>
                        </div>
                      </div>
                    )}

                    <div className="flex gap-3">
                      {canTake && !attempt ? (
                        <Button
                          onClick={() => setSelectedTest(test)}
                          className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600"
                        >
                          <PlayCircle className="w-4 h-4 mr-2" />
                          Start Test
                        </Button>
                      ) : attempt ? (
                        <>
                          <Button
                            onClick={() => setTestResult(attempt)}
                            variant="outline"
                            className="flex-1"
                          >
                            View Result
                          </Button>
                          {test.show_leaderboard && (
                            <Button
                              variant="outline"
                              className="flex-1"
                              onClick={() => window.location.href = `/test-leaderboard?test_id=${test.id}`}
                            >
                              <Trophy className="w-4 h-4 mr-2" />
                              Leaderboard
                            </Button>
                          )}
                        </>
                      ) : (
                        <Button variant="outline" disabled className="flex-1">
                          {status === 'upcoming' ? 'Not Started Yet' : 'Expired'}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {availableSeries.length === 0 && (
        <Card className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
          <CardContent className="p-12 text-center">
            <FileText className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No test series available</h3>
            <p className="text-gray-600">Check back later or contact your educator</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}