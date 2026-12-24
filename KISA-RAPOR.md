# Kısa Rapor

**Proje:** Yıldıztek (Teknosa'dan esinlenen e-ticaret ön yüzü)
**Kaynak:** Bu rapor [AI-LOG.md](AI-LOG.md) kayıtlarına dayanır.

## Süreç

Proje, Vue 3 + Vite + JavaScript ile yazılmış küçük bir tek sayfalı uygulamadan başladı. 18 Aralık 2026 denetiminde Nuxt, TypeScript, Express ve Firebase altyapısı yoktu. Sırasıyla Nuxt 3 iskeleti, Express katalog API'si, Firebase oturumu ve Firestore, sepet ve sipariş akışı, yönetici paneli, Atomic Design düzenlemesi ve eksik sayfalar eklendi. Kodlama ajanı olarak GitHub Copilot, Claude Code ve ChatGPT Codex (AI-LOG kayıtlarında "OpenAI Codex") kullanıldı.

## Karşılaşılan zorluklar

- **Sürüm uyumu:** İlk kurulan Firebase 13.5.1, projenin desteklediği Node 22 aralığıyla uyuşmadı; 12.19.0 sürümüne geçildi. Admin SDK'nın iki alt paketi de sabitlendi.
- **Sunucu kimlik doğrulaması:** API, `GOOGLE_CLOUD_PROJECT` tanımlı değilken 503 `AUTH_UNAVAILABLE` döndürüyordu. Açık proje kimliği önceliklendirildi, yoksa ADC çözümlemesine bırakıldı.
- **PrimeVue lisansı:** Ortam değişkeni modülün beklediği alana ulaşmadığı için tarayıcıda geçersiz lisans uyarısı çıkıyordu; `runtimeConfig` tanımı eklendi.
- **Güvenli sipariş:** Fiyatın istemciden alınmaması, tekrar gönderimde çift sipariş oluşmaması ve stok, sipariş, sepet işlemlerinin birlikte yürümesi gerekti. Tek transaction, `Idempotency-Key` ve sunucu kataloğu kullanıldı.
- **Oturum ve SSR:** Oturum yalnızca tarayıcıda belli olduğu için kullanıcıya özel sayfalar CSR yapıldı; hesap değişiminde eski dinleyiciler ve sonuçlar temizlendi.
- **Ürün görselleri:** 100 ürün için lisansı belli görsel bulmak mümkün olmadı. 9.3 aşamasında yalnızca 41 ürüne fotoğraf eklenebildi; kalanlar kullanıcı tarafından veya üretici sayfalarından sağlandı. 65 ürünün görsel lisansı hâlâ doğrulanmamıştır.
- **Temiz kurulum:** Depo boş bir klasöre klonlandığında yalnızca kökte `npm ci` çalıştırmak yetmedi; API paketleri kurulmadığı için `typecheck` ve `build` başarısız oldu. Kök `package.json` dosyasına `postinstall` adımı eklendi.
- **Doğrulama sınırı:** Gerçek Firebase hesabı gerektiren akışların bir bölümü ajan tarafından test edilemedi.

## Yapay zekânın katkısı

- Geçişten önce mevcut yapıyı denetleyip eksikleri sayılarla raporladı.
- Büyük işi küçük aşamalara bölerek uyguladı ve kod aşamalarını typecheck ve build ile denetledi.
- Sepet senkronizasyonu, sipariş transaction'ı, güvenlik kuralları ve API testleri gibi parçaları üretti.
- Güvenlik risklerini gösterdi: Pinia DevTools'un parola içeren action argümanlarını zaman çizelgesine aktarabilmesi fark edilip akış değiştirildi.
- Gereksinim belgesine göre envanter çıkarıp eksik pencereleri (mobil filtre paneli, adres penceresi, hızlı önizleme, kargo adımı) tamamladı.

## Yapay zekânın yetersiz kaldığı noktalar

- **Uyumsuz paket sürümü seçti:** Firebase 13.5.1 sonradan geri alınmak zorunda kaldı.
- **Canlı sistemi doğrulayamadı:** Gerçek oturum, ADC ve Firestore kontrollerinin çoğu kullanıcı tarafından yapıldı veya sahte oturum ve bellek içi depo ile denendi.
- **Görsel sorunlar geç fark edildi:** Marka rengine uymayan yeşil varsayılan düğmeler ve mobil önizlemede kırpılan görsel ancak ekran görüntüsünden sonra düzeltildi.
- **Telif konusunu çözemedi:** Görsellerin kullanım hakkı insan kontrolü gerektiriyor.
- **Kod kalitesi aracı geç düzeldi:** ESLint yapılandırmasında TypeScript desteği olmadığı için dosyalar uzun süre ayrıştırılamadı ve denetim hatalı olduğu halde geliştirme sürdü. Son aşamada `typescript-eslint` eklendi; `npx eslint .` artık hatasız tamamlanıyor.
- **Katman kuralı geç uygulandı:** Bazı `components/templates` bileşenleri uzun süre store, composable veya API kullandı. Son aşamada bunlar `components/organisms` altına taşındı; template'lerde veri erişimi kalmadı.

## Sonuç

Yapay zekâ, kod üretiminde ve tekrarlı kontrollerde hız sağladı. Sürüm uyumu, canlı Firebase davranışı, görsel kalite ve telif konularında insan doğrulaması gerekli oldu.
