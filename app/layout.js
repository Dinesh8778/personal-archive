export const metadata = { title: 'Files' };
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, sans-serif', margin: 0, background: '#fafaf9', color: '#1c1917' }}>
        {children}
      </body>
    </html>
  );
}
