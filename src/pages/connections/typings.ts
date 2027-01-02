export interface EditModalProps {
  onSuccess: Function;
  username?: string;
  connection?: Connection;
  onClose?: () => void;
}

export interface Connection {
  _id: string;
  name: string;
  url: string;
  description?: string;
  iconName?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CustomerUserRef {
  _id: string;
  profileImage: string | null;
  profileHeader?: string | null;
  username?: string;
}

export interface CustomerResponse {
  _id?: string;
  userId: CustomerUserRef | null;
  name: string;
  phone?: string;
  isGold?: boolean;
  connections: Connection[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ConnectionFormData {
  name: string;
  url: string;
  description: string;
}

export enum ConnectionDataField {
  name = "name",
  url = "url",
  description = "description",
}
