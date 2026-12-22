import { Suspense } from "react";
import { WorkbenchClient } from "@/components/workbench/workbench-client";

export default function WorkbenchPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-canvas font-mono text-[12px] text-muted">
          Loading workbench…
        </div>
      }
    >
      <WorkbenchClient />
    </Suspense>
  );
}
