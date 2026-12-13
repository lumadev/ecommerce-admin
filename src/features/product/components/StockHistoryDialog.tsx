import { ArrowDownLeft, ArrowUpRight, Loader2 } from "lucide-react";
import { Button } from "@/shared/components/ui/button/button";
import PaginationControls from "@/shared/components/PaginationControls";
import { MAX_API_OFFSET } from "@/shared/pagination.constants";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { useStockMovements } from "../hooks/useStockMovements";
import type { ProductListItem, StockMovement } from "../types/product.types";

interface StockHistoryDialogProps {
  product: ProductListItem;
  merchantCode?: string;
  onClose: () => void;
}

const movementLabels: Record<StockMovement["type"], string> = {
  INITIAL_STOCK: "Estoque inicial",
  ADMIN_ADJUSTMENT: "Ajuste pelo administrador",
  ORDER_DEDUCTION: "Compra aprovada",
  ORDER_RETURN: "Devolução por cancelamento",
};

const StockHistoryDialog = ({ product, merchantCode, onClose }: StockHistoryDialogProps) => {
  const { page, setPage, result, isLoading, hasError, retry } = useStockMovements(
    product.id,
    merchantCode,
  );
  const maxPages = result ? Math.floor(MAX_API_OFFSET / result.pagination.limit) + 1 : 1;
  const totalPages = result ? Math.max(1, Math.min(result.pagination.totalPages, maxPages)) : 1;
  const maxResults = result ? maxPages * result.pagination.limit : 0;
  const showResults = !isLoading && !hasError && result?.pagination.page === page;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[calc(100vh-2rem)] flex-col overflow-hidden border-border bg-card text-card-foreground sm:max-w-2xl">
        <DialogHeader className="pr-6">
          <DialogTitle>Histórico de estoque</DialogTitle>
          <DialogDescription>
            Movimentações de {product.name}.
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-24 overflow-y-auto" aria-live="polite">
          {isLoading && (
            <p className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Carregando histórico...
            </p>
          )}
          {hasError && (
            <div role="alert" className="space-y-3 py-4">
              <p className="text-sm text-destructive">Não foi possível carregar o histórico de estoque.</p>
              <Button type="button" variant="outline" onClick={retry}>Tentar novamente</Button>
            </div>
          )}
          {showResults && result && result.items.length === 0 && (
            <p className="py-6 text-sm text-muted-foreground">Nenhuma movimentação registrada.</p>
          )}
          {showResults && result && result.items.length > 0 && (
            <ul className="space-y-3">
              {result.items.map((movement) => {
                const isIncrease = movement.quantity > 0;
                const Icon = isIncrease ? ArrowUpRight : ArrowDownLeft;
                return (
                  <li key={movement.id} className="rounded-lg border border-border p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium">{movementLabels[movement.type]}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {new Date(movement.createdAt).toLocaleString("pt-BR")}
                        </p>
                      </div>
                      <span className={`flex shrink-0 items-center gap-1 text-sm font-semibold ${isIncrease ? "text-green-600 dark:text-green-400" : "text-destructive"}`}>
                        <Icon className="h-4 w-4" aria-hidden="true" />
                        {isIncrease ? "+" : ""}{movement.quantity}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Estoque: {movement.stockBefore} → {movement.stockAfter}
                    </p>
                    {movement.orderId && (
                      <p className="mt-1 break-all text-xs text-muted-foreground">
                        Pedido: {movement.orderId}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {showResults && result && (
          <div className="border-t border-border pt-4">
            <PaginationControls
              page={page}
              totalPages={totalPages}
              total={result.pagination.totalResults}
              onPageChange={setPage}
              label="Paginação do histórico de estoque"
              singular="movimentação"
              plural="movimentações"
              className="gap-2"
            />
            {result.pagination.totalResults > maxResults && (
              <p className="mt-2 text-sm text-muted-foreground">
                Apenas as primeiras {maxResults.toLocaleString("pt-BR")} movimentações estão disponíveis.
              </p>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default StockHistoryDialog;
