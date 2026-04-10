import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Dashboard - Akij Resource',
  description: 'Online tests and assessments dashboard',
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
