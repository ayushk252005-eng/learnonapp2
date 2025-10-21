import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  BookOpen,
  Users,
  FileText,
  DollarSign,
  Clock,
  Award
} from "lucide-react";

import StatCard from "../components/dashboard/StatCard";
import RecentActivity from "../components/dashboard/RecentActivity";
import QuickActions from "../components/dashboard/QuickActions";

export default function Dashboard() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    let isMounted = true;
    
    const fetchUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        if (isMounted) {
          setUser(currentUser);
        }
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    };
    
    fetchUser();
    
    return () => {
      isMounted = false;
    };
  }, []);

  const { data: courses = [] } = useQuery({
    queryKey: ['courses'],
    queryFn: () => base44.entities.Course.filter({ is_active: true }),
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.User.filter({ role: 'user' }),
  });

  const { data: tests = [] } = useQuery({
    queryKey: ['tests'],
    queryFn: () => base44.entities.Test.list('-created_date'),
  });

  const { data: transactions = [] } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => base44.entities.FinancialTransaction.list('-date'),
  });

  const totalRevenue = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const netProfit = totalRevenue - totalExpenses;

  const activeTests = tests.filter(t => {
    if (!t.start_time || !t.end_time) return false;
    const now = new Date();
    return new Date(t.start_time) <= now && new Date(t.end_time) >= now;
  });

  return (
    <div className="p-6 lg:p-8 space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          Welcome back, {user?.full_name || 'Educator'}!
        </h1>
        <p className="text-gray-600">Here's what's happening with your institute today</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Active Courses"
          value={courses.length}
          icon={BookOpen}
          gradient="from-blue-500 to-cyan-500"
          trend="+2 this month"
        />
        <StatCard
          title="Total Students"
          value={students.length}
          icon={Users}
          gradient="from-purple-500 to-pink-500"
          trend="+12 this month"
        />
        <StatCard
          title="Active Tests"
          value={activeTests.length}
          icon={FileText}
          gradient="from-orange-500 to-red-500"
          trend={`${tests.length} total`}
        />
        <StatCard
          title="Net Profit"
          value={`₹${netProfit.toLocaleString()}`}
          icon={DollarSign}
          gradient="from-green-500 to-emerald-500"
          trend={netProfit > 0 ? 'Positive' : 'Review expenses'}
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="bg-white/80 backdrop-blur-sm border-none shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-600" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <RecentActivity tests={tests} transactions={transactions} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <QuickActions />
          
          <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-none shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Platform Tip</h3>
                  <p className="text-sm text-indigo-100">
                    Create a question bank first, then build tests by selecting questions from your bank for faster test creation!
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}