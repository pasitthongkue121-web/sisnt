import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SISNT - ระบบสารสนเทศนิเทศนักศึกษาในสถานประกอบการ',
  description: 'Student Internship Supervision & Tracking System',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th">
      <body className="antialiased selection:bg-[#F5C542] selection:text-[#102746]">
        {children}
      </body>
    </html>
  );
}
