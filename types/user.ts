import { AccessToken } from "library/lib/types/authentication";

export type User = {
  id: number;
  username: string;
  email: string;
}

export type LoginRequest = {
  username: string;
  password: string;
  client: 'native' | 'web';
  deviceLabel?: string
}

export type LoginResponse = {
  success: boolean;
  user: User;
  token: AccessToken
}

export type LogoutResponse = {
  success: boolean
}

export const visitor: User = {
  id: -1,
  username: 'Visitor',
  email: "",
}
