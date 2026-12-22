# Yıldıztek katalog API'si

Sunucu yalnızca yerel makinede http://127.0.0.1:3001 adresini dinler. Projenin Node sürümünü kullanır. Nuxt sunucusunu başlatmak gerekmez.

## Kurulum ve çalıştırma

Depo kökünde ilk kurulumda `npm --prefix server-api ci`, ardından `npm run api` çalıştırın. Sunucuyu durdurmak için Ctrl+C kullanın.

## Firebase kimlik doğrulaması

Katalog herkese açıktır. `GET /api/auth/me` isteği `Authorization: Bearer <Firebase ID token>` bekler ve yalnızca doğrulanmış UID'yi `data.uid` alanında döndürür. Eksik, geçersiz, süresi dolmuş veya iptal edilmiş oturumlarda 401, doğrulama hizmeti kullanılamadığında 503 döner. Tokenları URL'ye, dosyalara veya loglara yazmayın.

### Yerel ADC kurulumu

Google Cloud CLI ile yetkili bir geliştirme hizmet hesabı üzerinden [yerel ADC](https://cloud.google.com/docs/authentication/set-up-adc-local-dev-environment) kullanabilirsiniz. Geliştiricinin ilgili hesapta Service Account Token Creator yetkisine, hizmet hesabının iptal kontrolü için Firebase Auth kullanıcılarını okuma iznine ihtiyacı vardır. IAM Service Account Credentials API etkin olmalıdır.

PowerShell'de aşağıdaki yer tutucuları değiştirin. Önceden çalışan API'yi durdurup proje kökünden aynı terminalde yeniden başlatın.

```powershell
gcloud auth login
gcloud auth application-default login --impersonate-service-account="HIZMET_HESABI_EPOSTASI"
$env:GOOGLE_CLOUD_PROJECT = "FIREBASE_PROJE_KIMLIGI"
npm.cmd run api
```

Proje kimliği web uygulamasının Firebase projesiyle eşleşmelidir. ADC'yi proje dizini dışında tutun. Nuxt public yapılandırmasına eklemeyin. Admin SDK ilk korumalı istekte başlar. Sunucu gerçek ID token doğrulaması için Auth Emulator yapılandırmasını kabul etmez.

## Simülasyon siparişi

`POST /api/orders` için doğrulanmış Firebase oturumu, `Content-Type: application/json` ve `Idempotency-Key` başlığında her yeni sipariş denemesine özgü bir UUID v4 gerekir. Gövde, onay anındaki sepetin tamamını içerir. Aynı ürün kimliği iki kez gönderilemez.

```json
{
  "deliveryAddressId": "aaaaaaaaaaaaaaaaaaaa",
  "billingAddressId": "bbbbbbbbbbbbbbbbbbbb",
  "items": [
    { "productId": "xiaomi-robot-vacuum-x20", "quantity": 2 }
  ]
}
```

İki örnek kimliği kullanıcının kayıtlı adres kimlikleriyle değiştirin. Aynı adres için iki alan da aynı değeri alır. Sunucu adresleri kendi kullanıcı yolundan transaction içinde okur ve siparişe kopyalar. Tekrarda iki kimlik de eşleşmelidir. Adressiz istek yalnızca eski bir siparişi aynı anahtarla tekrar okuyabilir.

UID doğrulanmış oturumdan gelir. Fiyat, ürün adı, kart bilgisi ve durum gönderilmez. Sunucu Firestore sepetinin ürün ve adetlerini istekle karşılaştırır, katalogdaki TRY fiyatlarını kuruşa çevirir. Aynı transaction içinde siparişi oluşturur ve eşleşen sepet satırlarını siler. Ödeme yalnızca simülasyondur. Canlı projeye gönderilen başarılı istek gerçek Firestore verisini değiştirir.

| HTTP | Sonuç |
| --- | --- |
| 201 | Sipariş oluşturuldu. Belge kimliği kullanıcıya özel sipariş yolundaki küçük harfli UUID'dir. |
| 200 | Aynı anahtar, adres kimlikleri ve ürün/adet listesiyle önceki sipariş döndü. Sıra önemsizdir. Yeni sepet korunur. |
| 400 | Geçersiz anahtar, JSON, adres kimlikleri veya ürün listesi. |
| 401 | Geçerli oturum gerekli. |
| 409 | Boş veya değişmiş sepet ya da farklı içerikle tekrar kullanılan anahtar. Sepeti tekrar kontrol edip yeni onay alın. |
| 422 | Katalogda olmayan ürün, geçersiz Firestore sepeti veya kullanıcıya ait geçerli adres bulunamadı. |
| 503 | Doğrulama ya da işlem sonucu alınamadı. Bağlantı kesilirse de aynı anahtar ve aynı gövdeyle yeniden deneyin. |

Başarı yanıtında `data` altında sipariş kimliği, ürün satırları, kuruş toplamı, para birimi, ISO 8601 oluşturulma zamanı, durum ve ödeme modu bulunur. Otomatik sipariş testleri gerçek Firestore yerine bellek içi işlem kullanır.

## İstekler

| GET yolu | İçerik |
| --- | --- |
| `/api/products` | Ürün listesi ve sayfalama bilgileri |
| `/api/products/samsung-galaxy-s25` | ID ile tek ürün |
| `/api/categories` | Tüm kategoriler |
| `/api/categories/phones` | Slug ile tek kategori |
| `/api/categories/:slug/products` | Kategorideki ürünler ve sayfalama bilgileri |
| `/api/brands` | Katalogdaki markalar |
| `/api/brands/:slug` | Marka adı ve slug değeri |
| `/api/campaigns` | Ana sayfa kampanyaları |
| `/api/campaigns/:slug` | Tek kampanya |
| `/api/banners` | Ana sayfa fırsatları |
| `/api/search/suggestions?q=galaxy` | Ürün arama önerileri |
| `/api/products/:id/related` | Aynı kategorinin diğer ürünleri |

Ürün listesinde aşağıdaki isteğe bağlı parametreler birlikte kullanılabilir.

| Parametre | Davranış |
| --- | --- |
| `q` | Ürün adı veya markası içinde büyük/küçük harf duyarsız arama |
| `category` | Kategori slug değeriyle tam eşleşme |
| `brand` | Harf büyüklüğünden bağımsız tam marka adı |
| `minPrice`, `maxPrice` | TL cinsinden dahil alt ve üst sınırlar. Ondalık ayracı noktadır. |
| `sort` | `featured` (varsayılan katalog sırası), `price-ascending`, `price-descending` veya `rating` (yüksekten düşüğe) |
| `page` | 1'den başlayan sayfa numarası |
| `limit` | Sayfa başına 1–100 ürün. Varsayılan 24. |

Örnek istek

```http
GET /api/products?category=phones&brand=Samsung&q=telefon&sort=price-ascending&page=1&limit=2
```

Başarılı yanıtlar `data` alanını içerir. Ürün listesinde ayrıca `pagination` altında `page`, `limit`, `total` ve `totalPages` döner. Eşleşme yoksa liste boştur. Geçersiz veya yinelenen parametreler 400, eksik kaynaklar 404, beklenmeyen hatalar 500 döndürür. Örnek hata yanıtı

```json
{"error":{"code":"PRODUCT_NOT_FOUND","message":"Ürün bulunamadı."}}
```

CORS için izin verilen kaynaklar `http://localhost:3000` ve `http://127.0.0.1:3000` adresleridir.

## Kategori, öneri ve ilgili ürünler

Kategori ürünleri genel ürün listesinin filtrelerini, sıralamasını ve sayfalamasını kullanır. URL'deki kategori sabittir. Farklı bir `category` parametresi 400, bilinmeyen kategori yolu 404 döndürür.

Arama önerileri için `q` zorunludur. Ürün adı ve marka içinde arama yapılır. İsteğe bağlı `limit` 1–100 arasındadır ve varsayılanı 5'tir. Her öneride `id`, `name`, `brand` ve ürün detayına giden `href` bulunur. Eşleşme yoksa `data` boş bir dizidir.

İlgili ürünler katalog sırasındadır. Kaynak ürün dahil edilmez. Bilinmeyen ürün, marka ve kampanya detayları 404 döndürür.

```http
GET /api/categories/phones/products?brand=Samsung&sort=price-ascending&limit=2
GET /api/brands/benq
GET /api/campaigns/laptops
GET /api/search/suggestions?q=bilgisayar&limit=3
GET /api/products/samsung-galaxy-s25/related
```

`data/brands.json` markaları, `data/campaigns.json` kampanyaları ve `data/banners.json` fırsat kartlarını tanımlar. Kampanya ve banner kayıtlarındaki `href` alanı mevcut Nuxt kategori sayfalarını hedefler. Testler her hedef kategorinin en az bir ürünü olduğunu doğrular.

## Doğrulama

- `npm --prefix server-api test` geçici bir portta HTTP testlerini çalıştırır. JSON dosyalarını depodaki ürün ve kategori kaynaklarıyla da karşılaştırır.
- `npm --prefix server-api run typecheck` kökte kurulu TypeScript ile sunucu kodunu denetler.

## Katalog ve fiyatlar

Ana kaynak `server-api/data/products.json` dosyasıdır. Frontend aynı dosyayı `data/products.ts` aracılığıyla okur. 10 kategorinin her birinde 10 model bulunur. Varsayılan sayfa boyutu 24 olarak korunmuştur. Tüm kayıtlar için `GET /api/products?limit=100` kullanın. Monitörler için `GET /api/categories/monitors/products` kullanılabilir.

- `specSource` teknik özelliklerin üretici kaynağıdır. Bazı modeller uluslararası sürümdür. Türkiye'de stok veya satış garantisi verilmez.
- `currency` TRY'dir. `priceType: verified` için `priceSource` ve `priceCheckedAt` kaynak adresini ve kontrol tarihini gösterir. Bunlar üretici mağazasındaki liste veya başlangıç fiyatının anlık kaydıdır. Kupon, taksit ve eğitim fiyatları kullanılmaz.
- `priceType: demo` tutarları örnektir. Fiyat kaynağı ve tarihi boş bırakılır. Puanlar sadece sıralama denemeleri için örnektir. Müşteri değerlendirmesi değildir.
- Değişikliklerden sonra API'yi yeniden başlatın ve testleri çalıştırın. Önceki hayali ürünlerin ID'leri yeniden kullanılmaz. Sepet eklentisi geçersiz eski satırları açılışta kaldırır.
