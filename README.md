# Yıldıztek — Teknosa'dan esinlenen e-ticaret ön yüzü

Web Programlama dersi dönem projesi. Eğitim amaçlıdır; gerçek ödeme, kargo veya satış yapılmaz.

## Hedef site ve seçim gerekçesi

Hedef site **Teknosa**'dır. Elektronik perakendesi; kategori, marka ve kampanya sayfaları, arama, filtreleme, ürün detayı, sepet, ödeme adımları ve hesap alanı gibi dersin istediği sayfa ve pencere çeşitliliğini tek bir sitede topladığı için seçilmiştir.

Telif gereği Teknosa'nın logosu, görselleri, metinleri ve API'leri kullanılmaz. Arayüz **Yıldıztek** adlı özgün bir marka ile geliştirilmiştir.

## Teknolojiler

Nuxt 3, Vue 3 (Composition API), TypeScript (`strict`), Pinia, PrimeVue, Express 5 (yerel JSON API), Firebase Authentication ve Cloud Firestore.

## Sıfırdan kurulum

### 1. Gereksinimler

- Node.js `^22.18.0` veya `>=24.12.0`
- Bir Firebase projesi
- Google Cloud CLI (`gcloud`); Express'in Firebase'e erişmesi için

### 2. Paketler

```powershell
npm ci
```

API paketleri ayrı bir `server-api/package.json` dosyasındadır; kökteki `postinstall` script'i bunları da kurar.

### 3. Ortam değişkenleri

```powershell
Copy-Item .env.example .env.local
```

`.env.local` dosyasını doldurun. Bu dosya Git'e eklenmez.

| Değişken | Nereden alınır |
| --- | --- |
| `NUXT_PUBLIC_FIREBASE_API_KEY` | Firebase konsolu → Proje ayarları → Web uygulaması |
| `NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Aynı yer |
| `NUXT_PUBLIC_FIREBASE_PROJECT_ID` | Aynı yer |
| `NUXT_PUBLIC_FIREBASE_APP_ID` | Aynı yer |
| `NUXT_PUBLIC_PRIMEUI_LICENSE` | PrimeUI lisans anahtarı. Boşsa tarayıcıda lisans uyarısı görülür. |

Firebase değerleri boşsa uygulama açılır, ancak giriş ve Firestore özellikleri çalışmaz.

API adresi varsayılan olarak `http://127.0.0.1:3001/api` değeridir.

### 4. Firebase ayarları

1. **Authentication** bölümünde E-posta/Şifre sağlayıcısını açın.
2. **Cloud Firestore** veritabanı oluşturun.
3. [firestore.rules](firestore.rules) içeriğini Firestore → Kurallar ekranına yapıştırıp yayınlayın. Depoda `firebase.json` yoktur; yayınlama elle yapılır.

Kullanılan yollar: `users/{uid}` (ve altında `cart`, `favorites`, `addresses`, `orders`), `reviews`, `stock`.

### 5. Express için kimlik bilgisi

API, Application Default Credentials (ADC) kullanır. Hizmet hesabı anahtar dosyasını depoya koymayın. Ayrıntılı izinler [server-api/README.md](server-api/README.md) içindedir.

```powershell
gcloud auth login
gcloud auth application-default login --impersonate-service-account="HIZMET_HESABI_EPOSTASI"
$env:GOOGLE_CLOUD_PROJECT = "FIREBASE_PROJE_KIMLIGI"
```

`GOOGLE_CLOUD_PROJECT`, `.env.local` içindeki proje kimliğiyle aynı olmalı ve API'nin çalıştırılacağı terminalde tanımlanmalıdır. API `.env.local` dosyasını okumaz.

Katalog uçları kimlik bilgisi olmadan çalışır. Stok, adres, sipariş ve yönetici uçları ADC ister.

### 6. Stok başlatma (zorunlu)

Stok kaydı olmayan ürün satışa kapalıdır ve sepete eklenemez. İlk kurulumda, 5. adımın yapıldığı terminalde bir kez çalıştırın (örnek: her ürüne 20 adet; mevcut kayıtlar korunur).

