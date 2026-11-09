import { useQuery } from "@tanstack/react-query";
import {
  getBrands,
  getCompositions,
  getPackageTypes,
  getViscosities,
  type Brand,
} from "../services/catalogsService";
import { queryKeys } from "../queryKeys";

const CATALOG_STALE_TIME = Infinity;

// Marcas de teste que não devem aparecer para o funcionário.
const HIDDEN_BRANDS = new Set(["teste"]);

const normalizeName = (name: string) => name.trim().toLocaleLowerCase("pt-BR");

// O backend hoje devolve marcas repetidas (ex.: Motul, Petronas). Remove as
// duplicadas pelo nome e ordena alfabeticamente.
const cleanBrands = (brands: Brand[]): Brand[] => {
  const seen = new Set<string>();
  return brands
    .filter((brand) => {
      if (!brand.name) return false;
      const key = normalizeName(brand.name);
      if (HIDDEN_BRANDS.has(key) || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map((brand) => ({ ...brand, name: brand.name.trim() }))
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
};

export const useBrands = () =>
  useQuery({
    queryKey: queryKeys.catalogs.brands,
    queryFn: getBrands,
    staleTime: CATALOG_STALE_TIME,
    select: cleanBrands,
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
