import './globals.css';
import Navbar from '@/components/Navbar';

export const metadata = {
  title: 'Restaurant & Café',
  description: 'Cafe Management System',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gray-50">
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}