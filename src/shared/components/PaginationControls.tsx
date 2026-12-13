import { cn } from "@/lib/utils";
import { Button } from "@/shared/components/ui/button/button";

interface PaginationControlsProps {
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (page: number) => void;
  label: string;
  singular: string;
  plural: string;
  isLoading?: boolean;
  className?: string;
}

const PaginationControls = ({
  page,
  totalPages,
  total,
  onPageChange,
  label,
  singular,
  plural,
  isLoading = false,
  className,
}: PaginationControlsProps) => (
  <nav
    aria-label={label}
    aria-busy={isLoading}
    className={cn("flex items-center justify-between", className)}
  >
    <Button type="button" variant="outline" size="sm" disabled={isLoading || page === 1} onClick={() => onPageChange(page - 1)}>
      Anterior
    </Button>
    <span aria-live="polite" className="text-center text-sm text-muted-foreground">
      Página {page} de {totalPages} · {total} {total === 1 ? singular : plural}
    </span>
    <Button type="button" variant="outline" size="sm" disabled={isLoading || page >= totalPages} onClick={() => onPageChange(page + 1)}>
      Próxima
    </Button>
  </nav>
);

export default PaginationControls;
