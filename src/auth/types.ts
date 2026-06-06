export interface UserSession {
  mode: 'sms' | 'guest';
  name: string;
  phone: string;
  verified: boolean;
  lastLoginAt: string;
}
