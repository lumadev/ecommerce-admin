import { useCallback, useEffect, useState } from "react";
import { usePagination } from "@/hooks/usePagination";
import { useToast } from "@/hooks/use-toast";
import { ITEMS_PER_PAGE, MAX_API_OFFSET } from "@/shared/pagination.constants";
import { productRepository } from "../repositories/productRepository";
import {
  CreateProductData,
  UpdateProductData,
} from "../types/product.types";

const PRODUCT_PAGE_SIZE = ITEMS_PER_PAGE;
const MAX_PRODUCT_PAGE = Math.floor(MAX_API_OFFSET / PRODUCT_PAGE_SIZE) + 1;

export const useProducts = () => {
  const { toast } = useToast();
  const [search, setSearchState] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setSubmittedSearch(search), 350);
    return () => window.clearTimeout(timer);
  }, [search]);

  const fetchPage = useCallback(
    async (page: number, limit: number, signal: AbortSignal) => {
      const result = await productRepository.findPage(page, submittedSearch, limit, signal);
      return { items: result.products, total: result.pagination.totalResults };
    },
    [submittedSearch],
  );
  const handleLoadError = useCallback(() => {
    toast({ description: "Não foi possível carregar os produtos." });
  }, [toast]);
  const {
    items: productList, isLoading, hasError, page, setPage, total, totalPages, refresh,
  } = usePagination({
    fetchPage,
    onError: handleLoadError,
    enabled: search === submittedSearch,
    pageSize: PRODUCT_PAGE_SIZE,
    apiPageSize: PRODUCT_PAGE_SIZE,
  });

  const setSearch = (value: string) => {
    setPage(1);
    setSearchState(value);
  };

  const updateProduct = async (id: string, data: UpdateProductData) => {
    try {
      const updated = await productRepository.update(id, data);
      refresh();
      toast({ variant: "success", description: "Produto atualizado com sucesso." });
      return updated;
    } catch (error) {
      toast({ description: "Não foi possível atualizar o produto." });
      throw error;
    }
  };

  const createProduct = async (data: CreateProductData) => {
    try {
      const created = await productRepository.create(data);
      setPage(1);
      refresh();
      toast({ variant: "success", description: "Produto criado com sucesso." });
      return created;
    } catch (error) {
      toast({ description: "Não foi possível criar o produto." });
      throw error;
    }
  };

  const removeProduct = async (id: string) => {
    try {
      await productRepository.remove(id);
      refresh();
      toast({ variant: "success", description: "Produto removido com sucesso." });
    } catch (error) {
      toast({ description: "Não foi possível remover o produto." });
      throw error;
    }
  };

  return {
    productList,
    isLoading: isLoading || search !== submittedSearch,
    hasError,
    page,
    setPage,
    search,
    setSearch,
    total,
    totalPages: Math.min(totalPages, MAX_PRODUCT_PAGE),
    hasLimitedResults: total > MAX_PRODUCT_PAGE * PRODUCT_PAGE_SIZE,
    retry: refresh,
    updateProduct,
    createProduct,
    removeProduct,
  };
};
