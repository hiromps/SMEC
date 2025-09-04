'use client'

import { useQuery } from '@tanstack/react-query'
import { AnalyticsService } from '../services/analyticsService'
import { useAuth } from '@/features/auth/hooks/useAuth'

export function useStudyStats() {
  const { user } = useAuth()
  const analyticsService = new AnalyticsService()

  return useQuery({
    queryKey: ['studyStats', user?.id],
    queryFn: () => analyticsService.getStudyStats(user!.id),
    enabled: !!user?.id,
    staleTime: 5 * 60 * 1000, // 5分
    refetchOnWindowFocus: false
  })
}

export function useCategoryStats() {
  const { user } = useAuth()
  const analyticsService = new AnalyticsService()

  return useQuery({
    queryKey: ['categoryStats', user?.id],
    queryFn: () => analyticsService.getCategoryStats(user!.id),
    enabled: !!user?.id,
    staleTime: 10 * 60 * 1000, // 10分
    refetchOnWindowFocus: false
  })
}

export function useProgressHistory(days: number = 30) {
  const { user } = useAuth()
  const analyticsService = new AnalyticsService()

  return useQuery({
    queryKey: ['progressHistory', user?.id, days],
    queryFn: () => analyticsService.getProgressHistory(user!.id, days),
    enabled: !!user?.id,
    staleTime: 15 * 60 * 1000, // 15分
    refetchOnWindowFocus: false
  })
}

export function useWeakPoints() {
  const { user } = useAuth()
  const analyticsService = new AnalyticsService()

  return useQuery({
    queryKey: ['weakPoints', user?.id],
    queryFn: () => analyticsService.getWeakPoints(user!.id),
    enabled: !!user?.id,
    staleTime: 30 * 60 * 1000, // 30分
    refetchOnWindowFocus: false
  })
}