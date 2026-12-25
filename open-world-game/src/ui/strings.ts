import type { PlaceId, TravelId } from '../core/town.ts';
import type { AreaId } from '../core/layout.ts';
import type { ToolId, UpgradeId } from '../core/config.ts';
import type { QualityId } from '../core/types.ts';
import type { FishId } from '../core/jobs.ts';

export type Lang = 'vi' | 'en';

const vi = {
  title: 'Bến Nắng',
  tagline: 'Thị trấn nhỏ bên biển. Giao hàng, câu cá, tìm sao biển, hay chỉ dạo chơi.',
  docTitle: 'Bến Nắng | Pollan Academy',
  loading: 'Đang dựng thị trấn',
  goTown: 'Vào thị trấn', goGarden: 'Về vườn cắt cỏ',
  saved: (money: string, stars: number, all: number) => `${money} xu, đã tìm được ${stars}/${all} sao biển`,
  settings: 'Cài đặt', language: 'Ngôn ngữ', site: 'Về trang Pollan', back: 'Quay lại', close: 'Đóng',
  pause: 'Tạm dừng', resume: 'Chơi tiếp', pauseNote: 'Trò chơi tự lưu, bạn thoát lúc nào cũng được.',
  money: 'Tiền', coins: 'xu', bag: 'Túi cỏ', bagWorth: 'Bán được', bagFull: 'Đầy túi, về quầy bán', bagFullShort: 'Đã đầy túi', bagNear: 'Sắp đầy túi',
  bagFullMsg: 'Túi cỏ đã đầy', bagFullSub: 'Mang cỏ về quầy thu mua để bán, rồi cắt tiếp.',
  travel: 'Đi nhanh đến', travelTo: { garden: 'Vườn nhà', town: 'Thị trấn', beach: 'Bãi biển', pier: 'Cầu tàu', showroom: 'Showroom xe' } as Record<TravelId, string>,
  places: {
    lane: ['Đường làng', 'Lối đi giữa vườn và thị trấn'], gateGreen: ['Cổng thị trấn', 'Bến Nắng'], plaza: ['Quảng trường', 'Đài phun nước và cây cổ thụ'], lanternStreet: ['Phố Đèn Lồng', 'Hoa, đèn lồng và quán trà'],
    courtyard: ['Sân giếng cổ', 'Góc yên tĩnh sau phố'], market: ['Chợ Bến', 'Trái cây, rau và cá tươi'], seafront: ['Đường biển', 'Quán ăn nhìn ra vịnh'], beach: ['Bãi biển', 'Cát mịn và thuyền thúng'], pier: ['Cầu tàu', 'Ngắm vịnh từ chòi lá'], palmRoad: ['Đường Hàng Dừa', 'Vòng quanh thị trấn'], showroom: ['Showroom Bến Nắng', 'Xe máy, ô tô và xưởng xe'],
  } as Record<PlaceId, [string, string]>,
  todo: 'Việc ở thị trấn', todoRow: { parcel: 'Nhận gói hàng', fish: 'Câu cá ở cầu tàu', door: 'Giao gói hàng', stars: 'Sao biển vàng', fare: 'Đón khách xe ôm', drop: 'Đưa khách tới nơi' },
  taxi: { calls: 'Có khách gọi xe ôm!', callsSub: 'Chạy tới chỗ khách vẫy tay rồi dừng sát lề.', lost: 'Khách đã xuống xe', lostSub: 'Đừng xuống xe khi đang chở khách nhé.', to: (n: string) => `Đưa khách tới ${n}`, off: (n: string) => `Đã đưa khách tới ${n}`, level: (n: number) => `Tài xế cấp ${n}`, up: (n: number) => `Lên cấp ${n}! Tiền công cao hơn.` },
  deliverTo: (n: string) => `Giao tới ${n}`, payTip: (p: string, t: string) => `${p} xu, thưởng nhanh ${t}`, homeNo: (n: number) => `nhà số ${n}`,
  parcel: 'Nhận một gói hàng', parcelSub: 'Giao tận cửa để lấy tiền công, càng nhanh càng được thưởng',
  handOver: 'Giao gói hàng', cast: 'Quăng câu', castSub: 'Đợi phao chìm rồi kéo thật nhanh', waiting: 'Đang đợi cá cắn câu', waitingSub: 'Khoan kéo, nhìn chiếc phao', bite: 'Cá cắn câu, kéo lên!', biteSub: 'Nhanh tay kẻo cá thoát',
  delivered: (n: string) => `Đã giao tới ${n}`, deliveredTip: 'Nhanh thật! Có cả tiền thưởng.', deliveredSub: 'Quay lại quầy hàng để nhận gói tiếp theo.',
  caught: (n: string, kg: string) => `${n}, ${kg} kg`, newFish: (n: number, all: number) => `Loài mới! Đã gặp ${n}/${all} loài.`, again: 'Một con nữa vào giỏ.', junk: 'Không phải cá, nhưng biển sạch hơn rồi.',
  soon: 'Kéo sớm quá', soonSub: 'Đợi phao chìm hẳn rồi hãy kéo.', late: 'Cá thoát mất rồi', lateSub: 'Khi phao chìm, kéo ngay nhé.',
  star: (n: number, all: number) => `Sao biển vàng ${n}/${all}`, starSub: 'Còn nữa, giấu quanh thị trấn và bãi biển.', starAll: 'Bạn đã tìm được tất cả!',
  fish: { scad: 'Cá nục', sardine: 'Cá trích', mullet: 'Cá đối', crab: 'Cua biển', squid: 'Mực ống', snapper: 'Cá hồng', mackerel: 'Cá thu', grouper: 'Cá mú', tuna: 'Cá ngừ', sandal: 'Chiếc dép cũ' } as Record<FishId, string>,
  yard: 'Sân sỏi', yardSub: 'Quầy thu mua và cửa hàng', mown: 'Đã cắt', regrowing: 'Cắt xong',
  areas: { garden: 'Vườn nhà', orchard: 'Vườn táo', pond: 'Bờ ao', estate: 'Khu vườn cổ' } as Record<AreaId, string>,
  tools: { trimmer: 'Máy cắt cầm tay', mower: 'Máy đẩy', pro: 'Máy đẩy cỡ lớn' } as Record<ToolId, string>,
  sell: 'Bán cỏ', sellSub: (n: string) => `${n} bó cỏ trong túi`, sellEmpty: 'Quầy thu mua cỏ', sellEmptySub: 'Túi đang trống. Cắt cỏ rồi quay lại nhé.',
  openShop: 'Vào cửa hàng', openShopSub: 'Nâng cấp máy và túi đựng cỏ',
  gate: (a: string) => `Mở cổng: ${a}`, gateYes: 'Bạn có đủ xu để mở', missing: (n: string) => `Còn thiếu ${n} xu`,
  regrow: (a: string) => `Cho cỏ mọc lại: ${a}`, regrowSub: 'Khu này cắt xong rồi. Cho mọc lại để cắt tiếp nhé.',
  regrowMore: (pc: string) => `Cỏ mới xanh tốt hơn, bán được giá hơn ${pc}%.`,
  tap: 'Chạm',
  hint: { move: 'Đi', look: 'Nhìn', cut: 'Cắt cỏ', sprint: 'Đi nhanh', jump: 'Nhảy', view: 'Đổi góc máy', emote: 'Cử chỉ', closet: 'Tủ đồ', stop: 'Dừng' },
  emotes: { wave: 'Vẫy tay', bow: 'Cúi chào', cheer: 'Reo hò', dance: 'Nhảy múa', think: 'Suy nghĩ', phone: 'Xem điện thoại' },
  bench: { sit: 'Ngồi xuống', sitSub: 'Nghỉ chân ngắm phố', rise: 'Đứng dậy', riseSub: 'Hoặc bước đi' },
  closet: { title: 'Tủ đồ', kinds: 'Loại đồ', drag: 'Kéo để xoay người', body: 'Dáng người', skin: 'Màu da', colour: 'Màu', trim: 'Màu phối', wearing: 'Đang mặc', yours: 'Của bạn', free: 'Miễn phí', buy: 'Mua', earn: 'Làm thêm vài việc là đủ.', hint: 'Bấm vào món đồ để mặc thử.', trying: (n: string) => `Đang thử: ${n}.`, bought: (n: string) => `${n} đã là của bạn. Hợp lắm!` },
  keys: { mouse: 'Chuột', drag: 'Kéo chuột', hold: 'Giữ chuột trái', or: 'hoặc' },
  touchMove: 'Kéo ở đây để đi', touchLook: 'Kéo ở đây để nhìn',
  steps: 'Làm quen', stepDone: 'Tốt lắm! Từ đây khu vườn là của bạn.',
  step1: 'Cắt cỏ trong vườn', step1How: 'Giữ chuột trái và đi vào chỗ cỏ cao.', step1Touch: 'Chạm nút cắt rồi đi vào chỗ cỏ cao.', step1Auto: 'Đi vào chỗ cỏ cao, máy sẽ tự cắt.',
  step2: 'Bán cỏ', step2How: 'Quay lại sân sỏi, đến quầy thu mua.',
  step3: 'Nâng cấp máy', step3How: 'Vào cửa hàng ở góc kia của sân.',
  lot: {
    dealer: 'Showroom Bến Nắng', garage: 'Xưởng xe', vehicles: 'Chọn xe', kinds: 'Loại xe', kind: { bike: 'Xe máy', car: 'Ô tô', sport: 'Siêu xe', bicycle: 'Xe đạp' }, legs: 'Sức đôi chân', colour: 'Màu sơn', speed: 'Tốc độ tối đa', power: 'Công suất', hp: (n: string) => `${n} mã lực`, left: 'Xoay sang trái', right: 'Xoay sang phải', drag: 'Kéo để xoay xe',
    buy: 'Mua xe', anyColour: 'Chọn màu bạn thích, màu nào cũng cùng một giá.', earn: 'Cứ giao hàng hay câu cá thêm, xe vẫn đợi bạn ở đây.', mine: 'Xe của bạn', already: 'Xe này là của bạn rồi. Muốn đổi màu thì sang xưởng bên cạnh nhé.', bought: (n: string) => `Chúc mừng! ${n} là của bạn rồi.`,
    isOut: 'Đang ở ngoài', stored: 'Trong xưởng', waiting: 'Xe đang đợi bạn ở bên ngoài.', ready: 'Xe đã sẵn sàng lên đường.', swap: 'Chiếc đang ở ngoài sẽ được cất vào xưởng.', takeOut: 'Lấy xe ra sân', store: 'Cất xe vào xưởng', storedNow: 'Đã cất xe vào xưởng.',
    repaint: 'Sơn lại', try: 'Màu này chỉ là xem thử. Bấm sơn lại nếu bạn thích.', painted: 'Đã sơn xong, màu mới đẹp lắm!', none: 'Bạn chưa có chiếc xe nào. Ghé quầy bên cạnh xem xe trước nhé.',
  },
  yourHome: 'Nhà của bạn', forSale: 'Đang bán', goHome: 'Vào nhà', seeHome: 'Xem nhà đang bán', leaveHome: 'Ra ngoài', leaveHomeSub: 'Xuống phố', decorate: 'Trang trí nhà', decorateSub: 'Mua đồ, sắp xếp, cất đồ',
  buyHome: 'Mua căn nhà này', buyHomeSure: 'Mua thật nhé?', buyHomeSureSub: 'Bấm lần nữa để mua',
  openDealer: 'Xem xe', openDealerSub: 'Xe máy và ô tô đang bán', openGarage: 'Vào xưởng xe', openGarageSub: 'Lấy xe, cất xe hoặc sơn màu mới', ride: { bike: 'Lên xe', car: 'Vào xe' }, leave: { bike: 'Xuống xe', car: 'Ra khỏi xe' }, reverse: 'Lùi', speedNow: 'Tốc độ',
  driveHint: { gas: 'Tăng ga', brake: 'Phanh, lùi', steer: 'Lái', hand: 'Phanh tay', horn: 'Bấm còi', view: 'Đổi góc máy' },
  viewMode: 'Góc máy', viewModes: { third: 'Sau lưng', first: 'Qua mắt mình' },
  shop: 'Cửa hàng dụng cụ', shopAreas: 'Các khu vườn', level: (a: number, b: number) => `Mức ${a}/${b}`,
  up: {
    speed: { name: 'Tốc độ cắt', desc: 'Cỏ cao cũng đứt nhanh hơn' },
    width: { name: 'Bề rộng cắt', desc: 'Mỗi lượt đi cắt được nhiều hơn' },
    storage: { name: 'Túi đựng cỏ', desc: 'Đỡ phải về quầy nhiều lần' },
    efficiency: { name: 'Độ sạch của cỏ', desc: 'Cỏ sạch bán được giá hơn' },
  } as Record<UpgradeId, { name: string; desc: string }>,
  unit: {
    speed: (v: string) => `${v} giây`, width: (v: string) => `${v} m`, storage: (v: string) => `${v} bó`, efficiency: (v: string) => `giá x${v}`,
  } as Record<UpgradeId, (v: string) => string>,
  buy: (n: string, p: string) => `Nâng cấp ${n}, giá ${p} xu`, max: 'Cao nhất', now: 'Hiện tại', next: 'Mức sau',
  newTool: (t: string) => `Mức sau đổi sang ${t.toLowerCase()}`,
  areaOpen: 'Đang mở', areaCleared: 'Đã cắt xong', areaLocked: 'Mở ở cổng',
  mapAlt: 'Sơ đồ bốn khu vườn quanh sân sỏi',
  quality: 'Chất lượng hình', q: { auto: 'Tự động', low: 'Thấp', medium: 'Vừa', high: 'Cao', ultra: 'Rất cao' } as Record<QualityId | 'auto', string>,
  volume: 'Âm lượng', music: 'Nhạc nền', sensitivity: 'Tốc độ xoay nhìn', fov: 'Góc nhìn',
  autoCut: 'Tự động cắt', autoCutSub: 'Máy luôn chạy, không cần giữ nút', invertY: 'Đảo chiều nhìn lên xuống', on: 'Bật', off: 'Tắt',
  reset: 'Xóa và chơi lại từ đầu', resetAsk: 'Xóa hết tiền, nâng cấp và các khu đã mở? Không lấy lại được.', resetYes: 'Xóa hết', resetNo: 'Giữ lại',
  soldMsg: (u: string, m: string) => `Đã bán ${u} bó cỏ, được ${m} xu`,
  unlocked: (a: string) => `Đã mở ${a}`, unlockedSub: 'Cỏ ở đây cao hơn và bán được giá hơn.',
  cleared: (a: string) => `Cắt xong ${a}`, clearedSub: 'Tiền thưởng', deniedMoney: 'Chưa đủ xu', deniedMax: 'Đã ở mức cao nhất',
  fatalGl: 'Trình duyệt này chưa mở được trò chơi 3D',
  fatalGlTips: ['Cập nhật trình duyệt lên bản mới nhất.', 'Trong cài đặt trình duyệt, bật tăng tốc phần cứng rồi mở lại.', 'Hoặc thử trên một máy khác.'],
  fatal: 'Trò chơi gặp lỗi', fatalTips: ['Tải lại trang để chơi tiếp. Phần đã lưu vẫn còn.', 'Nếu vẫn lỗi, đóng bớt các thẻ khác rồi thử lại.'],
  reload: 'Tải lại trang', detail: 'Chi tiết lỗi',
  cut: 'Cắt cỏ', use: 'Dùng', move: 'Cần di chuyển',
};
export type Strings = typeof vi;