```powershell
node server-api/seedStock.ts FIREBASE_PROJE_KIMLIGI 20
```

### 7. Çalıştırma

İki ayrı terminal kullanın.

```powershell
npm run api   # http://127.0.0.1:3001
npm run dev   # http://localhost:3000
```

API yalnızca `localhost:3000` ve `127.0.0.1:3000` adreslerinden gelen tarayıcı isteklerine izin verir.

### Yönetici hesabı (isteğe bağlı)

Siteden kayıt olduktan sonra Firebase konsolundaki kullanıcı UID'siyle, ADC tanımlı terminalde:

```powershell
node server-api/adminRole.ts grant KULLANICI_UID
```

Ardından çıkış yapıp yeniden girin. Panel `/admin` adresindedir.

### Diğer komutlar

| Komut | İş |
| --- | --- |
| `npm run typecheck` | Nuxt tür denetimi |
| `npx eslint .` | ESLint denetimi (dosya değiştirmez) |
| `npm run build` / `npm run preview` | Üretim derlemesi ve önizleme |
| `npm run generate` | Statik çıktı |
| `npm --prefix server-api test` | API testleri (`node:test`) |
| `npm --prefix server-api run typecheck` | API tür denetimi |

## Klasör yapısı

```text
components/
  atoms/        küçük arayüz parçaları
  molecules/    atom birleşimleri (prop/emit)
  organisms/    bağımsız bölümler (store/composable kullanabilir)
  templates/    sayfa gövdeleri
layouts/        default, auth, checkout, account
pages/          dosya tabanlı rotalar
stores/         Pinia store'ları
composables/    paylaşılan mantık
middleware/     auth, guest, admin
plugins/        Firebase, oturum, sepet, favori (istemci)
types/          TypeScript tipleri
utils/          yardımcı işlevler
data/           katalog uyarlayıcıları ve görsel atıfları
server-api/     Express API ve data/*.json
public/         ürün görselleri
```

## Render modları

Kurallar [nuxt.config.ts](nuxt.config.ts) içindeki `routeRules` ile tanımlıdır.

| Mod | Sayfalar | Gerekçe |
| --- | --- | --- |
| SSR | `/`, `/kategori/:slug`, `/urun/:id`, `/arama`, `/markalar`, `/marka/:slug`, `/kampanyalar`, `/kampanya/:slug`, `/giris`, `/kayit`, `/sifremi-unuttum`, `/gorsel-kaynaklari` | Katalog sayfalarında SEO, hızlı ilk görünüm ve güncel veri gerekir. Kimlik formları ilk HTML'de gelir. `/gorsel-kaynaklari` için özel kural yoktur, varsayılan SSR'dır. |
| SSG (prerender) | `/hakkimizda`, `/sss`, `/iletisim`, `/gizlilik-politikasi`, `/iade-kosullari`, `/kullanim-kosullari` | Metinler nadiren değişir. |
| CSR (`ssr: false`) | `/sepet`, `/siparis-tamamla`, `/hesabim`, `/hesabim/siparislerim`, `/hesabim/favoriler`, `/hesabim/yorumlarim`, `/adreslerim`, `/admin` | Oturum ve sepet tarayıcıda geri yüklenir; SEO gerekmez. |

## Sayfalar

