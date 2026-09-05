import './globals.css';
import { Toaster } from 'react-hot-toast';
import { LanguageProvider } from '../components/shared/LanguageProvider';

export const metadata = {
  title: 'MediConnect — Aqlli bemor-shifokor platformasi',
  description: 'Tasdiqlangan shifokorlar bilan onlayn bog\'laning. Qabulga yozilish, retsept olish va AI belgi tahlili.',
  keywords: 'telemitsina, shifokor, qabul, sog\'liq, onlayn maslahat',
};

export default function RootLayout({ children }) {
  return (
    <html lang="uz">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <LanguageProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: { borderRadius: '10px', background: '#363636', color: '#fff' },
              success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
              error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
            }}
          />
        </LanguageProvider>
      </body>
    </html>
  );
}
