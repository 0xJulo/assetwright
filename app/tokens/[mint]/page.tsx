import { AppShell } from "@/components/shell/app-shell";
import { Badge } from "@/components/ui/badge";
import { MintHeader } from "@/components/console/mint-header";
import { HolderLookup } from "@/components/console/holder-lookup";
import { ControlCard } from "@/components/console/control-card";
import { AuthoritiesInspector } from "@/components/console/authorities-inspector";
import { MOCK_DEPLOYED_TOKENS, MOCK_DRAFTS } from "@/data/blueprints";
import { getMockConsoleToken } from "@/data/console";

export function generateStaticParams() {
  return MOCK_DEPLOYED_TOKENS.map((token) => ({
    mint: token.mintAddress,
  }));
}

export default async function TokenConsolePage({
  params,
}: PageProps<"/tokens/[mint]">) {
  const { mint: mintParam } = await params;
  const mint = getMockConsoleToken(mintParam);

  return (
    <AppShell
      activeMintAddress={mint.mintAddress}
      drafts={MOCK_DRAFTS}
      deployedTokens={MOCK_DEPLOYED_TOKENS}
      breadcrumb={
        <>
          <span className="text-muted">Deployed</span>
          <span className="text-muted" aria-hidden="true">
            /
          </span>
          <span className="font-medium text-primary">{mint.name}</span>
          <Badge variant="accent" mono>
            {mint.symbol}
          </Badge>
          <Badge variant="muted" mono>
            {mint.shortAddress}
          </Badge>
        </>
      }
      inspector={<AuthoritiesInspector mint={mint} />}
    >
      <div className="flex flex-col gap-[22px] px-8 py-6 pb-10">
        <MintHeader mint={mint} />

        <HolderLookup
          defaultQuery={mint.lookupQuery}
          accounts={mint.holderAccounts}
        />

        <section
          aria-labelledby="controls-heading"
          className="flex flex-col gap-3"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="controls-heading"
              className="text-[15px] font-semibold leading-5 text-primary"
            >
              Operations &amp; Extension Controls
            </h2>
            <p className="text-[11.5px] leading-4 text-muted">
              Rendered only for enabled extensions · Gated by live on-chain
              authority
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3.5 xl:grid-cols-2">
            {mint.controlCards.map((card) => (
              <ControlCard key={card.id} card={card} />
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
