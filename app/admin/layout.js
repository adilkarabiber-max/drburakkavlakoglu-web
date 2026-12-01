import localFont from 'next/font/local';
import './admin.css';

const googleSans = localFont({ src: '../fonts/GoogleSans-Variable.woff', weight: '400 700', variable: '--font-gsans', display: 'swap' });

export const metadata = {
  title: 'Burak Kavlakoğlu Yönetim Paneli',
  robots: { index: false, follow: false },
  manifest: '/admin.webmanifest',
  appleWebApp: { capable: true, title: 'Kavlakoğlu', statusBarStyle: 'default' },
  icons: { apple: '/app/apple-180.png', icon: [{ url: '/app/icon-192.png', sizes: '192x192', type: 'image/png' }] },
};

export const viewport = { themeColor: '#F7F9FC', width: 'device-width', initialScale: 1, maximumScale: 1, userScalable: false, viewportFit: 'cover' };

export default function AdminRootLayout({ children }) {
  return (
    <html lang="tr" className={googleSans.variable}>
      <body>{children}</body>
    </html>
  );
}
