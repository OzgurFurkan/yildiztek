import type { MaybeRefOrGetter } from 'vue'

export function usePageSeo(title: MaybeRefOrGetter<string>, description: MaybeRefOrGetter<string>) {
  const fullTitle = () => toValue(title) + ' | Yıldıztek'
  useSeoMeta({
    title: fullTitle,
    description: () => toValue(description),
    ogTitle: fullTitle,
    ogDescription: () => toValue(description),
    ogType: 'website',
  })
}
