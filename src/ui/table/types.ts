import { ReactNode } from "react";

export interface TableData<T extends ReactNode = ReactNode> {
  labels: string[];
  values: T[][];
}

export interface TableProps<T extends ReactNode = ReactNode> {
  data: TableData<T>;
  listingLabel?: string;
  emptyStateTitle?: string;
  onValueClick?: (id: number, value: T[]) => void;
}
