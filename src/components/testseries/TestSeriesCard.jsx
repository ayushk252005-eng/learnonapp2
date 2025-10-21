import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2, FileText, Calendar, IndianRupee, Eye } from 'lucide-react';

export default function TestSeriesCard({ series, onEdit, onDelete }) {
  const hasDiscount = series.discount_price && series.discount_price < series.price;
  const finalPrice = hasDiscount ? series.discount_price : series.price;
  const discountPercent = hasDiscount ? Math.round(((series.price - series.discount_price) / series.price) * 100) : 0;

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-none shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden">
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
          <Badge variant={series.is_published ? 'default' : 'secondary'}>
            {series.is_published ? 'Published' : 'Draft'}
          </Badge>
          {series.is_free && (
            <Badge className="bg-green-100 text-green-700">FREE</Badge>
          )}
          {hasDiscount && (
            <Badge className="bg-red-100 text-red-700">{discountPercent}% OFF</Badge>
          )}
        </div>

        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
          {series.title}
        </h3>
        
        {series.description && (
          <p className="text-sm text-gray-600 mb-4 line-clamp-2">
            {series.description}
          </p>
        )}

        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <FileText className="w-4 h-4" />
            <span>{series.total_tests} Tests</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="w-4 h-4" />
            <span>Valid for {series.validity_days} days</span>
          </div>
        </div>

        {series.features && series.features.length > 0 && (
          <div className="mb-4">
            <p className="text-xs font-semibold text-gray-700 mb-2">Key Features:</p>
            <ul className="space-y-1">
              {series.features.slice(0, 3).map((feature, idx) => (
                <li key={idx} className="text-xs text-gray-600 flex items-start gap-2">
                  <span className="text-indigo-600 mt-1">•</span>
                  <span className="line-clamp-1">{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t">
          <div>
            {series.is_free ? (
              <span className="text-2xl font-bold text-green-600">FREE</span>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-indigo-600 flex items-center">
                  <IndianRupee className="w-5 h-5" />
                  {finalPrice}
                </span>
                {hasDiscount && (
                  <span className="text-sm text-gray-500 line-through flex items-center">
                    <IndianRupee className="w-3 h-3" />
                    {series.price}
                  </span>
                )}
              </div>
            )}
          </div>
          <div className="flex gap-2">
            <Link to={createPageUrl('SeriesTests') + `?series_id=${series.id}`}>
              <Button size="icon" variant="ghost" title="View Tests">
                <Eye className="w-4 h-4 text-blue-600" />
              </Button>
            </Link>
            <Button size="icon" variant="ghost" onClick={onEdit}>
              <Edit className="w-4 h-4 text-indigo-600" />
            </Button>
            <Button size="icon" variant="ghost" onClick={onDelete}>
              <Trash2 className="w-4 h-4 text-red-600" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}