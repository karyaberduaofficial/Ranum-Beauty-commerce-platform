import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Lock, Mail, ShieldCheck, User } from 'lucide-react';
import { useRanum } from '../context/RanumStore';
import { BrandLogo } from '../components/BrandLogo';
import type { UserRole } from '../types';

export const AuthPage: React.FC = () => {
  const { setRole, navigate, pushToast } = useRanum();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('sari.wulandari@email.id');
  const [password, setPassword] = useState('••••••••••••');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('customer');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'register') {
      if (!fullName.trim() || !email.trim()) {
        pushToast('warn', 'Harap lengkapi nama lengkap dan alamat email Anda.');
        return;
      }
      setRole('customer');
      pushToast('success', `Selamat datang di RANUM Beauty, ${fullName.trim()}! Akun Member Bronze aktif.`);
      navigate('/account');
      return;
    }
    setRole(selectedRole);
    if (selectedRole === 'customer') navigate('/account');
  };

  return (
    <div className="ranum-container ranum-page-enter py-8 lg:py-12">
      <div className="grid overflow-hidden rounded-[28px] border border-[#E5D9CC] bg-white shadow-sm lg:grid-cols-12">
        {/* Left Editorial Brand Storytelling Side */}
        <div className="ranum-ambient-gradient relative flex flex-col justify-between bg-gradient-to-br from-[#F4EAEC] via-[#E8DCCE] to-[#F8F4EE] p-8 sm:p-10 lg:col-span-6">
          <div className="space-y-5">
            <BrandLogo variant="primary" className="h-24 w-auto object-contain" />
            <h1 className="font-editorial text-4xl font-semibold leading-tight text-[#302A28] sm:text-5xl">
              Rawat kulitmu, pancarkan rona terbaikmu.
            </h1>
            <p className="max-w-md text-xs leading-relaxed text-[#5C514B] sm:text-sm">
              Masuk atau daftarkan akun untuk menyimpan Beauty Profile, mengumpulkan poin membership hingga multiplier 1,5&times;, memantau pengiriman real-time, serta berkonsultasi langsung bersama Beauty Consultant RANUM.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="overflow-hidden rounded-t-[110px] rounded-b-2xl border border-[#D7C0A8] bg-white/80">
              <img
                src="/images/hero-editorial.webp"
                alt="RANUM Beauty Campaign"
                className="h-52 w-full object-cover"
              />
            </div>
            <div className="flex flex-col justify-between rounded-2xl border border-[#DFD1C2] bg-white/85 p-4 text-xs">
              <div className="space-y-2.5">
                <div className="font-bold text-[#743E49]">Keuntungan Member RANUM</div>
                {[
                  'Simpan hasil Skin Type Quiz & Routine Builder',
                  'Tukar poin mulai 100 poin ke voucher belanja',
                  'Prioritas konsultasi Beauty Consultant',
                  'Invoice resmi & lacak resi real-time',
                ].map((item) => (
                  <div key={item} className="flex items-start gap-2 text-[#5C514B]">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1F6B43]" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-1.5 border-t border-[#EFE6DC] pt-3 text-[11px] text-[#6E635E]">
                <ShieldCheck className="h-4 w-4 text-[#743E49]" />
                Keamanan sesi terenkripsi &amp; verifikasi 2FA staf
              </div>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="flex flex-col justify-center p-8 sm:p-10 lg:col-span-6 lg:p-12">
          <div className="mb-6 flex items-center justify-between">
            <BrandLogo variant="secondary" className="h-8 w-auto lg:hidden" />
            <div className="inline-flex rounded-xl border border-[#E5D9CC] bg-[#FAF7F3] p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`rounded-lg px-5 py-2 transition-colors ${
                  mode === 'login' ? 'bg-[#743E49] text-white' : 'text-[#5C514B]'
                }`}
              >
                Masuk (Login)
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`rounded-lg px-5 py-2 transition-colors ${
                  mode === 'register' ? 'bg-[#743E49] text-white' : 'text-[#5C514B]'
                }`}
              >
                Daftar Akun (Register)
              </button>
            </div>
          </div>

          <h2 className="font-editorial text-3xl font-semibold text-[#302A28]">
            {mode === 'login' ? 'Masuk ke Ekosistem RANUM' : 'Buat Akun Member RANUM'}
          </h2>
          <p className="mt-1 text-xs text-[#6E635E]">
            {mode === 'login'
              ? 'Pilih role akses atau gunakan kredensial akun terdaftar Anda.'
              : 'Lengkapi data dasar Anda untuk mulai menikmati pengalaman belanja personal.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4 text-xs">
            {mode === 'register' && (
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold text-[#302A28]">Nama Lengkap</label>
                  <div className="flex items-center gap-2 rounded-xl border border-[#E5D9CC] bg-[#FAF8F5] px-3 py-2.5">
                    <User className="h-4 w-4 text-[#765747]" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Nama lengkap Anda"
                      className="w-full bg-transparent outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[#302A28]">Nomor Telepon</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0812-xxxx-xxxx"
                    className="w-full rounded-xl border border-[#E5D9CC] bg-[#FAF8F5] px-3 py-2.5 outline-none focus:border-[#743E49]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block font-semibold text-[#302A28]">Alamat Email</label>
              <div className="flex items-center gap-2 rounded-xl border border-[#E5D9CC] bg-[#FAF8F5] px-3 py-2.5">
                <Mail className="h-4 w-4 text-[#765747]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block font-semibold text-[#302A28]">Kata Sandi</label>
              <div className="flex items-center gap-2 rounded-xl border border-[#E5D9CC] bg-[#FAF8F5] px-3 py-2.5">
                <Lock className="h-4 w-4 text-[#765747]" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-transparent outline-none"
                />
              </div>
            </div>

            {mode === 'login' && (
              <div>
                <div className="mb-2 font-semibold text-[#302A28]">Akses Area / Role Terdaftar</div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {(
                    [
                      { id: 'customer', title: 'Customer / Member', sub: 'Sari Wulandari · Silver' },
                      { id: 'consultant', title: 'Beauty Consultant', sub: 'Alya Maharani · Staf' },
                      { id: 'admin', title: 'Admin Operasional', sub: 'Rina Kusuma · 2FA' },
                      { id: 'owner', title: 'Owner Management', sub: 'Dina Pratama · 2FA' },
                    ] as const
                  ).map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setSelectedRole(r.id)}
                      className={`rounded-xl border p-3 text-left transition-colors ${
                        selectedRole === r.id
                          ? 'border-[#743E49] bg-[#F4EAEC]'
                          : 'border-[#E5D9CC] bg-[#FAF8F5] hover:border-[#B99A83]'
                      }`}
                    >
                      <div className="font-bold text-[#302A28]">{r.title}</div>
                      <div className="text-[10.5px] text-[#6E635E]">{r.sub}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#743E49] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#5C2E38]"
            >
              {mode === 'login' ? 'Masuk Sekarang' : 'Buat Akun Member RANUM'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
