import type { OrderStatus, OrderType } from "./kitchen";

// /api/staff/orders uses numeric IDs and a flat array until the /manager/orders migration.
interface LegacyOrderItem {
  menuName: string;
  quantity: number;
  optionSummary: string | null;
}

export interface LegacyStaffOrder {
  id: number;
  orderNo: string;
  orderType: OrderType;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
  items: LegacyOrderItem[];
}

export interface LegacyStatusUpdate {
  status: OrderStatus;
}
