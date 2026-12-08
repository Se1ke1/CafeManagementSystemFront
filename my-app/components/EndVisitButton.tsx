"use client";

import { useState } from "react";
import { useKiosk } from "@/lib/store";
import { useT } from "@/lib/useT";

export function useEndVisit() {
  const { newVisit } = useKiosk();
  const t = useT();
  const [ending, setEnding] = useState(false);
  const [endError, setEndError] = useState("");
  async function finish() {
    setEnding(true);
    try {
      await newVisit();
      window.location.replace("/");
    } catch {
      setEndError(t.logoutFail);
      setEnding(false);
    }
  }
  return { finish, ending, endError };
}

export function EndVisitButton() {
  const t = useT();
  const { finish, ending, endError } = useEndVisit();
  return <div>
    <button type="button" disabled={ending} onClick={finish} className="underline">{t.home}</button>
    {endError && <p role="alert" className="text-clay">{endError}</p>}
  </div>;
}
