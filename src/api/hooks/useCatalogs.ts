import { useQuery } from "@tanstack/react-query";
import {
  getBrands,
  getCompositions,
  getPackageTypes,
  getViscosities,
} from "../services/catalogsService";
import { queryKeys } from "../queryKeys";

const CATALOG_STALE_TIME = Infinity;

export const useBrands = () =>
  useQuery({
    queryKey: queryKeys.catalogs.brands,
    queryFn: getBrands,
    staleTime: CATALOG_STALE_TIME,
  });

export const useCompositions = (brand?: string) =>
  useQuery({
    queryKey: queryKeys.catalogs.compositions(brand),
    queryFn: () => getCompositions(brand),
    staleTime: CATALOG_STALE_TIME,
  });

export const useViscosities = (composition?: string) =>
  useQuery({
    queryKey: queryKeys.catalogs.viscosities(composition),
    queryFn: () => getViscosities(composition as string),
    enabled: !!composition,
    staleTime: CATALOG_STALE_TIME,
  });

export const usePackageTypes = () =>
  useQuery({
    queryKey: queryKeys.catalogs.types,
    queryFn: getPackageTypes,
    staleTime: CATALOG_STALE_TIME,
  });
