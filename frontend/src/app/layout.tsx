import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import { ClientErrorHandlers } from "@/components/ClientErrorHandlers";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import "@/styles/globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-dm-sans",
});

export const metadata: Metadata = {
  title: "Coopers — Be a good cooper",
  description:
    "Gerencie suas tarefas e descubra boas práticas. Projeto de teste Front-End / Full-Stack Coopers Digital.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={dmSans.variable} suppressHydrationWarning>
      <body className={dmSans.className} suppressHydrationWarning>
        <a href="#main-content" className="skip-link">
          Ir para o conteúdo principal
        </a>
        <ClientErrorHandlers />
        <ErrorBoundary>{children}</ErrorBoundary>
      </body>
    </html>
  );
}
