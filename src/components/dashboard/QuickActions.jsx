import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Upload, UserPlus, ClipboardList } from 'lucide-react';

export default function QuickActions() {
  const actions = [
    { label: 'New Course', icon: Plus, url: createPageUrl('Courses'), color: 'from-blue-500 to-cyan-500' },
    { label: 'Upload Material', icon: Upload, url: createPageUrl('Materials'), color: 'from-purple-500 to-pink-500' },
    { label: 'Add Student', icon: UserPlus, url: createPageUrl('Students'), color: 'from-green-500 to-emerald-500' },
    { label: 'Create Test', icon: ClipboardList, url: createPageUrl('Tests'), color: 'from-orange-500 to-red-500' },
  ];

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-none shadow-xl">
      <CardHeader>
        <CardTitle className="text-lg">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-3">
        {actions.map((action) => (
          <Link key={action.label} to={action.url}>
            <Button
              variant="outline"
              className="w-full h-auto flex-col gap-2 p-4 hover:scale-105 transition-transform"
            >
              <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${action.color} flex items-center justify-center`}>
                <action.icon className="w-5 h-5 text-white" />
              </div>
              <span className="text-xs font-medium">{action.label}</span>
            </Button>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}