import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sign In - Akij Resource',
  description: 'Sign in to your Akij Resource account',
};

export default function SignInLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
