"use client";

import { useEffect, useState } from "react";

type Order = {
  id: number;
  menuName: string;
  quantity: number;
  status: string;
};

export default function StaffOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/staff/orders`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(setOrders)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p>주문을 불러오지 못했습니다: {error}</p>;

  return (
    <main>
      <h1>주문 목록</h1>
      <ul>
        {orders.map((o) => (
          <li key={o.id}>
            {o.menuName} × {o.quantity} ({o.status})
          </li>
        ))}
      </ul>
    </main>
  );
}