| Adres | Dosya (`pages/`) | Koruma |
| --- | --- | --- |
| `/` | `index.vue` | |
| `/arama` | `arama.vue` | |
| `/kategori/:slug` | `kategori/[slug].vue` | |
| `/urun/:id` | `urun/[id].vue` | |
| `/markalar` | `markalar.vue` | |
| `/marka/:slug` | `marka/[slug].vue` | |
| `/kampanyalar` | `kampanyalar.vue` | |
| `/kampanya/:slug` | `kampanya/[slug].vue` | |
| `/sepet` | `sepet.vue` | |
| `/siparis-tamamla` | `siparis-tamamla.vue` | auth |
| `/giris` | `giris.vue` | guest |
| `/kayit` | `kayit.vue` | guest |
| `/sifremi-unuttum` | `sifremi-unuttum.vue` | guest |
| `/hesabim` | `hesabim.vue` | auth |
| `/hesabim/siparislerim/:id?` | `siparislerim.vue` | auth |
| `/hesabim/favoriler` | `favoriler.vue` | auth |
| `/hesabim/yorumlarim` | `yorumlarim.vue` | auth |
| `/adreslerim` | `adreslerim.vue` | auth |
| `/admin` | `admin.vue` | admin |
| `/hakkimizda` | `hakkimizda.vue` | |
| `/sss` | `sss.vue` | |
| `/iletisim` | `iletisim.vue` | |
| `/gizlilik-politikasi` | `gizlilik-politikasi.vue` | |
| `/iade-kosullari` | `iade-kosullari.vue` | |
| `/kullanim-kosullari` | `kullanim-kosullari.vue` | |
| `/gorsel-kaynaklari` | `gorsel-kaynaklari.vue` | |

404 ve genel hata ekranı [error.vue](error.vue) dosyasındadır.

Pencereler: mini sepet, giriş modalı, mobil menü, mobil filtre paneli, adres ekle/düzenle penceresi, hızlı ürün önizleme ve toast bildirimleri.

## Pinia store'ları

| Store | Sorumluluk |
| --- | --- |
| `auth` | Oturum, çıkış, yönetici yetkisi kontrolü |
| `cart` | Misafir sepeti (`localStorage`), üye sepeti (Firestore), birleştirme |
| `favorites` | Misafir ve üye favorileri |
| `catalog` | Menü için kategori, ürün ve marka verisi; kategori filtreleri |
| `ui` | Toast kuyruğu, mini sepet ve giriş modalı durumu |

## API

Herkese açık katalog uçları: ürün listesi ve detayı, ilgili ürünler, varyantlar, kategoriler, markalar, kampanyalar, banner'lar ve arama önerileri. Liste uçları filtre, sıralama ve sayfalama destekler. Katalogda 100 ürün, 10 kategori ve 16 marka vardır. Parametreler [server-api/README.md](server-api/README.md) içindedir.

## Bilinen eksikler

- **Görsel lisansları:** [data/product-images.json](data/product-images.json) içinde 65 üründeki görsellerin lisansı "Doğrulanmadı" olarak kayıtlıdır. iFixit görselleri yalnızca ticari olmayan kullanım içindir. Proje bu haliyle yayımlanmamalıdır.

- **Görsel kaynakları:** Ürün görselleri ürünlerin kendi satış sitelerinden, bir kısmı Amazon.com'dan, bazıları da iFixit'ten alınmıştır. Öğretim üyesinin açıklaması doğrultusunda yalnızca bu ders projesinde eğitim amacıyla kullanılmaktadır; Teknosa'dan görsel alınmamıştır.

- Arayüz Teknosa'nın birebir kopyası değildir.
- Ödeme ve kargo simülasyondur. Kart formu yalnızca biçim denetimi yapar.
- Katalog puanları demodur. Ürün kartları bu demo puanı, ürün detayı ise gerçek yorum ortalamasını gösterir.
- Yorum düzenlenemez; yalnızca silinip yeniden yazılabilir.
- `components/templates/` altındaki bazı bileşenler veri çeker veya store kullanır. Ders belgesindeki "template veri içermez" kuralına tam uymaz.
- Hazır test kullanıcısı ve örnek sipariş depoda yoktur; kurulumdan sonra elle oluşturulur.
- Google ile giriş, çoklu dil, karanlık tema ve canlı yayın yoktur.
- Arayüz için birim testi (Vitest) yoktur; testler yalnızca API tarafındadır.
- ESLint tür bilgisi gerektiren kuralları çalıştırmaz; tür hataları `npm run typecheck` ile denetlenir.
- Firestore kuralları için otomatik test yoktur.
