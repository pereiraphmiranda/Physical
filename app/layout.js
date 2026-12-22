import './globals.css';
export const metadata = { title: 'Physical', description: 'Diário de treino do Pedro', manifest: '/manifest.webmanifest', robots: { index: false }, icons: { icon: '/icon-192.png', apple: '/icon-192.png' }, appleWebApp: { capable: true, title: 'Physical', statusBarStyle: 'black-translucent' } };
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#101010' };
export default function L({ children }) { return <html lang="pt-BR"><body><div className="stars" aria-hidden />{children}</body></html>; }
