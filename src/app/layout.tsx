import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Absensi Siswa",
  description: "Aplikasi data absensi siswa",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
