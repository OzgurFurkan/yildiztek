# Yıldıztek katalog API'si

Sunucu yalnızca yerel makinede http://127.0.0.1:3001 adresini dinler. Projenin Node sürümünü kullanır. Nuxt sunucusunu başlatmak gerekmez.

## Kurulum ve çalıştırma

Depo kökünde ilk kurulumda `npm --prefix server-api ci`, ardından `npm run api` çalıştırın. Sunucuyu durdurmak için Ctrl+C kullanın.

## İstekler

| GET yolu | İçerik |
| --- | --- |
| `/api/products` | Ürün listesi ve sayfalama bilgileri |
| `/api/products/phones-nova-s8` | ID ile tek ürün |
| `/api/categories` | Tüm kategoriler |
| `/api/categories/phones` | Slug ile tek kategori |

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
GET /api/products?category=phones&brand=Pulse&q=telefon&sort=price-ascending&page=1&limit=2
```

Başarılı yanıtlar `data` alanını içerir. Ürün listesinde ayrıca `pagination` altında `page`, `limit`, `total` ve `totalPages` döner. Eşleşme yoksa liste boştur. Geçersiz veya yinelenen parametreler 400, eksik kaynaklar 404, beklenmeyen hatalar 500 döndürür. Örnek hata yanıtı

```json
{"error":{"code":"PRODUCT_NOT_FOUND","message":"Ürün bulunamadı."}}
```

CORS için izin verilen kaynaklar `http://localhost:3000` ve `http://127.0.0.1:3000` adresleridir.

## Doğrulama

- `npm --prefix server-api test` geçici bir portta HTTP testlerini çalıştırır. JSON dosyalarını depodaki ürün ve kategori kaynaklarıyla da karşılaştırır.
- `npm --prefix server-api run typecheck` kökte kurulu TypeScript ile sunucu kodunu denetler.

JSON dosyaları kataloğun yerel kopyalarıdır. Kaynak katalog değiştiğinde kopyaları da güncelleyin ve API'yi yeniden başlatın.
