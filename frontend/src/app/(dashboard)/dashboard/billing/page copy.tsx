'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import { Plan, Order } from '@/types';

export default function BillingPage() {
  const { user } = useAuthStore();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [ordering, setOrdering] = useState<number | null>(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [plansRes, ordersRes] = await Promise.all([
          api.get('/plans'),
          api.get('/orders'),
        ]);
        setPlans(plansRes.data);
        setOrders(ordersRes.data.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleOrder = async (planId: number) => {
    setOrdering(planId);
    try {
      const res = await api.post('/orders', { plan_id: planId });
      toast.success('Invoice berhasil dibuat! Mengarahkan ke halaman pembayaran...');
      setTimeout(() => {
        window.open(res.data.invoice_url, '_blank');
      }, 1000);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal membuat order');
    } finally {
      setOrdering(null);
    }
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price);

  if (loading) return <div className="text-center py-12 text-muted-foreground">Memuat paket...</div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Pilih Paket</h1>
        <p className="text-muted-foreground mt-1">
          {user?.nim
            ? '🎉 Kamu mendapat diskon 50% karena sudah verifikasi NIM!'
            : 'Tambahkan NIM UBSI di profil untuk mendapat diskon 50%!'}
        </p>
      </div>

      {/* Plans */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <Card key={plan.id} className={plan.slug === 'personal' ? 'border-primary shadow-md' : ''}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{plan.name}</CardTitle>
                {plan.slug === 'personal' && (
                  <Badge>Populer</Badge>
                )}
              </div>
              <CardDescription>{plan.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                {plan.discount_active ? (
                  <>
                    <p className="text-sm line-through text-muted-foreground">
                      {formatPrice(plan.original_price)}/bln
                    </p>
                    <p className="text-3xl font-bold text-green-600">
                      {formatPrice(plan.final_price)}
                      <span className="text-sm font-normal text-muted-foreground">/bln</span>
                    </p>
                  </>
                ) : (
                  <p className="text-3xl font-bold">
                    {formatPrice(plan.price_monthly)}
                    <span className="text-sm font-normal text-muted-foreground">/bln</span>
                  </p>
                )}
              </div>

              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-green-600" />
                  {plan.max_sites} website
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-green-600" />
                  {plan.max_databases} database
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-green-600" />
                  {plan.storage_gb} GB storage
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-green-600" />
                  SSL gratis (HTTPS)
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-green-600" />
                  Subdomain erri.online
                </li>
              </ul>

              <Button
                className="w-full"
                variant={plan.slug === 'personal' ? 'default' : 'outline'}
                disabled={ordering === plan.id}
                onClick={() => handleOrder(plan.id)}
              >
                {ordering === plan.id ? (
                  <><Loader2 size={14} className="animate-spin mr-2" /> Memproses...</>
                ) : (
                  'Pilih Paket'
                )}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Order History */}
      {orders.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-4">Riwayat Pembayaran</h2>
          <div className="space-y-3">
            {orders.map((order) => (
              <Card key={order.id}>
                <CardContent className="py-4 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">Paket {order.plan?.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(order.created_at).toLocaleDateString('id-ID')}
                      {order.nim_discount_applied && ' · Diskon NIM 50%'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-sm">{formatPrice(order.final_amount)}</p>
                    <Badge variant={
                      order.status === 'paid' ? 'default' :
                      order.status === 'pending' ? 'secondary' : 'destructive'
                    } className="text-xs">
                      {order.status}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
