import type { Category } from '../types/catalog'
import robotVacuumImage from '../src/assets/campaigns/robot-vacuum.png'
import gameConsoleImage from '../src/assets/campaigns/game-console.png'
import smartwatchImage from '../src/assets/campaigns/smartwatch.png'
import televisionImage from '../src/assets/campaigns/television.png'
import coffeeMachineImage from '../src/assets/campaigns/coffee-machine.png'
import stickVacuumImage from '../src/assets/campaigns/stick-vacuum.png'

export const categories = [
  {
    slug: 'robot-vacuum',
    name: 'Robot süpürgeler',
    description: 'Akıllı temizlik çözümleriyle evinde kendine daha fazla zaman ayır.',
    icon: 'pi-sparkles',
    campaignCard: {
      description: 'Temizliği akıllı çözümlerle kolaylaştır.',
      image: robotVacuumImage,
      imageAlt: 'Robot süpürge ve şarj istasyonu',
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
      image: gameConsoleImage,
      imageAlt: 'Oyun konsolu ve kontrolcü',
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
      image: smartwatchImage,
      imageAlt: 'Siyah akıllı saat',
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
      image: televisionImage,
      imageAlt: 'Geniş ekran televizyon',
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
      image: coffeeMachineImage,
      imageAlt: 'Espresso kahve makinesi',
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
      image: stickVacuumImage,
      imageAlt: 'Kablosuz dikey süpürge',
      detail: 'Süpürgeleri incele',
      theme: 'campaign-stick-vacuum',
    },
  },
] satisfies Category[]