import type { components } from "./generated";

export type KitchenBoard = components["schemas"]["KitchenBoard"];
export type KitchenTicket = components["schemas"]["KitchenTicket"];
export type KitchenOrderState = components["schemas"]["KitchenOrderState"];
export type OrderDetail = components["schemas"]["OrderDetail"];
export type KitchenOrderDetail = OrderDetail | KitchenTicket;
export type OrderType = components["schemas"]["OrderType"];
export type OrderStatus = components["schemas"]["OrderStatus"];
export type ChangeOrderStatus = components["schemas"]["ChangeOrderStatus"];
export type CancelOrder = components["schemas"]["CancelOrder"];
export type OrderState = components["schemas"]["OrderState"];
export type OrderChanged = components["schemas"]["OrderChanged"];
