'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/store/auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Globe, CreditCard, ArrowRight, Plus } from 'lucide-react';
import api from '@/lib/api';
import { HostedSite, Subscription } from '@/types';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [sites, setSites] = useState<HostedSite[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sitesRes, meRes] = await Promise.all([
          api.get('/sites'),
          api.get('/me'),
        ]);
        setSites(sitesRes.data);
        setSubscription(meRes.data.active_subscription);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const statusColor: Record<string, string> = {
    active: 'bg-green-100 text-green-700',
    pending: 'bg-yellow-100 text-yellow-700',
    building: 'bg-blue-100 text-blue-700',
    suspended: 'bg-red-100 text-red-700',
    failed: 'bg-gray-100 text-gray-700',
  };

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold">Halo, {user?.name}! 👋</h1>
        <p className="text-muted-foreground mt-1">
          Selamat datang di dashboard Hoster I.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Status Langganan
            </CardTitle>
          </CardHeader>
          <CardContent>
            {subscription ? (
              <>
                <p className="text-xl font-bold">{subscription.plan?.name}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Aktif hingga {new Date(subscription.expired_at).toLocaleDateString('id-ID')}
                </p>
              </>
            ) : (
              <>
                <p className="text-xl font-bold text-muted-foreground">Belum berlangganan</p>
                <Link href="/dashboard/billing">
                  <Button size="sm" className="mt-2 gap-1">
                    <Plus size={14} /> Pilih Paket
                  </Button>
                </Link>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Sites
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{sites.length}</p>
            <p className="text-xs text-muted-foreground mt-1">
              Website aktif
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Diskon NIM
            </CardTitle>
          </CardHeader>
          <CardContent>
            {user?.nim ? (
              <>
                <p className="text-xl font-bold text-green-600">50% OFF</p>
                <p className="text-xs text-muted-foreground mt-1">NIM: {user.nim}</p>
              </>
            ) : (
              <>
                <p className="text-xl font-bold text-muted-foreground">Tidak aktif</p>
                <Link href="/dashboard/profile">
                  <Button variant="outline" size="sm" className="mt-2">
                    Tambah NIM
                  </Button>
                </Link>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Sites */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Website Kamu</h2>
          <Link href="/dashboard/sites">
            <Button variant="outline" size="sm" className="gap-1">
              Lihat semua <ArrowRight size={14} />
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-8 text-muted-foreground">Memuat...</div>
        ) : sites.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Globe className="mx-auto mb-3 text-muted-foreground" size={40} />
              <p className="text-muted-foreground mb-4">Belum ada website yang di-host.</p>
              <Link href="/dashboard/billing">
                <Button className="gap-2">
                  <Plus size={16} /> Mulai dengan pilih paket
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3">
            {sites.slice(0, 3).map((site) => (
              <Card key={site.id}>
                <CardContent className="py-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Globe size={18} className="text-muted-foreground" />
                    <div>
                      <p className="font-medium text-sm">{site.domain}</p>
                      <p className="text-xs text-muted-foreground">
                        {site.subscription?.plan?.name}
                      </p>
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColor[site.status]}`}>
                    {site.status}
                  </span>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
