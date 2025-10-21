import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, ArrowLeft, FileText, Clock, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Badge } from '@/components/ui/badge';

import SeriesTestForm from '../components/testseries/SeriesTestForm';
import SeriesTestCard from '../components/testseries/SeriesTestCard';

export default function SeriesTests() {
  const [showForm, setShowForm] = useState(false);
  const [editingTest, setEditingTest] = useState(null);

  const urlParams = new URLSearchParams(window.location.search);
  const seriesId = urlParams.get('series_id');

  const queryClient = useQueryClient();

  const { data: series } = useQuery({
    queryKey: ['testSeries', seriesId],
    queryFn: async () => {
      const allSeries = await base44.entities.TestSeries.list();
      return allSeries.find(s => s.id === seriesId);
    },
    enabled: !!seriesId,
  });

  const { data: tests = [] } = useQuery({
    queryKey: ['seriesTests', seriesId],
    queryFn: () => base44.entities.SeriesTest.filter({ series_id: seriesId }),
    enabled: !!seriesId,
  });

  const { data: attempts = [] } = useQuery({
    queryKey: ['seriesAttempts', seriesId],
    queryFn: async () => {
      const allAttempts = await base44.entities.SeriesAttempt.list();
      const testIds = tests.map(t => t.id);
      return allAttempts.filter(a => testIds.includes(a.test_id));
    },
    enabled: tests.length > 0,
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.SeriesTest.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seriesTests', seriesId] });
    },
  });

  const totalAttempts = attempts.length;
  const publishedTests = tests.filter(t => t.is_published).length;
  const avgScore = attempts.length > 0
    ? attempts.reduce((sum, a) => sum + (a.percentage || 0), 0) / attempts.length
    : 0;

  if (!series) {
    return (
      <div className="p-6 lg:p-8">
        <div className="text-center py-12">
          <p className="text-gray-600">Loading series...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to={createPageUrl('TestSeries')}>
            <Button variant="outline" size="icon">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              {series.title}
            </h1>
            <p className="text-gray-600 mt-1">Manage tests in this series</p>
          </div>
        </div>
        <Button
          onClick={() => {
            setEditingTest(null);
            setShowForm(true);
          }}
          className="bg-gradient-to-r from-indigo-600 to-purple-600"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Test
        </Button>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-none shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-indigo-100 text-sm">Total Tests</p>
                <h3 className="text-4xl font-bold mt-2">{tests.length}</h3>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                <FileText className="w-7 h-7" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white border-none shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm">Total Attempts</p>
                <h3 className="text-4xl font-bold mt-2">{totalAttempts}</h3>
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
                <p className="text-orange-100 text-sm">Average Score</p>
                <h3 className="text-4xl font-bold mt-2">{Math.round(avgScore)}%</h3>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                <Clock className="w-7 h-7" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {showForm && (
        <SeriesTestForm
          test={editingTest}
          seriesId={seriesId}
          onClose={() => {
            setShowForm(false);
            setEditingTest(null);
          }}
        />
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tests.map(test => (
          <SeriesTestCard
            key={test.id}
            test={test}
            seriesId={seriesId}
            onEdit={() => {
              setEditingTest(test);
              setShowForm(true);
            }}
            onDelete={() => deleteMutation.mutate(test.id)}
          />
        ))}
      </div>

      {tests.length === 0 && (
        <Card className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
          <CardContent className="p-12 text-center">
            <FileText className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No tests yet</h3>
            <p className="text-gray-600 mb-4">Create your first test for this series</p>
            <Button onClick={() => setShowForm(true)} className="bg-gradient-to-r from-indigo-600 to-purple-600">
              <Plus className="w-4 h-4 mr-2" />
              Create First Test
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}