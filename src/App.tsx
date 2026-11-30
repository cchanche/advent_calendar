import { useState } from "react";
import { CalendarApp } from "./app/CalendarApp";
import { createPhoneTestMode, isPhoneTestMode } from "./app/phone-test-mode";

export default function App() {
  const [phoneTestMode] = useState(() =>
    isPhoneTestMode(window.location.search) ? createPhoneTestMode() : undefined,
  );
  return <CalendarApp {...phoneTestMode} />;
}
