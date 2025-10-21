import React from 'react';
import { format } from 'date-fns';
import { FileText, DollarSign, Calendar } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function RecentActivity({ tests, transactions }) {
  const recentTests = tests.slice(0, 3);
  const recentTransactions = transactions.slice(0, 3);

  return (
    <div className="space-y-4">
      <div>
        <h4 className="text-sm font-semibold text-gray-500 mb-3 flex items-center gap-2">
          <FileText className="w-4 h-4" />
          Recent Tests
        </h4>
        <div className="space-y-2">
          {recentTests.length > 0 ? recentTests.map(test => (
            <div key={test.id} className="flex items-center justify-between p-3 bg-indigo-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">{test.title}</p>
                <p className="text-sm text-gray-600">
                  {test.start_time && format(new Date(test.start_time), 'MMM d, yyyy')}
                </p>
              </div>
              <Badge variant={test.is_published ? "default" : "secondary"}>
                {test.is_published ? 'Published' : 'Draft'}
              </Badge>
            </div>
          )) : (
            <p className="text-gray-500 text-sm">No tests yet. Create your first test!</p>
          )}
        </div>
      </div>

      <div>
        <h4 className="text-sm font-semibold text-gray-500 mb-3 flex items-center gap-2">
          <DollarSign className="w-4 h-4" />
          Recent Transactions
        </h4>
        <div className="space-y-2">
          {recentTransactions.length > 0 ? recentTransactions.map(transaction => (
            <div key={transaction.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">{transaction.description}</p>
                <p className="text-sm text-gray-600">
                  {format(new Date(transaction.date), 'MMM d, yyyy')}
                </p>
              </div>
              <span className={`font-semibold ${transaction.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                {transaction.type === 'income' ? '+' : '-'}₹{transaction.amount}
              </span>
            </div>
          )) : (
            <p className="text-gray-500 text-sm">No transactions yet</p>
          )}
        </div>
      </div>
    </div>
  );
}