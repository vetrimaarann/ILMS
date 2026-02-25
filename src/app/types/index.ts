export type UserRole = 
  | 'school-admin'
  | 'branch-coordinator'
  | 'staff'
  | 'student'
  | 'parent';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  schoolId?: string;
  branchId?: string;
}

export interface School {
  id: string;
  name: string;
  logo?: string;
  branches: Branch[];
  subscription: 'active' | 'trial' | 'expired';
}

export interface Branch {
  id: string;
  name: string;
  address: string;
  schoolId: string;
}

export interface Student {
  id: string;
  name: string;
  age: number;
  class: string;
  admissionNumber: string;
  parentId: string;
  branchId: string;
  status: 'active' | 'inactive';
  photo?: string;
}

export interface Enquiry {
  id: string;
  studentName: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  dateOfBirth: string;
  eligibleClass: string;
  status: 'pending' | 'converted' | 'rejected';
  createdAt: string;
}

export interface Admission {
  id: string;
  studentName: string;
  class: string;
  admissionNumber: string;
  feePlan: string;
  status: 'pending' | 'completed';
  createdAt: string;
}
