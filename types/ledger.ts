export type CategoryType =
  | "Xerox & Print"
  | "Govt/Online"
  | "Lamination & Photo"
  | "Transfer & Bill"
  | "Stationery"
  | "Repairing";

export type TimeframeType = "1d" | "1w" | "1m";

export interface Transaction {
  id: string;
  entry_date: string;
  service_name: string;
  category: CategoryType;
  quantity: number;
  amount: number;
  handled_by: string; // এখন যেকোনো নাম সাপোর্ট করবে
  created_at?: string;
}

export const CATEGORIES: CategoryType[] = [
  "Xerox & Print",
  "Govt/Online",
  "Lamination & Photo",
  "Transfer & Bill",
  "Stationery",
  "Repairing",
];

export const CATEGORY_COLORS: Record<CategoryType, string> = {
  "Xerox & Print": "#3b82f6",
  "Govt/Online": "#10b981",
  "Lamination & Photo": "#f59e0b",
  "Transfer & Bill": "#8b5cf6",
  Stationery: "#ec4899",
  Repairing: "#ef4444",
};
