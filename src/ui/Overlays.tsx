import { useGame } from '../store'
import { DialogView, PracticeView } from './Dialog'
import { ChoreView, CookView, ShelfView, CheckoutView, FridgeView, UpgradesView } from './Home'
import { DanceView, CoachView } from './Sport'
import { WardrobeView, BoutiqueView } from './Fashion'
import { TravelMapView, PackView, MetroView, MuseumView, SouvenirView, PhotoView } from './Travel'
import { DiaryView, DictionaryView, MissionsView, ProfileView, PhoneView, FindView, HelpView } from './Menus'
import { GamesHub } from '../games/GamesHub'

export default function Overlays() {
  const o = useGame((s) => s.overlay)
  if (!o) return null
  switch (o.kind) {
    case 'dialog': return <DialogView key={o.id} id={o.id} />
    case 'practice': return <PracticeView phrases={o.phrases} after={o.after} />
    case 'chore': return <ChoreView key={o.id} id={o.id} />
    case 'cook': return <CookView />
    case 'shelf': return <ShelfView key={o.id} id={o.id} />
    case 'checkout': return <CheckoutView />
    case 'fridge': return <FridgeView />
    case 'upgrades': return <UpgradesView />
    case 'dance': return <DanceView key={o.style} style={o.style} competition={o.competition} />
    case 'coach': return <CoachView key={o.id} id={o.id} />
    case 'wardrobe': return <WardrobeView />
    case 'boutique': return <BoutiqueView key={o.shop} shop={o.shop} />
    case 'travelmap': return <TravelMapView />
    case 'pack': return <PackView key={o.city} city={o.city} />
    case 'hotel': return <DialogView id="hotel_reserva" />
    case 'metro': return <MetroView city={o.city} />
    case 'museum': return <MuseumView city={o.city} />
    case 'souvenir': return <SouvenirView city={o.city} />
    case 'photo': return <PhotoView city={o.city} />
    case 'diary': return <DiaryView />
    case 'dictionary': return <DictionaryView />
    case 'missions': return <MissionsView />
    case 'games': return <GamesHub initial={o.game} />
    case 'profile': return <ProfileView />
    case 'phone': return <PhoneView />
    case 'find': return <FindView id={o.id} />
    case 'help': return <HelpView />
  }
  return null
}
