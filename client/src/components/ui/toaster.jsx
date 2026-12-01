import { Toaster as HotToaster } from 'react-hot-toast';

/** App-wide toast host, styled to match the design system. */
export function Toaster() {
  return (
    <HotToaster
      position="top-right"
      containerStyle={{ top: 76, right: 16, left: 16 }}
      toastOptions={{
        duration: 4000,
        style: {
          background: 'color-mix(in oklab, var(--card) 94%, transparent)',
          color: 'var(--foreground)',
          border: '1px solid color-mix(in oklab, var(--primary) 80%, transparent)',
          borderRadius: '14px',
          boxShadow: '0 20px 50px -20px rgba(16, 65, 48, 0.35)',
          padding: '12px 16px',
          fontSize: '13px',
          fontWeight: 600,
          backdropFilter: 'blur(14px)',
        },
        success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
        error: { iconTheme: { primary: 'var(--destructive)', secondary: '#fff' } },
      }}
    />
  );
}
