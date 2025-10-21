import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Upload, FileText, Video, Image, File, Trash2, Download, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function Materials() {
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    course_id: '',
    title: '',
    description: '',
    file_url: '',
    file_type: 'pdf',
    topic: '',
    order_index: 0
  });

  const queryClient = useQueryClient();

  const { data: courses = [] } = useQuery({
    queryKey: ['courses'],
    queryFn: () => base44.entities.Course.list(),
  });

  const { data: materials = [] } = useQuery({
    queryKey: ['materials'],
    queryFn: () => base44.entities.StudyMaterial.list('-order_index'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.StudyMaterial.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['materials'] });
      setShowForm(false);
      setFormData({ course_id: '', title: '', description: '', file_url: '', file_type: 'pdf', topic: '', order_index: 0 });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.StudyMaterial.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['materials'] });
    },
  });

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setFormData({ ...formData, file_url });
    setUploading(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const getFileIcon = (type) => {
    switch (type) {
      case 'video': return Video;
      case 'image': return Image;
      case 'pdf': return FileText;
      default: return File;
    }
  };

  const materialsByCourse = materials.reduce((acc, material) => {
    const courseId = material.course_id;
    if (!acc[courseId]) acc[courseId] = [];
    acc[courseId].push(material);
    return acc;
  }, {});

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Study Materials
          </h1>
          <p className="text-gray-600 mt-1">Upload and manage course content</p>
        </div>
        <Button
          onClick={() => setShowForm(true)}
          className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
        >
          <Upload className="w-4 h-4 mr-2" />
          Upload Material
        </Button>
      </div>

      {showForm && (
        <Card className="bg-white/90 backdrop-blur-sm border-none shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Upload New Material</CardTitle>
            <Button variant="ghost" size="icon" onClick={() => setShowForm(false)}>
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="course">Course *</Label>
                  <Select value={formData.course_id} onValueChange={(value) => setFormData({ ...formData, course_id: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select course" />
                    </SelectTrigger>
                    <SelectContent>
                      {courses.map(course => (
                        <SelectItem key={course.id} value={course.id}>{course.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., Chapter 1 - Introduction"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief description of the material..."
                  rows={3}
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="topic">Topic/Chapter</Label>
                  <Input
                    id="topic"
                    value={formData.topic}
                    onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                    placeholder="e.g., Mechanics"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="file_type">File Type *</Label>
                  <Select value={formData.file_type} onValueChange={(value) => setFormData({ ...formData, file_type: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pdf">PDF</SelectItem>
                      <SelectItem value="doc">Document</SelectItem>
                      <SelectItem value="ppt">Presentation</SelectItem>
                      <SelectItem value="video">Video</SelectItem>
                      <SelectItem value="image">Image</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="file">Upload File *</Label>
                <div className="flex items-center gap-3">
                  <Input
                    id="file"
                    type="file"
                    onChange={handleFileUpload}
                    disabled={uploading}
                    className="flex-1"
                  />
                  {uploading && <span className="text-sm text-gray-600">Uploading...</span>}
                  {formData.file_url && <Badge variant="secondary">Uploaded ✓</Badge>}
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={!formData.file_url || createMutation.isPending}
                  className="bg-gradient-to-r from-indigo-600 to-purple-600"
                >
                  {createMutation.isPending ? 'Uploading...' : 'Upload Material'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="space-y-6">
        {courses.map(course => {
          const courseMaterials = materialsByCourse[course.id] || [];
          if (courseMaterials.length === 0) return null;

          return (
            <Card key={course.id} className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-white" />
                  </div>
                  {course.name}
                  <Badge variant="secondary">{courseMaterials.length} files</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {courseMaterials.map(material => {
                    const Icon = getFileIcon(material.file_type);
                    return (
                      <Card key={material.id} className="bg-gradient-to-br from-gray-50 to-gray-100 hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                              <Icon className="w-6 h-6 text-white" />
                            </div>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => deleteMutation.mutate(material.id)}
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </Button>
                          </div>
                          <h4 className="font-semibold text-gray-900 mb-1">{material.title}</h4>
                          {material.topic && (
                            <Badge variant="outline" className="mb-2">{material.topic}</Badge>
                          )}
                          {material.description && (
                            <p className="text-sm text-gray-600 mb-3 line-clamp-2">{material.description}</p>
                          )}
                          <a
                            href={material.file_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700"
                          >
                            <Download className="w-4 h-4" />
                            View/Download
                          </a>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })}

        {materials.length === 0 && (
          <Card className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
            <CardContent className="p-12 text-center">
              <Upload className="w-16 h-16 mx-auto text-gray-400 mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No materials uploaded yet</h3>
              <p className="text-gray-600 mb-4">Start uploading study materials for your courses</p>
              <Button onClick={() => setShowForm(true)} className="bg-gradient-to-r from-indigo-600 to-purple-600">
                <Upload className="w-4 h-4 mr-2" />
                Upload First Material
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}