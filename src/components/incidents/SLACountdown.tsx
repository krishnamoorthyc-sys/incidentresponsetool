"use client";

import { useEffect, useState } from "react";
import { formatDistanceToNow } from "date-fns";

interface SLACountdownProps {
  responseDueAt: Date;
  resolutionDueAt: Date;
}

export function SLACountdown({ responseDueAt, resolutionDueAt }: SLACountdownProps) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60 * 1000);
    return () => clearInterval(t);
  }, []);
  const resDue = new Date(resolutionDueAt);
  const respDue = new Date(responseDueAt);
  const resBreached = now > resDue;
  const respBreached = now > respDue;
  return (
    <div className="text-sm space-y-1">
      <p className={respBreached ? "text-destructive" : ""}>
        Response: {respBreached ? "Breached" : formatDistanceToNow(respDue, { addSuffix: true })}
      </p>
      <p className={resBreached ? "text-destructive" : ""}>
        Resolution: {resBreached ? "Breached" : formatDistanceToNow(resDue, { addSuffix: true })}
      </p>
    </div>
  );
}
