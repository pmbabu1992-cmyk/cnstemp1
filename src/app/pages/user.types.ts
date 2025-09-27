export type UserStatus = 'Active' | 'Inactive';
export type UserRole = 'Admin' | 'Editor' | 'Viewer' | 'Manager' | 'User';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  lastLogin: string;
  createdAt: string;
  updatedAt: string;
  mobile?: string;
  altMobile?: string;
  department?: string;
  location?: string;
  joiningDate?: string;
  permissionSet?: string;
  permissions?: string[];
}

export interface UserPreview {
  fullName: string;
  email: string;
  mobile: string;
  altMobile: string;
  employeeId: string;
  department: string;
  role: UserRole;
  location: string;
  joiningDate: string;
  permissionSet: string;
  userStatus: UserStatus;
  selectedPermissions: string[];
}
