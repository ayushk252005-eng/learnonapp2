import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { IndianRupee, CheckCircle, Clock, FileText, Trophy, Sparkles } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function BuyTestSeries() {
  const [user, setUser] = useState(null);
  const [selectedSeries, setSelectedSeries] = useState(null);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    fetchUser();
  }, []);

  const queryClient = useQueryClient();

  const { data: allSeries = [] } = useQuery({
    queryKey: ['publishedTestSeries'],
    queryFn: () => base44.entities.TestSeries.filter({ is_published: true }),
  });

  const { data: purchases = [] } = useQuery({
    queryKey: ['myPurchases', user?.email],
    queryFn: () => base44.entities.SeriesPurchase.filter({ student_email: user?.email }),
    enabled: !!user?.email,
  });

  const { data: allTests = [] } = useQuery({
    queryKey: ['allSeriesTests'],
    queryFn: () => base44.entities.SeriesTest.list(),
  });

  const purchaseMutation = useMutation({
    mutationFn: async (seriesId) => {
      const series = allSeries.find(s => s.id === seriesId);
      const purchase = await base44.entities.SeriesPurchase.create({
        student_email: user.email,
        series_id: seriesId,
        amount_paid: series.discount_price || series.price,
        payment_status: 'completed', // In real implementation, this would be 'pending' until payment gateway confirms
        payment_method: 'manual',
        purchase_date: new Date().toISOString(),
        expiry_date: new Date(Date.now() + series.validity_days * 24 * 60 * 60 * 1000).toISOString(),
        is_active: true
      });

      // Send confirmation email
      await base44.integrations.Core.SendEmail({
        to: user.email,
        subject: `Purchase Confirmation - ${series.title}`,
        body: `
Dear ${user.full_name},

Thank you for purchasing ${series.title}!

Your purchase details:
- Series: ${series.title}
- Amount Paid: ₹${series.discount_price || series.price}
- Valid Until: ${new Date(Date.now() + series.validity_days * 24 * 60 * 60 * 1000).toLocaleDateString()}
- Total Tests: ${series.total_tests}

You can now access all tests in this series from your dashboard.

Best regards,
Learnon Team
        `
      });

      return purchase;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myPurchases'] });
      setShowPaymentDialog(false);
      alert('Purchase successful! You can now access the test series.');
    },
  });

  const handleBuy = (series) => {
    setSelectedSeries(series);
    setShowPaymentDialog(true);
  };

  const confirmPurchase = () => {
    if (selectedSeries) {
      purchaseMutation.mutate(selectedSeries.id);
    }
  };

  const purchasedSeriesIds = purchases
    .filter(p => p.payment_status === 'completed')
    .map(p => p.series_id);

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          Purchase Test Series
        </h1>
        <p className="text-gray-600 mt-1">Choose the best test series for your preparation</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {allSeries.map(series => {
          const isPurchased = purchasedSeriesIds.includes(series.id) || series.is_free;
          const hasDiscount = series.discount_price && series.discount_price < series.price;
          const finalPrice = hasDiscount ? series.discount_price : series.price;
          const discountPercent = hasDiscount 
            ? Math.round(((series.price - series.discount_price) / series.price) * 100)
            : 0;
          const seriesTests = allTests.filter(t => t.series_id === series.id);

          return (
            <Card key={series.id} className={`border-none shadow-xl hover:shadow-2xl transition-all overflow-hidden ${
              isPurchased ? 'bg-gradient-to-br from-green-50 to-emerald-50' : 'bg-white'
            }`}>
              {series.thumbnail_url && (
                <div className="h-48 overflow-hidden relative">
                  <img 
                    src={series.thumbnail_url} 
                    alt={series.title}
                    className="w-full h-full object-cover"
                  />
                  {isPurchased && (
                    <div className="absolute top-4 right-4 bg-green-600 text-white px-3 py-1 rounded-full flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      <span className="text-sm font-semibold">Purchased</span>
                    </div>
                  )}
                  {hasDiscount && !isPurchased && (
                    <div className="absolute top-4 right-4 bg-red-600 text-white px-3 py-1 rounded-full">
                      <span className="text-sm font-bold">{discountPercent}% OFF</span>
                    </div>
                  )}
                </div>
              )}

              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-3">
                  <Badge variant="secondary" className="bg-indigo-100 text-indigo-700">
                    {series.category}
                  </Badge>
                  {series.is_free && (
                    <Badge className="bg-green-600 text-white">FREE</Badge>
                  )}
                </div>

                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {series.title}
                </h3>

                {series.description && (
                  <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                    {series.description}
                  </p>
                )}

                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <FileText className="w-4 h-4" />
                    <span>{seriesTests.length} Tests</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Clock className="w-4 h-4" />
                    <span>Valid for {series.validity_days} days</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Trophy className="w-4 h-4" />
                    <span>Detailed analysis & solutions</span>
                  </div>
                </div>

                {series.features && series.features.length > 0 && (
                  <div className="mb-4 p-3 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="w-4 h-4 text-indigo-600" />
                      <span className="text-sm font-semibold text-indigo-900">Key Features:</span>
                    </div>
                    <ul className="space-y-1">
                      {series.features.slice(0, 3).map((feature, idx) => (
                        <li key={idx} className="text-xs text-gray-700 flex items-start gap-2">
                          <CheckCircle className="w-3 h-3 text-green-600 mt-0.5 flex-shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="pt-4 border-t">
                  {series.is_free || isPurchased ? (
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold text-green-600">
                        {series.is_free ? 'FREE' : 'Purchased'}
                      </span>
                      <Button
                        onClick={() => window.location.href = '/student-series-tests'}
                        className="bg-gradient-to-r from-green-500 to-emerald-600"
                      >
                        Access Tests
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-3xl font-bold text-gray-900 flex items-center">
                            <IndianRupee className="w-6 h-6" />
                            {finalPrice}
                          </span>
                          {hasDiscount && (
                            <span className="text-lg text-gray-500 line-through flex items-center">
                              <IndianRupee className="w-4 h-4" />
                              {series.price}
                            </span>
                          )}
                        </div>
                        {hasDiscount && (
                          <p className="text-xs text-green-600 font-semibold">
                            Save ₹{series.price - series.discount_price}
                          </p>
                        )}
                      </div>
                      <Button
                        onClick={() => handleBuy(series)}
                        className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                        disabled={purchaseMutation.isPending}
                      >
                        <IndianRupee className="w-4 h-4 mr-1" />
                        Buy Now
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Payment Confirmation Dialog */}
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Purchase</DialogTitle>
            <DialogDescription>
              {selectedSeries && (
                <div className="space-y-4 mt-4">
                  <div className="p-4 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg">
                    <h4 className="font-semibold text-gray-900 mb-2">{selectedSeries.title}</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Price:</span>
                        <span className="font-semibold">₹{selectedSeries.discount_price || selectedSeries.price}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Tests:</span>
                        <span className="font-semibold">{selectedSeries.total_tests}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Validity:</span>
                        <span className="font-semibold">{selectedSeries.validity_days} days</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                    <p className="text-sm text-yellow-800">
                      <strong>Note:</strong> This is a demo payment. In production, this would integrate with Razorpay/Stripe/PayPal for actual payment processing.
                    </p>
                  </div>

                  <p className="text-sm text-gray-600">
                    By confirming, you agree to purchase this test series. You will receive a confirmation email after successful payment.
                  </p>
                </div>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPaymentDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={confirmPurchase}
              disabled={purchaseMutation.isPending}
              className="bg-gradient-to-r from-green-500 to-emerald-600"
            >
              {purchaseMutation.isPending ? 'Processing...' : 'Confirm Purchase'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {allSeries.length === 0 && (
        <Card className="bg-white/80 backdrop-blur-sm border-none shadow-lg">
          <CardContent className="p-12 text-center">
            <Trophy className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600">No test series available at the moment</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}