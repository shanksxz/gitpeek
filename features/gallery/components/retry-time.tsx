"use client";

import { useEffect, useState } from "react";

const MINUTE_MS = 60_000;

function describeWait(waitMs: number): string {
  if (waitMs < MINUTE_MS) return "less than a minute";
  const minutes = Math.ceil(waitMs / MINUTE_MS);
  return `${minutes} ${minutes === 1 ? "minute" : "minutes"}`;
}

/** Says when GitHub will answer again, and counts down to it. */
export function RetryTime({ retryAt }: { retryAt: number }) {
  const [now, setNow] = useState(() => Date.now());
  const waitMs = retryAt - now;
  const isOver = waitMs <= 0;

  useEffect(() => {
    if (isOver) return;
    const intervalId = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(intervalId);
  }, [isOver]);

  return (
    <>
      {isOver ? null : <p className="mt-2">You can try again in {describeWait(waitMs)}.</p>}
      <p role="status" className={isOver ? "mt-2" : "sr-only"}>
        {isOver ? "You can try again now." : ""}
      </p>
    </>
  );
}
