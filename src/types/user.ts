export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: 'user' | 'employer' | 'admin' | 'moderator';
  referenceId?: string;
  bio?: string;
  phone?: string;
  address?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile extends User {
  bio?: string;
  phone?: string;
  address?: string;
}
