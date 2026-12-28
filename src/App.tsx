import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { RanumProvider, useRanum } from './context/RanumStore';
import { StorefrontLayout } from './components/Layout';
import { BrandLogo } from './components/BrandLogo';
import { HomePage } from './pages/HomePage';
import { SkincareStorePage } from './pages/SkincareStorePage';
import { MakeupStorePage } from './pages/MakeupStorePage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { BeautyGuidePage } from './pages/BeautyGuidePage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { ConsultantDirectoryPage } from './pages/ConsultantDirectoryPage';
import { CartCheckoutPage } from './pages/CartCheckoutPage';
import { AccountMembershipPage } from './pages/AccountMembershipPage';
import { PromoPage } from './pages/PromoPage';
import { AuthPage } from './pages/AuthPage';
import { ConsultantWorkspacePage } from './pages/ConsultantWorkspacePage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { OwnerDashboardPage } from './pages/OwnerDashboardPage';

const AccessDeniedView: React.FC<{ requiredLabel: string; targetRole: 'consultant' | 'admin' | 'owner' }> = ({
  requiredLabel,
  targetRole,
}) => {
  const { setRole, navigate } = useRanum();
  return (
    <div className="ranum-container py-16">
      <div className="mx-auto max-w-lg rounded-2xl border border-[#EADCD1] bg-white p-8 text-center">
        <BrandLogo variant="secondary" className="mx-auto mb-4 h-8 w-auto" />
        <ShieldAlert className="mx-auto h-10 w-10 text-[#B86B78]" />
        <h1 className="mt-3 font-editorial text-3xl font-semibold text-[#3A2623]">Akses Terbatas (RBAC)</h1>
        <p className="mt-2 text-xs leading-relaxed text-[#7A655E]">
          Halaman ini khusus untuk role <strong>{requiredLabel}</strong> sesuai matriks hak akses RANUM.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="rounded-xl border border-[#EADCD1] px-4 py-2.5 text-xs font-semibold"
          >
            Kembali ke Beranda
          </button>
          <button
            type="button"
            onClick={() => setRole(targetRole)}
            className="rounded-xl bg-[#B86B78] px-4 py-2.5 text-xs font-semibold text-white"
          >
            Masuk sebagai {requiredLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

const AppRouter: React.FC = () => {
  const { route, role } = useRanum();

  if (route === '/consultant-workspace') {
    if (role !== 'consultant' && role !== 'admin' && role !== 'owner') {
      return (
        <StorefrontLayout>
          <AccessDeniedView requiredLabel="Beauty Consultant" targetRole="consultant" />
        </StorefrontLayout>
      );
    }
    return <ConsultantWorkspacePage />;
  }

  if (route === '/admin') {
    if (role !== 'admin' && role !== 'owner') {
      return (
        <StorefrontLayout>
          <AccessDeniedView requiredLabel="Admin Operasional" targetRole="admin" />
        </StorefrontLayout>
      );
    }
    return <AdminDashboardPage />;
  }

  if (route === '/owner') {
    if (role !== 'owner') {
      return (
        <StorefrontLayout>
          <AccessDeniedView requiredLabel="Owner Management" targetRole="owner" />
        </StorefrontLayout>
      );
    }
    return <OwnerDashboardPage />;
  }

  const renderStorefrontPage = () => {
    if (route === '/auth' || route === '/login' || route === '/register') return <AuthPage />;
    if (route === '/skincare') return <SkincareStorePage />;
    if (route === '/makeup') return <MakeupStorePage />;
    if (route.startsWith('/product/')) {
      const slug = route.replace('/product/', '').split('?')[0];
      return <ProductDetailPage slug={slug} />;
    }
    if (route === '/beauty-guide') return <BeautyGuidePage />;
    if (route.startsWith('/article/')) {
      const slug = route.replace('/article/', '').split('?')[0];
      return <ArticleDetailPage slug={slug} />;
    }
    if (route === '/consultant') return <ConsultantDirectoryPage />;
    if (route === '/cart' || route === '/checkout') return <CartCheckoutPage />;
    if (route === '/account') return <AccountMembershipPage />;
    if (route === '/promo') return <PromoPage />;
    return <HomePage />;
  };

  return <StorefrontLayout>{renderStorefrontPage()}</StorefrontLayout>;
};

export const App: React.FC = () => (
  <RanumProvider>
    <AppRouter />
  </RanumProvider>
);

export default App;
