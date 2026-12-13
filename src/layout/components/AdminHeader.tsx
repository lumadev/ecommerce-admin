import { type ReactNode } from "react";
import { ExternalLink } from "lucide-react";

import { ImpersonationSelect } from "@/features/components/ImpersonationSelect";
import { Button } from "@/shared/components/ui/button/button";
import { SidebarTrigger } from "@/shared/components/ui/sidebar/sidebar";

interface AdminHeaderProps {
  storeName?: string;
  showAccountStore: boolean;
  storeUrl?: string;
  storePicker: ReactNode;
  onImpersonationChange: () => void;
}

export const AdminHeader = ({
  storeName,
  showAccountStore,
  storeUrl,
  storePicker,
  onImpersonationChange,
}: AdminHeaderProps) => (
  <header className="shrink-0 border-b border-border bg-background/80 backdrop-blur-xl">
    <div className="flex min-h-16 flex-wrap items-center gap-4 px-4 py-3">
      <SidebarTrigger />

      {(showAccountStore || storePicker) && (
        <div className="flex min-w-0 items-center gap-2">
          {showAccountStore && (
            <div className="min-w-0">
              <p className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
                Loja
              </p>
              <p className="truncate text-sm font-semibold text-foreground">
                {storeName}
              </p>
            </div>
          )}
          {storePicker}
          {storeUrl && (
            <Button variant="ghost" size="icon" asChild>
              <a
                href={storeUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Abrir loja em uma nova aba"
                title="Abrir loja em uma nova aba"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </Button>
          )}
        </div>
      )}

      <ImpersonationSelect onBeforeChange={onImpersonationChange} />
    </div>
  </header>
);
