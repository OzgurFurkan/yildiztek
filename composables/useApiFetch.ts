import type { NuxtError, UseFetchOptions } from 'nuxt/app'
import type { MaybeRefOrGetter } from 'vue'
import type { ApiError } from '~/types/api'

type ApiFetchOptions = Pick<
  UseFetchOptions<unknown>,
  'query' | 'server' | 'lazy' | 'immediate' | 'watch' | 'timeout' | 'retry' | 'dedupe'
>

// T is the complete response envelope. Nuxt exposes the Express error body on error.value?.data.
export function useApiFetch<T>(path: MaybeRefOrGetter<string>, options: ApiFetchOptions = {}) {
  const config = useRuntimeConfig()

  return useFetch<T, NuxtError<ApiError>>(path, {
    ...options,
    baseURL: config.public.apiBase,
  })
}
