'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const registerSchema = z.object({
  name: z.string().min(2, 'Nama minimal 2 karakter'),
  email: z.string().email('Email tidak valid'),
  password: z.string().min(8, 'Password minimal 8 karakter'),
  password_confirmation: z.string(),
  phone: z.string().optional(),
  nim: z.string().regex(/^19\d{6}$/, 'Format NIM tidak valid (harus diawali 19, 8 digit)').optional().or(z.literal('')),
}).refine((data) => data.password === data.password_confirmation, {
  message: 'Password tidak cocok',
  path: ['password_confirmation'],
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [nim, setNim] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const hasNimDiscount = /^19\d{6}$/.test(nim);

  const onSubmit = async (data: RegisterForm) => {
    setLoading(true);
    try {
      const payload = { ...data };
      if (!payload.nim) delete payload.nim;
      const res = await api.post('/register', payload);
      setAuth(res.data.user, res.data.token);
      toast.success('Registrasi berhasil! Selamat datang di Hoster I!');
      router.push('/dashboard');
    } catch (err: any) {
      const errors = err.response?.data?.errors;
      if (errors) {
        Object.values(errors).flat().forEach((msg: any) => toast.error(msg));
      } else {
        toast.error(err.response?.data?.message || 'Registrasi gagal');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Hoster I</CardTitle>
          <CardDescription>Buat akun baru</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>Nama Lengkap</Label>
              <Input placeholder="Nama kamu" {...register('name')} />
              {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" placeholder="email@example.com" {...register('email')} />
              {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Password</Label>
              <Input type="password" placeholder="••••••••" {...register('password')} />
              {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Konfirmasi Password</Label>
              <Input type="password" placeholder="••••••••" {...register('password_confirmation')} />
              {errors.password_confirmation && <p className="text-sm text-destructive">{errors.password_confirmation.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>No. HP (opsional)</Label>
              <Input placeholder="08xxxxxxxxxx" {...register('phone')} />
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label>NIM UBSI (opsional)</Label>
                {hasNimDiscount && (
                  <Badge variant="secondary" className="text-xs">
                    🎉 Diskon 50%!
                  </Badge>
                )}
              </div>
              <Input
                placeholder="19xxxxxx"
                {...register('nim')}
                onChange={(e) => {
                  setNim(e.target.value);
                  register('nim').onChange(e);
                }}
              />
              {errors.nim && <p className="text-sm text-destructive">{errors.nim.message}</p>}
              {hasNimDiscount && (
                <p className="text-sm text-green-600">
                  ✓ NIM terverifikasi — kamu dapat diskon 50% untuk semua paket!
                </p>
              )}
              {nim && !hasNimDiscount && (
                <p className="text-sm text-muted-foreground">
                  NIM mahasiswa UBSI Bogor diawali dengan 19
                </p>
              )}
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Memproses...' : 'Daftar Sekarang'}
            </Button>
          </form>
          <p className="text-center text-sm text-muted-foreground mt-4">
            Sudah punya akun?{' '}
            <Link href="/login" className="text-primary hover:underline">
              Masuk di sini
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
