import { useEffect, useState } from "react";

const SLOW_MS = 6000;

/** True once something has been pending for long enough that it could look stuck. */
export function useIsSlow(isPending: boolean): boolean {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    if (!isPending) return;
    const timeoutId = window.setTimeout(() => setIsSlow(true), SLOW_MS);
    return () => {
      window.clearTimeout(timeoutId);
      setIsSlow(false);
    };
  }, [isPending]);

  return isSlow;
}
