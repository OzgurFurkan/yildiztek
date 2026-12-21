import type { Category } from '../types/catalog'

export const categories = [
  {
    slug: 'robot-vacuum',
    name: 'Robot süpürgeler',
    description: 'Akıllı temizlik çözümleriyle evinde kendine daha fazla zaman ayır.',
    icon: 'pi-sparkles',
    campaignCard: {
      description: 'Temizliği akıllı çözümlerle kolaylaştır.',
      detail: 'Kampanyayı incele',
      theme: 'campaign-robot',
    },
  },
  {
    slug: 'game-console',
    name: 'Oyun konsolları',
    description: 'Yeni nesil konsollar ve aksesuarlarla oyun dünyasına katıl.',
    icon: 'pi-play',
    campaignCard: {
      description: 'Yeni nesil oyun deneyimine hazır ol.',
      detail: 'Oyun fırsatlarını incele',
      theme: 'campaign-gaming',
    },
  },
  {
    slug: 'smartwatch',
    name: 'Akıllı saatler',
    description: 'Sağlık, hareket ve günlük planın tek bir yerde seninle.',
    icon: 'pi-stopwatch',
    campaignCard: {
      description: 'Gününü takip et, ritmini yakala.',
      detail: 'Saatleri incele',
      theme: 'campaign-watch',
    },
  },
  {
    slug: 'television',
    name: 'Televizyonlar',
    description: 'Film ve dizileri etkileyici görüntü kalitesiyle keşfet.',
    icon: 'pi-video',
    campaignCard: {
      description: 'Eğlenceyi daha büyük ve canlı yaşa.',
      detail: 'TV fırsatlarını incele',
      theme: 'campaign-tv',
    },
  },
  {
    slug: 'coffee-machine',
    name: 'Kahve makineleri',
    description: 'Kahve ritüelini evinde, tam sevdiğin gibi hazırla.',
    icon: 'pi-sparkles',
    campaignCard: {
      description: 'Kahve molana barista dokunuşu kat.',
      detail: 'Makineleri incele',
      theme: 'campaign-coffee',
    },
  },
  {
    slug: 'stick-vacuum',
    name: 'Kablosuz süpürgeler',
    description: 'Hafif ve güçlü temizlikle evin her köşesine kolayca ulaş.',
    icon: 'pi-bolt',
    campaignCard: {
      description: 'Özgürce hareket et, güçlü temizliğin keyfini çıkar.',
      detail: 'Süpürgeleri incele',
      theme: 'campaign-stick-vacuum',
    },
  },
] satisfies Category[]

const campaignCategories = [
  { slug: 'phones', name: 'Telefon', icon: 'pi-mobile', description: 'Yeni nesil akıllı telefonlar.' },
  { slug: 'laptops', name: 'Bilgisayar', icon: 'pi-desktop', description: 'Dizüstü bilgisayar seçenekleri.' },
  { slug: 'headphones', name: 'Kulaklık', icon: 'pi-headphones', description: 'Kulaklık seçenekleri.' },
  { slug: 'monitors', name: 'Monitörler', icon: 'pi-desktop', description: 'Çalışma ve oyun alanına uygun ekran boyutunu ve çözünürlüğü seç.' },
] satisfies Omit<Category, 'campaignCard'>[]

export const catalogCategories = [...categories, ...campaignCategories]
