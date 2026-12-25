import type { PlaceId, TravelId } from '../core/town.ts';
import type { AreaId } from '../core/layout.ts';
import type { ToolId, UpgradeId } from '../core/config.ts';
import type { QualityId } from '../core/types.ts';
import type { FishId } from '../core/jobs.ts';
import type { FeatKind, Measure, TitleId } from '../core/feats.ts';
import type { Count } from '../core/missions.ts';

export type Lang = 'vi' | 'en';

const vi = {
  title: 'Pollan World',
  hud: {
    play: 'Chơi', go: 'Tiếp tục', welcome: 'Bến Nắng, thị trấn nhỏ bên biển', outside: (n: string) => `${n} đang đỗ ngoài phố`, pick: 'Chọn', enter: 'Vào',
    level: (n: number) => `Cấp ${n}`, levelTo: (n: number, pc: number) => `Cấp ${n}, được ${pc}% đường tới cấp sau`, post: 'Bưu Cục Nắng', stars: (n: number, all: number) => `Đã tìm được ${n}/${all}`,
    other: 'Đổi mục tiêu', keys: 'Xem mọi phím', walk: 'Đi bộ', ride: 'Lái xe', out: 'Xuống xe', show: 'Xem việc, tiền và cấp', again: 'Gợi ý phím', againDo: 'Hiện lại',
    tap: 'Chạm để đổi mục tiêu', saveFor: (n: string) => `Mua xe ${n}`, canBuy: (n: string) => `Đủ tiền mua ${n} rồi, ghé showroom nhé`, use: 'Dùng, nhận, mở', controls: 'Cách điều khiển',
    fingers: [['Kéo bên trái', 'Đi, kéo mạnh để chạy; lái khi ngồi trên xe'], ['Kéo bên phải', 'Nhìn quanh'], ['Bàn tay', 'Dùng, nhận hàng, mở cửa, lên xe'], ['Mũi tên lên', 'Nhảy'], ['Bàn đạp', 'Ga và phanh; giữ phanh để lùi'], ['Chạm dòng việc', 'Đổi mục tiêu'], ['Chạm bản đồ', 'Xem việc, tiền và cấp']] as [string, string][],
  },
  docTitle: 'Pollan World | Pollan Academy',
  loading: 'Đang dựng thị trấn',
  goGarden: 'Về vườn cắt cỏ',
  settings: 'Cài đặt', language: 'Ngôn ngữ', site: 'Về trang Pollan', back: 'Quay lại', close: 'Đóng',
  pause: 'Tạm dừng', resume: 'Chơi tiếp', pauseNote: 'Trò chơi tự lưu, bạn thoát lúc nào cũng được.',
  money: 'Tiền', coins: 'đồng', bag: 'Túi cỏ', bagWorth: 'Bán được', bagFull: 'Đầy túi, về quầy bán', bagFullShort: 'Đã đầy túi', bagNear: 'Sắp đầy túi',
  bagFullMsg: 'Túi cỏ đã đầy', bagFullSub: 'Mang cỏ về quầy thu mua để bán, rồi cắt tiếp.',
  travel: 'Đi nhanh đến', travelTo: { garden: 'Vườn nhà', town: 'Thị trấn', beach: 'Bãi biển', pier: 'Cầu tàu', showroom: 'Showroom xe' } as Record<TravelId, string>,
  places: {
    lane: ['Đường làng', 'Lối đi giữa vườn và thị trấn'], gateGreen: ['Cổng thị trấn', 'Bến Nắng'], plaza: ['Quảng trường', 'Đài phun nước và cây cổ thụ'], lanternStreet: ['Đường Lồng Đèn', 'Hoa, đèn lồng và quán trà'],
    courtyard: ['Sân giếng cổ', 'Góc yên tĩnh sau phố'], market: ['Chợ Bến', 'Trái cây, rau và cá tươi'], seafront: ['Đường biển', 'Quán ăn nhìn ra vịnh'], beach: ['Bãi biển', 'Cát mịn và thuyền thúng'], pier: ['Cầu tàu', 'Ngắm vịnh từ chòi lá'], palmRoad: ['Đường Hàng Dừa', 'Vòng quanh thị trấn'], showroom: ['Showroom Bến Nắng', 'Xe máy, xe hơi và xưởng xe'],
  } as Record<PlaceId, [string, string]>,
  todoRow: { parcel: 'Nhận gói hàng', fish: 'Câu cá ở cầu tàu', door: 'Giao gói hàng', stars: 'Sao biển vàng', fare: 'Đón khách xe ôm', drop: 'Đưa khách tới nơi' },
  taxi: { calls: 'Có khách gọi xe ôm!', callsSub: 'Chạy tới chỗ khách vẫy tay rồi dừng sát lề.', lost: 'Khách đã xuống xe', lostSub: 'Đừng xuống xe khi đang chở khách nhé.', to: (n: string) => `Đưa khách tới ${n}`, off: (n: string) => `Đã đưa khách tới ${n}`, level: (n: number) => `Tài xế cấp ${n}` },
  first: { title: 'Bạn có xe đạp Thống Nhất!', square: 'Xe đang dựng ngay trong quảng trường.', yard: 'Xe đang dựng ở sân showroom.', garage: 'Xe đang cất trong xưởng xe.' },
  levels: { jobs: { parcel: 'Giao hàng', taxi: 'Xe ôm', fish: 'Câu cá' }, up: (job: string, n: number) => `${job} lên cấp ${n}!`, sub: (n: number) => `Tiền công cao hơn 2%. Bạn đang ở cấp ${n}.`, you: (n: number) => `Bạn đang ở cấp ${n}`, need: (n: number, at: number) => `Cần cấp ${n}, bạn đang cấp ${at}. Giao hàng, chở khách và câu cá để lên cấp.`, short: (n: number) => `Cấp ${n}` },
  deliverTo: (n: string) => `Giao tới ${n}`, payTip: (p: string, t: string) => `${p}, thưởng nhanh ${t}`, homeNo: (n: number) => `nhà số ${n}`,
  parcel: 'Nhận một gói hàng', parcelSub: 'Giao tận cửa để lấy tiền công, càng nhanh càng được thưởng',
  handOver: 'Giao gói hàng', cast: 'Quăng câu', castSub: 'Đợi phao chìm rồi kéo thật nhanh', waiting: 'Đang đợi cá cắn câu', waitingSub: 'Khoan kéo, nhìn chiếc phao', bite: 'Cá cắn câu, kéo lên!', biteSub: 'Nhanh tay kẻo cá thoát',
  delivered: (n: string) => `Đã giao tới ${n}`, deliveredTip: 'Nhanh thật! Có cả tiền thưởng.', deliveredSub: 'Quay lại quầy hàng để nhận gói tiếp theo.',
  caught: (n: string, kg: string) => `${n}, ${kg} kg`, newFish: (n: number, all: number) => `Loài mới! Đã gặp ${n}/${all} loài.`, again: 'Một con nữa vào giỏ.', record: 'Con nặng nhất từ trước tới giờ!', legend: 'Cả bến sẽ kể mãi chuyện này!', junk: 'Không phải cá, nhưng biển sạch hơn rồi.',
  soon: 'Kéo sớm quá', soonSub: 'Đợi phao chìm hẳn rồi hãy kéo.', late: 'Cá thoát mất rồi', lateSub: 'Khi phao chìm, kéo ngay nhé.',
  star: (n: number, all: number) => `Sao biển vàng ${n}/${all}`, starSub: 'Còn nữa, giấu quanh thị trấn và bãi biển.', starAll: 'Bạn đã tìm được tất cả!',
  fish: { scad: 'Cá nục', sardine: 'Cá trích', mullet: 'Cá đối', crab: 'Cua biển', squid: 'Mực ống', snapper: 'Cá hồng', mackerel: 'Cá thu', grouper: 'Cá mú', tuna: 'Cá ngừ', rabbitfish: 'Cá dìa', pomfret: 'Cá chim', puffer: 'Cá nóc', cobia: 'Cá bớp', barracuda: 'Cá nhồng', sailfish: 'Cá cờ buồm', sunfish: 'Cá mặt trăng', oarfish: 'Cá mái chèo', sandal: 'Chiếc dép cũ' } as Record<FishId, string>,
  yard: 'Sân sỏi', yardSub: 'Quầy thu mua và cửa hàng', mown: 'Đã cắt', regrowing: 'Cắt xong',
  areas: { garden: 'Vườn nhà', orchard: 'Vườn táo', pond: 'Bờ ao', estate: 'Khu vườn cổ' } as Record<AreaId, string>,
  tools: { trimmer: 'Máy cắt cầm tay', mower: 'Máy đẩy', pro: 'Máy đẩy cỡ lớn' } as Record<ToolId, string>,
  sell: 'Bán cỏ', sellSub: (n: string) => `${n} bó cỏ trong túi`, sellEmpty: 'Quầy thu mua cỏ', sellEmptySub: 'Túi đang trống. Cắt cỏ rồi quay lại nhé.',
  openShop: 'Vào cửa hàng', openShopSub: 'Nâng cấp máy và túi đựng cỏ',
  gate: (a: string) => `Mở cổng: ${a}`, gateYes: 'Bạn có đủ tiền để mở', missing: (n: string) => `Còn thiếu ${n}`,
  regrow: (a: string) => `Cho cỏ mọc lại: ${a}`, regrowSub: 'Khu này cắt xong rồi. Cho mọc lại để cắt tiếp nhé.',
  regrowMore: (pc: string) => `Cỏ mới xanh tốt hơn, bán được giá hơn ${pc}%.`,
  tap: 'Chạm',
  hint: { move: 'Đi', look: 'Nhìn', cut: 'Cắt cỏ', sprint: 'Đi nhanh', jump: 'Nhảy', view: 'Đổi góc máy', emote: 'Cử chỉ', closet: 'Tủ đồ', book: 'Sổ tay', stop: 'Dừng' },
  emotes: { wave: 'Vẫy tay', bow: 'Cúi chào', cheer: 'Reo hò', dance: 'Nhảy múa', think: 'Suy nghĩ', phone: 'Xem điện thoại' },
  pet: { cat: 'Vuốt ve mèo', dog: 'Xoa đầu chó', sub: 'Nhẹ tay thôi nhé' },
  bench: { sit: 'Ngồi xuống', sitSub: 'Nghỉ chân ngắm phố', sitHome: 'Nghỉ ngơi một chút', rise: 'Đứng dậy', riseSub: 'Hoặc bước đi' },
  closet: { title: 'Tủ đồ', kinds: 'Loại đồ', drag: 'Kéo để xoay người', body: 'Dáng người', skin: 'Màu da', colour: 'Màu', trim: 'Màu phối', wearing: 'Đang mặc', yours: 'Của bạn', free: 'Miễn phí', buy: 'Mua', earn: 'Làm thêm vài việc là đủ.', hint: 'Bấm vào món đồ để mặc thử.', trying: (n: string) => `Đang thử: ${n}.`, bought: (n: string) => `${n} đã là của bạn. Hợp lắm!` },
  book: {
    title: 'Sổ tay Bến Nắng', stamps: 'Tem', pages: 'Các trang', page: { today: 'Hôm nay', fish: 'Cá', vehicles: 'Xe', clothes: 'Quần áo', feats: 'Thành tựu' } as Record<'today' | 'fish' | 'vehicles' | 'clothes' | 'feats', string>, open: (n: number) => (n ? `Mở sổ tay, có ${n} phần thưởng` : 'Mở sổ tay'),
    day: 'Việc nhỏ hôm nay', week: 'Việc lớn tuần này', rest: 'Lịch trên máy vừa thay đổi. Ngày mai lại có việc mới.', restWeek: 'Tuần sau lại có việc lớn mới.', take: 'Nhận', got: 'Đã nhận', yours: 'Của bạn', due: 'Thưởng còn để dành', dueSub: 'Của những việc bạn đã làm xong hôm trước.',
    taken: (c: string, n: number) => `Đã nhận ${c} và ${n} tem.`, hint: 'Ngày mới có việc mới. Thưởng chưa nhận vẫn được giữ cho bạn.', fishHint: 'Kéo được loài nào, trang của loài đó sẽ hiện ra. Tỉ lệ ghi trên trang là tỉ lệ thật.', stampHint: 'Tem có từ việc mỗi ngày và từ các trang sổ. Tem đổi được màu không bán ở tiệm.',
    streak: (n: number) => (n ? `Đều tay ${n} ngày` : 'Bắt đầu lại từ hôm nay'), streakSub: (p: number) => `Thưởng việc nhỏ đang thêm ${p}%. Nghỉ một ngày chỉ lùi một bậc.`,
    task: { parcel: n => `Giao ${n} gói hàng`, quick: n => `Giao nhanh ${n} gói hàng`, tips: n => `Nhận ${n} tiền thưởng`, fare: n => `Chở ${n} khách xe ôm`, smiles: n => `Được khách tặng ${n} sao`, fish: n => `Câu ${n} con cá`, kilo: n => `Câu tổng cộng ${n} kg`, big: n => `Câu ${n} con từ 1 kg trở lên`, scad: n => `Câu ${n} con cá nục`, sardine: n => `Câu ${n} con cá trích`, mullet: n => `Câu ${n} con cá đối`, crab: n => `Câu ${n} con cua biển`, squid: n => `Câu ${n} con mực ống`, walk: n => `Đi bộ ${n} m`, ride: n => `Chạy xe ${n} m`, greet: n => `Chào ${n} người trong thị trấn`, rest: n => `Ngồi ghế ngắm phố ${n} giây`, star: n => `Tìm ${n} sao biển vàng` } as Record<Count, (n: string) => string>,
    how: { quick: 'Tới nơi khi còn hơn nửa tiền thưởng', tips: 'Từ gói hàng và khách xe ôm', greet: 'Vẫy tay, cúi chào hay nhảy múa gần họ', smiles: 'Chạy êm và đúng giờ' } as Partial<Record<Count, string>>,
    done: 'Xong một việc nhỏ!', doneWeek: 'Xong việc lớn của tuần!', doneSub: (what: string) => `${what}. Thưởng đang đợi trong sổ tay.`,
    found: { fish: (n: number, all: number) => `Đã gặp ${n} trong ${all} loài`, vehicles: (n: number, all: number) => `Đã có ${n} trong ${all} xe`, clothes: (n: number, all: number) => `Đã có ${n} trong ${all} món` } as Record<'fish' | 'vehicles' | 'clothes', (n: number, all: number) => string>,
    feat: { runs: n => `Giao ${n} gói hàng`, quick: n => `Giao nhanh ${n} gói hàng`, fares: n => `Chở ${n} khách`, perfect: n => `${n} chuyến được khách tặng 5 sao`, level: n => `Lên cấp ${n}`, fish: n => `Câu ${n} con cá`, kilo: n => `Câu tổng cộng ${n} kg cá`, heavy: n => `Kéo được một con từ ${n} kg trở lên`, legend: n => (n === '1' ? 'Gặp một loài cá huyền thoại' : `Gặp đủ ${n} loài cá huyền thoại`), star: n => `Tìm ${n} sao biển vàng`, walk: n => `Đi bộ ${n} km`, greet: n => `Chào ${n} lượt người trong thị trấn`, rest: n => `Ngồi ghế ngắm phố ${n} phút`, small: n => `Xong ${n} việc nhỏ trong sổ`, week: n => `Xong ${n} việc lớn của tuần`, ride: n => `Chạy xe ${n} km`, bikes: n => `Có ${n} chiếc xe máy`, car: () => 'Có chiếc xe hơi đầu tiên', sport: () => 'Có một chiếc siêu xe', paint: n => `Có ${n} màu sơn đổi bằng tem`, home: n => (n === '1' ? 'Có nhà riêng' : `Có ${n} căn nhà`), placed: n => `Bày ${n} món đồ trong nhà cùng lúc`, pieces: n => `Có ${n} loại đồ nội thất khác nhau` } as Record<Measure, (n: string) => string>,
    titles: { post: 'Bưu tá của cả phố', driver: 'Bác tài được thương', legend: 'Huyền thoại Bến Nắng', sea: 'Bạn của biển', tale: 'Người kể chuyện biển', stars: 'Người gom sao', friend: 'Người quen mọi nhà', road: 'Tay lái Pollan World', house: 'Chủ nhà khéo tay' } as Record<TitleId, string>,
    kinds: { work: 'Công việc', sea: 'Biển', town: 'Thị trấn', vehicles: 'Xe', home: 'Nhà' } as Record<FeatKind, string>, featsHint: 'Thành tựu tính cả đời chơi, không có hạn. Phần thưởng là tem và vài danh hiệu.', gives: (n: string) => `Danh hiệu: ${n}`, goBy: 'Danh hiệu của bạn', noTitle: 'Không dùng', all: (n: number) => `Nhận hết ${n} phần thưởng`, featDone: 'Thành tựu mới!', takenStamps: (n: number) => `Đã nhận ${n} tem.`, featsFound: (n: number, all: number) => `Đã xong ${n} trong ${all} thành tựu`,
    unknown: 'Chưa gặp', tier: ['Hay gặp', 'Thỉnh thoảng', 'Hiếm', 'Rất hiếm', 'Huyền thoại'], junk: 'Đồ trôi biển', best: (kg: string) => `nặng nhất ${kg} kg`, odds: (n: string) => `Cỡ 1 trong ${n} lần kéo`,
    paints: 'Màu sơn đổi bằng tem', dyes: 'Màu áo quần đổi bằng tem', swapped: 'Màu mới đã lên rồi, đẹp lắm!', short: (n: number) => `Còn thiếu ${n} tem. Cứ từ từ, màu này không đi đâu cả.`, needCar: (n: string) => `Cần có ${n} trước đã.`, needItem: (n: string) => `Cần có món này trước đã: ${n}.`,
  },
  keys: { mouse: 'Chuột', drag: 'Kéo chuột', hold: 'Giữ chuột trái', or: 'hoặc' },
  touchMove: 'Kéo để đi, kéo mạnh để chạy', touchLook: 'Kéo ở đây để nhìn',
  steps: 'Làm quen', stepDone: 'Tốt lắm! Từ đây khu vườn là của bạn.',
  step1: 'Cắt cỏ trong vườn', step1How: 'Giữ chuột trái và đi vào chỗ cỏ cao.', step1Touch: 'Chạm nút cắt rồi đi vào chỗ cỏ cao.', step1Auto: 'Đi vào chỗ cỏ cao, máy sẽ tự cắt.',
  step2: 'Bán cỏ', step2How: 'Quay lại sân sỏi, đến quầy thu mua.',
  step3: 'Nâng cấp máy', step3How: 'Vào cửa hàng ở góc kia của sân.',
  lot: {
    dealer: 'Showroom Bến Nắng', garage: 'Xưởng xe', vehicles: 'Chọn xe', kinds: 'Loại xe', kind: { bike: 'Xe máy', car: 'Xe hơi', sport: 'Siêu xe', bicycle: 'Xe đạp' }, legs: 'Sức đôi chân', colour: 'Màu sơn', speed: 'Tốc độ tối đa', power: 'Công suất', hp: (n: string) => `${n} mã lực`, left: 'Xoay sang trái', right: 'Xoay sang phải', drag: 'Kéo để xoay xe',
    buy: 'Mua xe', anyColour: 'Chọn màu bạn thích, màu nào cũng cùng một giá.', earn: 'Cứ giao hàng hay câu cá thêm, xe vẫn đợi bạn ở đây.', mine: 'Xe của bạn', already: 'Xe này là của bạn rồi. Muốn đổi màu thì sang xưởng bên cạnh nhé.', bought: (n: string) => `Chúc mừng! ${n} là của bạn rồi.`,
    isOut: 'Đang ở ngoài', stored: 'Trong xưởng', waiting: 'Xe đang đợi bạn ở bên ngoài.', ready: 'Xe đã sẵn sàng lên đường.', swap: 'Chiếc đang ở ngoài sẽ được cất vào xưởng.', takeOut: 'Lấy xe ra sân', store: 'Cất xe vào xưởng', storedNow: 'Đã cất xe vào xưởng.',
    repaint: 'Sơn lại', try: 'Màu này chỉ là xem thử. Bấm sơn lại nếu bạn thích.', painted: 'Đã sơn xong, màu mới đẹp lắm!', none: 'Bạn chưa có chiếc xe nào. Ghé quầy bên cạnh xem xe trước nhé.',
  },
  closetSub: 'Thay đồ trước tủ', decor: { title: 'Trang trí nhà', kinds: 'Loại đồ', kind: { living: 'Phòng ngủ, khách', kitchen: 'Bếp', altar: 'Thờ, Tết', decor: 'Trang trí' }, stage: 'Căn phòng nhìn từ trên. Phím mũi tên để dời, R để xoay, Delete để cất.', hint: 'Chạm món đồ để dời, kéo nền để xoay phòng', empty: 'Phòng còn trống. Chọn món đầu tiên nhé!', left: 'Xoay trái', right: 'Xoay phải', store: 'Cất vào kho', stored: (n: string) => `Đã cất: ${n}. Lúc nào đặt lại cũng được.`, inStore: (n: number) => `Trong kho: ${n}`, have: (n: number) => `Có ${n}`, buy: 'Mua', put: 'Đặt vào phòng', placed: 'Đã đặt vào phòng. Kéo tới chỗ bạn thích.', bought: (n: string) => `Đã mua: ${n}. Kéo tới chỗ bạn thích.`, noRoom: 'Phòng hết chỗ cho món này, nên nó nằm trong kho.', full: 'Phòng đã đầy, nên món này nằm trong kho.',
    about: { floor: 'Đặt trên sàn, xoay được tám hướng.', rug: 'Trải trên sàn, đồ khác đặt lên trên được.', wall: 'Treo lên tường, trừ chỗ cửa.', counter: 'Đặt trên mặt bếp, cạnh bồn rửa.', ceiling: 'Treo trên trần, tránh chỗ đèn.', table: 'Đặt trên bàn hoặc tủ thấp.', tile: 'Lát cả sàn nhà, đổi lại lúc nào cũng được.' }, no: { out: 'Ra ngoài phòng mất rồi.', door: 'Chừa lối ra vào nhé.', taken: 'Chỗ này đã có đồ.', table: 'Phải đặt trên bàn nhé.' }, noTable: 'Đã cất vào kho. Cần một cái bàn còn chỗ trống.', lay: 'Lát sàn', lift: 'Về sàn cũ', laid: 'Đang lát ở đây', yours: 'Đã mua' },
  yourHome: 'Nhà của bạn', forSale: 'Đang bán', goHome: 'Vào nhà', seeHome: 'Xem nhà đang bán', leaveHome: 'Ra ngoài', leaveHomeSub: 'Xuống phố', decorate: 'Trang trí nhà', decorateSub: 'Mua đồ, sắp xếp, cất đồ',
  through: 'Mở cửa', till: 'Lấy tiền trong quầy', tillSub: 'Quán vừa bán được', fitSub: 'Sắm cho quán, bán được nhiều hơn', stand: 'Đổi xe trưng bày', standSub: (n: string) => `Tới lượt ${n}`,
  buyHome: 'Mua căn nhà này', buyHomeSure: 'Mua thật nhé?', buyHomeSureSub: 'Bấm lần nữa để mua',
  openDealer: 'Xem xe', openDealerSub: 'Xe máy và xe hơi đang bán', openGarage: 'Vào xưởng xe', openGarageSub: 'Lấy xe, cất xe hoặc sơn màu mới', ride: { bike: 'Lên xe', car: 'Vào xe' }, leave: { bike: 'Xuống xe', car: 'Ra khỏi xe' }, reverse: 'Lùi', speedNow: 'Tốc độ',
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
  buy: (n: string, p: string) => `Nâng cấp ${n}, giá ${p}`, max: 'Cao nhất', now: 'Hiện tại', next: 'Mức sau',
  newTool: (t: string) => `Mức sau đổi sang ${t.toLowerCase()}`,
  areaOpen: 'Đang mở', areaCleared: 'Đã cắt xong', areaLocked: 'Mở ở cổng',
  mapAlt: 'Sơ đồ bốn khu vườn quanh sân sỏi',
  quality: 'Chất lượng hình', q: { auto: 'Tự động', low: 'Thấp', medium: 'Vừa', high: 'Cao', ultra: 'Rất cao' } as Record<QualityId | 'auto', string>,
  volume: 'Âm lượng', music: 'Nhạc nền', voice: 'Giọng nói', subs: 'Phụ đề', sensitivity: 'Tốc độ xoay nhìn', fov: 'Góc nhìn',
  autoCut: 'Tự động cắt', autoCutSub: 'Máy luôn chạy, không cần giữ nút', invertY: 'Đảo chiều nhìn lên xuống', on: 'Bật', off: 'Tắt',
  reset: 'Xóa và chơi lại từ đầu', resetAsk: 'Xóa hết tiền, nâng cấp và các khu đã mở? Không lấy lại được.', resetYes: 'Xóa hết', resetNo: 'Giữ lại',
  soldMsg: (u: string, m: string) => `Đã bán ${u} bó cỏ, được ${m}`,
  unlocked: (a: string) => `Đã mở ${a}`, unlockedSub: 'Cỏ ở đây cao hơn và bán được giá hơn.',
  cleared: (a: string) => `Cắt xong ${a}`, clearedSub: 'Tiền thưởng', deniedMoney: 'Chưa đủ tiền', deniedMax: 'Đã ở mức cao nhất',
  fatalGl: 'Trình duyệt này chưa mở được trò chơi 3D',
  fatalGlTips: ['Cập nhật trình duyệt lên bản mới nhất.', 'Trong cài đặt trình duyệt, bật tăng tốc phần cứng rồi mở lại.', 'Hoặc thử trên một máy khác.'],
  fatal: 'Trò chơi gặp lỗi', fatalTips: ['Tải lại trang để chơi tiếp. Phần đã lưu vẫn còn.', 'Nếu vẫn lỗi, đóng bớt các thẻ khác rồi thử lại.'],
  reload: 'Tải lại trang', detail: 'Chi tiết lỗi',
  cut: 'Cắt cỏ', use: 'Dùng', move: 'Cần di chuyển',
};
export type Strings = typeof vi;

