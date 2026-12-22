import { Suspense } from "react";
import { TokenConsoleClient } from "@/components/console/token-console-client";
import { MOCK_DEPLOYED_TOKENS } from "@/data/blueprints";
import { getMockConsoleToken } from "@/data/console";

export function generateStaticParams() {
  return MOCK_DEPLOYED_TOKENS.map((token) => ({
    mint: token.mintAddress,
  }));
}

async function TokenConsoleContent({
  params,
}: Pick<PageProps<"/tokens/[mint]">, "params">) {
  const { mint: mintParam } = await params;
  const mint = getMockConsoleToken(mintParam);

  return <TokenConsoleClient mint={mint} />;
}

export default function TokenConsolePage({
  params,
}: PageProps<"/tokens/[mint]">) {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-canvas font-mono text-[12px] text-muted">
          Loading Token-2022 mint state…
        </div>
      }
    >
      <TokenConsoleContent params={params} />
    </Suspense>
  );
}
