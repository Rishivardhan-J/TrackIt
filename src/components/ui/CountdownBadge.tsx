import * as React from "react";
import { Badge } from "./Badge";
import { getUrgencyTier } from "../../lib/urgency";

export interface CountdownBadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  deadline: string | Date;
}

function CountdownBadge({ deadline, className, ...props }: CountdownBadgeProps) {
  const tier = getUrgencyTier(deadline);
  
  const now = new Date();
  const date = new Date(deadline);
  const diffHours = (date.getTime() - now.getTime()) / (1000 * 60 * 60);
  
  let label = '';
  if (diffHours < 0) {
    label = 'Past Due';
  } else if (diffHours < 24) {
    label = `${Math.floor(diffHours)}h left`;
  } else {
    label = `${Math.floor(diffHours / 24)}d left`;
  }

  return (
    <Badge variant={tier} className={className} {...props}>
      {label}
    </Badge>
  )
}

export { CountdownBadge }
