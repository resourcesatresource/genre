export interface User {
  _id: string;
  email: string;
  isAdmin: boolean;
  name?: string;
  username?: string;
  profileImage?: string | null;
  profileHeader?: string | null;
}
