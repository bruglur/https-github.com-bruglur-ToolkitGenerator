
export enum Gender {
  MALE = 'M',
  FEMALE = 'F'
}

export interface UserData {
  firstName: string;
  lastName: string;
  birthDate: string;
  gender: Gender;
  birthPlace: string;
  belfioreCode: string;
}

export interface ValidationResult {
  isValid: boolean;
  message: string;
  type?: 'CF' | 'PIVA';
}
