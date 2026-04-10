import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Online Test - Akij Resource',
  description: 'Take online assessment test',
};

export default function TestLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
