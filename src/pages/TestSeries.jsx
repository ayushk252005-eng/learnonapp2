import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, TrendingUp, DollarSign, Users, BookOpen } from 'lucide-react';

import TestSeriesForm from '../components/testseries/TestSeriesForm';
import TestSeriesCard from '../components/testseries/TestSeriesCard';

export default function TestSeries() {
  const [showForm, setShowForm] = useState(false);
  const [editingSeries, setEditingSeries] = useState(null);

  const queryClient = useQueryClient();

  const { data: testSeries = [] } = useQuery({
    queryKey: ['testSeries'],
    queryFn: () => base44.entities.TestSeries.list('-created_date'),
  });

  const { data: purchases = [] } = useQuery({
    queryKey: ['seriesPurchases'],
    queryFn: () => base44.entities.SeriesPurchase.filter({ payment_status: 'completed' }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.TestSeries.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['testSeries'] });
    },
  });

  const totalRevenue = purchases.reduce((sum, p) => sum + (p.amount_paid || 0), 0);
  const totalPurchases = purchases.length;
  const publishedSeries = testSeries.filter(s => s.is_published).length;

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Test Series
          </h1>
          <p className="text-gray-600 mt-1">Create and manage sellable test series</p>
        </div>
        <Button
          onClick={() => {
            setEditingSeries(null);
            setShowForm(true);
          }}
          className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Test Series
        </Button>
      </div>

      <div className="grid md:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-none shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-indigo-100 text-sm">Total Series</p>
                <h3 className="text-4xl font-bold mt-2">{testSeries.length}</h3>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                <BookOpen className="w-7 h-7" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white border-none shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm">Published</p>
                <h3 className="text-4xl font-bold mt-2">{publishedSeries}</h3>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-7 h-7" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white border-none shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm">Total Purchases</p>
                <h3 className="text-4xl font-bold mt-2">{totalPurchases}</h3>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                <Users className="w-7 h-7" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white border-none shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm">Total Revenue</p>
                <h3 className="text-3xl font-bold mt-2">₹{totalRevenue.toLocaleString()}</h3>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                <DollarSign className="w-7 h-7" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {showForm && (
        <TestSeriesForm
          series={editingSeries}
          onClose={() => {
            setShowForm(false);
            setEditingSeries(null);
          }}
        />
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {testSeries.map(series => (
          <TestSeriesCard
            key={series.id}
            series={series}
            onEdit={() => {
              setEditingSeries(series);
              setShowForm(true);
            }}
            onDelete={() => deleteMutation.mutate(series.id)}
          />
        ))}
      </div>

      {testSeries.length === 0 && (
        <Card className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
          <CardContent className="p-12 text-center">
            <BookOpen className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No test series yet</h3>
            <p className="text-gray-600 mb-4">Create your first test series to start selling</p>
            <Button onClick={() => setShowForm(true)} className="bg-gradient-to-r from-indigo-600 to-purple-600">
              <Plus className="w-4 h-4 mr-2" />
              Create First Series
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}