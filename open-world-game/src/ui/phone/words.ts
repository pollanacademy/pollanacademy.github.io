import type { Why } from '../../core/bank.ts';
import type { Station } from '../../audio/music.ts';
import type { App, SpotKind } from '../../core/link.ts';
import type { Lang } from '../strings.ts';

const vi = {
  phone: 'Điện thoại', open: (n: number) => (n ? `Mở điện thoại, có ${n} phần thưởng trong sổ tay` : 'Mở điện thoại'), shut: 'Cất điện thoại', home: 'Màn hình chính', pocket: 'Dừng xe rồi hãy xem điện thoại', pocketSub: 'Đang lái thì để mắt trên đường nhé.',
  app: { map: 'Bản đồ', friends: 'Bạn bè', bank: 'Ngân hàng', jobs: 'Việc làm', book: 'Sổ tay', garage: 'Xe của tôi', camera: 'Máy ảnh', music: 'Nhạc', moves: 'Cử chỉ', settings: 'Cài đặt' } as Record<App, string>,
  m: (n: string) => `${n} m`, km: (n: string) => `${n} km`, you: 'Bạn', here: 'Bạn đang ở đây',
  map: {
    to: (n: string) => `Đến: ${n}`, going: 'Đang chỉ đường', none: 'Chạm vào bản đồ hay một nơi bên dưới để chỉ đường.', stop: 'Bỏ chỉ đường', point: 'Điểm đã chọn', all: 'Tất cả', near: 'Nơi gần bạn', plus: 'Phóng to', minus: 'Thu nhỏ', centre: 'Về chỗ của bạn', plan: 'Bản đồ', walk: 'đi bộ', ride: 'đi xe',
    kinds: { place: 'Địa điểm', food: 'Ăn uống', shop: 'Cửa hàng', home: 'Nhà', work: 'Việc và xe', vehicle: 'Xe của bạn' } as Record<SpotKind, string>,
    post: 'Bưu Cục Pollan', mine: 'Nhà của bạn', sale: 'Nhà đang bán', left: (n: string) => `${n} của bạn`, job: 'Nơi làm việc',
  },
  bank: { have: 'Số dư', in: 'Hôm nay nhận', out: 'Hôm nay chi', last: 'Gần đây', none: 'Chưa có gì ở đây. Giao một gói hàng là thấy ngay.', today: 'Hôm nay', yesterday: 'Hôm qua',
    why: { parcel: 'Giao hàng', fare: 'Chở khách', fish: 'Bán cá', shell: 'Bán vỏ ốc', star: 'Sao biển vàng', book: 'Thưởng sổ tay', vehicle: 'Mua xe', paint: 'Sơn xe', clothes: 'Quần áo', home: 'Mua nhà', furniture: 'Đồ trong nhà', cafe: 'Quán cà phê', fit: 'Nâng cấp quán', gear: 'Đồ nghề', fine: 'Phạt giao thông', other: 'Khác' } as Record<Why, string> },
  jobs: { now: 'Đang làm', more: 'Việc khác', pick: 'Chọn một việc để được chỉ đường.', parcel: 'Giao hàng', parcelSub: 'Nhận gói ở Bưu Cục Pollan', carry: (n: string) => `Mang gói hàng tới ${n}`, fish: 'Câu cá', fishSub: 'Ở cuối cầu tàu, giá tùy con cá', stars: 'Sao biển vàng', starsSub: (n: number, all: number) => `Đã tìm được ${n} trong ${all}`, starsAll: 'Bạn đã tìm được tất cả',
    taxi: 'Xe ôm', taxiSub: 'Chạy xe máy quanh phố, có khách sẽ vẫy tay', taxiNeed: 'Cần một chiếc xe máy trước đã', fare: (n: string) => `Đưa khách tới ${n}`, from: (a: string, b: string) => `${a} đến ${b}`, up: (a: string) => `từ ${a}`, each: (a: string) => `${a} mỗi sao`, tip: (a: string) => `thưởng nhanh ${a}`, level: (n: number) => `Cấp ${n}`, go: 'Chỉ đường' },
  book: { waits: (n: number) => (n ? `${n} phần thưởng đang đợi` : 'Không có phần thưởng nào đang đợi'), whole: 'Mở cả cuốn sổ', page: { fish: 'Cá', vehicles: 'Xe', clothes: 'Quần áo', feats: 'Thành tựu' } as Record<'fish' | 'vehicles' | 'clothes' | 'feats', string> },
  garage: { out: (p: string) => `Đang ở ${p}`, in: 'Trong xưởng xe', none: 'Bạn chưa có chiếc xe nào.', to: 'Chỉ đường tới xe', shop: 'Chỉ đường tới xưởng', on: 'Bạn đang ngồi trên xe', plate: 'Biển số' },
  camera: { shoot: 'Chụp ảnh', flip: 'Chụp chính mình', back: 'Chụp phía trước', zoom: 'Phóng to', leave: 'Đóng máy ảnh', last: 'Xem ảnh vừa chụp', save: 'Lưu ảnh', more: 'Chụp tiếp', saved: 'Ảnh đang được tải xuống máy.', alt: 'Ảnh vừa chụp', drag: 'Kéo để ngắm', pose: 'Tạo dáng', none: 'Đứng yên', fail: 'Máy này chưa chụp được ảnh.' },
  music: { title: 'Nhạc của Pollan World', off: 'Tắt nhạc', play: 'Phát', pause: 'Dừng', next: 'Kênh sau', prev: 'Kênh trước', volume: 'Âm lượng nhạc', on: 'Đang phát', quiet: 'Đang tắt', stations: 'Các kênh',
    name: { bay: ['Chiều bến', 'Dương cầm và ghi ta, thong thả'], lantern: ['Phố Đèn Lồng', 'Ghi ta, âm hưởng ngũ cung'], night: ['Đêm yên', 'Dương cầm rất chậm'] } as Record<Station, [string, string]> },
  moves: 'Chọn một cử chỉ, điện thoại sẽ được cất vào túi.', set: { sound: 'Âm thanh', view: 'Góc máy', screen: 'Màn hình' },
};
export type Words = typeof vi;
const en: Words = {
  phone: 'Phone', open: n => (n ? `Open the phone, ${n} rewards wait in the notebook` : 'Open the phone'), shut: 'Put the phone away', home: 'Home screen', pocket: 'Stop first, then look at your phone', pocketSub: 'Eyes on the road while you drive.',
  app: { map: 'Map', friends: 'Friends', bank: 'Bank', jobs: 'Jobs', book: 'Notebook', garage: 'My vehicles', camera: 'Camera', music: 'Music', moves: 'Gestures', settings: 'Settings' },
  m: n => `${n} m`, km: n => `${n} km`, you: 'You', here: 'You are here',
  map: {
    to: (n: string) => `To: ${n}`, going: 'On the way to', none: 'Tap the map or a place below to get directions.', stop: 'Clear the way', point: 'Chosen point', all: 'All', near: 'Places near you', plus: 'Zoom in', minus: 'Zoom out', centre: 'Back to you', plan: 'Map', walk: 'on foot', ride: 'driving',
    kinds: { place: 'Places', food: 'Food', shop: 'Shops', home: 'Homes', work: 'Jobs and vehicles', vehicle: 'Your vehicle' },
    post: 'Pollan parcel desk', mine: 'Your home', sale: 'Home for sale', left: n => `Your ${n}`, job: 'Your job',
  },
  bank: { have: 'Balance', in: 'In today', out: 'Out today', last: 'Recent', none: 'Nothing here yet. Deliver a parcel and it shows up.', today: 'Today', yesterday: 'Yesterday',
    why: { parcel: 'Parcel', fare: 'Passenger', fish: 'Fish sold', shell: 'Shells sold', star: 'Golden starfish', book: 'Notebook reward', vehicle: 'Vehicle', paint: 'Paint', clothes: 'Clothes', home: 'Home', furniture: 'Furniture', cafe: 'Your café', fit: 'Café upgrade', gear: 'Gear', fine: 'Traffic fine', other: 'Other' } },
  jobs: { now: 'In hand', more: 'Other jobs', pick: 'Pick a job to get directions.', parcel: 'Parcels', parcelSub: 'Pick one up at the parcel desk', carry: n => `Take the parcel to ${n}`, fish: 'Fishing', fishSub: 'At the end of the pier, paid by the fish', stars: 'Golden starfish', starsSub: (n, all) => `${n} of ${all} found`, starsAll: 'You have found them all',
    taxi: 'Motorbike taxi', taxiSub: 'Ride around town and look for a raised hand', taxiNeed: 'You need a motorbike first', fare: n => `Take the passenger to ${n}`, from: (a, b) => `${a} to ${b}`, up: a => `from ${a}`, each: a => `${a} each`, tip: a => `quick tip ${a}`, level: n => `Level ${n}`, go: 'Directions' },
  book: { waits: n => (n ? `${n} rewards are waiting` : 'No rewards waiting'), whole: 'Open the whole notebook', page: { fish: 'Fish', vehicles: 'Vehicles', clothes: 'Clothes', feats: 'Achievements' } },
  garage: { out: p => `Parked at ${p}`, in: 'In the garage', none: 'You have no vehicle yet.', to: 'Directions to it', shop: 'Directions to the garage', on: 'You are on it now', plate: 'Number plate' },
  camera: { shoot: 'Take a picture', flip: 'Picture of yourself', back: 'Picture ahead', zoom: 'Zoom', leave: 'Close the camera', last: 'See the last picture', save: 'Save picture', more: 'Take another', saved: 'The picture is being downloaded.', alt: 'The picture you just took', drag: 'Drag to aim', pose: 'Pose', none: 'Stand still', fail: 'This device could not take the picture.' },
  music: { title: 'Music of Pollan World', off: 'Music off', play: 'Play', pause: 'Stop', next: 'Next station', prev: 'Previous station', volume: 'Music volume', on: 'Playing', quiet: 'Off', stations: 'Stations',
    name: { bay: ['Afternoon bay', 'Piano and guitar, unhurried'], lantern: ['Lantern Street', 'Guitar in five Vietnamese notes'], night: ['Quiet night', 'Very slow piano'] } },
  moves: 'Pick a gesture and the phone goes back in your pocket.', set: { sound: 'Sound', view: 'Camera', screen: 'Screen' },
};
export const WORDS: Record<Lang, Words> = { vi, en };
