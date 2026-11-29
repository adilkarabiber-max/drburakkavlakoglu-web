import localFont from 'next/font/local';
import GoogleTags from '@/components/GoogleTags';
import { getSettings } from '@/lib/settings';
import { cleanTracking } from '@/lib/tracking';

const googleSans = localFont({ src: '../fonts/GoogleSans-Variable.woff', weight: '400 700', variable: '--font-gsans', display: 'swap' });

export const metadata = { title: 'Prof. Dr. Burak Kavlakoğlu', robots: { index: false, follow: false } };

export default async function MaintLayout({ children }) {
  const tracking = cleanTracking((await getSettings()).tracking || {});
  return (
    <html lang="tr" className={googleSans.variable}>
      <GoogleTags tracking={tracking} />
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
