import './globals.css';
export const metadata = { title: 'Files' };
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
