# Proje Geliştirme Kuralları

## Hedef Mimari
- Hedef teknoloji yığını Nuxt 3, Vue 3 Composition API, TypeScript `strict`, Pinia, Express ve Firebase Auth/Firestore'dur.
- Nuxt dosya tabanlı routing kullanılır. SSR, SSG veya CSR tercihi sayfa gereksinimine göre açıkça yapılır ve gerekçelendirilir.
- Sunucu tarafı API işleri Express ile; kimlik doğrulama ve kalıcı veri ihtiyaçları Firebase Auth/Firestore ile tasarlanır.
- Firebase özel anahtarları ve diğer gizli değerler yalnızca güvenli sunucu yapılandırmasında tutulur; istemci paketine veya depoya eklenmez.

## Vue ve TypeScript
- Vue bileşenlerinde Composition API ve `<script setup>` tercih edilir; Options API kullanılmaz.
- TypeScript strict açık tutulur. `any` türü açıkça kullanılmaz; belirsiz türler doğru tipler, generic'ler veya `unknown` ile ele alınır.
- Veriler, API yanıtları, store durumları ve bileşen sınırları açık türlerle tanımlanır.

## Routing ve Rendering
- Sayfalar Nuxt `pages/` dosya tabanlı routing düzeninde oluşturulur; doğrudan Vue Router yapılandırması eklenmez.
- Dinamik ve iç içe rotalarda Nuxt dosya/klasör adlandırma kuralları izlenir.
- Her sayfa için SSR, SSG veya CSR seçimi veri güncelliği, etkileşim ve performans gereksinimlerine göre belirlenir. Tarayıcıya özgü API'ler sunucu render'ında çalıştırılmaz.

## Atomic Design ve Bileşenler
- Arayüz Atomic Design hiyerarşisiyle düzenlenir: atoms, molecules, organisms, templates ve pages sorumlulukları ayrıştırılır.
- Bileşenler tek bir sorumluluk taşır ve tekrar kullanılabilir arayüz parçaları uygun seviyede paylaşılır.
- Çalışan bileşenler ve mevcut görsel/işlevsel davranış gereksiz yere değiştirilmez. Değişiklikler görev kapsamıyla sınırlı tutulur; geriye dönük davranış korunur.

## Çalışma ve Doğrulama
- Büyük, çok dosyalı veya mimari değişikliklerden önce kapsam, adımlar, riskler ve doğrulama ölçütlerini içeren kısa bir plan hazırlanır.
- İlgili testler, tür denetimleri, lint ve build kontrolleri değişiklik türüne göre çalıştırılır. Başarısız veya çalıştırılmamış kontroller açıkça raporlanır.
- Değişiklikler test edilmeden Git commit'i oluşturulmaz. Commit yalnızca kullanıcı açıkça istediğinde oluşturulur.
- Küçük ve odaklı değişiklikler yapılır; ilgisiz dosyalar, kullanıcı değişiklikleri veya çalışma ağacı durumu üzerine yazılmaz.

## Güvenlik ve Marka/Telif
- Gizli anahtarlar, token'lar, parola ve `.env` dosyalarının içerikleri okunmaz, çıktıya yazılmaz veya paylaşılmaz. Yalnızca örnek değişken adları içeren `.env.example` kullanılabilir.
- Gerçek Teknosa API'leri, logoları, görselleri ve metinleri doğrudan kopyalanmaz. Alışveriş akışları özgün bir marka arayüzü, özgün metinler ve kullanma hakkı doğrulanmış varlıklarla geliştirilir.
- Üçüncü taraf görsel, logo, font, metin ve veri kaynaklarının lisansı/izinleri doğrulanır; kaynağı belirsiz varlıklar gerçek ticari içerik gibi sunulmaz.