const en: Strings = {
  title: 'Pollan World',
  hud: {
    play: 'Play', go: 'Continue', welcome: 'Bến Nắng, a small town by the sea', outside: n => `${n} parked outside`, pick: 'Choose', enter: 'Select',
    level: n => `Level ${n}`, levelTo: (n, pc) => `Level ${n}, ${pc}% of the way to the next`, post: 'Nắng parcel desk', stars: (n, all) => `${n} of ${all} found`,
    other: 'Switch goal', keys: 'All keys', walk: 'On foot', ride: 'Driving', out: 'Get off', show: 'Show task, money and level', again: 'Key hints', againDo: 'Show again',
    tap: 'Tap to switch goal', saveFor: n => `Buy a ${n}`, canBuy: n => `You can buy a ${n} now, visit the showroom`, use: 'Use, take, open', controls: 'Controls',
    fingers: [['Drag on the left', 'Walk, push far to run; steer when riding'], ['Drag on the right', 'Look around'], ['Hand', 'Use, take a parcel, open doors, get on'], ['Arrow up', 'Jump'], ['Pedals', 'Go and brake; hold the brake to reverse'], ['Tap the task', 'Switch goal'], ['Tap the map', 'See task, money and level']],
  },
  docTitle: 'Pollan World | Pollan Academy',
  loading: 'Building the town',
  goGarden: 'Mow the garden',
  settings: 'Settings', language: 'Language', site: 'Back to Pollan', back: 'Back', close: 'Close',
  pause: 'Paused', resume: 'Continue', pauseNote: 'The game saves by itself, so you can leave at any time.',
  money: 'Money', coins: 'đồng', bag: 'Grass bag', bagWorth: 'Worth', bagFull: 'Bag full, go and sell', bagFullShort: 'Bag full', bagNear: 'Nearly full',
  bagFullMsg: 'Your bag is full', bagFullSub: 'Take the grass to the buying stall, then carry on.',
  travel: 'Travel to', travelTo: { garden: 'Garden', town: 'Town', beach: 'Beach', pier: 'Pier', showroom: 'Showroom' },
  places: {
    lane: ['Country lane', 'From the gardens to town'], gateGreen: ['Town gate', 'Bến Nắng'], plaza: ['Town square', 'The fountain and the old tree'], lanternStreet: ['Lantern Street', 'Flowers, lanterns and tea'],
    courtyard: ['Old Well Courtyard', 'A quiet corner behind the street'], market: ['Market', 'Fruit, vegetables and fresh fish'], seafront: ['Seafront', 'Cafés facing the bay'], beach: ['Beach', 'Soft sand and basket boats'], pier: ['Pier', 'The bay from the thatched shelter'], palmRoad: ['Coconut Road', 'All the way round town'], showroom: ['Bến Nắng Showroom', 'Scooters, cars and a garage'],
  },
  todoRow: { parcel: 'Pick up a parcel', fish: 'Fish from the pier', door: 'Deliver the parcel', stars: 'Golden starfish', fare: 'Pick up a passenger', drop: 'Take them there' },
  taxi: { calls: 'Someone needs a ride!', callsSub: 'Ride to whoever is waving and stop at the kerb.', lost: 'Your passenger got off', lostSub: 'Stay on the bike until you arrive.', to: n => `Take them to ${n}`, off: n => `Dropped off at ${n}`, level: n => `Driver level ${n}` },
  first: { title: 'You have a Thống Nhất bicycle!', square: 'It is standing right here in the square.', yard: 'It is standing in the showroom yard.', garage: 'It is waiting in the garage.' },
  levels: { jobs: { parcel: 'Delivery', taxi: 'Taxi', fish: 'Fishing' }, up: (job, n) => `${job} is now level ${n}!`, sub: n => `It pays 2% more. You are level ${n}.`, you: n => `You are level ${n}`, need: (n, at) => `Takes level ${n}, you are level ${at}. Deliver, drive passengers and fish to level up.`, short: n => `Level ${n}` },
  deliverTo: n => `Deliver to ${n}`, payTip: (p, t) => `${p}, speed bonus ${t}`, homeNo: n => `house no. ${n}`,
  parcel: 'Take a parcel', parcelSub: 'Bring it to the door for your pay. Quicker means a bonus.',
  handOver: 'Hand over the parcel', cast: 'Cast the line', castSub: 'Wait for the float to dip, then pull fast', waiting: 'Waiting for a bite', waitingSub: 'Don’t pull yet. Watch the float.', bite: 'A bite! Pull!', biteSub: 'Quick, before it gets away',
  delivered: n => `Delivered to ${n}`, deliveredTip: 'That was quick! Bonus included.', deliveredSub: 'Go back to the parcel desk for the next one.',
  caught: (n, kg) => `${n}, ${kg} kg`, newFish: (n, all) => `New kind! ${n} of ${all} found.`, again: 'One more in the basket.', record: 'Your heaviest one so far!', legend: 'The whole harbour will talk about this!', junk: 'Not a fish, but the sea is cleaner now.',
  soon: 'Too soon', soonSub: 'Wait until the float goes under.', late: 'It got away', lateSub: 'Pull as soon as the float dips.',
  star: (n, all) => `Golden starfish ${n}/${all}`, starSub: 'More are hidden around the town and the beach.', starAll: 'You found every one!',
  fish: { scad: 'Scad', sardine: 'Sardine', mullet: 'Mullet', crab: 'Crab', squid: 'Squid', snapper: 'Red snapper', mackerel: 'Mackerel', grouper: 'Grouper', tuna: 'Tuna', rabbitfish: 'Rabbitfish', pomfret: 'Pomfret', puffer: 'Pufferfish', cobia: 'Cobia', barracuda: 'Barracuda', sailfish: 'Sailfish', sunfish: 'Ocean sunfish', oarfish: 'Oarfish', sandal: 'An old sandal' },
  yard: 'Gravel yard', yardSub: 'Buying stall and shop', mown: 'Mown', regrowing: 'Finished',
  areas: { garden: 'Cottage garden', orchard: 'Apple orchard', pond: 'Pond meadow', estate: 'Old estate' },
  tools: { trimmer: 'Hand trimmer', mower: 'Push mower', pro: 'Large mower' },
  sell: 'Sell grass', sellSub: n => `${n} bundles in the bag`, sellEmpty: 'Buying stall', sellEmptySub: 'Your bag is empty. Mow some grass, then come back.',
  openShop: 'Open the shop', openShopSub: 'Upgrade your mower and bag',
  gate: a => `Open gate: ${a}`, gateYes: 'You have enough money', missing: n => `${n} more needed`,
  regrow: a => `Let the grass grow back: ${a}`, regrowSub: 'This area is finished. New grass means more to mow.',
  regrowMore: pc => `The new grass is lusher and sells for ${pc}% more.`,
  tap: 'Tap',
  hint: { move: 'Walk', look: 'Look', cut: 'Mow', sprint: 'Walk faster', jump: 'Jump', view: 'Change view', emote: 'Gestures', closet: 'Wardrobe', book: 'Notebook', stop: 'Pause' },
  emotes: { wave: 'Wave', bow: 'Bow', cheer: 'Cheer', dance: 'Dance', think: 'Think', phone: 'Check phone' },
  pet: { cat: 'Pet the cat', dog: 'Pat the dog', sub: 'Gently does it' },
  bench: { sit: 'Sit down', sitSub: 'Rest and watch the town', sitHome: 'Put your feet up for a while', rise: 'Stand up', riseSub: 'Or just walk away' },
  closet: { title: 'Wardrobe', kinds: 'Kind of clothing', drag: 'Drag to turn around', body: 'Body', skin: 'Skin', colour: 'Colour', trim: 'Second colour', wearing: 'Wearing', yours: 'Yours', free: 'Free', buy: 'Buy', earn: 'A few more jobs will do it.', hint: 'Pick something to try it on.', trying: n => `Trying on: ${n}.`, bought: n => `${n}: all yours. It suits you!` },
  book: {
    title: 'Bến Nắng notebook', stamps: 'Stamps', pages: 'Pages', page: { today: 'Today', fish: 'Fish', vehicles: 'Vehicles', clothes: 'Clothes', feats: 'Feats' }, open: n => (n ? `Open the notebook, rewards waiting: ${n}` : 'Open the notebook'),
    day: 'Small jobs today', week: 'Big job this week', rest: 'The date on this device has changed. New jobs come tomorrow.', restWeek: 'A new big job comes next week.', take: 'Collect', got: 'Collected', yours: 'Yours', due: 'Kept for you', dueSub: 'From jobs you finished on an earlier day.',
    taken: (c, n) => `Collected ${c} and ${n} ${n === 1 ? 'stamp' : 'stamps'}.`, hint: 'A new day brings new jobs. Rewards you leave here are kept for you.', fishHint: 'Pull one up and its page fills in. The odds on a page are the real odds.', stampHint: 'Stamps come from daily jobs and from these pages. They buy colours no shop sells.',
    streak: n => (n ? `${n} ${n === 1 ? 'day' : 'days'} running` : 'Start again today'), streakSub: p => `Small jobs pay ${p}% more now. A day off only takes one step back.`,
    task: { parcel: n => `Deliver ${n} parcels`, quick: n => `Deliver ${n} parcels quickly`, tips: n => `Earn ${n} in tips`, fare: n => `Drive ${n} taxi passengers`, smiles: n => `Get ${n} stars from passengers`, fish: n => `Catch ${n} fish`, kilo: n => `Catch ${n} kg in all`, big: n => `Catch ${n} of 1 kg or more`, scad: n => `Catch ${n} scad`, sardine: n => `Catch ${n} sardines`, mullet: n => `Catch ${n} mullet`, crab: n => `Catch crabs: ${n}`, squid: n => `Catch squid: ${n}`, walk: n => `Walk ${n} m`, ride: n => `Ride ${n} m`, greet: n => `Greet ${n} townspeople`, rest: n => `Sit on a bench for ${n} seconds`, star: n => `Find golden starfish: ${n}` },
    how: { quick: 'Arrive with over half of the bonus left', tips: 'From parcels and taxi passengers', greet: 'Wave, bow or dance near them', smiles: 'Ride smoothly and on time' },
    done: 'Small job done!', doneWeek: 'Big job of the week done!', doneSub: what => `${what}. The reward waits in your notebook.`,
    found: { fish: (n, all) => `${n} of ${all} kinds found`, vehicles: (n, all) => `${n} of ${all} vehicles owned`, clothes: (n, all) => `${n} of ${all} pieces owned` },
    feat: { runs: n => `Deliver ${n} parcels`, quick: n => `Deliver ${n} parcels quickly`, fares: n => `Drive ${n} passengers`, perfect: n => `Get 5 stars on ${n} rides`, level: n => `Reach level ${n}`, fish: n => `Catch ${n} fish`, kilo: n => `Catch ${n} kg of fish in all`, heavy: n => `Land one of ${n} kg or more`, legend: n => (n === '1' ? 'Meet a legendary fish' : `Meet all ${n} legendary fish`), star: n => `Find ${n} golden starfish`, walk: n => `Walk ${n} km`, greet: n => `Greet townspeople ${n} times`, rest: n => `Sit on a bench for ${n} minutes`, small: n => `Finish ${n} small jobs from the notebook`, week: n => `Finish ${n} big jobs of the week`, ride: n => `Ride ${n} km`, bikes: n => `Own ${n} motorbikes`, car: () => 'Own your first car', sport: () => 'Own a supercar', paint: n => `Own ${n} paints bought with stamps`, home: n => (n === '1' ? 'Own a home' : `Own ${n} homes`), placed: n => `Have ${n} things standing at home at once`, pieces: n => `Own ${n} different pieces of furniture` },
    titles: { post: 'Everyone’s courier', driver: 'Favourite driver', legend: 'Legend of Bến Nắng', sea: 'Friend of the sea', tale: 'Teller of sea tales', stars: 'Star gatherer', friend: 'Known at every door', road: 'Driver of Pollan World', house: 'Proud homemaker' },
    kinds: { work: 'Work', sea: 'Sea', town: 'Town', vehicles: 'Vehicles', home: 'Home' }, featsHint: 'These count over your whole game and never run out. They give stamps and a few titles.', gives: n => `Title: ${n}`, goBy: 'Your title', noTitle: 'None', all: n => `Collect all ${n} rewards`, featDone: 'New achievement!', takenStamps: n => `Collected ${n} ${n === 1 ? 'stamp' : 'stamps'}.`, featsFound: (n, all) => `${n} of ${all} achievements done`,
    unknown: 'Not met yet', tier: ['Common', 'Now and then', 'Rare', 'Very rare', 'Legendary'], junk: 'Washed up', best: kg => `heaviest ${kg} kg`, odds: n => `About 1 in ${n} pulls`,
    paints: 'Paints for stamps', dyes: 'Clothes colours for stamps', swapped: 'The new colour is on. It looks great!', short: n => `${n} more stamps needed. No hurry, this colour stays here.`, needCar: n => `You need the ${n} first.`, needItem: n => `You need this first: ${n}.`,
  },
  keys: { mouse: 'Mouse', drag: 'Drag mouse', hold: 'Hold left mouse', or: 'or' },
  touchMove: 'Drag to walk, push far to run', touchLook: 'Drag here to look',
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
  closetSub: 'Change your clothes', decor: { title: 'Decorate', kinds: 'Kind of furniture', kind: { living: 'Living, sleeping', kitchen: 'Kitchen', altar: 'Altar, Tết', decor: 'Decor' }, stage: 'The room from above. Arrow keys move, R turns, Delete stores.', hint: 'Tap a piece to move it, drag the floor to turn the room', empty: 'The room is still empty. Pick the first piece!', left: 'Turn left', right: 'Turn right', store: 'Put in store', stored: n => `Stored: ${n}. Put it back whenever you like.`, inStore: n => `In store: ${n}`, have: n => `Have ${n}`, buy: 'Buy', put: 'Put in the room', placed: 'It is in the room. Drag it where you like it.', bought: n => `Bought: ${n}. Drag it where you like it.`, noRoom: 'There is no room for this one, so it is in the store.', full: 'The room is full, so this one is in the store.',
    about: { floor: 'Stands on the floor and turns eight ways.', rug: 'Lies on the floor; other things can stand on it.', wall: 'Hangs on a wall, clear of doors and windows.', counter: 'Stands on the counter beside the sink.', ceiling: 'Hangs from the ceiling, clear of the lamp.', table: 'Stands on a table or a low cabinet.', tile: 'Covers the whole floor. Change it back whenever you like.' }, no: { out: 'That is outside the room.', door: 'Keep the doorway clear.', taken: 'Something is already there.', table: 'This has to stand on a table.' }, noTable: 'It is in the store. It needs a table with some room on it.', lay: 'Lay these tiles', lift: 'Back to the old floor', laid: 'On this floor', yours: 'Bought' },
  yourHome: 'Your home', forSale: 'For sale', goHome: 'Go in', seeHome: 'See this home for sale', leaveHome: 'Go out', leaveHomeSub: 'Down to the street', decorate: 'Decorate', decorateSub: 'Buy, arrange and store furniture',
  through: 'Through the door', till: 'Empty the till', tillSub: 'What the café has earned', fitSub: 'For the café, and it earns more', stand: 'Show another vehicle', standSub: n => `Next: ${n}`,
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
  buy: (n, p) => `Upgrade ${n} for ${p}`, max: 'Top level', now: 'Now', next: 'Next',
  newTool: t => `Next level brings the ${t.toLowerCase()}`,
  areaOpen: 'Open', areaCleared: 'Finished', areaLocked: 'Open it at the gate',
  mapAlt: 'Map of the four gardens around the gravel yard',
  quality: 'Picture quality', q: { auto: 'Auto', low: 'Low', medium: 'Medium', high: 'High', ultra: 'Ultra' },
  volume: 'Volume', music: 'Music', voice: 'Voices', subs: 'Subtitles', sensitivity: 'Look speed', fov: 'Field of view',
  autoCut: 'Mow automatically', autoCutSub: 'The mower keeps running, no button to hold', invertY: 'Invert up and down', on: 'On', off: 'Off',
  reset: 'Delete and start again', resetAsk: 'Delete all money, upgrades and open areas? This cannot be undone.', resetYes: 'Delete everything', resetNo: 'Keep it',
  soldMsg: (u, m) => `Sold ${u} bundles for ${m}`,
  unlocked: a => `${a} is open`, unlockedSub: 'The grass here is taller and sells for more.',
  cleared: a => `${a} finished`, clearedSub: 'Bonus', deniedMoney: 'Not enough money', deniedMax: 'Already at the top level',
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
/** One unit of money in the rules and in saves is worth 500 đồng, the smallest step anybody pays with. Only what is written on the screen is in đồng. */
export const DONG = 500;
/** "56.700.000 ₫", or "₫56,700,000" in English. */
export const vnd = (l: Lang, v: number) => (l === 'vi' ? `${num(l, Math.round(v) * DONG)}\u00a0₫` : `₫${num(l, Math.round(v) * DONG)}`);
/** The same for narrow places: from a million up as "56,7 triệu", "1,1 tỷ" or "₫56.7M", "₫1.1B". */
export const vndShort = (l: Lang, v: number) => { const d = Math.round(v) * DONG; if (d < 1e6) return vnd(l, v); const big = d >= 1e9, n = num(l, Math.round((d / (big ? 1e9 : 1e6)) * 100) / 100); return l === 'vi' ? `${n}\u00a0${big ? 'tỷ' : 'triệu'}` : `₫${n}${big ? 'B' : 'M'}`; };
/** What a mission asks for: money for tips, a plain count for the rest. */
export const goalText = (l: Lang, id: Count, v: number) => (id === 'tips' ? vnd(l, v) : num(l, v));
