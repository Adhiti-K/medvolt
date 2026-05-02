export type UserRole = 'patient' | 'doctor';

export interface UserProfile {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  onboarded: boolean;
  age?: number;
  gender?: string;
  bloodGroup?: string;
  address?: string;
  degree?: string;
  isSharingEnabled?: boolean;
  createdAt: any;
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  fileURL: string;
  fileName: string;
  type: 'prescription' | 'report';
  createdAt: any;
}
