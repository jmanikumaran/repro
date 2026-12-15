export const metadata = { title: 'Repro - Next.js' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, font: '14px system-ui, sans-serif' }}>{children}</body>
    </html>
  );
}
