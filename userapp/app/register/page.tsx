import { Suspense } from "react";
import { CustomerAuthForm } from "@/components/CustomerAuthForm";

export default function RegisterPage() {
  return <Suspense><CustomerAuthForm registration /></Suspense>;
}
