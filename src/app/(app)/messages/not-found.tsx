import Link from "next/link";

import { Button } from "@/components/atoms";
import { EmptyNotice } from "@/components/molecules";

// A chat that doesn't exist or isn't yours (loadChat calls notFound() on 400/403/404), e.g. a
// typed or old link: the sidebar stays and the content area offers the way back to Messages.
// No Figma frame (built from EmptyNotice + Button, like the app error screen).
export default function ChatNotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 py-20">
      <EmptyNotice
        title="Chat not found"
        description="This conversation doesn't exist, or you don't have access to it."
      />
      <Button variant="green" size="pill" render={<Link href="/messages" />} nativeButton={false}>
        Back to Messages
      </Button>
    </div>
  );
}
