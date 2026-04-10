import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sign Up - Akij Resource',
  description: 'Create a new Akij Resource account',
};

export default function SignUpLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
