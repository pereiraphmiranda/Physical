import './globals.css';
export const metadata = { title: 'Physical', description: 'Diário de treino', manifest: '/manifest.webmanifest', robots: { index: false }, icons: { icon: '/icon-braco-192.png', apple: '/icon-braco-192.png' }, appleWebApp: { capable: true, title: 'Physical', statusBarStyle: 'black-translucent' } };
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#101010' };
export default function L({ children }) { return <html lang="pt-BR" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.phys_email==='torreaostella@gmail.com')document.documentElement.dataset.t='lilas'}catch(e){}" }} /></head><body><div className="stars" aria-hidden />{children}</body></html>; }
