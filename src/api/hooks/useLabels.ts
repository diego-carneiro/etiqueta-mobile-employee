import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createLabel,
  getLabels,
  getLabelsByVehicleId,
  type CreateLabelParams,
  type LabelsQueryParams,
} from "../services/labelsService";
import { queryKeys } from "../queryKeys";
import { normalizePlate } from "./useVehicles";

/**
 * Quantidade de etiquetas de um filtro (ex.: loja + desde hoje), lida do
 * totalCount da primeira página com uma etiqueta só.
 */
export const useLabelsCount = (filter: LabelsQueryParams, enabled = true) =>
  useQuery({
    queryKey: queryKeys.labels.count(filter),
    queryFn: () => getLabels(filter, { page: 1, pageSize: 1 }),
    select: (page) => page.totalCount,
    enabled,
  });

const LABELS_PAGE_SIZE = 20;

/** Lista paginada de etiquetas (P08: etiquetas da loja no período). */
export const useLabelsInfinite = (filter: LabelsQueryParams, enabled = true) =>
  useInfiniteQuery({
    queryKey: queryKeys.labels.list(filter),
    queryFn: ({ pageParam }) =>
      getLabels(filter, { page: pageParam, pageSize: LABELS_PAGE_SIZE }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
    enabled,
  });

export const useLabelsByVehicleId = (vehicleId: string) =>
  useQuery({
    queryKey: queryKeys.labels.byVehicle(vehicleId),
    queryFn: () => getLabelsByVehicleId(vehicleId),
    enabled: !!vehicleId,
  });

export interface CreateLabelVariables {
  /** Vazio quando a placa ainda não tem cadastro (P06). */
  vehicleId?: string;
  licensePlate: string;
  params: CreateLabelParams;
}

export const useCreateLabel = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ vehicleId, licensePlate, params }: CreateLabelVariables) =>
      createLabel({ vehicleId, licensePlate }, params),
    // Devolve a promise: o mutateAsync só resolve depois que o carro (P03) e
    // as listas já foram recarregados, então "Ver este carro" abre atualizado.
    onSuccess: (_data, variables) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["labels"] }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.vehicles.byPlate(normalizePlate(variables.licensePlate)),
        }),
      ]),
  });
};

/**
 * Placas das etiquetas mais recentes de um filtro, sem repetir (P02:
 * "Últimas placas" do funcionário logado).
 */
export const useRecentPlates = (filter: LabelsQueryParams, max: number, enabled = true) =>
  useQuery({
    queryKey: queryKeys.labels.list({ ...filter, recentPlates: max }),
    queryFn: () => getLabels(filter, { page: 1, pageSize: max * 5 }),
    select: (page) =>
      [...new Set(page.data.map((label) => label.vehicleLicensePlate).filter(Boolean))]
        .slice(0, max) as string[],
    enabled,
  });