const en: Strings = {
  title: 'Bến Nắng',
  tagline: 'A small town by the sea. Deliver parcels, go fishing, find starfish, or just wander.',
  docTitle: 'Bến Nắng | Pollan Academy',
  loading: 'Building the town',
  goTown: 'Go to town', goGarden: 'Mow the garden',
  saved: (money, stars, all) => `${money} coins, ${stars} of ${all} starfish found`,
  settings: 'Settings', language: 'Language', site: 'Back to Pollan', back: 'Back', close: 'Close',
  pause: 'Paused', resume: 'Continue', pauseNote: 'The game saves by itself, so you can leave at any time.',
  money: 'Money', coins: 'coins', bag: 'Grass bag', bagWorth: 'Worth', bagFull: 'Bag full, go and sell', bagFullShort: 'Bag full', bagNear: 'Nearly full',
  bagFullMsg: 'Your bag is full', bagFullSub: 'Take the grass to the buying stall, then carry on.',
  travel: 'Travel to', travelTo: { garden: 'Garden', town: 'Town', beach: 'Beach', pier: 'Pier', showroom: 'Showroom' },
  places: {
    lane: ['Country lane', 'From the gardens to town'], gateGreen: ['Town gate', 'Bến Nắng'], plaza: ['Town square', 'The fountain and the old tree'], lanternStreet: ['Lantern Street', 'Flowers, lanterns and tea'],
    courtyard: ['Old Well Courtyard', 'A quiet corner behind the street'], market: ['Market', 'Fruit, vegetables and fresh fish'], seafront: ['Seafront', 'Cafés facing the bay'], beach: ['Beach', 'Soft sand and basket boats'], pier: ['Pier', 'The bay from the thatched shelter'], palmRoad: ['Coconut Road', 'All the way round town'], showroom: ['Bến Nắng Showroom', 'Scooters, cars and a garage'],
  },
  todo: 'Things to do in town', todoRow: { parcel: 'Pick up a parcel', fish: 'Fish from the pier', door: 'Deliver the parcel', stars: 'Golden starfish', fare: 'Pick up a passenger', drop: 'Take them there' },
  taxi: { calls: 'Someone needs a ride!', callsSub: 'Ride to whoever is waving and stop at the kerb.', lost: 'Your passenger got off', lostSub: 'Stay on the bike until you arrive.', to: n => `Take them to ${n}`, off: n => `Dropped off at ${n}`, level: n => `Driver level ${n}`, up: n => `Level ${n}! Better pay from now on.` },
  deliverTo: n => `Deliver to ${n}`, payTip: (p, t) => `${p} coins, speed bonus ${t}`, homeNo: n => `house no. ${n}`,
  parcel: 'Take a parcel', parcelSub: 'Bring it to the door for your pay. Quicker means a bonus.',
  handOver: 'Hand over the parcel', cast: 'Cast the line', castSub: 'Wait for the float to dip, then pull fast', waiting: 'Waiting for a bite', waitingSub: 'Don’t pull yet. Watch the float.', bite: 'A bite! Pull!', biteSub: 'Quick, before it gets away',
  delivered: n => `Delivered to ${n}`, deliveredTip: 'That was quick! Bonus included.', deliveredSub: 'Go back to the parcel desk for the next one.',
  caught: (n, kg) => `${n}, ${kg} kg`, newFish: (n, all) => `New kind! ${n} of ${all} found.`, again: 'One more in the basket.', junk: 'Not a fish, but the sea is cleaner now.',
  soon: 'Too soon', soonSub: 'Wait until the float goes under.', late: 'It got away', lateSub: 'Pull as soon as the float dips.',
  star: (n, all) => `Golden starfish ${n}/${all}`, starSub: 'More are hidden around the town and the beach.', starAll: 'You found every one!',
  fish: { scad: 'Scad', sardine: 'Sardine', mullet: 'Mullet', crab: 'Crab', squid: 'Squid', snapper: 'Red snapper', mackerel: 'Mackerel', grouper: 'Grouper', tuna: 'Tuna', sandal: 'An old sandal' },
  yard: 'Gravel yard', yardSub: 'Buying stall and shop', mown: 'Mown', regrowing: 'Finished',
  areas: { garden: 'Cottage garden', orchard: 'Apple orchard', pond: 'Pond meadow', estate: 'Old estate' },
  tools: { trimmer: 'Hand trimmer', mower: 'Push mower', pro: 'Large mower' },
  sell: 'Sell grass', sellSub: n => `${n} bundles in the bag`, sellEmpty: 'Buying stall', sellEmptySub: 'Your bag is empty. Mow some grass, then come back.',
  openShop: 'Open the shop', openShopSub: 'Upgrade your mower and bag',
  gate: a => `Open gate: ${a}`, gateYes: 'You have enough coins', missing: n => `${n} more coins needed`,
  regrow: a => `Let the grass grow back: ${a}`, regrowSub: 'This area is finished. New grass means more to mow.',
  regrowMore: pc => `The new grass is lusher and sells for ${pc}% more.`,
  tap: 'Tap',
  hint: { move: 'Walk', look: 'Look', cut: 'Mow', sprint: 'Walk faster', jump: 'Jump', view: 'Change view', emote: 'Gestures', closet: 'Wardrobe', stop: 'Pause' },
  emotes: { wave: 'Wave', bow: 'Bow', cheer: 'Cheer', dance: 'Dance', think: 'Think', phone: 'Check phone' },
  bench: { sit: 'Sit down', sitSub: 'Rest and watch the town', rise: 'Stand up', riseSub: 'Or just walk away' },
  closet: { title: 'Wardrobe', kinds: 'Kind of clothing', drag: 'Drag to turn around', body: 'Body', skin: 'Skin', colour: 'Colour', trim: 'Second colour', wearing: 'Wearing', yours: 'Yours', free: 'Free', buy: 'Buy', earn: 'A few more jobs will do it.', hint: 'Pick something to try it on.', trying: n => `Trying on: ${n}.`, bought: n => `${n}: all yours. It suits you!` },
  keys: { mouse: 'Mouse', drag: 'Drag mouse', hold: 'Hold left mouse', or: 'or' },
  touchMove: 'Drag here to walk', touchLook: 'Drag here to look',
  steps: 'First steps', stepDone: 'Well done! The garden is yours now.',
  step1: 'Mow some grass', step1How: 'Hold the left mouse button and walk into the tall grass.', step1Touch: 'Tap the mow button and walk into the tall grass.', step1Auto: 'Walk into the tall grass. The mower runs by itself.',
  step2: 'Sell the grass', step2How: 'Go back to the gravel yard and find the buying stall.',
  step3: 'Upgrade your mower', step3How: 'Visit the shop in the other corner of the yard.',
  lot: {
    dealer: 'Bến Nắng Showroom', garage: 'Garage', vehicles: 'Choose a vehicle', kinds: 'Kind of vehicle', kind: { bike: 'Motorbikes', car: 'Cars', sport: 'Supercars', bicycle: 'Bicycles' }, legs: 'Your legs', colour: 'Paint', speed: 'Top speed', power: 'Power', hp: n => `${n} hp`, left: 'Turn left', right: 'Turn right', drag: 'Drag to turn it',
    buy: 'Buy', anyColour: 'Pick the colour you like. They all cost the same.', earn: 'Deliver a few more parcels or go fishing. It will wait for you here.', mine: 'Yours', already: 'This one is yours. For a new colour, visit the garage next door.', bought: n => `Congratulations! The ${n} is yours.`,
    isOut: 'Outside', stored: 'In the garage', waiting: 'It is waiting for you outside.', ready: 'Ready for the road.', swap: 'The one outside will go back into the garage.', takeOut: 'Bring it out', store: 'Put it away', storedNow: 'Put away safely.',
    repaint: 'Repaint', try: 'This is only a preview. Repaint it if you like the colour.', painted: 'All done. The new colour looks great!', none: 'You don’t own a vehicle yet. Have a look at the showroom next door first.',
  },
  yourHome: 'Your home', forSale: 'For sale', goHome: 'Go in', seeHome: 'See this home for sale', leaveHome: 'Go out', leaveHomeSub: 'Down to the street', decorate: 'Decorate', decorateSub: 'Buy, arrange and store furniture',
  buyHome: 'Buy this home', buyHomeSure: 'Really buy it?', buyHomeSureSub: 'Press once more to buy',
  openDealer: 'Look at vehicles', openDealerSub: 'Scooters and cars for sale', openGarage: 'Open the garage', openGarageSub: 'Bring one out, put it away or repaint it', ride: { bike: 'Get on', car: 'Get in' }, leave: { bike: 'Get off', car: 'Get out' }, reverse: 'Reverse', speedNow: 'Speed',
  driveHint: { gas: 'Go', brake: 'Brake, reverse', steer: 'Steer', hand: 'Handbrake', horn: 'Horn', view: 'Change camera' },
  viewMode: 'Camera', viewModes: { third: 'Behind you', first: 'Through your eyes' },
  shop: 'Tool shop', shopAreas: 'The gardens', level: (a, b) => `Level ${a} of ${b}`,
  up: {
    speed: { name: 'Cutting speed', desc: 'Tall grass falls faster' },
    width: { name: 'Cutting width', desc: 'Mow more with every pass' },
    storage: { name: 'Grass bag', desc: 'Fewer trips back to the stall' },
    efficiency: { name: 'Clean cuttings', desc: 'Clean grass sells for more' },
  },
  unit: { speed: v => `${v} sec`, width: v => `${v} m`, storage: v => `${v} bundles`, efficiency: v => `price x${v}` },
  buy: (n, p) => `Upgrade ${n} for ${p} coins`, max: 'Top level', now: 'Now', next: 'Next',
  newTool: t => `Next level brings the ${t.toLowerCase()}`,
  areaOpen: 'Open', areaCleared: 'Finished', areaLocked: 'Open it at the gate',
  mapAlt: 'Map of the four gardens around the gravel yard',
  quality: 'Picture quality', q: { auto: 'Auto', low: 'Low', medium: 'Medium', high: 'High', ultra: 'Ultra' },
  volume: 'Volume', music: 'Music', sensitivity: 'Look speed', fov: 'Field of view',
  autoCut: 'Mow automatically', autoCutSub: 'The mower keeps running, no button to hold', invertY: 'Invert up and down', on: 'On', off: 'Off',
  reset: 'Delete and start again', resetAsk: 'Delete all coins, upgrades and open areas? This cannot be undone.', resetYes: 'Delete everything', resetNo: 'Keep it',
  soldMsg: (u, m) => `Sold ${u} bundles for ${m} coins`,
  unlocked: a => `${a} is open`, unlockedSub: 'The grass here is taller and sells for more.',
  cleared: a => `${a} finished`, clearedSub: 'Bonus', deniedMoney: 'Not enough coins', deniedMax: 'Already at the top level',
  fatalGl: 'This browser cannot open the 3D game yet',
  fatalGlTips: ['Update your browser to the newest version.', 'Turn on hardware acceleration in the browser settings, then reopen it.', 'Or try another device.'],
  fatal: 'The game hit a problem', fatalTips: ['Reload the page to carry on. Your saved game is still there.', 'If it happens again, close some other tabs and try once more.'],
  reload: 'Reload the page', detail: 'Error details',
  cut: 'Mow', use: 'Use', move: 'Walking stick',
};

export const STRINGS: Record<Lang, Strings> = { vi, en };

/** Site convention: ?lang= first, then the choice saved by the Pollan site. Null when neither is set. */
export function siteLang(): Lang | null {
  const ok = (v: string | null): v is Lang => v === 'vi' || v === 'en';
  const q = new URLSearchParams(location.search).get('lang');
  if (ok(q)) return q;
  try { const s = localStorage.getItem('pollan-lang'); if (ok(s)) return s; } catch { /* storage blocked */ }
  return null;
}
export function saveSiteLang(l: Lang): void {
  try { localStorage.setItem('pollan-lang', l); } catch { /* storage blocked */ }
}

const nf: Record<Lang, Intl.NumberFormat> = {
  vi: new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 }),
  en: new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 }),
};
export const num = (l: Lang, v: number) => nf[l].format(v);
