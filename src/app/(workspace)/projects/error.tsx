"use client";

import { ErrorState } from "@/components/ui/state";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return <ErrorState retry={reset} />;
}
