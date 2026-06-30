import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError, api } from './client'

export const queryKeys = {
  sellDeals: ['sell-deals'] as const,
  sellDeal: (id: string) => ['sell-deals', id] as const,
  buyDeals: ['buy-deals'] as const,
  buyDeal: (id: string) => ['buy-deals', id] as const,
  matches: ['matches'] as const,
  readyMatches: ['matches', 'READY_TO_SETTLE'] as const,
  match: (id: string) => ['matches', id] as const,
}

export const useSellDeals = () =>
  useQuery({ queryKey: queryKeys.sellDeals, queryFn: api.getSellDeals })
export const useSellDeal = (id: string) =>
  useQuery({ queryKey: queryKeys.sellDeal(id), queryFn: () => api.getSellDeal(id), enabled: !!id })
export const useBuyDeals = () =>
  useQuery({ queryKey: queryKeys.buyDeals, queryFn: api.getBuyDeals })
export const useBuyDeal = (id: string) =>
  useQuery({ queryKey: queryKeys.buyDeal(id), queryFn: () => api.getBuyDeal(id), enabled: !!id })
export const useMatches = () =>
  useQuery({ queryKey: queryKeys.matches, queryFn: api.getMatches })
export const useReadyToSettleMatches = () =>
  useQuery({
    queryKey: queryKeys.readyMatches,
    queryFn: api.getReadyToSettleMatches,
    refetchInterval: 30_000,
  })
export const useMatch = (id: string) =>
  useQuery({ queryKey: queryKeys.match(id), queryFn: () => api.getMatch(id), enabled: !!id })

const invalidateMatches = (client: ReturnType<typeof useQueryClient>) =>
  Promise.all([
    client.invalidateQueries({ queryKey: queryKeys.matches }),
    client.invalidateQueries({ queryKey: queryKeys.readyMatches }),
  ])

export const useCreateSellDeal = () => {
  const client = useQueryClient()
  return useMutation({
    mutationFn: api.createSellDeal,
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: queryKeys.sellDeals }),
        invalidateMatches(client),
      ])
    },
  })
}

export const useSyncIncomingCredits = (id: string) => {
  const client = useQueryClient()
  return useMutation({
    mutationFn: () => api.syncIncomingCredits(id),
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: queryKeys.sellDeal(id) }),
        client.invalidateQueries({ queryKey: queryKeys.sellDeals }),
        invalidateMatches(client),
      ])
    },
  })
}

export const useUpdateSellDeal = (id: string) => {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (input: Parameters<typeof api.updateSellDeal>[1]) => api.updateSellDeal(id, input),
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: queryKeys.sellDeal(id) }),
        client.invalidateQueries({ queryKey: queryKeys.sellDeals }),
        invalidateMatches(client),
      ])
    },
  })
}

export const useCreateBuyDeal = () => {
  const client = useQueryClient()
  return useMutation({
    mutationFn: api.createBuyDeal,
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: queryKeys.buyDeals }),
        invalidateMatches(client),
      ])
    },
  })
}

export const useUpdateBuyDeal = (id: string) => {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (input: Parameters<typeof api.updateBuyDeal>[1]) => api.updateBuyDeal(id, input),
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: queryKeys.buyDeal(id) }),
        client.invalidateQueries({ queryKey: queryKeys.buyDeals }),
        invalidateMatches(client),
      ])
    },
  })
}

export const useSettleMatch = (id: string) => {
  const client = useQueryClient()
  const refreshSettlementState = async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: queryKeys.match(id) }),
      invalidateMatches(client),
      client.invalidateQueries({ queryKey: queryKeys.sellDeals }),
      client.invalidateQueries({ queryKey: queryKeys.buyDeals }),
    ])
  }

  return useMutation({
    mutationFn: () => api.settleMatch(id),
    onSuccess: refreshSettlementState,
    onError: async (error) => {
      if (error instanceof ApiError && error.status === 409) {
        await refreshSettlementState()
      }
    },
  })
}

export const useCancelMatch = (id: string) => {
  const client = useQueryClient()
  return useMutation({
    mutationFn: () => api.cancelMatch(id),
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: queryKeys.match(id) }),
        invalidateMatches(client),
        client.invalidateQueries({ queryKey: queryKeys.sellDeals }),
        client.invalidateQueries({ queryKey: queryKeys.buyDeals }),
      ])
    },
  })
}
