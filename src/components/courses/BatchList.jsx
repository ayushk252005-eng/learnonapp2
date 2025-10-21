import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Users, Calendar, Trash2, Edit, X } from 'lucide-react';
import { format } from 'date-fns';

export default function BatchList({ course, onClose }) {
  const [showForm, setShowForm] = useState(false);
  const [editingBatch, setEditingBatch] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    schedule: '',
    start_date: '',
    end_date: '',
    max_students: ''
  });

  const queryClient = useQueryClient();

  const { data: batches = [] } = useQuery({
    queryKey: ['batches', course.id],
    queryFn: () => base44.entities.Batch.filter({ course_id: course.id }),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Batch.create({ ...data, course_id: course.id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['batches', course.id] });
      setShowForm(false);
      setEditingBatch(null);
      setFormData({ name: '', schedule: '', start_date: '', end_date: '', max_students: '' });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Batch.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['batches', course.id] });
      setShowForm(false);
      setEditingBatch(null);
      setFormData({ name: '', schedule: '', start_date: '', end_date: '', max_students: '' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Batch.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['batches', course.id] });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const submitData = {
      ...formData,
      max_students: parseInt(formData.max_students) || null
    };
    
    if (editingBatch) {
      updateMutation.mutate({ id: editingBatch.id, data: submitData });
    } else {
      createMutation.mutate(submitData);
    }
  };

  const handleEdit = (batch) => {
    setEditingBatch(batch);
    setFormData({
      name: batch.name,
      schedule: batch.schedule || '',
      start_date: batch.start_date || '',
      end_date: batch.end_date || '',
      max_students: batch.max_students || ''
    });
    setShowForm(true);
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Batches for {course.name}</span>
            <Button
              size="sm"
              onClick={() => {
                setEditingBatch(null);
                setFormData({ name: '', schedule: '', start_date: '', end_date: '', max_students: '' });
                setShowForm(!showForm);
              }}
              className="bg-gradient-to-r from-indigo-600 to-purple-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Batch
            </Button>
          </DialogTitle>
        </DialogHeader>

        {showForm && (
          <form onSubmit={handleSubmit} className="space-y-4 p-4 bg-indigo-50 rounded-lg">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="batch_name">Batch Name *</Label>
                <Input
                  id="batch_name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Morning Batch"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="schedule">Schedule</Label>
                <Input
                  id="schedule"
                  value={formData.schedule}
                  onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
                  placeholder="e.g., Mon-Fri 9AM-12PM"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start_date">Start Date</Label>
                <Input
                  id="start_date"
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end_date">End Date</Label>
                <Input
                  id="end_date"
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="max_students">Max Students</Label>
                <Input
                  id="max_students"
                  type="number"
                  value={formData.max_students}
                  onChange={(e) => setFormData({ ...formData, max_students: e.target.value })}
                  placeholder="50"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditingBatch(null); }}>
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {createMutation.isPending || updateMutation.isPending ? 'Saving...' : (editingBatch ? 'Update Batch' : 'Create Batch')}
              </Button>
            </div>
          </form>
        )}

        <div className="space-y-3">
          {batches.length > 0 ? batches.map((batch) => (
            <Card key={batch.id} className="bg-white">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h4 className="font-semibold text-lg">{batch.name}</h4>
                    <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-600">
                      {batch.schedule && (
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {batch.schedule}
                        </div>
                      )}
                      {batch.max_students && (
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          Max {batch.max_students} students
                        </div>
                      )}
                    </div>
                    {batch.start_date && (
                      <p className="text-sm text-gray-500 mt-1">
                        {format(new Date(batch.start_date), 'MMM d, yyyy')} - 
                        {batch.end_date ? format(new Date(batch.end_date), 'MMM d, yyyy') : 'Ongoing'}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleEdit(batch)}
                    >
                      <Edit className="w-4 h-4 text-indigo-600" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => deleteMutation.mutate(batch.id)}
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )) : (
            <p className="text-center text-gray-500 py-8">
              No batches yet. Create your first batch!
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}