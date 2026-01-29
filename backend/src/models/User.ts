// User Model
export interface User {
  id?: number;
  name: string;
  email: string;
  phone?: string;
  role: 'faculty' | 'hod' | 'admin' | 'super_admin';
  dept?: string;
  password_hash: string;
  status: 'active' | 'inactive';
  created_at?: Date;
  updated_at?: Date;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: string;
  dept?: string;
}
