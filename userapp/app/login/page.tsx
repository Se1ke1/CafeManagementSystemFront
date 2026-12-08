import { Suspense } from "react";
import { CustomerAuthForm } from "@/components/CustomerAuthForm";

export default function LoginPage() {
  return <Suspense><CustomerAuthForm /></Suspense>;
}
