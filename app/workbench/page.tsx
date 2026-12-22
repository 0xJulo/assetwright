import { WorkbenchClient } from "@/components/workbench/workbench-client";
import { MOCK_WORKBENCH_DRAFT } from "@/data/workbench";

export default function WorkbenchPage() {
  return <WorkbenchClient draft={MOCK_WORKBENCH_DRAFT} />;
}
