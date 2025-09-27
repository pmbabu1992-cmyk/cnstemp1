export interface User {
  id: string;
  name: string;
  email: string;
  mobile?: string;
  altMobile?: string;
  employeeId?: string;
  department?: string;
  role: string;
  location?: string;
  joiningDate?: string | Date;
  permissionSet?: string[];
  permissions?: string[];
  status: string;
  lastLogin?: string | Date;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}
