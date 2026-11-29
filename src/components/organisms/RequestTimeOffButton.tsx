import Link from "next/link";

import { Button, Icon } from "@/components/atoms";

// Green "Request time off" pill in the Time off & shift changes header (Figma "Button"
// 126:27303): 18 × 11 padding, 8px gap, 18px white calendar, Inter Semi Bold 14/20 white.
export function RequestTimeOffButton() {
  return (
    <Button
      variant="green"
      size="pill-lg"
      className="gap-2"
      render={<Link href="/time-off/new" />}
      nativeButton={false}
    >
      <Icon name="calendar-white-18" size={18} />
      Request time off
    </Button>
  );
}
