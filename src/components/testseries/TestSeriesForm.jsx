import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { X, Upload, Plus, Trash2 } from 'lucide-react';

export default function TestSeriesForm({ series, onClose }) {
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState(series || {
    title: '',
    description: '',
    category: 'JEE',
    price: 0,
    discount_price: 0,
    thumbnail_url: '',
    total_tests: 0,
    validity_days: 365,
    is_published: false,
    is_free: false,
    features: ['']
  });

  const queryClient = useQueryClient();

  const saveMutation = useMutation({
    mutationFn: (data) => {
      if (series) {
        return base44.entities.TestSeries.update(series.id, data);
      }
      return base44.entities.TestSeries.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['testSeries'] });
      onClose();
    },
  });

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setFormData({ ...formData, thumbnail_url: file_url });
    setUploading(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const submitData = {
      ...formData,
      price: parseFloat(formData.price),
      discount_price: parseFloat(formData.discount_price) || 0,
      total_tests: parseInt(formData.total_tests),
      validity_days: parseInt(formData.validity_days),
      features: formData.features.filter(f => f.trim() !== '')
    };
    saveMutation.mutate(submitData);
  };

  const addFeature = () => {
    setFormData({ ...formData, features: [...formData.features, ''] });
  };

  const updateFeature = (index, value) => {
    const newFeatures = [...formData.features];
    newFeatures[index] = value;
    setFormData({ ...formData, features: newFeatures });
  };

  const removeFeature = (index) => {
    setFormData({ ...formData, features: formData.features.filter((_, i) => i !== index) });
  };

  return (
    <Card className="bg-white/90 backdrop-blur-sm border-none shadow-xl">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>{series ? 'Edit Test Series' : 'Create New Test Series'}</CardTitle>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Series Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., JEE Main 2024 Complete Test Series"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="JEE">JEE</SelectItem>
                  <SelectItem value="NEET">NEET</SelectItem>
                  <SelectItem value="UPSC">UPSC</SelectItem>
                  <SelectItem value="SSC">SSC</SelectItem>
                  <SelectItem value="Banking">Banking</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Detailed description of the test series..."
              rows={4}
            />
          </div>

          <div className="grid md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price">Price (₹) *</Label>
              <Input
                id="price"
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                min="0"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="discount_price">Discount Price (₹)</Label>
              <Input
                id="discount_price"
                type="number"
                value={formData.discount_price}
                onChange={(e) => setFormData({ ...formData, discount_price: e.target.value })}
                min="0"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="total_tests">Total Tests *</Label>
              <Input
                id="total_tests"
                type="number"
                value={formData.total_tests}
                onChange={(e) => setFormData({ ...formData, total_tests: e.target.value })}
                min="1"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="validity_days">Validity (Days) *</Label>
              <Input
                id="validity_days"
                type="number"
                value={formData.validity_days}
                onChange={(e) => setFormData({ ...formData, validity_days: e.target.value })}
                min="1"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="thumbnail">Thumbnail Image</Label>
            <div className="flex gap-4">
              <Input
                id="thumbnail"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={uploading}
              />
              {formData.thumbnail_url && (
                <img src={formData.thumbnail_url} alt="Thumbnail" className="w-20 h-20 object-cover rounded-lg" />
              )}
            </div>
            {uploading && <p className="text-sm text-gray-600">Uploading...</p>}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Key Features</Label>
              <Button type="button" size="sm" variant="outline" onClick={addFeature}>
                <Plus className="w-4 h-4 mr-2" />
                Add Feature
              </Button>
            </div>
            {formData.features.map((feature, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  value={feature}
                  onChange={(e) => updateFeature(index, e.target.value)}
                  placeholder="e.g., 50 Full Length Tests"
                />
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={() => removeFeature(index)}
                >
                  <Trash2 className="w-4 h-4 text-red-600" />
                </Button>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
            <div>
              <Label htmlFor="is_free" className="cursor-pointer">Free Series</Label>
              <p className="text-sm text-gray-600">Make this series free for all students</p>
            </div>
            <Switch
              id="is_free"
              checked={formData.is_free}
              onCheckedChange={(checked) => setFormData({ ...formData, is_free: checked })}
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-indigo-50 rounded-lg">
            <div>
              <Label htmlFor="is_published" className="cursor-pointer">Publish Series</Label>
              <p className="text-sm text-gray-600">Make visible to students</p>
            </div>
            <Switch
              id="is_published"
              checked={formData.is_published}
              onCheckedChange={(checked) => setFormData({ ...formData, is_published: checked })}
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={saveMutation.isPending}
              className="bg-gradient-to-r from-indigo-600 to-purple-600"
            >
              {saveMutation.isPending ? 'Saving...' : (series ? 'Update Series' : 'Create Series')}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}