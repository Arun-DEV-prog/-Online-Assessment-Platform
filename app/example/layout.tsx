import { ReactNode } from 'react';

export const metadata = {
  title: 'Example Page',
  description: 'Example page demonstrating the project structure',
};

export default function ExampleLayout({ children }: { children: ReactNode }) {
  return children;
}
