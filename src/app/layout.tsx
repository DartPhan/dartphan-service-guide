import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { cookies } from 'next/headers';
import AppShell from '@/components/AppShell';
import { getBootstrapData } from '@/lib/server/data-service';
import { ADMIN_COOKIE_NAME, verifyAdminSessionToken } from '@/lib/server/env';
import './globals.css';

export const dynamic = 'force-dynamic';

const inter = Inter({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'd.artphan — Thiết kế & Định hướng Thị giác',
  description:
    'Giải pháp nhận diện thương hiệu, gian hàng TMĐT, bao bì và ấn phẩm đồng bộ từ Đạt Phan (d.artphan).',
  openGraph: {
    title: 'd.artphan — Thiết kế & Định hướng Thị giác',
    description: 'Digital Service Hub · d.artphan (Đạt Phan) — Senior Graphic Designer.',
    type: 'website',
    locale: 'vi_VN',
    siteName: 'd.artphan',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'd.artphan — Thiết kế & Định hướng Thị giác',
    description:
      'Giải pháp nhận diện thương hiệu, gian hàng TMĐT, bao bì và ấn phẩm đồng bộ từ d.artphan.',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const initialIsAdmin = verifyAdminSessionToken(sessionToken);
  const initialData = await getBootstrapData({ includeInactive: initialIsAdmin });

  return (
    <html lang="vi" className={inter.variable}>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20,400,0,0&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={initialIsAdmin ? 'is-editing' : undefined}>
        <AppShell initialData={initialData} initialIsAdmin={initialIsAdmin}>
          {children}
        </AppShell>
      </body>
    </html>
  );
}
