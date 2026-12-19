/* Pollan word farm. Walk the Pollan penguin around a farm (joystick, arrow keys or WASD). Buy seeds at the
   seed shop; every seed you sow teaches one new English word from that area (Khu 1 · A1–A2 up to Khu 5 · C2).
   Crops grow in game time (1 game hour = 1 real minute), cook them into dishes at the restaurant, raise animals,
   and review learnt words when they are due (1, 3, 7, 14… days); correct answers make crops grow faster.
   The notice board has the leaderboard and how to play. Progress is saved to the logged-in account
   (one character per account, renamed in Settings; accounts made before 2026-12-11 may still have 2). The world art is in farm-art.js, the word list in words.js. */
(function () {
  'use strict';

  var SB_URL = 'https://tdnhmpcyfnhgbnfgengk.supabase.co';
  var SB_KEY = 'sb_publishable__AwIQp-2I9ihm8pLJ3Lakg_e8Yplq0x'; // public key: the database rules decide what it can see
  var doc = document, A = window.FarmArt;
  function $(id) { return doc.getElementById(id); }

  /* ---------- language ---------- */
  var lang = 'vi';   // Vietnamese or English: ?lang= first, then the choice saved for the whole site
  try { var q0 = new URLSearchParams(location.search).get('lang'); var s0 = localStorage.getItem('pollan-lang'); lang = (q0 === 'en' || q0 === 'vi') ? q0 : (s0 === 'en' ? 'en' : 'vi'); } catch (e) {}
  var VI = {
    mapLabel: 'Bản đồ nông trại. Dùng cần điều khiển, phím mũi tên hoặc WASD để đi, phím E hoặc nút lớn để làm việc.',
    loading: 'Đang tải nông trại…', mkLoading: 'Đang tải kệ hàng…', loadingP: 'Đang tải… {n}%', coins: 'xu', words: 'từ đã học', streak: 'ngày liên tiếp', day: 'Ngày {d} · {t}',
    gateT: 'Nông trại từ vựng Pollan', gateD: 'Trồng cây, nuôi thú, mở khóa từ mới từ A1 đến C2 và ôn lại đúng lúc để nhớ lâu hơn.',
    gateNote: 'Đăng nhập bằng tài khoản phụ huynh (số điện thoại đã đăng ký với trung tâm). Mỗi tài khoản có 1 nhân vật.', gateBtn: 'Đăng nhập để chơi',
    waitT: 'Tài khoản đang chờ duyệt', waitD: 'Trung tâm sẽ duyệt tài khoản của bạn sớm. Sau khi được duyệt, bạn có thể vào nông trại.',
    errT: 'Chưa tải được nông trại', errD: 'Kiểm tra kết nối mạng rồi thử lại.', retry: 'Thử lại',
    whoT: 'Đặt tên nhân vật', whoFirst: 'Mỗi tài khoản chỉ có 1 nhân vật. Bạn có thể đổi tên sau trong Cài đặt.', pickT: 'Chọn nhân vật', whoD: 'Chọn nhân vật để chơi. Mỗi nhân vật có nông trại riêng.', addC: 'Thêm nhân vật', addNote: 'Bạn có thể thêm 1 nhân vật nữa:', switchC: 'Đổi nhân vật',
    namePh: 'Tên nhân vật', add: 'Bắt đầu chơi', nameL: 'Tên nhân vật', rename: 'Lưu tên', renamed: 'Đã đổi tên thành {name}', nameBad: 'Tên dài từ 1 đến 30 ký tự.',
    full: 'Mỗi tài khoản chỉ có 1 nhân vật.', bFull: 'Toàn màn hình', bFullL: 'Toàn màn hình', bFullOff: 'Thoát', bFullOffL: 'Thoát toàn màn hình',
    saveErr: 'Chưa lưu được, đang thử lại…', langAria: 'Đổi ngôn ngữ giao diện',
    bBook: 'Sổ từ', bBoard: 'Xếp hạng', bHomeS: 'Nhà', setAcct: 'Tài khoản', setHomePage: 'Về trang chủ', homeDay: 'Trời còn sáng, ra vườn chơi nhé! Tối về nhà ngủ để sang ngày mới.', instB: 'Cài đặt game', instL: 'Cài game vào máy để chơi toàn màn hình', iosTip: 'Bấm nút Chia sẻ → Thêm vào MH chính để chơi toàn màn hình', dirShow: 'Chỉ đường', lockedL: 'Đang khóa', bBag: 'Túi đồ', bMap: 'Bản đồ', bReview: 'Ôn tập', bReviewL: 'Ôn tập hôm nay', bSet: 'Cài đặt', keysT: 'Hướng dẫn điều khiển', keysWalk: 'để đi', keysAct: 'để làm', keysSlots: 'nút nhanh', keysMap: 'bản đồ', keysOr: 'hoặc', tipKey: 'Phím {n}',
    hintTouch: 'Đi tới gần một nơi để làm việc', hintKeys: 'Phím mũi tên hoặc WASD để đi · E để làm',
    aSign: 'Sổ từ vựng', aLocked: 'Khu đang khóa', aBuyPlot: 'Mua ô đất', aPlant: 'Gieo hạt', aGrowing: '{crop} đang lớn', aLeft: 'còn {t}',
    aHarvest: 'Thu hoạch', aShop: 'Shop Hạt Giống', aBarn: 'Chuồng trại', aBoard: 'Bảng Tin', aRest: 'Nhà Bếp', aHouse: 'Nhà của bạn', aTalk: 'Nói chuyện', aCollect: 'Thu {p}', aVisiting: 'Đang thăm',
    noCoins: 'Chưa đủ xu. Trả lời đúng và thu hoạch để kiếm thêm xu nhé!', noSeeds: 'Túi chưa có hạt giống. Hạt giống chỉ bán ở Shop Hạt Giống, hãy đi tới đó nhé.', noSeedsT: 'Hết hạt giống',
    bought: 'Đã mua {what}', planted: 'Đã gieo {crop}', harvested: 'Thu hoạch {crop}: +{k} vào túi. Mang ra Shop Hạt Giống bán nhé.', penFull: 'Chuồng đã đầy (tối đa 8 con).',
    unlocked: 'Đã mở khóa Khu {n}!', visitOnly: 'Đây là nông trại của bạn khác, bạn chỉ xem thôi nhé.', notReady: '{a} sẽ có {p} sau {t}.',
    zone: 'Khu {n}', bookT: 'Khu {n}', learned: '{n}/{t} từ đã học', reviewDue: 'Ôn từ đến hạn ({n})', noDue: 'Chưa có từ nào đến hạn ôn trong khu này.',
    practise: 'Luyện', showWords: 'Xem từ', hideWords: 'Ẩn từ', due: '{n} đến hạn', sowToLearn: 'Gieo hạt ở khu này để học từ mới',
    tagNew: 'Mới', tagDue: 'Đến hạn', tagGrow: 'Đang nhớ', tagDone: 'Đã thuộc',
    lockT: 'Khu {n} đang khóa', lockD: 'Để mở khu này: học ít nhất {need} từ ở Khu {prev}, học xong ngữ pháp ở Nông trại Ngữ pháp, qua bài kiểm tra nhỏ ở bảng gỗ Khu {prev}, rồi làm bài kiểm tra ở Trường Học. Bạn đã học {have}/{need} từ.',
    shopT: 'Shop Hạt Giống', shopNote: 'Mua hạt bỏ vào túi rồi gieo vào ô đất trống. Hạt rẻ lớn nhanh, hạt đắt lời nhiều. Bán nông sản cũng ở đây.', profit: 'lời +{n}', price: 'giá {n}', buy: 'Mua',
    lockedCrop: 'Mở khi mở khóa Khu {n}',
    barnT: 'Chuồng trại', barnNote: 'Thú nuôi cho sản phẩm sau mỗi khoảng thời gian. Đi tới con vật trong chuồng để thu.', owned: 'Đang nuôi {n}/8', every: 'mỗi {t}', gives: '{p} +{n} xu',
    bagT: 'Túi đồ', bagSeeds: 'Hạt giống', bagCrops: 'Nông sản', bagDishes: 'Món ăn đã nấu', bagEmpty: 'Chưa có gì.', goShop: 'Đến Shop Hạt Giống', goRest: 'Đến Nhà Bếp',
    sowT: 'Gieo hạt', sowNote: 'Chọn hạt để gieo. Mỗi lần gieo, bạn học 1 từ mới và trả lời đúng 1 câu kiểm tra nhanh.', plantBtn: 'Gieo', have: 'có {n}', sdHave: 'Hạt trong túi', sdTime: 'Thời gian trồng', sdSell: 'Giá bán', sdCost: 'Giá hạt', sdProfit: 'Tiền lời', xuN: '{n} xu',
    newWordT: '+1 Từ mới', plantNow: 'Trồng cây', allLearned: 'Bạn đã học hết từ ở khu này. Cây vẫn lớn bình thường!', plusWord: '+1 từ',
    restT: 'Nhà Bếp', restNote: 'Nấu nông sản thành món ăn. Mang món đã nấu ra Quầy Đồ Ăn ngay bên cạnh để bán, được nhiều xu hơn bán nông sản.', basketT: 'Giỏ nông sản', basketEmpty: 'Giỏ đang trống. Thu hoạch cây để có nông sản.',
    readyT: 'Món đã nấu', menuT: 'Thực đơn', cook: 'Nấu', sellN: 'Bán {n}', cooked: 'Đã nấu {dish}', sold: 'Đã bán {n} {dish}: +{c} xu', dishLocked: 'Mở ở Khu {n}',
    boardT: 'Bảng Tin', labelChess: 'Góc Cờ Vua', labelMusic: 'Góc Âm Nhạc', aMusic: 'Nghe nhạc', subMusic: 'Góc Âm Nhạc', musicSoon: 'Góc Âm Nhạc sắp mở!', aChess: 'Chơi cờ vua', subChess: 'Góc Cờ Vua', chessSoon: 'Góc Cờ Vua sắp mở!', tabRank: 'Xếp hạng', tabHow: 'Cách chơi', tabBans: 'Đã chặn', labelPets: 'Tiệm Thú Cưng', labelSchool: 'Trường Học', labelLibrary: 'Thư Viện', labelPost: 'Bưu Điện', labelQuest: 'Bảng Nhiệm Vụ', labelStage: 'Sân Khấu', labelPhoto: 'Góc Chụp Ảnh', labelFish: 'Chỗ Câu Cá', labelBridge: 'Sắp mở', labelBros: 'Bois Café', aBros: 'Bois Café', subBros: 'Chỉ dành cho hội anh em', brosNo: '{@coffee} Bois Café là quán riêng của Phúc và Phong. Chỉ hội anh em mới được vào!', aPets: 'Tiệm Thú Cưng', aSchool: 'Trường Học', aLibrary: 'Thư Viện', aPost: 'Bưu Điện', aQuest: 'Bảng Nhiệm Vụ', aStage: 'Sân Khấu', aPhoto: 'Chụp ảnh', aFish: 'Câu cá', aBridge: 'Cầu sắp mở', subPets: 'Thú cưng đi theo bạn', subSchool: 'Bài kiểm tra lên khu', schFor: 'Mở Khu {n}', schNeed: 'Để mở Khu {n}, bạn cần:', schWords: 'Học {need} từ ở Khu {prev} ({have}/{need})', schGram: 'Học xong các bài ngữ pháp ở Nông trại Ngữ pháp ({d}/{t})', schMore: '… và {n} bài nữa', schTest: 'Qua bài kiểm tra ở đây: {n} câu từ vựng và ngữ pháp, cần đúng {p} câu (80%)', schGo: 'Làm bài kiểm tra', schNotYet: 'Xong các bước trên rồi quay lại nhé', schQuiz: 'Qua bài kiểm tra nhỏ ở bảng gỗ Khu {prev}', quizT: 'Bài kiểm tra nhỏ Khu {n}', quizH: 'Lên Khu {n}', quizStep: 'Làm bài kiểm tra nhỏ ở đây: {n} câu từ vựng, đúng {p} câu trở lên', quizGo: 'Làm bài kiểm tra nhỏ', quizNotYet: 'Học đủ từ và ngữ pháp trước đã', quizDoneN: 'Bạn đã qua bài kiểm tra nhỏ! Đến Trường Học làm bài kiểm tra để mở Khu {n}.', quizPassT: 'Đạt {r}/{t}! Qua bài kiểm tra nhỏ', quizPassD: 'Giờ đến Trường Học làm bài kiểm tra để mở Khu {n} nhé.', quizFailT: 'Được {r}/{t}', quizFailD: 'Cần đúng ít nhất {p} câu. Ôn lại từ rồi thử lại nhé.', qQuiz: 'Làm bài kiểm tra nhỏ ở bảng gỗ Khu {n}', schLessons: 'Xem bài học ngữ pháp', schAll: 'Bạn đã mở hết các khu! {@party}', askGramT: 'Chọn từ đúng cho chỗ trống · {t}', qGate: 'Học ngữ pháp ở Nông trại Ngữ pháp để mở Khu {n} ({d}/{t})', grGateH: '{@star} Cần học để mở Khu {n}', subLibrary: 'Sổ từ và ôn tập', subLibDue: '{n} từ cần ôn', subPost: 'Thư của bạn', subPostNew: '{n} thư mới', subQuest: 'Nhiệm vụ hôm nay', subQuestDone: '{n} phần thưởng chờ nhận', subStage: 'Thử thách cả trường', subPhoto: 'Lưu một tấm ảnh', subFish: 'Trả lời đúng để câu cá', bridgeSoon: 'Sắp mở! Vùng đất mới bên kia sông đang được xây.', petT: 'Tiệm Thú Cưng', petNote: 'Mua một bạn thú cưng đi theo bạn khắp nông trại. Tên mỗi con là một từ tiếng Anh.', petBuy: 'Mua · {n} xu', petWalk: 'Đi cùng', petWalking: 'Đang đi cùng', petPerkNote: 'Mỗi bạn thú cưng giúp một chút, nhưng chỉ khi đang đi cùng bạn.', petDug: '{@bone} Chó đào thêm được! +{k} {crop}', pp_water: 'Tưới cây được thêm +1 xu', pp_dig: 'Thu hoạch: đôi khi đào thêm 1 nông sản', pp_grow: 'Cây lớn nhanh hơn 5%', pp_sell: 'Bán ở Shop Hạt Giống: +5% xu', pp_fish: 'Câu cá thêm 3 lần mỗi ngày', pp_slow: 'Cây héo chậm hơn 25%', petHome: 'Để ở nhà', petBuyQ: 'Mua {name} với {n} xu?', petQuizQ: '“{name}” nghĩa là gì?', petGot: '{name} sẽ đi theo bạn!', petNeed: 'Bạn còn thiếu {n} xu.', libT: 'Thư Viện', libNote: 'Thư viện giữ sổ từ của bạn. Ôn đúng lúc để nhớ lâu.', libLearned: 'Từ đã học', libDue: 'Cần ôn hôm nay', libBook: '{@book} Mở Sổ từ', libReview: 'Ôn {n} từ', libNoDue: 'Hôm nay không có từ nào cần ôn. Giỏi lắm!', libGram: '{@school} Ngữ pháp ở Trường Học', postT: 'Bưu Điện', postNote: 'Thư từ Chợ Phiên, phần thưởng nhiệm vụ và lời nhắn của thầy cô.', postEmpty: 'Chưa có thư nào.', postFrom: 'Thư của {name}', postQuest: 'Nhiệm vụ', postMarket: 'Chợ Phiên', postNewMail: '{@mail} Bạn có thư mới ở Bưu Điện!', mailSend: 'Gửi lời nhắn', mailT: 'Gửi lời nhắn cho {name}', mailPh: 'Viết lời khen hoặc lời nhắn (tối đa 200 chữ)', mailGo: 'Gửi', mailSent: 'Đã gửi lời nhắn cho {name}.', mailErr: 'Chưa gửi được, thử lại sau nhé.', qT: 'Bảng Nhiệm Vụ', qNote: 'Mỗi ngày có 3 nhiệm vụ mới bằng tiếng Anh. Bấm “Dịch” nếu cần.', qTrans: 'Dịch', qHide: 'Ẩn dịch', qClaim: 'Nhận {c} xu', qGot: 'Đã nhận ✓', qReward: '+{c} xu · +{x} XP', qDoneToast: 'Xong nhiệm vụ! Đến Bảng Nhiệm Vụ để nhận thưởng.', qMail: 'Nhiệm vụ “{q}”: +{c} xu', qNew: 'Nhiệm vụ mới mỗi ngày lúc 0 giờ.', stT: 'Sân Khấu', stWeek: 'Thử thách tuần này', stGoal: 'Cả trường cùng học {g} từ mới trong tuần!', stNow: '{w}/{g} từ · {p} bạn đã góp sức', stMine: 'Bạn đã học {n} từ mới tuần này.', stDone: 'Cả trường đã đạt mục tiêu tuần! {@party}', stEvent: 'Sự kiện theo mùa', evXmas: 'Giáng sinh: tuyết rơi trên nông trại, cây thông lớn ở quảng trường và cổng chụp ảnh Giáng sinh.', evTet: 'Tết: hoa mai, hoa đào, đèn lồng đỏ và cổng chụp ảnh Tết.', evMid: 'Trung thu: đèn lồng khắp nông trại.', evHallo: 'Halloween: bí ngô và lá rơi.', evNone: 'Chưa có sự kiện. Sự kiện tiếp theo: Giáng sinh (tháng 12) và Tết.', stLoading: 'Đang tải…', phT: 'Góc Chụp Ảnh', phNote: 'Đứng trước cổng hoa rồi bấm Chụp ảnh. Ảnh sẽ được lưu vào máy của bạn.', phShot: '{@camera} Chụp ảnh', phSaved: 'Đã lưu ảnh!', phErr: 'Chưa lưu được ảnh trên máy này.', fiT: 'Câu cá', fiNote: 'Trả lời đúng để câu được cá. Mỗi ngày câu tối đa {n} con.', fiListen: 'Nghe và chọn từ đúng', fiSpell: 'Chọn cách viết đúng của “{vi}”', fiCaught: 'Câu được 1 {fish}!', fiMiss: 'Cá chạy mất rồi! Từ đúng là “{w}”.', fiAgain: 'Câu tiếp', fiFull: 'Hôm nay bạn đã câu đủ {n} con. Mai quay lại nhé!', fiWait: 'Chờ {t} rồi câu tiếp nhé.', fiNeed: 'Học vài từ trước rồi hãy câu cá nhé!', fiLeft: 'Còn {n} lượt hôm nay', fishCook: 'Cá', bagFish: 'Cá', labelMarket: 'Chợ Phiên', mkBackB: 'Quay lại Chợ Phiên', aMarket: 'Chợ Phiên', mkSub: 'Mua bán với các bạn', mkNewSub: '{n} món mới', mkAll: 'Tất cả', mkCrops: 'Nông sản', mkDishes: 'Món ăn', mkGoods: 'Sản phẩm từ con vật', mkNote: 'Một kệ chung cho cả trường: món mới nhất ở trên. Mỗi bạn bày bán tối đa 2 món cùng lúc, mỗi món ở trên kệ 24 giờ.', mkMine: 'Bạn đang bán {n}/2', mkSell: 'Bán hàng', mkFull: 'Bạn đã bày đủ 2 món. Gỡ bớt một món hoặc chờ bán xong nhé.', mkEmpty: 'Kệ đang trống. Hãy là người bán đầu tiên!', mkEmptyCat: 'Chưa có món nào loại này.', mkMineTag: 'Của bạn', mkBuy: 'Mua', mkTake: 'Gỡ xuống', mkStaffTake: 'Gỡ', mkBy: 'của {name}', mkLeft: 'còn {t}', mkBuyT: 'Mua hàng', mkBuyQ: 'Mua {n} {item} của {who} với {c} xu?', mkNeed: 'Bạn còn thiếu {n} xu.', mkGone: 'Đã có người mua rồi.', mkOwn: 'Bạn không mua được món của chính mình.', mkErr: 'Chợ đang bận, thử lại sau nhé.', mkOffline: 'Chợ Phiên cần mạng để mở.', mkBought: 'Đã mua {n} {item}: −{c} xu. Hàng đã vào túi.', mkQuizT: 'Câu hỏi nhanh', mkQuizQ: '“{name}” nghĩa là gì?', mkQuizNo: 'Chưa đúng. {name} nghĩa là “{vi}”.', mkQuizAgain: 'Thử lại', mkQuizGo: 'Vẫn mua', mkSellT: 'Bán hàng', mkPick: 'Chọn món trong túi để bán (hạt giống không bán được ở chợ):', mkNothing: 'Túi chưa có nông sản, món ăn hay sản phẩm nào để bán.', mkHave: 'Có {n}', mkQty: 'Số lượng', mkPrice: 'Giá mỗi cái', mkRange: 'Từ {a} đến {b} xu', mkSuggest: 'Giá gợi ý: {n} xu', mkUseSug: 'Dùng giá gợi ý', mkTotal: 'Tổng: {c} xu', mkPost: 'Bày lên kệ', mkListed: 'Đã bày {n} {item} lên kệ Chợ Phiên.', mkNotEnough: 'Trong túi không đủ món này.', mkBadPrice: 'Giá không hợp lệ.', mkBack: 'Đã gỡ xuống: {n} {item} về lại túi.', mkStaffDone: 'Đã gỡ món này. Hàng sẽ về túi người bán.', mkSoldMsg: '{who} đã mua {n} {item} của bạn: +{c} xu', mkExpMsg: 'Sau 24 giờ chưa ai mua {n} {item}: hàng đã về lại túi.', mkRemMsg: 'Thầy cô đã gỡ {n} {item} khỏi Chợ Phiên: hàng đã về lại túi.', mkMailT: '{@mail} Tin từ Chợ Phiên', bagGoods: 'Sản phẩm từ con vật', animalGot: 'Đúng rồi! +1 {p} vào túi', sellGoodsT: 'Bán sản phẩm từ con vật', labelCostume: 'Tiệm Trang Phục', skSub: 'Mua và mặc trang phục', aCostume: 'Tiệm Trang Phục', skWardT: 'Tủ đồ', skNote: 'Mua trang phục bằng xu kiếm được khi bán nông sản. Mua lần lượt từng bộ. Chỉ bộ đang mặc mới có sức mạnh.', skWardNote: 'Đổi trang phục miễn phí, bất cứ lúc nào. Tên mỗi bộ là một nghề bằng tiếng Anh.', skGoShop: 'Đến Tiệm Trang Phục', skWear: 'Mặc', skWearing: 'Đang mặc', skBuy: 'Mua', skFirst: 'Mua {name} trước', skBuyT: 'Mua trang phục', skBuyQ: 'Mua trang phục {name} với {n} xu?', skNeed: 'Bạn còn thiếu {n} xu. Bán nông sản để có thêm xu nhé.', skQuizT: 'Câu hỏi nhanh', skQuizQ: '{name} nghĩa là gì?', skQuizNo: 'Chưa đúng. {name} nghĩa là “{vi}”. Thử lại nhé!', skGotT: 'Trang phục mới!', skGot: 'Bạn đã mua và đang mặc {name} ({vi})!', skPlay: 'Chơi tiếp', skBackShop: 'Xem tiệm', skWorn: 'Đang mặc: {name}', pkT: 'Sức mạnh trang phục', pkNow: 'Bạn đang mặc {name} ({vi}).', pkNote: 'Chỉ trang phục đang mặc mới có sức mạnh (không cộng dồn). Sức mạnh không bao giờ bỏ qua hay trả lời thay câu hỏi tiếng Anh.', pkAria: 'Sức mạnh trang phục: {p}', pkHintB: 'Gợi ý: chữ cái đầu (1 lần/ngày)', pkGift: '{@dragon} Rồng vàng tặng bạn 1 hạt {crop} hôm nay!', pkHintLeft: 'Gợi ý hôm nay: còn 1', pkHintUsed: 'Gợi ý hôm nay: đã dùng (mai có lại)', pk_none: 'Không có (trang phục ban đầu)', pk_grow2: 'Củ cải và lúa mì lớn nhanh hơn 10%', pk_dish: 'Món ăn bán ở quầy được thêm 10% xu', pk_seedOff: 'Hạt giống ở Shop Hạt Giống rẻ hơn 10%', pk_wilt: 'Cây chịu khát thêm 1 ngày trong game trước khi héo', pk_walk: 'Đi bộ quanh nông trại nhanh hơn 20%', pk_retry: 'Trả lời sai khi thu hoạch: chỉ chờ 30 giây (thay vì 1 phút)', pk_hint: 'Mỗi ngày 1 gợi ý miễn phí (hiện chữ cái đầu của đáp án)', pk_growAll: 'Mọi cây lớn nhanh hơn 10%', pk_sell: '+10% xu khi bán nông sản', pk_xp: '+15% XP cho mọi việc, và mỗi sáng tặng 1 hạt giống ngẫu nhiên', banMenu: 'Chặn người chơi', banAskQ: 'Chặn {name}? Bạn ấy sẽ không vào Nông trại được.', moreT: 'Thêm', staffB: 'Thầy cô', cefrT: 'Trình độ {c}', cefrNoneT: 'Trình độ: chưa có', youRank: 'Bạn: #{n}', youOut: 'Bạn: chưa có hạng', rkD_level: 'Xếp theo cấp độ trong game ({@star}), tính bằng điểm kinh nghiệm XP. Bằng nhau thì ai nhiều xu hơn đứng trước.', rkD_coins: 'Xếp theo số xu đang có.', rkD_words: 'Xếp theo số từ tiếng Anh đã học.', rkD_streak: 'Xếp theo số ngày chơi liên tiếp.', rkD_worth: 'Xếp theo tổng giá trị: xu + ô đất + hạt giống và cây + con vật.', rkU_level: 'XP', rkU_coins: 'xu', rkU_words: 'từ', rkU_streak: 'ngày', rkU_worth: 'xu', tChess: 'Cờ Vua', rkD_elo: 'Xếp theo điểm Elo cờ vua. Chơi cờ ở Góc Cờ Vua để tăng Elo. Bấm tên để xem hồ sơ cờ.', rkU_elo: 'Elo', banBtn: 'Chặn', unbanBtn: 'Bỏ chặn', banReason: 'Tên không phù hợp', banT: 'Tài khoản này không chơi được Nông trại', banD: 'Thầy cô đã chặn nhân vật “{name}” vì tên không phù hợp. Tài khoản vẫn dùng bình thường cho các phần khác của trang. Hãy nhờ thầy cô mở lại.', banDone: 'Đã chặn “{name}”. Tài khoản này không chơi được Nông trại cho tới khi được bỏ chặn.', banErr: 'Chưa chặn được. Thử lại nhé.', banStaff: 'Không thể chặn thầy cô, admin hoặc chính bạn.', bansEmpty: 'Chưa chặn ai.', unbanDone: 'Đã bỏ chặn. Tên cũ được đổi thành một tên đơn giản; bạn ấy có thể tự đổi tên trong Cài đặt.', banBy: 'Chặn bởi {who} · {d}', banNote: 'Thầy cô: bấm ⋯ ở cuối dòng rồi chọn “Chặn người chơi” nếu tên không phù hợp. Người bị chặn vẫn dùng tài khoản được nhưng không vào Nông trại được.', bansNote: 'Bỏ chặn sẽ đổi tên cũ thành một tên đơn giản.', ipaT: 'Cách phát âm (giọng Anh)', cropsHere: 'Cây trồng được ở khu này', cropsHigher: 'Cần khu cao hơn: {list}', zoneUp: 'từ Khu {n}', notHere: 'Không trồng được ở đây: {list}', noCropHere: 'Hạt trong túi không trồng được ở {area}: {list}. Mua hạt khác ở Shop Hạt Giống nhé.', tWorth: 'Tài sản (cây, ô đất, con vật)', tPlots: 'Ô đất', tWords: 'Từ vựng', tRest: 'Nhà hàng', tLevel: 'Cấp độ', tCoins: 'Xu', lvShort: 'Cấp {n}', cefrNone: 'Chưa có', tStreak: 'Chuỗi ngày',
    visit: 'Thăm', you: 'Bạn', rankEmpty: 'Chưa có ai trên bảng.', rankErr: 'Chưa tải được bảng xếp hạng.',
    visiting: 'Nông trại của {name}', goHome: 'Về nhà',
    setT: 'Cài đặt', sound: 'Âm thanh', motion: 'Giảm chuyển động', voiceVol: 'Âm lượng giọng đọc', musicL: 'Nhạc nền', staleNote: 'Nông trại vừa được cập nhật, đang tải lại…', musicVol: 'Âm lượng nhạc', musicMissing: 'Chưa có file nhạc nền.', mkGoodsS: 'Con vật', voiceTry: 'Nghe thử', voiceOff: 'Tắt', setQuick: 'Nhanh', setLangL: 'Ngôn ngữ', setFullOff: 'Thoát toàn màn hình',
    how: ['Trên điện thoại: đi bằng cần điều khiển ở góc dưới bên trái, mũi tên vàng chỉ chỗ cần đến. Trên máy tính: phím mũi tên hoặc WASD, hoặc bấm vào ngôi nhà hay ô đất để đi tới.',
      'Gieo hạt: học 1 từ mới, rồi chọn đúng nghĩa của từ đó thì hạt mới được gieo. Biển nhỏ cạnh ô đất ghi từ của ô đó.',
      'Cây chỉ lớn khi được tưới, mỗi giai đoạn tưới 1 lần: nghe từ của ô đất rồi chọn nghĩa đúng. Để cây khát quá 1 ngày trong game (12 phút ngoài đời) thì cây héo, phải trả lời đúng mới cứu được. Cây héo thêm 2 ngày trong game (24 phút) thì chết: phải trả lời đúng 3 từ mới dọn được ô đất.',
      'Ngày và đêm: 1 ngày trong game là 12 phút ngoài đời. Ban đêm cây lớn chậm một nửa và cửa hàng hạt giống đóng cửa. Làm xong “Ôn tập hôm nay” thì vào nhà ngủ đến sáng.',
      'Ngữ pháp: mỗi khu dạy các chủ điểm ngữ pháp theo thứ tự (học ở Nông trại Ngữ pháp; bấm vào biển của nông trại để mở sổ ngữ pháp). Nấu món ở Nhà Bếp phải trả lời đúng 1 câu ngữ pháp của chủ điểm đang học.',
      'Thu hoạch: gõ đúng từ của ô đất (gõ từ theo nghĩa, điền vào câu, hoặc nghe rồi gõ). Sai thì 1 phút sau mới thử lại được.',
      'Xu chỉ đến từ câu trả lời đúng và từ việc bán: bán nông sản ở cửa hàng hạt giống, hoặc nấu ở Nhà Bếp rồi bán món ăn ở Quầy Đồ Ăn. Thu hoạch cho nông sản vào túi đồ, không cho xu.',
      'Nông trại bé {@teddy} (cho bé 3–6 tuổi) là một khu riêng ở góc dưới bên phải bản đồ, cạnh dòng sông: 90 từ đầu tiên có hình và âm thanh, không cần đọc hay gõ. Không bắt buộc, không cần học trước Khu A1.',
      'Mỗi ngày làm “Ôn tập hôm nay” để giữ chuỗi ngày {@flame}. Từ đã học đến hạn ôn sau 1, 3, 7, 14… ngày.',
      'Mở khu mới: học đủ từ ở khu trước, học xong ngữ pháp của khu đó ở Nông trại Ngữ pháp, qua bài kiểm tra nhỏ ở bảng gỗ của khu đó, rồi qua bài kiểm tra ở Trường Học (đúng từ 80%). Thứ tự: Khu A1, A2, B1, B2, C1, rồi C2.',
      'Bấm “Báo cáo” ở góc trên bên phải để xem kết quả học, chụp màn hình gửi cho giáo viên.'],
    close: 'Đóng', listen: 'Nghe', next: 'Tiếp',
    reviewTitle: 'Ôn từ đến hạn', practiceTitle: 'Luyện từ · {topic}', answeredN: 'Đã trả lời {n}/{t}',
    askMeaning: 'Chọn nghĩa đúng của từ này', askWord: 'Từ tiếng Anh nào có nghĩa là', askListen: 'Bạn nghe thấy từ nào?', askSpell: 'Xếp chữ thành từ tiếng Anh',
    playAgain: 'Nghe lại', clearSpell: 'Xoá hết', right: 'Đúng rồi!', rightCoins: 'Đúng rồi! +{n} xu', askSay: 'Bấm micro rồi nói to từ này bằng tiếng Anh', sayGo: 'Bấm để nói', sayListening: 'Đang nghe… nói đi!', sayScore: '{n}/10', sayPass: 'Đạt rồi! +{c} xu', sayAgain: 'Cần trên 7 điểm mới đạt. Nghe lại rồi thử lần nữa nhé!', sayHeard: 'Máy nghe được: “{w}”', sayNone: 'Chưa nghe thấy gì. Bấm micro rồi nói to, rõ hơn nhé!', saySkip: 'Bỏ qua', sayNoMic: 'Không dùng được micro (chưa cho phép hoặc máy không có). Bấm Bỏ qua để làm tiếp.', sayNoNet: 'Cần có mạng để chấm phần nói. Bấm Bỏ qua để làm tiếp.', wrong: 'Chưa đúng', answer: 'Đáp án: {en} – {vi}',
    growFaster: 'Cây lớn nhanh thêm {m} phút', grewT: 'Cây trên nông trại đã lớn nhanh thêm {t}.',
    doneReviewT: 'Ôn xong {n} từ!', doneReviewD: 'Đúng {r}/{n} từ. Từ nào đúng sẽ được hẹn ôn xa hơn.',
    donePracticeT: 'Luyện xong!', donePracticeD: 'Đúng {r}/{n} từ.', coinsWon: '+{n} xu', back: 'Về nông trại',
    qFirst: 'Đến ô đất trống để gieo hạt và học từ đầu tiên', qShop: 'Ghé Shop Hạt Giống để mua hạt', qPlant: 'Gieo hạt để học từ mới', qHarvest: 'Có cây chín rồi, thu hoạch thôi!',
    qReview: 'Có {n} từ đến hạn ôn', qAnimal: 'Mua một con thú ở chuồng trại', qCollect: 'Thú nuôi có sản phẩm, đi thu nào!', qCook: 'Giỏ có nông sản rồi, đến Nhà Bếp nấu món ăn nhé',
    qBuyPlot: 'Mua thêm ô đất để trồng nhiều hơn', qWait: 'Cây đang lớn. Ôn từ cũ hoặc dạo quanh nông trại nhé', qGo: '(bấm để đi tới)',
    checkT: 'Kiểm tra nhanh', checkAsk: 'Chọn nghĩa đúng của từ vừa học', checkOk: 'Đúng rồi! Đã gieo hạt. +{n} xu', seeAgain: 'Xem lại thẻ từ',
    aWater: 'Tưới nước', aRevive: 'Cứu cây héo', waterT: 'Tưới cây', reviveT: 'Cứu cây héo', waterAsk: 'Nghe từ của ô đất rồi chọn nghĩa đúng',
    watered: 'Đã tưới! Cây lớn tiếp. +{n} xu', revived: 'Cây tươi lại rồi! +{n} xu', tryAgain: 'Thử lại', needWater: 'Cây khát nước',
    harvT: 'Thu hoạch', askType: 'Gõ từ tiếng Anh có nghĩa là', askFill: 'Gõ từ còn thiếu trong câu', askHear: 'Nghe rồi gõ lại từ bạn nghe thấy',
    checkBtn: 'Kiểm tra', typePh: 'Gõ từ tiếng Anh…', pattern: 'Gợi ý: {p}', harvOk: 'Đúng rồi! +{n} {crop} vào túi', harvNo: 'Chưa thu hoạch được. 1 phút nữa thử lại nhé.',
    harvWait: 'Thử lại sau {t}', harvLock: 'Cây chưa thu hoạch được, thử lại sau {t}.',
    animalOk: 'Đúng rồi! +{n} xu', needWords: 'Gieo hạt học từ trước đã nhé!',
    testT: 'Bài kiểm tra mở Khu {n}', testReady: 'Bạn đã sẵn sàng! Đến Trường Học làm bài kiểm tra để mở Khu {n}.', testBtn: 'Làm bài kiểm tra 10 từ',
    testPassT: 'Đạt {r}/{t}! Đã mở Khu {n}', testFailT: 'Được {r}/{t}', testPassD: 'Giỏi lắm! Khu mới đã mở, gieo hạt để học từ mới nhé.', testFailD: 'Cần đúng ít nhất {p} câu. Ôn lại từ và ngữ pháp rồi thử lại nhé.',
    qTest: 'Khu {n} sẵn sàng: đến Trường Học làm bài kiểm tra', qStart: '(chạm để bắt đầu)', qWater: 'Cây khát nước, tưới cây nào!', qWilt: 'Có cây bị héo! Trả lời đúng để cứu cây', qDead: 'Có cây bị chết! Trả lời đúng 3 từ để dọn ô đất', aClear: 'Dọn cây chết', clearSub: 'Trả lời đúng {n} từ', clearT: 'Dọn cây chết · câu {i}/{n}', clearOk: 'Đúng rồi! Còn {n} câu nữa.', clearAsk: 'Nghe từ rồi chọn nghĩa đúng', clearDone: 'Ô đất sạch rồi! Gieo hạt mới nhé.', featLockT: '{name} mở ở cấp {n}', fsKitchen: 'Nhà Bếp', fsMarket: 'Chợ Phiên', fsFish: 'Câu cá', featLockD: 'Bạn đang ở cấp {l}. Còn {x} XP nữa để lên cấp {m}. Chăm cây, ôn từ và làm nhiệm vụ để lên cấp nhanh hơn.', lvGo: 'Xem cấp độ', lvLock: '{@lock} Cấp {n}', ulKitchen: 'Nhà Bếp: nấu món ăn', ulMarket: 'Chợ Phiên: mua bán với bạn bè', ulFish: 'Câu cá ở hồ', ulDish: 'Món mới: {name}', ulSkin: 'Trang phục: {name}', ulPet: 'Thú cưng: {name}', lvSoonT: 'Sắp mở khóa', qDaily: 'Ôn tập hôm nay: {n} từ ở Thư Viện để giữ chuỗi ngày', hbFar: 'Hãy đến {place} để dùng nút này.', hbSign: 'biển của khu', hbWhere: 'Dùng ở: {place}',
    dailyT: 'Ôn tập hôm nay', dailyDoneT: 'Xong ôn tập hôm nay!', dailyDoneD: 'Đúng {r}/{n} từ ngay lần đầu. Chuỗi ngày: {s} {@flame}', dailyAgain: 'Hôm nay đã ôn xong. Mai quay lại để giữ chuỗi ngày nhé!',
    bReport: 'Báo cáo', bReportL: 'Báo cáo học tập cho giáo viên', reportT: 'Báo cáo học tập', reportSub: 'Nông trại từ vựng Pollan', rName: 'Học sinh', rDate: 'Ngày',
    rZone: 'Đang học', rWords: 'Từ đã học', rAcc: 'Độ chính xác', rStreak: 'Chuỗi ngày', rSure: 'Đã thuộc', rAnswers: '{r}/{n} câu đúng', rNoAcc: 'chưa có câu trả lời',
    rMissed: '10 từ hay sai nhất', rNoMiss: 'Chưa có từ nào trả lời sai. Giỏi lắm!', rTimes: 'sai {n} lần', rShot: 'Chụp màn hình báo cáo này và gửi cho giáo viên.',
    shopShut: 'Cửa hàng hạt giống đóng cửa ban đêm. Mở lại lúc 05:00 sáng.', aShopShut: 'Đóng cửa', shopOpens: 'Mở lại lúc 05:00', signShut: 'Đóng cửa',
    aSleep: 'Đi ngủ', aSleepSub: 'Ngủ đến sáng', sleepBtn: 'Ngủ đến sáng', sleepNote: 'Ngủ sẽ bỏ qua ban đêm: bạn thức dậy lúc 07:00 sáng.',
    sleepNo: 'Làm xong “Ôn tập hôm nay” rồi mới được đi ngủ.', reviewNow: 'Ôn tập ngay', morningT: 'Chào buổi sáng! {c}', zzz: 'Ngủ ngon…',
    qShopNight: 'Cửa hàng đóng cửa ban đêm: vào nhà đi ngủ hoặc chờ trời sáng', qSleep: 'Trời tối rồi: vào nhà đi ngủ cho đến sáng',
    awayT: 'Chào mừng trở lại! Đã qua {n} ngày trên nông trại, cây vẫn lớn trong lúc bạn đi vắng.', awayT0: 'Chào mừng trở lại! Cây vẫn lớn trong lúc bạn đi vắng.',
    bGram: 'Ngữ pháp', grT: 'Ngữ pháp · Khu {n}', grSub: '{d}/{t} chủ điểm xong', grNote: 'Học lần lượt từng chủ điểm, từ dễ đến khó. Mỗi chủ điểm: đúng {n} câu là xong và mở chủ điểm tiếp theo. Nấu món ở Nhà Bếp cũng hỏi chủ điểm đang học.',
    grLocked: 'Mở khóa Khu {n} trên nông trại trước đã.', grNone: 'Chưa có chủ điểm ngữ pháp cho khu này.', grRule: 'Quy tắc', grFormula: 'Công thức', grEx: 'Ví dụ', grPractise: 'Luyện tập ({d}/{n})', grReview: 'Ôn lại',
    grNow: 'Đang học', grDoneTag: 'Xong', grLockTag: 'Chưa mở', grCookT: 'Nấu ăn · Ngữ pháp', grLessonT: 'Chủ điểm mới', grToQ: 'Trả lời 1 câu để nấu', grAsk: 'Chọn từ đúng điền vào chỗ trống',
    grOkCook: 'Đúng rồi! Đã nấu xong {dish}. +{n} xu', grOk: 'Đúng rồi! +{n} xu', grNo: 'Chưa đúng, chưa nấu được món này.', grNoP: 'Chưa đúng.', grAns: 'Đáp án: {s}', grStep: 'Chủ điểm: {d}/{n} câu đúng', grFinished: 'Xong chủ điểm “{t}”!', grNext: 'Tiếp theo: {t}',
    grReadRule: 'Xem lại quy tắc', grNextQ: 'Câu tiếp theo', grBackRest: 'Về Nhà Bếp', grBackBook: 'Về sổ ngữ pháp', grAllDone: 'Đã xong hết chủ điểm của khu này. Có thể luyện lại bất kỳ chủ điểm nào.', rGram: 'Ngữ pháp: {n} chủ điểm xong · Đang học: {t} · {d}/{m}', rGramAll: 'Ngữ pháp: {n} chủ điểm xong',
    plotBuyT: 'Mua ô đất', plotBuyQ: 'Mua ô đất này với {n} xu?', plotBuy: 'Mua', cancel: 'Huỷ', plotNeed: 'Bạn còn thiếu {n} xu.', plotSale: '{@lock} {n} xu',
    seeStruct: 'Xem lại cấu trúc', seeWord: 'Xem lại từ', inVi: 'Tiếng Việt', inEn: 'English', meansT: '“{en}” nghĩa là “{vi}”',
    qGram: 'Ngữ pháp hôm nay: {t} · {d}/{n} (thưởng +{c} xu)', grBonus: 'Xong ngữ pháp hôm nay! Thưởng +{n} xu', grFarmT: 'Ngữ pháp',
    joyHint: 'Kéo để di chuyển', seeAll: 'Xem tất cả ({n})', lvAreasT: 'Khu học và cấp độ', lvOpenA: 'Đã mở', bMenu: 'Menu',
    rGramAcc: 'Trả lời đúng: {p}% ({r}/{n})', rWeak: 'Chủ điểm yếu nhất: {list}',
    tutT: 'Hướng dẫn nhanh', tutStep: 'Bước {n}/{t}', tutNext: 'Tiếp', tutBack: 'Quay lại', tutSkip: 'Bỏ qua', tutGo: 'Bắt đầu chơi!', tutAgain: 'Xem lại hướng dẫn',
    tut1T: 'Chào mừng đến nông trại!', tut1: 'Bạn là chú chim cánh cụt nông dân của Pollan. Trồng cây ở đây chính là học từ vựng tiếng Anh.',
    tut1Touch: 'Kéo cần điều khiển ở góc trái để đi. Chạm vào ô đất hoặc ngôi nhà để đi tới đó.', tut1Keys: 'Dùng phím mũi tên hoặc WASD để đi, phím E để làm việc. Bấm vào ô đất hoặc ngôi nhà để đi tới đó.',
    tut2T: 'Gieo hạt = học từ mới', tut2: 'Đến ô đất trống và gieo hạt. Mỗi hạt giống dạy bạn một từ mới. Hết hạt thì mua thêm ở Shop Hạt Giống.',
    tut3T: 'Tưới cây = ôn từ', tut3: 'Khi cây khát nước, trả lời đúng từ của cây để tưới. Trả lời sai sẽ có lời giải thích. Để lâu cây sẽ héo: trả lời đúng để cứu cây. Héo lâu quá cây sẽ chết: trả lời đúng 3 từ để dọn.',
    tut4T: 'Thu hoạch và bán', tut4: 'Cây chín thì trả lời thêm một câu để thu hoạch. Mang nông sản tới Shop Hạt Giống để bán lấy xu, hoặc nấu món ở Nhà Bếp rồi bán ở Quầy Đồ Ăn.',
    tut5T: 'Mỗi ngày một chút', tut5: 'Đến Thư Viện ôn tập mỗi ngày để giữ chuỗi ngày. Gieo hạt ở Nông trại Ngữ pháp để học ngữ pháp và được thưởng xu. Không biết làm gì tiếp? Bấm vào gợi ý ở trên cùng, hoặc mở Bản đồ để xem ngôi sao.',
    sellAway: 'Muốn bán nông sản, hãy đi tới Shop Hạt Giống.', shopNoteAway: 'Mua hạt bỏ vào túi rồi gieo vào ô đất trống. Hạt rẻ lớn nhanh, hạt đắt lời nhiều.', siteMenu: 'Menu trang web', grToday: 'Ngữ pháp hôm nay: {t} · {d}/{n}. Học xong được thưởng +{c} xu.',
    rGramT: 'Ngữ pháp', rGramDone: 'Chủ điểm đã xong: {d}/{t}', rGramNow: 'Đang học: {t} ({d}/{n})', rGramAllDone: 'Đã xong mọi chủ điểm đang mở', rGramNone: 'Chưa trả lời câu ngữ pháp nào.',
    rGramTopic: 'Độ chính xác theo chủ điểm', rWeakT: 'Chủ điểm hay sai nhất',
    srcT: 'Học từ mới từ', srcLittleS: 'hình ảnh · {n}/{t}',
    lvT: 'Cấp {n}', lvBig: 'LÊN CẤP!', lvGot: 'Phần thưởng', lvCoins: '+{n} xu', lvOk: 'Tuyệt vời!', lvLeft: 'Còn {n} XP nữa để lên cấp {l}', lvNextT: 'Mở khóa ở cấp {n}', lvNone: 'Bạn đã mở khóa mọi thứ. Lên cấp tiếp để nhận thêm xu thưởng!', lvHowT: 'Cách nhận XP', lvStarL: 'Cấp {n}, xem chi tiết', lvNeedW: 'Cần {n} từ', lvTest: 'Làm bài kiểm tra', lvPrev: 'Mở Khu {n} trước', lvXP: '{x}/{need} XP', lvMax: 'Cấp cao nhất!', lvUp: '{@party} Lên cấp {n}! Thưởng {c} xu.', lvOpens: 'Mở khóa: {w}.', lvNext: 'Cấp {n} mở khóa: {w}', lvHow: 'Nhận XP khi gieo hạt, tưới, thu hoạch, trả lời đúng, nấu ăn, thu sản phẩm và giao hàng cho xe thu mua.',
    truckT: 'Xe thu mua', aTruck: 'Xe thu mua', truckNote: 'Mỗi ngày xe ghé nông trại một lần, mua vài món và trả giá cao hơn Shop Hạt Giống.', truckShop: 'Bán ở cửa hàng: {n} xu', truckMiss: 'Chưa đủ hàng. Thu hoạch hoặc nấu thêm rồi quay lại nhé.', truckGive: 'Giao hàng · +{c} xu · +{x} XP', truckPaid: 'Xe thu mua trả {c} xu! Mai xe lại ghé.', truckSub: 'Đơn hàng hôm nay · {c} xu', truckSubOk: 'Đủ hàng rồi! Giao để nhận {c} xu', qTruck: 'Xe thu mua đang chờ: giao hàng để nhận {c} xu',
    gfT: 'Nông trại Ngữ pháp', gfCefr: 'A1–C2', gfSow: 'Nông trại Ngữ pháp: mỗi lần gieo hạt là học chủ điểm ngữ pháp đang học, rồi trả lời 1 câu. Tưới và thu hoạch cũng hỏi chủ điểm của ô đó.',
    gfLesson: 'Gieo hạt ngữ pháp', gfCheck: 'Trả lời để gieo hạt', gfSown: 'Đúng rồi! Hạt đã được gieo.', gfLessonAgain: 'Xem lại bài', gfLittle: 'Nông trại Ngữ pháp mở khi bé học xong Nông trại bé.',
    gfPlus: '+1 ngữ pháp', qGramFarm: 'Gieo hạt ở Nông trại Ngữ pháp để học ngữ pháp hôm nay', gfNone: 'Chưa có chủ điểm nào mở. Hãy học thêm từ ở Khu A1.',
    littleSow: 'Nông trại bé: từ có hình và âm thanh cho bé 3–6 tuổi. Không bắt buộc trước Khu A1.', littleT: 'Nông trại bé', littleOpt: 'Bé nhỏ (3–6 tuổi): học bằng hình và âm thanh, không cần đọc', littleSet: 'Nông trại bé: hình và âm thanh cho bé 3–6 tuổi',
    littleDone: 'Bé đã học xong Nông trại bé! Sang Khu A1 để học từ A1.', askPic: 'Nghe rồi chạm vào hình đúng', picN: 'Hình {n}', cookPicT: 'Nấu ăn',
    sellT: 'Bán nông sản', buySeedsT: 'Mua hạt giống', sell1: 'Bán 1 · {n}', sellAll: 'Bán hết · {n}', sold: 'Đã bán {n} × {crop}: +{c} xu', each: '{n} xu một cái',
    qSell: 'Túi có nông sản: mang ra Shop Hạt Giống bán nhé', penEmpty: '{@cow} Mua thú nuôi ở đây', bagSell: 'Bán nông sản ở Shop Hạt Giống, hoặc nấu món ở Nhà Bếp rồi bán ở Quầy Đồ Ăn.',
    unzoom: 'Về cỡ bình thường', unzoomPinch: 'Dùng 2 ngón tay chụm lại để thu nhỏ', sureQ: 'Bấm lần nữa: {what}', quitQ: 'Dừng giữa chừng? Các câu đã trả lời vẫn được lưu.', quitGo: 'Làm tiếp', quitStop: 'Dừng lại', fsT: 'Chơi toàn màn hình trên iPhone',
    fsD: 'Safari trên iPhone không cho trang web phóng to hết màn hình, nên thanh địa chỉ vẫn còn. Muốn chơi toàn màn hình thì thêm nông trại vào màn hình chính:',
    fsSteps: ['Bấm nút Chia sẻ (ô vuông có mũi tên lên) trên thanh của Safari.', 'Kéo xuống, chọn “Thêm vào MH chính” (Add to Home Screen), rồi bấm “Thêm”.', 'Mở nông trại bằng biểu tượng Pollan mới trên màn hình chính: game sẽ chiếm cả màn hình.'],
    fsNote: 'Lần đầu mở từ biểu tượng, bạn đăng nhập lại 1 lần rồi vào Nông trại từ menu. Xoay ngang điện thoại để thấy rộng hơn.', fsOk: 'Đã hiểu',
    min: '{n} phút', hr: '{n} giờ', hrmin: '{h} giờ {m} phút', sec: '{n} giây', minsec: '{m} phút {s} giây', labelShop: 'Shop Hạt Giống', labelBarn: 'Chuồng', labelBoard: 'Bảng Tin', labelHouse: 'Nhà', labelRest: 'Nhà Bếp', labelStall: 'Quầy Đồ Ăn', labelMap: 'Bản đồ', guideT: 'Biển chỉ đường', guideLead: 'Mũi tên chỉ hướng đi từ ngã tư này. Bấm “Đi” để đi tới nơi đó.', goBtn: 'Đi', steps: '{n} bước', aGuide: 'Xem biển chỉ đường', aStreet: 'Đọc tên đường', aMapB: 'Xem bản đồ', mapT: 'Bản đồ nông trại', mapLead: 'Bấm vào một nơi trên bản đồ để đi tới đó.', youHere: 'Bạn đang ở đây', nextJob: 'Việc tiếp theo', dich: 'Dịch', dichHide: 'Ẩn', dirAria: 'Chỉ đường', dirClose: 'Đóng chỉ đường', dUp: 'Phía trên', dDown: 'Phía dưới', dLeft: 'Bên trái', dRight: 'Bên phải', aStall: 'Quầy Đồ Ăn', stallT: 'Quầy Đồ Ăn', stallNote: 'Bán món đã nấu ở đây. Món ăn bán được nhiều xu hơn nông sản.', stallEmpty: 'Chưa có món nào để bán. Nấu món ở Nhà Bếp trước nhé.', stallSub: '{n} món chờ bán', goStall: 'Đến Quầy Đồ Ăn', goKitchen: 'Đến Nhà Bếp', qStall: 'Bạn có món đã nấu: mang ra Quầy Đồ Ăn để bán', cookedGo: 'Món đã nấu: {n}. Bán ở Quầy Đồ Ăn bên cạnh.'
  };
  var EN = {
    mapLabel: 'Farm map. Use the joystick, the arrow keys or WASD to walk, the E key or the big button to act.',
    loading: 'Loading the farm…', mkLoading: 'Loading the shelf…', loadingP: 'Loading… {n}%', coins: 'coins', words: 'words learnt', streak: 'day streak', day: 'Day {d} · {t}',
    gateT: 'Pollan word farm', gateD: 'Grow crops, raise animals, unlock new words from A1 to C2 and review them at the right time so they stick.',
    gateNote: 'Log in with the parent’s account (the phone number registered with the centre). Each account has one character.', gateBtn: 'Log in to play',
    waitT: 'Your account is waiting for approval', waitD: 'The centre will approve your account soon. After that you can play the word farm.',
    errT: 'Could not load the farm', errD: 'Check your connection and try again.', retry: 'Try again',
    whoT: 'Name your character', whoFirst: 'Each account has only one character. You can change a name later in Settings.', pickT: 'Choose a character', whoD: 'Pick who is playing. Each character has its own farm.', addC: 'Add character', addNote: 'You can add 1 more character:', switchC: 'Change character',
    namePh: 'Character name', add: 'Start playing', nameL: 'Character name', rename: 'Save name', renamed: 'Name changed to {name}', nameBad: 'The name must be 1 to 30 characters.',
    full: 'An account has only one character.', bFull: 'Full screen', bFullL: 'Full screen', bFullOff: 'Exit', bFullOffL: 'Exit full screen',
    saveErr: 'Not saved yet, trying again…', langAria: 'Change the interface language',
    bBook: 'Words', bBoard: 'Ranking', bHomeS: 'Home', setAcct: 'Account', setHomePage: 'Home page', homeDay: 'It\u2019s still daytime, go and play outside! Come home at night to sleep and start a new day.', instB: 'Install game', instL: 'Install the game to play full screen', iosTip: 'Tap Share → Add to Home Screen to play full screen', dirShow: 'Directions', lockedL: 'Locked', bBag: 'Bag', bMap: 'Map', bReview: 'Review', bReviewL: 'Today\'s review', bSet: 'Settings', keysT: 'Controls', keysWalk: 'to walk', keysAct: 'to act', keysSlots: 'quick buttons', keysMap: 'map', keysOr: 'or', tipKey: 'Key {n}',
    hintTouch: 'Walk up to something to use it', hintKeys: 'Arrow keys or WASD to walk · E to act',
    aSign: 'Word book', aLocked: 'Area locked', aBuyPlot: 'Buy this plot', aPlant: 'Sow seeds', aGrowing: '{crop} growing', aLeft: '{t} left',
    aHarvest: 'Harvest', aShop: 'Seed shop', aBarn: 'Barn', aBoard: 'Notice board', aRest: 'Kitchen', aHouse: 'Your house', aTalk: 'Talk', aCollect: 'Collect {p}', aVisiting: 'Visiting',
    noCoins: 'Not enough coins. Answer words correctly and harvest to earn more!', noSeeds: 'Your bag has no seeds. Seeds are only sold at the seed shop, so walk over there.', noSeedsT: 'No seeds',
    bought: 'Bought {what}', planted: 'Sowed {crop}', harvested: 'Harvested {crop}: +{k} in your bag. Sell them at the seed shop.', penFull: 'The pen is full (8 animals max).',
    unlocked: 'Area {n} unlocked!', visitOnly: 'This is someone else\'s farm. You can only look.', notReady: 'The {a} will have {p} in {t}.',
    zone: 'Area {n}', bookT: 'Area {n}', learned: '{n}/{t} words learnt', reviewDue: 'Review due words ({n})', noDue: 'No words are due for review in this area.',
    practise: 'Practise', showWords: 'Show words', hideWords: 'Hide words', due: '{n} due', sowToLearn: 'Sow seeds in this area to learn new words',
    tagNew: 'New', tagDue: 'Due', tagGrow: 'Learning', tagDone: 'Learnt',
    lockT: 'Area {n} is locked', lockD: 'To open this area: learn at least {need} words in Area {prev}, finish the grammar at the Grammar Farm, pass the quiz at the Area {prev} sign, then pass the test at the School. You have learnt {have}/{need} words.',
    shopT: 'Seed shop', shopNote: 'Buy seeds for your bag, then sow them in an empty plot. Cheap seeds grow fast, dear ones earn more. Sell your harvest here too.', profit: 'profit +{n}', price: 'price {n}', buy: 'Buy',
    lockedCrop: 'Opens with Area\u00a0{n}',
    barnT: 'Barn', barnNote: 'Animals give something every so often. Walk up to an animal in the pen to collect it.', owned: '{n}/8 animals', every: 'every {t}', gives: '{p} +{n} coins',
    bagT: 'Bag', bagSeeds: 'Seeds', bagCrops: 'Crops', bagDishes: 'Cooked dishes', bagEmpty: 'Nothing yet.', goShop: 'Go to the seed shop', goRest: 'Go to the kitchen',
    sowT: 'Sow seeds', sowNote: 'Choose seeds to sow. Every time you sow, you learn 1 new word and answer a quick check.', plantBtn: 'Sow', have: '{n} in bag', sdHave: 'Seeds in bag', sdTime: 'Growing time', sdSell: 'Sells for', sdCost: 'Seed price', sdProfit: 'Profit', xuN: '{n} coins',
    newWordT: '+1 New word', plantNow: 'Plant', allLearned: 'You have learnt every word in this area. Your crop grows as usual!', plusWord: '+1 word',
    restT: 'Kitchen', restNote: 'Cook your crops into dishes. Take them to the Food stall next door: dishes sell for more coins than crops.', basketT: 'Crop basket', basketEmpty: 'The basket is empty. Harvest crops to fill it.',
    readyT: 'Ready to sell', menuT: 'Menu', cook: 'Cook', sellN: 'Sell {n}', cooked: 'Cooked {dish}', sold: 'Sold {n} {dish}: +{c} coins', dishLocked: 'Opens with Area {n}',
    boardT: 'Notice board', labelChess: 'Chess Corner', labelMusic: 'Music Corner', aMusic: 'Listen to music', subMusic: 'Music Corner', musicSoon: 'The Music Corner opens soon!', aChess: 'Play chess', subChess: 'Chess Corner', chessSoon: 'The Chess Corner opens soon!', tabRank: 'Ranking', tabHow: 'How to play', tabBans: 'Banned', labelPets: 'Pet Shop', labelSchool: 'School', labelLibrary: 'Library', labelPost: 'Post Office', labelQuest: 'Quest Board', labelStage: 'Stage', labelPhoto: 'Photo Spot', labelFish: 'Fishing Spot', labelBridge: 'Coming soon', labelBros: 'Bois Café', aBros: 'Bois Café', subBros: 'Bois only', brosNo: '{@coffee} Bois Café is Phúc and Phong’s own coffee shop. Only the bois can go in!', aPets: 'Pet Shop', aSchool: 'School', aLibrary: 'Library', aPost: 'Post Office', aQuest: 'Quest Board', aStage: 'Stage', aPhoto: 'Take a photo', aFish: 'Go fishing', aBridge: 'Bridge (coming soon)', subPets: 'A pet that follows you', subSchool: 'Tests for new areas', schFor: 'Open Area {n}', schNeed: 'To open Area {n} you need to:', schWords: 'Learn {need} words in Area {prev} ({have}/{need})', schGram: 'Finish the grammar lessons at the Grammar Farm ({d}/{t})', schMore: '… and {n} more', schTest: 'Pass the test here: {n} word and grammar questions, {p} or more correct (80%)', schGo: 'Take the test', schNotYet: 'Finish the steps above, then come back', schQuiz: 'Pass the quiz at the Area {prev} sign', quizT: 'Area {n} quiz', quizH: 'Move up to Area {n}', quizStep: 'Take the quiz here: {n} word questions, {p} or more correct', quizGo: 'Take the quiz', quizNotYet: 'Learn the words and the grammar first', quizDoneN: 'You passed the quiz! Now take the test at the School to open Area {n}.', quizPassT: '{r}/{t}, quiz passed!', quizPassD: 'Now go to the School and take the test to open Area {n}.', quizFailT: '{r}/{t}', quizFailD: 'You need at least {p} correct. Review the words, then try again.', qQuiz: 'Take the quiz at the Area {n} sign', schLessons: 'See the grammar lessons', schAll: 'You have opened every area! {@party}', askGramT: 'Choose the right words for the gap · {t}', qGate: 'Learn the grammar at the Grammar Farm to open Area {n} ({d}/{t})', grGateH: '{@star} Needed to open Area {n}', subLibrary: 'Word book and review', subLibDue: '{n} words to review', subPost: 'Your mail', subPostNew: '{n} new letters', subQuest: 'Today\'s quests', subQuestDone: '{n} rewards to collect', subStage: 'Whole-school challenge', subPhoto: 'Save a picture', subFish: 'Answer right to catch a fish', bridgeSoon: 'Coming soon! A new land across the river is being built.', petT: 'Pet Shop', petNote: 'Buy a pet that follows you around the farm. Each pet\'s name is an English word.', petBuy: 'Buy · {n} coins', petWalk: 'Take along', petWalking: 'Walking with you', petPerkNote: 'Each pet helps a little, but only while it walks with you.', petDug: '{@bone} Your dog dug up more! +{k} {crop}', pp_water: '+1 coin each time you water', pp_dig: 'Harvest: sometimes digs up 1 extra crop', pp_grow: 'Crops grow 5% faster', pp_sell: 'Selling at the Seed Shop: +5% coins', pp_fish: '3 more fishing tries a day', pp_slow: 'Crops wilt 25% later', petHome: 'Leave at home', petBuyQ: 'Buy the {name} for {n} coins?', petQuizQ: 'What does “{name}” mean?', petGot: 'The {name} will follow you!', petNeed: 'You need {n} more coins.', libT: 'Library', libNote: 'The library keeps your word book. Review on time to remember for longer.', libLearned: 'Words learned', libDue: 'To review today', libBook: '{@book} Open the word book', libReview: 'Review {n} words', libNoDue: 'Nothing to review today. Well done!', libGram: '{@school} Grammar is at the School', postT: 'Post Office', postNote: 'Letters from the Market, quest rewards and notes from your teachers.', postEmpty: 'No letters yet.', postFrom: 'A note from {name}', postQuest: 'Quest', postMarket: 'Market', postNewMail: '{@mail} You have new mail at the Post Office!', mailSend: 'Send a note', mailT: 'Send a note to {name}', mailPh: 'Write some praise or a note (up to 200 characters)', mailGo: 'Send', mailSent: 'Note sent to {name}.', mailErr: 'Could not send, please try again.', qT: 'Quest Board', qNote: 'Three new quests in English every day. Tap “Translate” if you need help.', qTrans: 'Translate', qHide: 'Hide', qClaim: 'Collect {c} coins', qGot: 'Collected ✓', qReward: '+{c} coins · +{x} XP', qDoneToast: 'Quest done! Go to the Quest Board for your reward.', qMail: 'Quest “{q}”: +{c} coins', qNew: 'New quests every day at midnight.', stT: 'Stage', stWeek: 'This week\'s challenge', stGoal: 'The whole school learns {g} new words this week!', stNow: '{w}/{g} words · {p} players helped', stMine: 'You learned {n} new words this week.', stDone: 'The school reached this week\'s goal! {@party}', stEvent: 'Seasonal event', evXmas: 'Christmas: snow on the farm, a big tree in the square and a Christmas photo arch.', evTet: 'Tết: apricot and peach blossoms, red lanterns and a Tết photo arch.', evMid: 'Mid-Autumn: lanterns all over the farm.', evHallo: 'Halloween: pumpkins and falling leaves.', evNone: 'No event right now. Next: Christmas (December) and Tết.', stLoading: 'Loading…', phT: 'Photo Spot', phNote: 'Stand in front of the arch and tap Take a photo. The picture is saved to your device.', phShot: '{@camera} Take a photo', phSaved: 'Photo saved!', phErr: 'Could not save the photo on this device.', fiT: 'Fishing', fiNote: 'Answer right to catch a fish. Up to {n} fish a day.', fiListen: 'Listen and choose the word', fiSpell: 'Choose the right spelling of “{vi}”', fiCaught: 'You caught a {fish}!', fiMiss: 'The fish got away! The word was “{w}”.', fiAgain: 'Fish again', fiFull: 'You caught {n} fish today. Come back tomorrow!', fiWait: 'Wait {t} before the next cast.', fiNeed: 'Learn a few words first, then go fishing!', fiLeft: '{n} casts left today', fishCook: 'Fish', bagFish: 'Fish', labelMarket: 'Market', mkBackB: 'Back to the Market', aMarket: 'Market', mkSub: 'Buy and sell with friends', mkNewSub: '{n} new items', mkAll: 'All', mkCrops: 'Crops', mkDishes: 'Dishes', mkGoods: 'Animal products', mkNote: 'One shelf for the whole school, newest first. Each player can list up to 2 items at a time; each stays on the shelf for 24 hours.', mkMine: 'You are selling {n}/2', mkSell: 'Sell', mkFull: 'You already have 2 items on the shelf. Take one down or wait until it sells.', mkEmpty: 'The shelf is empty. Be the first to sell!', mkEmptyCat: 'Nothing of this kind yet.', mkMineTag: 'Yours', mkBuy: 'Buy', mkTake: 'Take down', mkStaffTake: 'Remove', mkBy: 'by {name}', mkLeft: '{t} left', mkBuyT: 'Buy', mkBuyQ: 'Buy {n} {item} from {who} for {c} coins?', mkNeed: 'You need {n} more coins.', mkGone: 'Someone already bought it.', mkOwn: 'You can’t buy your own items.', mkErr: 'The market is busy, please try again.', mkOffline: 'The Market needs the internet to open.', mkBought: 'Bought {n} {item}: −{c} coins. They’re in your bag.', mkQuizT: 'Quick question', mkQuizQ: 'What does “{name}” mean?', mkQuizNo: 'Not quite. {name} means “{vi}”.', mkQuizAgain: 'Try again', mkQuizGo: 'Buy anyway', mkSellT: 'Sell', mkPick: 'Choose something from your bag to sell (seeds can’t be sold here):', mkNothing: 'Your bag has no crops, dishes or animal products to sell yet.', mkHave: 'You have {n}', mkQty: 'How many', mkPrice: 'Price each', mkRange: 'From {a} to {b} coins', mkSuggest: 'Suggested: {n} coins', mkUseSug: 'Use suggested price', mkTotal: 'Total: {c} coins', mkPost: 'Put on the shelf', mkListed: 'Put {n} {item} on the Market shelf.', mkNotEnough: 'You don’t have enough of this item.', mkBadPrice: 'That price isn’t allowed.', mkBack: 'Taken down: {n} {item} back in your bag.', mkStaffDone: 'Removed. The items go back to the seller’s bag.', mkSoldMsg: '{who} bought {n} {item} from you: +{c} coins', mkExpMsg: 'Nobody bought {n} {item} in 24 hours: they’re back in your bag.', mkRemMsg: 'A teacher removed {n} {item} from the Market: they’re back in your bag.', mkMailT: '{@mail} News from the Market', bagGoods: 'Animal products', animalGot: 'Correct! +1 {p} in your bag', sellGoodsT: 'Sell animal products', labelCostume: 'Costume Shop', skSub: 'Buy and wear costumes', aCostume: 'Costume Shop', skWardT: 'Wardrobe', skNote: 'Buy costumes with the coins you earn selling crops. Buy them one after another. Only the costume you wear gives its perk.', skWardNote: 'Change costumes for free, any time. Each costume’s name is a job in English.', skGoShop: 'Go to the Costume Shop', skWear: 'Wear', skWearing: 'Wearing', skBuy: 'Buy', skFirst: 'Buy {name} first', skBuyT: 'Buy a costume', skBuyQ: 'Buy the {name} costume for {n} coins?', skNeed: 'You need {n} more coins. Sell crops to earn more.', skQuizT: 'Quick question', skQuizQ: 'What does “{name}” mean?', skQuizNo: 'Not quite. {name} means “{vi}”. Try again!', skGotT: 'New costume!', skGot: 'You bought {name} ({vi}) and you’re wearing it!', skPlay: 'Keep playing', skBackShop: 'See the shop', skWorn: 'Wearing: {name}', pkT: 'Costume perk', pkNow: 'You’re wearing {name} ({vi}).', pkNote: 'Only the costume you wear gives a perk (perks don’t add up). A perk never skips or answers an English question for you.', pkAria: 'Costume perk: {p}', pkHintB: 'Hint: first letter (1 a day)', pkGift: '{@dragon} The Golden Dragon gave you 1 {crop} seed today!', pkHintLeft: 'Today’s hint: 1 left', pkHintUsed: 'Today’s hint: used (back tomorrow)', pk_none: 'None (your starting outfit)', pk_grow2: 'Radish and wheat grow 10% faster', pk_dish: 'Food stall dishes sell for 10% more coins', pk_seedOff: 'Seeds in the seed shop cost 10% less', pk_wilt: 'Crops last 1 extra game day before they wilt', pk_walk: 'Walk 20% faster around the farm', pk_retry: 'After a wrong harvest answer, wait 30 seconds instead of 1 minute', pk_hint: '1 free hint a day (shows the first letter of the answer)', pk_growAll: 'All crops grow 10% faster', pk_sell: '+10% coins when selling crops', pk_xp: '+15% XP from everything, plus 1 free random seed every morning', banMenu: 'Ban player', banAskQ: 'Ban {name}? They won’t be able to enter the Farm.', moreT: 'More', staffB: 'Teacher', cefrT: 'English {c}', cefrNoneT: 'English: not yet', youRank: 'You: #{n}', youOut: 'You: no rank yet', rkD_level: 'Ranked by game level ({@star}), from XP points. On a tie, more coins goes first.', rkD_coins: 'Ranked by the coins each player has now.', rkD_words: 'Ranked by English words learned.', rkD_streak: 'Ranked by days played in a row.', rkD_worth: 'Ranked by total value: coins + plots + seeds and crops + animals.', rkU_level: 'XP', rkU_coins: 'coins', rkU_words: 'words', rkU_streak: 'days', rkU_worth: 'coins', tChess: 'Chess', rkD_elo: 'Ranked by chess Elo rating. Play at the Chess Corner to raise your Elo. Tap a name to see the chess profile.', rkU_elo: 'Elo', banBtn: 'Ban', unbanBtn: 'Unban', banReason: 'Inappropriate name', banT: 'This account can’t play the Word Farm', banD: 'A teacher blocked the character “{name}” because of its name. The account still works for the rest of the site. Ask your teacher to unblock it.', banDone: 'Banned “{name}”. This account can’t play the Word Farm until it is unbanned.', banErr: 'Couldn’t ban. Please try again.', banStaff: 'Teachers, admins and your own account can’t be banned.', bansEmpty: 'Nobody is banned.', unbanDone: 'Unbanned. The old name was replaced with a plain one; they can rename in Settings.', banBy: 'Banned by {who} · {d}', banNote: 'Teachers: tap ⋯ at the end of a row, then “Ban player”, if a name is inappropriate. A banned account still works but can’t enter the Farm.', bansNote: 'Unbanning replaces the old name with a plain one.', ipaT: 'Pronunciation (British)', cropsHere: 'Crops you can plant here', cropsHigher: 'Need a higher area: {list}', zoneUp: 'Area {n} and up', notHere: 'Can’t be planted here: {list}', noCropHere: 'The seeds in your bag can’t be planted in {area}: {list}. Buy other seeds at the Seed shop.', tWorth: 'Assets (crops, plots, animals)', tPlots: 'Land', tWords: 'Words', tRest: 'Restaurant', tLevel: 'Level', tCoins: 'Coins', lvShort: 'Lv {n}', cefrNone: 'None yet', tStreak: 'Day streak',
    visit: 'Visit', you: 'You', rankEmpty: 'Nobody is on the board yet.', rankErr: 'Could not load the leaderboard.',
    visiting: '{name}\'s farm', goHome: 'Go home',
    setT: 'Settings', sound: 'Sound', motion: 'Reduce motion', voiceVol: 'Voice volume', musicL: 'Background music', staleNote: 'Your farm was just updated. Reloading…', musicVol: 'Music volume', musicMissing: 'No music file yet.', mkGoodsS: 'Animals', voiceTry: 'Try it', voiceOff: 'Off', setQuick: 'Quick', setLangL: 'Language', setFullOff: 'Exit full screen',
    how: ['On a phone: walk with the joystick in the bottom-left corner; the yellow arrow shows where to go. On a computer: arrow keys or WASD, or click a building or a plot to walk there.',
      'Sowing: learn 1 new word, then choose its meaning correctly before the seeds go in. A little sign next to each plot shows its word.',
      'Crops only grow while watered, once per growth stage: listen to the plot\'s word and choose its meaning. Leave a crop thirsty for 1 game day (12 real minutes) and it wilts until you answer its word. A wilted crop left for 2 more game days (24 minutes) dies: answer 3 words to clear the plot.',
      'Day and night: one game day is 12 real minutes. At night crops grow at half speed and the seed shop is closed. After “Today\'s review” you can sleep in your house until morning.',
      'Grammar: each area teaches grammar topics in order (learn them in the Grammar Farm; tap its sign to open the grammar book). Cooking a dish in the kitchen needs one right answer on the topic you are learning.',
      'Harvesting: type the plot\'s word (from its meaning, into its example sentence, or from what you hear). Wrong means waiting 1 minute before trying again. The crops go into your bag.',
      'Coins come only from correct answers and from selling: sell crops at the seed shop, or cook them in the kitchen and sell the dishes at the Food stall for more. Animals (buy them at the Barn) ask a word too before they give you something.',
      'Little Farm {@teddy} (for kids 3–6) is its own field at the bottom right of the map, by the river: 90 first words with pictures and sounds, no reading or typing. It is optional, never needed for Area A1.',
      'Do “Today\'s review” every day to keep your streak {@flame}. Learnt words come back after 1, 3, 7, 14… days.',
      'To open a new area: learn enough words in the area before, finish its grammar at the Grammar Farm, pass the quiz at that area\'s sign, then pass the test at the School (80% correct). The order: Area A1, A2, B1, B2, C1, then C2.',
      'Tap “Report” (top right) to see your results and send a screenshot to your teacher.'],
    close: 'Close', listen: 'Listen', next: 'Next',
    reviewTitle: 'Due words review', practiceTitle: 'Practice · {topic}', answeredN: 'Answered {n}/{t}',
    askMeaning: 'Choose the meaning of this word', askWord: 'Which English word means', askListen: 'Which word do you hear?', askSpell: 'Put the letters in order',
    playAgain: 'Play again', clearSpell: 'Clear', right: 'Correct!', rightCoins: 'Correct! +{n} coins', askSay: 'Tap the mic and say this word out loud in English', sayGo: 'Tap to speak', sayListening: 'Listening… speak now!', sayScore: '{n}/10', sayPass: 'Passed! +{c} coins', sayAgain: 'You need more than 7 to pass. Listen again and try once more!', sayHeard: 'The computer heard: “{w}”', sayNone: 'Nothing heard. Tap the mic and speak a bit louder and clearer!', saySkip: 'Skip', sayNoMic: 'The microphone can’t be used (not allowed, or there isn’t one). Tap Skip to go on.', sayNoNet: 'Speaking needs an internet connection. Tap Skip to go on.', wrong: 'Not quite', answer: 'Answer: {en} – {vi}',
    growFaster: 'crops grow {m} min faster', grewT: 'Your crops grew {t} faster.',
    doneReviewT: 'You reviewed {n} words!', doneReviewD: '{r}/{n} correct. Correct words come back later next time.',
    donePracticeT: 'Practice finished!', donePracticeD: '{r}/{n} correct.', coinsWon: '+{n} coins', back: 'Back to the farm',
    qFirst: 'Go to an empty plot to sow seeds and learn your first word', qShop: 'Visit the seed shop to buy seeds', qPlant: 'Sow seeds to learn new words', qHarvest: 'Crops are ripe, time to harvest!',
    qReview: '{n} words are due for review', qAnimal: 'Buy an animal at the barn', qCollect: 'Your animals have something for you!', qCook: 'You have crops: cook a dish in the kitchen',
    qBuyPlot: 'Buy another plot to grow more', qWait: 'Your crops are growing. Review old words or walk around the farm', qGo: '(tap or click to go there)',
    checkT: 'Quick check', checkAsk: 'Choose the meaning of the word you just learnt', checkOk: 'Correct! Seeds sown. +{n} coins', seeAgain: 'See the word card again',
    aWater: 'Water', aRevive: 'Save the wilted crop', waterT: 'Watering', reviveT: 'Save the wilted crop', waterAsk: 'Listen to this plot\'s word, then choose its meaning',
    watered: 'Watered! The crop keeps growing. +{n} coins', revived: 'The crop is fresh again! +{n} coins', tryAgain: 'Try again', needWater: 'Needs water',
    harvT: 'Harvest', askType: 'Type the English word for', askFill: 'Type the missing word', askHear: 'Listen, then type the word you hear',
    checkBtn: 'Check', typePh: 'Type the English word…', pattern: 'Hint: {p}', harvOk: 'Correct! +{n} {crop} for your bag', harvNo: 'No harvest yet. Try again in 1 minute.',
    harvWait: 'Try again in {t}', harvLock: 'Not ready to harvest yet, try again in {t}.',
    animalOk: 'Correct! +{n} coins', needWords: 'Sow some seeds and learn a word first!',
    testT: 'Test to open Area {n}', testReady: 'You are ready! Go to the School and take the test to open Area {n}.', testBtn: 'Take the 10-word test',
    testPassT: '{r}/{t}, passed! Area {n} is open', testFailT: '{r}/{t}', testPassD: 'Well done! Sow seeds in the new area to learn new words.', testFailD: 'You need at least {p} correct. Review the words and grammar, then try again.',
    qTest: 'Area {n} is ready: take the test at the School', qStart: '(tap to start)', qWater: 'Your crop is thirsty: water it!', qWilt: 'A crop has wilted! Answer its word to save it', qDead: 'A crop has died! Answer 3 words to clear the plot', aClear: 'Clear the dead crop', clearSub: 'Answer {n} words right', clearT: 'Clearing the dead crop · {i}/{n}', clearOk: 'Right! {n} more to go.', clearAsk: 'Listen to the word, then choose its meaning', clearDone: 'The plot is clear! Plant new seeds.', featLockT: '{name} opens at level {n}', fsKitchen: 'The kitchen', fsMarket: 'The market', fsFish: 'Fishing', featLockD: 'You are level {l}. {x} more XP to reach level {m}. Grow crops, review words and do quests to level up faster.', lvGo: 'See my level', lvLock: '{@lock} Level {n}', ulKitchen: 'Kitchen: cook dishes', ulMarket: 'Market: trade with friends', ulFish: 'Fishing at the pond', ulDish: 'New dish: {name}', ulSkin: 'Costume: {name}', ulPet: 'Pet: {name}', lvSoonT: 'Coming up', qDaily: 'Today\'s review: {n} words at the Library to keep your streak', hbFar: 'Go to the {place} to use this button.', hbSign: 'area sign', hbWhere: 'Use it at: {place}',
    dailyT: 'Today\'s review', dailyDoneT: 'Today\'s review is done!', dailyDoneD: '{r}/{n} right first time. Streak: {s} {@flame}', dailyAgain: 'You finished today\'s review. Come back tomorrow to keep your streak!',
    bReport: 'Report', bReportL: 'Learning report for the teacher', reportT: 'Learning report', reportSub: 'Pollan word farm', rName: 'Student', rDate: 'Date',
    rZone: 'Level', rWords: 'Words learnt', rAcc: 'Accuracy', rStreak: 'Day streak', rSure: 'Known well', rAnswers: '{r}/{n} correct', rNoAcc: 'no answers yet',
    rMissed: 'The 10 most-missed words', rNoMiss: 'No wrong answers yet. Great work!', rTimes: 'missed {n}×', rShot: 'Take a screenshot of this report and send it to your teacher.',
    shopShut: 'The seed shop is closed at night. It opens again at 05:00.', aShopShut: 'Closed', shopOpens: 'Opens at 05:00', signShut: 'Closed',
    aSleep: 'Go to sleep', aSleepSub: 'Sleep until morning', sleepBtn: 'Sleep until morning', sleepNote: 'Sleeping skips the night: you wake up at 07:00.',
    sleepNo: 'Finish “Today\'s review” before you can sleep.', reviewNow: 'Review now', morningT: 'Good morning! {c}', zzz: 'Sleep well…',
    qShopNight: 'The shop is closed at night: sleep in your house or wait for morning', qSleep: 'It is dark: sleep in your house until morning',
    awayT: 'Welcome back! {n} farm days passed and your crops kept growing while you were away.', awayT0: 'Welcome back! Your crops kept growing while you were away.',
    bGram: 'Grammar', grT: 'Grammar · Area {n}', grSub: '{d}/{t} topics done', grNote: 'Learn the topics in order, from easy to hard. Get {n} answers right in a topic to finish it and open the next one. Cooking in the kitchen also asks about the topic you are on.',
    grLocked: 'Unlock Area {n} on the farm first.', grNone: 'No grammar topics for this area yet.', grRule: 'Rule', grFormula: 'Formula', grEx: 'Examples', grPractise: 'Practise ({d}/{n})', grReview: 'Review',
    grNow: 'Now', grDoneTag: 'Done', grLockTag: 'Locked', grCookT: 'Cooking · Grammar', grLessonT: 'New grammar topic', grToQ: 'Answer a question to cook', grAsk: 'Choose the word that fills the gap',
    grOkCook: 'Right! {dish} is cooked. +{n} coins', grOk: 'Right! +{n} coins', grNo: 'Not quite, so the dish is not cooked yet.', grNoP: 'Not quite.', grAns: 'Answer: {s}', grStep: 'Topic: {d}/{n} right', grFinished: 'Topic “{t}” done!', grNext: 'Next: {t}',
    grReadRule: 'Read the rule', grNextQ: 'Next question', grBackRest: 'Back to the kitchen', grBackBook: 'Back to grammar', grAllDone: 'All topics in this area are done. Practise any of them again.', rGram: 'Grammar: {n} topics done · Now: {t} · {d}/{m}', rGramAll: 'Grammar: {n} topics done',
    plotBuyT: 'Buy a plot', plotBuyQ: 'Buy this plot for {n} coins?', plotBuy: 'Buy', cancel: 'Cancel', plotNeed: 'You need {n} more coins.', plotSale: '{@lock} {n} coins',
    seeStruct: 'See the structure', seeWord: 'See the word', inVi: 'Tiếng Việt', inEn: 'English', meansT: '“{en}” means “{vi}”',
    qGram: 'Today’s grammar: {t} · {d}/{n} (+{c} coins bonus)', grBonus: 'Today’s grammar done! +{n} coins bonus', grFarmT: 'Grammar',
    joyHint: 'Drag to move', seeAll: 'See all ({n})', lvAreasT: 'Areas and levels', lvOpenA: 'Open', bMenu: 'Menu',
    rGramAcc: 'Right answers: {p}% ({r}/{n})', rWeak: 'Weakest topics: {list}',
    tutT: 'Quick guide', tutStep: 'Step {n} of {t}', tutNext: 'Next', tutBack: 'Back', tutSkip: 'Skip', tutGo: 'Start playing!', tutAgain: 'Show the guide again',
    tut1T: 'Welcome to the farm!', tut1: 'You are the Pollan penguin farmer. Growing crops here is how you learn English words.',
    tut1Touch: 'Drag the joystick in the bottom-left corner to walk. Tap a plot or a building to walk there.', tut1Keys: 'Walk with the arrow keys or WASD, and press E to act. Click a plot or a building to walk there.',
    tut2T: 'Sow seeds = learn new words', tut2: 'Go to an empty plot and sow seeds. Every seed teaches you one new word. Out of seeds? Buy more at the Seed Shop.',
    tut3T: 'Water = review words', tut3: 'When a crop is thirsty, answer its word to water it. A wrong answer shows you why. Wait too long and it wilts: answer right to save it. Wilted too long, it dies: answer 3 words to clear it.',
    tut4T: 'Harvest and sell', tut4: 'When a crop is ripe, answer one more question to harvest it. Sell your crops at the Seed Shop for coins, or cook them in the kitchen and sell the dishes at the Food stall.',
    tut5T: 'A little every day', tut5: 'Go to the Library and review every day to keep your streak. Sow seeds in the Grammar Farm to learn grammar and earn bonus coins. Not sure what to do next? Tap the hint at the top, or open the Map and look for the star.',
    sellAway: 'To sell your crops, walk to the Seed Shop.', shopNoteAway: 'Buy seeds for your bag, then sow them in an empty plot. Cheap seeds grow fast; dear seeds earn more.', siteMenu: 'Website menu', grToday: 'Today’s grammar: {t} · {d}/{n}. Finish it for +{c} coins bonus.',
    rGramT: 'Grammar', rGramDone: 'Topics done: {d}/{t}', rGramNow: 'Now: {t} ({d}/{n})', rGramAllDone: 'All open topics are done', rGramNone: 'No grammar answers yet.',
    rGramTopic: 'Accuracy by topic', rWeakT: 'Most-missed grammar topics',
    srcT: 'New words from', srcLittleS: 'pictures · {n}/{t}',
    lvT: 'Level {n}', lvBig: 'LEVEL UP!', lvGot: 'Rewards', lvCoins: '+{n} coins', lvOk: 'Awesome!', lvLeft: '{n} more XP to reach level {l}', lvNextT: 'Opens at level {n}', lvNone: 'You have unlocked everything. Keep levelling up for bonus coins!', lvHowT: 'How to earn XP', lvStarL: 'Level {n}, see details', lvNeedW: 'Need {n} words', lvTest: 'Take the test', lvPrev: 'Open Area {n} first', lvXP: '{x}/{need} XP', lvMax: 'Top level!', lvUp: '{@party} Level {n}! Bonus {c} coins.', lvOpens: 'New: {w}.', lvNext: 'Level {n} opens: {w}', lvHow: 'Earn XP by sowing, watering, harvesting, right answers, cooking, collecting from animals and filling truck orders.',
    truckT: 'Market truck', aTruck: 'Market truck', truckNote: 'Once a day the truck stops at your farm, asks for a few things and pays more than the Seed Shop.', truckShop: 'Shop pays: {n} coins', truckMiss: 'Not enough yet. Harvest or cook some more, then come back.', truckGive: 'Deliver · +{c} coins · +{x} XP', truckPaid: 'The truck paid {c} coins! It comes back tomorrow.', truckSub: 'Today’s order · {c} coins', truckSubOk: 'All ready! Deliver for {c} coins', qTruck: 'The market truck is waiting: deliver for {c} coins',
    gfT: 'Grammar Farm', gfCefr: 'A1–C2', gfSow: 'Grammar Farm: every seed teaches the grammar topic you are on, then asks 1 question. Watering and harvesting ask about that plot’s topic too.',
    gfLesson: 'Sow a grammar seed', gfCheck: 'Answer to sow the seed', gfSown: 'Right! The seed is sown.', gfLessonAgain: 'See the lesson again', gfLittle: 'The Grammar Farm opens when the Little Farm is finished.',
    gfPlus: '+1 grammar', qGramFarm: 'Sow a seed in the Grammar Farm to learn today’s grammar', gfNone: 'No grammar topic is open yet. Learn more words in Area A1.',
    littleSow: 'Little Farm: picture and sound words for small kids (3–6). Not needed before Area A1.', littleT: 'Little Farm', littleOpt: 'Little learner (3–6 years): pictures and sounds, no reading', littleSet: 'Little Farm: pictures and sounds for small kids (3–6)',
    littleDone: 'Little Farm is finished! Go to Area A1 for new A1 words.', askPic: 'Listen and tap the picture', picN: 'Picture {n}', cookPicT: 'Cooking',
    sellT: 'Sell your crops', buySeedsT: 'Buy seeds', sell1: 'Sell 1 · {n}', sellAll: 'Sell all · {n}', sold: 'Sold {n} × {crop}: +{c} coins', each: '{n} coins each',
    qSell: 'You have crops in your bag: sell them at the seed shop', penEmpty: '{@cow} Buy animals here', bagSell: 'Sell crops at the seed shop, or cook them in the kitchen.',
    unzoom: 'Back to normal size', unzoomPinch: 'Pinch with two fingers to zoom out', sureQ: 'Tap again: {what}', quitQ: 'Stop now? Your answers so far are saved.', quitGo: 'Keep going', quitStop: 'Stop', fsT: 'Full screen on iPhone',
    fsD: 'Safari on iPhone does not let a web page fill the whole screen, so the address bar stays. To play full screen, add the farm to your Home Screen:',
    fsSteps: ['Tap the Share button (a square with an arrow pointing up) in Safari\'s bar.', 'Scroll down, choose “Add to Home Screen”, then tap “Add”.', 'Open the farm from the new Pollan icon on your Home Screen: the game fills the whole screen.'],
    fsNote: 'The first time you open it from the icon, log in once more, then open the farm from the menu. Turn your phone sideways to see more.', fsOk: 'Got it',
    min: '{n} min', hr: '{n} h', hrmin: '{h} h {m} min', sec: '{n} s', minsec: '{m} min {s} s', labelShop: 'Seed shop', labelBarn: 'Barn', labelBoard: 'Notice board', labelHouse: 'Home', labelRest: 'Kitchen', labelStall: 'Food stall', labelMap: 'Map', guideT: 'Signpost', guideLead: 'The arrows show the way from this crossroads. Press “Go” to walk there.', goBtn: 'Go', steps: '{n} steps', aGuide: 'Read the signpost', aStreet: 'Read the street name', aMapB: 'Look at the map', mapT: 'Farm map', mapLead: 'Tap a place on the map to walk there.', youHere: 'You are here', nextJob: 'Next job', dich: 'Vietnamese', dichHide: 'Hide', dirAria: 'Directions', dirClose: 'Close directions', dUp: 'Up', dDown: 'Down', dLeft: 'Left', dRight: 'Right', aStall: 'Food stall', stallT: 'Food stall', stallNote: 'Sell your cooked dishes here. Dishes sell for more coins than crops.', stallEmpty: 'Nothing to sell yet. Cook a dish in the kitchen first.', stallSub: '{n} dishes to sell', goStall: 'Go to the food stall', goKitchen: 'Go to the kitchen', qStall: 'You have cooked dishes: sell them at the Food stall', cookedGo: 'Cooked dishes: {n}. Sell them at the Food stall next door.'
  };
  var EN_STATIC = {
    title: 'Word farm', brandSub: 'English centre', navAbout: 'About', navProgrammes: 'Programmes', navApproach: 'Our approach',
    navActivities: 'Activities', navAdmissions: 'Admissions', navGames: 'Games', navContact: 'Contact', langLabel: 'Language', login: 'Log in', menuOpen: 'Open menu'
  };
  var TX = lang === 'en' ? EN : VI;
  function t(k, v) {
    var s = TX[k] != null ? TX[k] : k;
    if (v) Object.keys(v).forEach(function (n) { s = String(s).split('{' + n + '}').join(v[n]); });
    return s;
  }
  doc.documentElement.lang = lang;
  if (lang === 'en') {
    doc.title = 'Word farm | Pollan Academy';
    doc.querySelectorAll('[data-t]').forEach(function (el) { var k = el.getAttribute('data-t'); if (EN_STATIC[k]) el.textContent = EN_STATIC[k]; });
    var mn = $('main-nav'); if (mn) mn.setAttribute('aria-label', 'Main');
  }

  /* ---------- the site header: language switch, phone menu, the logged-in name ---------- */
  function setLang(l) {
    try { localStorage.setItem('pollan-lang', l); } catch (e) {}
    flush(); var u = new URL(location.href); u.searchParams.delete('lang'); location.replace(u.href);
  }
  function savedLogin() {
    try { var v = JSON.parse(localStorage.getItem('sb-tdnhmpcyfnhgbnfgengk-auth-token') || 'null'); return v && v.refresh_token ? v : null; } catch (e) { return null; }
  }
  function accountButton(name, out) {
    var label = doc.querySelector('.site-header .login-btn [data-t="login"], .site-header .login-btn .acct');
    if (!label) return;
    var btn = label.parentNode;
    if (out) { label.className = ''; label.setAttribute('data-t', 'login'); label.textContent = lang === 'en' ? 'Log in' : 'Đăng nhập'; btn.classList.remove('is-logged-in'); btn.removeAttribute('title'); btn.setAttribute('href', 'portal.html?from=farm&lang=' + lang); return; }
    var saved = savedLogin(); if (!saved) return;
    var id = saved.user && saved.user.id;
    if (!name) { try { var c = JSON.parse(localStorage.getItem('pollan-me') || 'null'); if (c && c.id === id) name = c.name; } catch (e) {} }
    label.removeAttribute('data-t'); label.className = 'acct'; btn.classList.add('is-logged-in');
    name = String(name || '').trim();
    if (!name) { label.textContent = lang === 'en' ? 'My account' : 'Tài khoản'; return; }
    var ws = name.split(/\s+/);
    label.textContent = ws.length > 2 ? ws.slice(-2).join(' ') : name;
    label.classList.add('login-name'); btn.title = name;
  }
  (function () {
    doc.querySelectorAll('.site-header .lang-switch button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
      b.addEventListener('click', function () {
        if (b.dataset.lang !== lang) setLang(b.dataset.lang);
      });
    });
    accountButton();
    var nav = $('main-nav'), toggle = doc.querySelector('.menu-toggle');
    if (!nav || !toggle) return;
    var label = toggle.querySelector('.visually-hidden');
    function setMenu(open, back) {
      toggle.setAttribute('aria-expanded', String(open)); nav.classList.toggle('is-open', open); doc.body.classList.toggle('nav-open', open);
      label.textContent = lang === 'en' ? (open ? 'Close menu' : 'Open menu') : (open ? 'Đóng menu' : 'Mở menu');
      if (open) { var a = nav.querySelector('a'); if (a) a.focus({ preventScroll: true }); } else if (back) toggle.focus();
    }
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a') && nav.classList.contains('is-open')) setMenu(false); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) setMenu(false, true); });
    window.matchMedia('(min-width: 1081px)').addEventListener('change', function (mq) { if (mq.matches && nav.classList.contains('is-open')) setMenu(false); });
  })();

  (function () {   // computers: the greeting band sits inside the header, so the two make one thin bar
    var mq = window.matchMedia('(min-width: 1024px)');
    function place() {
      var band = doc.querySelector('.fest-band'), inner = doc.querySelector('.site-header .header-inner'), hd = doc.querySelector('.site-header');
      if (!band || !inner || !hd) return;
      if (mq.matches) { var br = inner.querySelector('.brand'); if (band.parentNode !== inner) inner.insertBefore(band, br ? br.nextSibling : inner.firstChild); }
      else if (band.parentNode === inner) hd.parentNode.insertBefore(band, hd.nextSibling);
    }
    place(); setTimeout(place, 300); setTimeout(place, 1500); window.addEventListener('load', place);
    mq.addEventListener('change', place);
  })();

  /* ---------- small helpers ---------- */
  function h(tag, attrs, kids) {
    var el = doc.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'text') pxText(el, v);                      /* {@name} in a text shows that pixel icon */
      else if (k === 'html') el.innerHTML = v;              /* only ever our own SVG markup */
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    (kids || []).forEach(function (c) { if (c != null) { if (typeof c === 'string') pxText(el, c, true); else el.appendChild(c); } });
    return el;
  }
  /* pixel icons inside texts: '{@lock} Cấp 3' shows PX_ICON.lock (pixel-icons.js) then the words. Never emoji: they look different on every phone */
  var PX_SPLIT = /\{@(\w+)\}/;
  function pxEl(name) { var s = doc.createElement('span'); s.className = 'px-t'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = (window.PX_ICON || {})[name] || ''; return s; }
  function pxText(el, s, add) {   // sets (or, with add, appends) a text that may hold {@name} icons
    s = s == null ? '' : String(s);
    if (s.indexOf('{@') < 0) { if (add) el.appendChild(doc.createTextNode(s)); else el.textContent = s; return; }
    if (!add) el.textContent = '';
    s.split(PX_SPLIT).forEach(function (p, i) {
      if (i % 2 && (window.PX_ICON || {})[p]) el.appendChild(pxEl(p));
      else if (p) el.appendChild(doc.createTextNode(i % 2 ? '{@' + p + '}' : p));
    });
  }
  /* the same on the canvas: an icon is a square a little taller than the letters, in whole steps of 8 px so its pixels stay sharp */
  function cIc(g) { var m = /(\d+(?:\.\d+)?)px/.exec(g.font), k = (m ? +m[1] : 12) * 1.15; return k < 22 ? 16 : Math.round(k / 8) * 8; }
  function cWidth(g, s) {   // measureText().width for a text that may hold {@name} icons
    s = String(s); if (s.indexOf('{@') < 0) return g.measureText(s).width;
    var w = 0, ic = cIc(g); s.split(PX_SPLIT).forEach(function (p, i) { w += i % 2 ? ic : g.measureText(p).width; }); return w;
  }
  function cText(g, s, x, y) {   // fillText that draws {@name} as pixel icons (keeps textAlign; textBaseline 'middle' puts the icon on the middle line)
    s = String(s); if (s.indexOf('{@') < 0) { g.fillText(s, x, y); return; }
    var al = g.textAlign, bl = g.textBaseline, ic = cIc(g), w = cWidth(g, s), cx = al === 'center' ? x - w / 2 : al === 'right' || al === 'end' ? x - w : x;
    var top = bl === 'middle' ? y - ic / 2 : bl === 'top' ? y : y - ic * .8, sm = g.imageSmoothingEnabled;
    g.textAlign = 'left';
    s.split(PX_SPLIT).forEach(function (p, i) {
      if (i % 2) { var c = window.PX_ICON_CANVAS ? window.PX_ICON_CANVAS(p) : null; if (c) { g.imageSmoothingEnabled = false; g.drawImage(c, Math.round(cx), Math.round(top), ic, ic); } cx += ic; }
      else if (p) { g.fillText(p, cx, y); cx += g.measureText(p).width; }
    });
    g.textAlign = al; g.imageSmoothingEnabled = sm;
  }
  function hash(s) { var x = 2166136261; for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dayStr(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return dayStr(new Date()); }
  function addDays(n) { var d = new Date(); d.setDate(d.getDate() + n); return dayStr(d); }
  function fmtNum(n) { return Math.round(n).toLocaleString(lang === 'en' ? 'en-US' : 'de-DE'); }
  function secs(ms) { var x = Math.max(1, Math.ceil(ms / 1000)); return Math.floor(x / 60) + ':' + pad(x % 60); }
  function fmtDur(ms) {   // real time, as on a clock: 45 giây, 2 phút, 1 phút 30 giây
    var x = Math.max(1, Math.ceil(ms / 1000));
    if (x < 60) return t('sec', { n: x });
    var m = Math.floor(x / 60), r = x % 60;
    if (m >= 60) { var hh = Math.floor(m / 60), mm = m % 60; return mm ? t('hrmin', { h: hh, m: mm }) : t('hr', { n: hh }); }
    return r ? t('minsec', { m: m, s: r }) : t('min', { n: m });
  }
  var ICON = {
    gear: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2.5" width="6" height="11.5" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg>',
    speak: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
    coin: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#FFC531" stroke="#B37A00" stroke-width="1.6"/><circle cx="12" cy="12" r="5.6" fill="none" stroke="#E0A100" stroke-width="1.4"/><path d="M10.5 9.5h2.2a1.6 1.6 0 0 1 0 3.2h-2.2V8.5v7" fill="none" stroke="#9A6A00" stroke-width="1.5" stroke-linecap="round"/></svg>',
    book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5z"/></svg>',
    bookC: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5z" fill="#4FA3FF" stroke="#1F6FB2" stroke-width="1.5"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5z" fill="#7CC4FF" stroke="#1F6FB2" stroke-width="1.5"/></svg>',
    flame: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21c-4 0-6.5-2.6-6.5-6 0-3.2 2.3-5 3.6-7.6.4 1.6 1.300 2.6 2.4 3.1C11.6 7.6 12.4 5 15 3c-.3 3 3.5 5.3 3.5 10.5 0 4.6-2.7 7.5-6.5 7.5z" fill="#FF8A3D" stroke="#E2621B" stroke-width="1.3" stroke-linejoin="round"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4"/></svg>',
    bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8h12l-1 12H7z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>',
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    map: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6z"/><path d="M9 4v14M15 6v14"/></svg>',
    expand: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    shrink: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>',
    sun: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8v2.8M12 19.4v2.8M1.8 12h2.8M19.4 12h2.8M4.8 4.8l2 2M17.2 17.2l2 2M4.8 19.2l2-2M17.2 6.8l2-2" fill="none" stroke="#E39B00" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="12" r="5.2" fill="#FFC531" stroke="#E39B00" stroke-width="1.5"/></svg>',
    moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a8.6 8.6 0 1 0 11.1 11.1z" fill="#FFE59A" stroke="#8A6D1E" stroke-width="1.5" stroke-linejoin="round"/><circle cx="18.2" cy="4.6" r="1.1" fill="#FFC531"/><circle cx="21" cy="8.4" r=".8" fill="#FFC531"/></svg>',
    grammar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 19 7.5 5l5 14M4.3 14h6.4"/><circle cx="17.5" cy="15.6" r="3.4"/><path d="M20.9 11.8V19"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#FFF3C4" stroke="#B37A00" stroke-width="1.6"/><path d="M12 7v5l3.5 2" fill="none" stroke="#7A5200" stroke-width="1.8" stroke-linecap="round"/></svg>',
    sprout: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21v-9"/><path d="M12 12c0-4 3-6 7-6 0 4-3 6-7 6zM12 14c0-3-2.5-5-6-5 0 3 2.5 5 6 5z"/></svg>',
    report: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8v3H8z"/><path d="M8 5.5H6a1 1 0 0 0-1 1V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V6.5a1 1 0 0 0-1-1h-2"/><path d="M8.5 15.5v2M12 12.5v5M15.5 10v7.5"/></svg>',
    can: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 10h10v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M15 12l5-4M8 10V7a2 2 0 0 1 4 0v3"/></svg>'
  };
  /* the pixel-art set (pixel-icons.js) replaces the line icons; the line ones stay if that file did not load */
  var PX = window.PX_ICON || {};
  Object.keys(PX).forEach(function (k) { if (k !== 'star') ICON[k] = PX[k]; });
  function iconImg(canvas, size) { var im = new Image(); im.src = canvas.toDataURL(); im.alt = ''; im.width = im.height = size || 44; if (size) im.style.cssText = 'width:' + size + 'px;height:' + size + 'px'; return im; }

  /* ---------- settings kept on this device ---------- */
  function pref(k, d) { try { var v = localStorage.getItem('pollan-farm-' + k); return v == null ? d : v === '1'; } catch (e) { return d; } }
  function setPref(k, v) { try { localStorage.setItem('pollan-farm-' + k, v ? '1' : '0'); } catch (e) {} }
  var soundOn = pref('sound', true);
  var voiceVol = (function () { try { var v = parseInt(localStorage.getItem('pollan-farm-voice'), 10); return isNaN(v) ? 80 : Math.max(0, Math.min(100, v)); } catch (e) { return 80; } })();   // 0-100, 80 = a little louder than the recordings
  var calm = pref('calm', !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches));

  /* ---------- little sounds, made on the fly (no files) ---------- */
  var actx = null;
  function sfx(kind) {
    if (!soundOn) return;
    try {
      audio();
      var notes = { talk: [587, 659, 523], coin: [988, 1319], plant: [262, 330], harvest: [659, 880, 1175], buy: [523, 659, 784], wrong: [196, 165], right: [784, 1047], unlock: [523, 659, 784, 1047] }[kind] || [440];
      var now = actx.currentTime;
      notes.forEach(function (f, i) {
        var o = actx.createOscillator(), g = actx.createGain();
        o.type = kind === 'wrong' ? 'triangle' : kind === 'talk' ? 'sine' : 'square'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, now + i * .07); g.gain.exponentialRampToValueAtTime(.045, now + i * .07 + .01); g.gain.exponentialRampToValueAtTime(.0001, now + i * .07 + .14);
        o.connect(g); g.connect(actx.destination); o.start(now + i * .07); o.stop(now + i * .07 + .16);
      });
    } catch (e) {}
  }

  function tone(t0, f0, f1, dur, vol) {
    var o = actx.createOscillator(), g = actx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + dur * .25); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    o.connect(g); g.connect(actx.destination); o.start(t0); o.stop(t0 + dur + .02);
  }
  var ambT = 2;
  function ambient(dt) {
    if (!soundOn || !actx || actx.state !== 'running' || mode !== 'play' || doc.hidden || busy()) return;
    if ((ambT -= dt) > 0) return;
    var hr = gameHour(), t0 = actx.currentTime + .02, i;
    try {
      if (hr >= 5.5 && hr < 19) {   // a bird: two to four quick rising whistles
        var n = 2 + Math.floor(Math.random() * 3), f = 2400 + Math.random() * 1500, up = 1.2 + Math.random() * .35;
        for (i = 0; i < n; i++) tone(t0 + i * .12, f, f * up, .08, .016);
        ambT = 2 + Math.random() * 5;
      } else if (hr >= 19.5 || hr < 5) {   // a cricket: three fast high pulses
        var fc = 4200 + Math.random() * 600;
        for (i = 0; i < 3; i++) tone(t0 + i * .06, fc, fc * 1.01, .035, .008);
        ambT = .45 + Math.random() * 1.1;
      } else ambT = 1;
    } catch (e) { ambT = 5; }
  }

  /* ---------- speech: a recorded voice for every word (audio/words), the device voice as a fallback ---------- */
  var canTTS = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function';
  var voice = null;
  function pickVoice() {
    if (!canTTS) return;
    var vs = speechSynthesis.getVoices() || [];
    voice = vs.filter(function (v) { return /^en[-_]US/i.test(v.lang); })[0] || vs.filter(function (v) { return /^en[-_]GB/i.test(v.lang); })[0] || vs.filter(function (v) { return /^en/i.test(v.lang); })[0] || null;
  }
  if (canTTS) { pickVoice(); try { speechSynthesis.addEventListener('voiceschanged', pickVoice); } catch (e) {} }
  function tts(text) {
    if (!canTTS) return;
    if (!voiceVol) return;
    duck(900 + String(text).length * 70);
    try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(text); u.lang = voice ? voice.lang : 'en-US'; if (voice) u.voice = voice; u.rate = .85; u.volume = elVol(); speechSynthesis.speak(u); } catch (e) {}
  }
  // Each level is one or two MP3s (<level>.mp3, <level>-2.mp3); POLLAN_AUDIO says where each word starts and ends in them.
  var REC = window.POLLAN_AUDIO || {}, recAt = {}, AUDIO_V = '20261211';
  Object.keys(REC).forEach(function (k) { Object.keys(REC[k]).forEach(function (w) { if (!recAt[w]) recAt[w] = k; }); });
  var canWA = !!((window.AudioContext || window.webkitAudioContext) && window.fetch), canRec = Object.keys(recAt).length > 0;
  var canSpeak = canTTS || canRec;
  /* One sentence or word cut out as its own short clip: some browsers (iPhone Safari) ignore a start offset into a long file. */
  var clips = {};
  function clipOf(c, key, buf, tm) {
    if (clips[key]) return clips[key];
    var sr = buf.sampleRate, a = Math.max(0, Math.floor(tm[0] * sr)), b = Math.min(buf.length, Math.ceil(tm[1] * sr) + Math.floor(sr * .05)), len = Math.max(1, b - a);
    var out = c.createBuffer(buf.numberOfChannels, len, sr);
    for (var ch = 0; ch < buf.numberOfChannels; ch++) out.getChannelData(ch).set(buf.getChannelData(ch).subarray(a, a + len));
    return (clips[key] = out);
  }
  /* No Web Audio, or the file would not decode: play the piece with a plain audio element (#t=start,end) */
  var elA = null;
  function playEl(src, tm, text) {
    try {
      if (elA) elA.pause();
      if (!voiceVol) return;
      duck((tm[1] - tm[0]) * 1000);
      elA = new Audio(src + '#t=' + tm[0] + ',' + (tm[1] + .05)); elA.preload = 'auto'; elA.volume = elVol();
      var pr = elA.play(); if (pr && pr.catch) pr.catch(function () { tts(text); });
    } catch (e) { tts(text); }
  }
  /* Phones only let a page make sound after a tap: wake the sound up on the first tap (and again after the phone paused it),
     and start loading the recordings the student is likely to hear first. */
  var warmedArea = false;
  function unlockAudio() {
    if (!canWA) return;
    try { var c = audio(), b = c.createBuffer(1, 1, 22050), src = c.createBufferSource(); src.buffer = b; src.connect(c.destination); src.start(0); } catch (e) {}
    if (!warmedArea) { warmedArea = true; setTimeout(warmArea, 400); }
  }
  ['touchend', 'pointerdown', 'click', 'keydown'].forEach(function (ev) { window.addEventListener(ev, function () { if (!warmedArea || !actx || actx.state !== 'running') unlockAudio(); musicUnlock(); }, true); });
  function warmArea() {
    try {
      if (mode !== 'play' || !farm) return;
      var ai = littleNow() ? -1 : currentArea(), list = AR(ai).words;
      warm(list.filter(function (w) { return !st(w); }).slice(0, 12).concat(learnedWords(ai).slice(-12)));
    } catch (e) {}
  }
  var recBuf = {}, recBad = {}, recSrc = null, recSeq = 0;
  var MUSIC = null;   // the Music Corner (farm-music.js): all background music; made after the game starts, so a music problem never stops the farm
  function musicUnlock() { if (MUSIC) { try { MUSIC.unlock(); } catch (e) { if (window.console) console.error(e); } } }
  function duck(ms) { if (MUSIC) { try { MUSIC.duck(ms); } catch (e) {} } }   // the music steps back while a word or sentence is spoken
  document.addEventListener('visibilitychange', function () { if (!MUSIC) return; try { if (doc.hidden) MUSIC.pause(); else MUSIC.resume(); } catch (e) {} });
  var voiceGain = null;
  function voiceLevel() { return voiceVol / 100 * 2.2; }   // 80 -> about 1.75x: the recordings are on the quiet side
  function voiceOut(c) {
    if (!voiceGain || voiceGain.context !== c) {
      voiceGain = c.createGain();
      try { var lim = c.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .15; voiceGain.connect(lim); lim.connect(c.destination); }
      catch (e) { voiceGain.connect(c.destination); }
    }
    voiceGain.gain.value = voiceLevel();
    return voiceGain;
  }
  function elVol() { return Math.min(1, voiceVol / 80); }
  function audio() {
    try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) {} // play even when an iPhone is on silent (set before the sound starts)
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state !== 'running' && actx.state !== 'closed') { try { actx.resume(); } catch (e) {} }
    return actx;
  }
  function loadLevel(k) {
    if (!recBuf[k]) {
      var c = audio();
      recBuf[k] = fetch('audio/words/' + k + '.mp3?v=' + AUDIO_V).then(function (r) {
        if (!r.ok) throw new Error('audio ' + r.status);
        return r.arrayBuffer();
      }).then(function (ab) {
        return new Promise(function (ok, no) { c.decodeAudioData(ab, ok, no); }); // callback form for older Safari
      });
      recBuf[k].catch(function () { recBad[k] = true; recBuf[k] = null; });
    }
    return recBuf[k];
  }
  function warm(words) { // start fetching the levels a lesson needs
    if (!canRec || !canWA) return;
    var seen = {};
    words.forEach(function (w) { var k = recAt[w.en.toLowerCase()]; if (k && !seen[k] && !recBad[k]) { seen[k] = 1; loadLevel(k); } });
  }
  function playClip(c, clip, file, tm, text) {
    function go() { var s = c.createBufferSource(); s.buffer = clip; s.connect(voiceOut(c)); s.start(0); recSrc = s; duck(clip.duration * 1000); }
    if (c.state === 'running') return go();
    var p = null; try { p = c.resume(); } catch (e) {}
    if (p && p.then) p.then(function () { if (c.state === 'running') go(); else playEl(file, tm, text); }, function () { playEl(file, tm, text); }); else go();
  }
  function ttsBusy() { try { return canTTS && (speechSynthesis.speaking || speechSynthesis.pending); } catch (e) { return false; } }
  function speak(text) {
    if (!voiceVol) return;
    var w = String(text).toLowerCase(), k = recAt[w];
    if (!k) { tts(text); return; }
    var tm = REC[k][w], file = 'audio/words/' + k + '.mp3?v=' + AUDIO_V;
    if (!canWA || recBad[k]) { playEl(file, tm, text); return; }
    var my = ++recSeq, c, late = false;
    try { c = audio(); if (canTTS) speechSynthesis.cancel(); } catch (e) { playEl(file, tm, text); return; }
    if (recSrc) { try { recSrc.stop(); } catch (e) {} recSrc = null; }
    // slow phone connection: speak with the device voice instead of leaving the player waiting;
    // a phone without a device voice (Zalo's and Facebook's own browsers) waits for the recording instead of staying silent
    var timer = canTTS ? setTimeout(function () { if (my === recSeq) { late = true; tts(text); } }, 4000) : 0;
    loadLevel(k).then(function (buf) {
      clearTimeout(timer);
      if (my !== recSeq || (late && ttsBusy())) return;
      playClip(c, clipOf(c, 'w:' + k + ':' + w, buf, tm), file, tm, text);
    }).catch(function () { clearTimeout(timer); if (my === recSeq && !late) playEl(file, tm, text); });
  }
  function speakBtn(text, cls) {
    if (!canSpeak) return null;
    return h('button', { type: 'button', 'class': cls || 'speak', 'aria-label': t('listen') + ': ' + text, html: ICON.speak, onclick: function (e) { e.stopPropagation(); speak(text); } });
  }

  /* ---------- the words: five areas, Khu 1 · A1–A2 up to Khu 5 · C2 (the list itself is in words.js) ---------- */
  var AREAS = [
    { cefr: 'A1', levels: ['starters', 'movers'] }, { cefr: 'A2', levels: ['flyers', 'ket'] }, { cefr: 'B1', levels: ['pet'] },
    { cefr: 'B2', levels: ['b2'] }, { cefr: 'C1', levels: ['c1'] }, { cefr: 'C2', levels: ['c2'] }
  ];
  var LEVEL_CEFR = { little: 'Pre-A1', starters: 'A1', movers: 'A1', flyers: 'A2', ket: 'A2', pet: 'B1', b2: 'B2', c1: 'C1', c2: 'C2' };
  var POS = { n: ['danh từ', 'noun'], v: ['động từ', 'verb'], adj: ['tính từ', 'adjective'], adv: ['trạng từ', 'adverb'], phr: ['cụm từ', 'phrase'],
    prep: ['giới từ', 'preposition'], pron: ['đại từ', 'pronoun'], det: ['từ hạn định', 'determiner'], conj: ['liên từ', 'conjunction'], int: ['thán từ', 'interjection'] };
  /* ---------- grammar: topics in grammar.js, taught in order inside each area (Khu 1 holds A1, A2 and A2+) ---------- */
  var GR_AREA = { 'A1': 0, 'A2': 1, 'A2+': 1, 'B1': 2, 'B2': 3, 'C1': 4, 'C2': 5 }, GR_NEED = 3, GR_BONUS = 30;
  var GRAMMAR = [];
  (window.POLLAN_GRAMMAR || []).forEach(function (g) {
    var ai = GR_AREA[g.level];
    if (ai == null || !g.topic || !g.questions || !g.questions.length) return;
    var qs = g.questions.map(function (q) {   // ["sentence", RIGHT, wrong…] or { q, answers: [RIGHT, wrong…], why, whyVi }
      if (Array.isArray(q)) return q.slice();
      if (!q || !q.q || !Array.isArray(q.answers)) return null;
      var a = [q.q].concat(q.answers); a.why = q.why || ''; a.whyVi = q.whyVi || ''; return a;
    }).filter(function (q) { return q && q.length >= 3 && String(q[0]).indexOf('___') >= 0; });
    var norm = function (x) { return String(x || '').replace(/<[^>]+>/g, '').replace(/[.!?\s]+$/, '').trim().toLowerCase(); };
    var shown = (g.examples || []).map(function (e) { return norm(e && e[0]); }).concat((Array.isArray(g.forms) ? g.forms : []).map(function (f) { return norm(f && f[2]); }));
    var copy = function (q) { return shown.indexOf(norm(String(q[0]).replace(/_{3,}/, q[1]))) >= 0; };
    qs = qs.filter(function (q) { return !copy(q); }).concat(qs.filter(copy));   // same sentence as the lesson: ask it last
    GRAMMAR.push({ id: g.level + '|' + g.topic, level: g.level, cat: g.category || '', topic: g.topic, name: lang === 'vi' && g.topicVi ? g.topicVi : g.topic, explain: g.explain || [], formula: g.formula || '', examples: g.examples || [],
      forms: Array.isArray(g.forms) ? g.forms.filter(function (r) { return r && r[1]; }) : [], qs: qs, area: ai });
  });
  GRAMMAR = GRAMMAR.filter(function (g) { return g.qs.length; });
  /* the grammar an area asks for before its School test: every topic of its level (the harder A2+ topics in Khu A2 stay as extra practice) */
  function isGate(g) { return g.level !== 'A2+'; }
  GRAMMAR.sort(function (a, b) { return a.area - b.area || (isGate(a) ? 0 : 1) - (isGate(b) ? 0 : 1); });   // stable: keeps the file's order inside each group
  function gateTopics(ai) { return GRAMMAR.filter(function (g) { return g.area === ai && isGate(g); }); }
  function gateDone(ai) { return gateTopics(ai).every(function (g) { return grDone(g); }); }
  function posLabel(p) { var x = POS[p]; return !x ? p : lang === 'en' ? x[1] : p + ' · ' + x[0]; }
  AREAS.forEach(function (a) { a.topics = []; a.words = []; });
  var LITTLE = { cefr: 'Pre-A1', topics: [], words: [] };   // Little Farm: picture words for kids 3–6, sown in Area 1's plots
  var WORD = {}, ALL = [];
  (window.POLLAN_WORDS || []).forEach(function (g) {
    var lit = g.level === 'little', ai = lit ? 0 : -1;
    if (!lit) AREAS.forEach(function (a, i) { if (a.levels.indexOf(g.level) >= 0) ai = i; });
    if (ai < 0) return;
    var home = lit ? LITTLE : AREAS[ai], topic = { area: ai, little: lit, en: g.topic[0], vi: g.topic[1], words: [] };
    g.words.forEach(function (w) {
      var id = g.level + ':' + String(w[0]).toLowerCase();
      if (WORD[id]) return;
      var o = { id: id, en: w[0], vi: w[1], ex: w[2] || '', pos: w[3] || '', exVi: w[4] || '', cefr: LEVEL_CEFR[g.level] || AREAS[ai].cefr, area: ai, topic: topic, little: lit, pic: lit ? String(w[5] || '') : '', ipa: (window.POLLAN_IPA || {})[String(w[0]).toLowerCase()] || '' };
      WORD[id] = o; topic.words.push(o); home.words.push(o); ALL.push(o);
    });
    home.topics.push(topic);
  });
  /* labelled facts, one per line: "Thời gian trồng: 4 giờ" */
  function facts(rows, cls) { return h('span', { 'class': 'facts' + (cls ? ' ' + cls : '') }, rows.map(function (r) { return h('span', { 'class': 'fact' + (r[2] ? ' ' + r[2] : '') }, [h('span', { 'class': 'fk', text: r[0] + ': ' }), h('b', { text: r[1] })]); })); }
  function topicName(tp) { return lang === 'en' ? tp.en : tp.vi; }
  /* how a word is said (British IPA, ipa.js) and its level chip (A1 to C2) */
  function ipaEl(w, cls) { return w.ipa ? h('span', { 'class': cls || 'ipa', lang: 'en', title: t('ipaT'), text: '/' + w.ipa + '/' }) : null; }
  var LV_COL = { 'Pre-A1': '#D9548F', A1: '#2E9E44', A2: '#1E9C8A', B1: '#2F6FD0', B2: '#7B4FD6', C1: '#E2781B', C2: '#D23A3A' };
  function cefrEl(w) { return w.cefr ? h('span', { 'class': 'cefr', style: 'background:' + (LV_COL[w.cefr] || '#1F6FB2'), text: w.cefr }) : null; }
  function spellable(w) { return /^[a-z]{3,10}$/.test(w.en); }
  function need(ai) { return Math.min(40, Math.ceil(AREAS[ai].words.length / 2)); }

  /* ---------- the economy ---------- */
  /* min = grow time in game hours, which is also real minutes (1 game hour = 1 real minute); area = the area that must be open */
  var CROPS = [
    { id: 'radish', en: 'radish', vi: 'củ cải', cost: 10, sell: 30, min: 2 },
    { id: 'wheat', en: 'wheat', vi: 'lúa mì', cost: 20, sell: 50, min: 4 },
    { id: 'potato', en: 'potato', vi: 'khoai tây', cost: 30, sell: 70, min: 6 },
    { id: 'carrot', en: 'carrot', vi: 'cà rốt', cost: 40, sell: 90, min: 8 },
    { id: 'bean', en: 'bean', vi: 'đậu', cost: 50, sell: 110, min: 10 },
    { id: 'sunflower', en: 'sunflower', vi: 'hoa hướng dương', cost: 60, sell: 130, min: 12 },
    { id: 'corn', en: 'corn', vi: 'ngô', cost: 80, sell: 170, min: 16, area: 2 },
    { id: 'watermelon', en: 'watermelon', vi: 'dưa hấu', cost: 100, sell: 210, min: 20, area: 3 }
  ];
  var OLD_CROP = { bokchoy: 'radish', tomato: 'potato', pumpkin: 'carrot', rice: 'wheat' };   // seeds from the first version of the game
  var ANIMALS = [
    { id: 'chicken', en: 'chicken', vi: 'gà', price: 300, min: 3, pen: 'egg', pvi: 'trứng gà', val: 15, gid: 'egg' },
    { id: 'duck', en: 'duck', vi: 'vịt', price: 450, min: 4, pen: 'duck egg', pvi: 'trứng vịt', val: 20, gid: 'duckegg' },
    { id: 'pig', en: 'pig', vi: 'heo', price: 700, min: 8, pen: 'truffle', pvi: 'nấm truffle', val: 40, gid: 'truffle' },
    { id: 'sheep', en: 'sheep', vi: 'cừu', price: 900, min: 10, pen: 'wool', pvi: 'len', val: 50, gid: 'wool' },
    { id: 'cow', en: 'cow', vi: 'bò', price: 1200, min: 12, pen: 'milk', pvi: 'sữa', val: 65, gid: 'milk' }
  ];
  /* the restaurant: crops in, a dish out, sold for more than the crops */
  var DISHES = [
    { id: 'salad', en: 'radish salad', vi: 'gỏi củ cải', need: { radish: 3 }, price: 60 },
    { id: 'bread', en: 'bread', vi: 'bánh mì', need: { wheat: 3 }, price: 105 },
    { id: 'chips', en: 'chips', vi: 'khoai tây chiên', need: { potato: 3 }, price: 145 },
    { id: 'soup', en: 'carrot soup', vi: 'súp cà rốt', need: { carrot: 2, potato: 1 }, price: 170 },
    { id: 'beans', en: 'bean soup', vi: 'canh đậu', need: { bean: 3 }, price: 225 },
    { id: 'cookies', en: 'sunflower seed cookies', vi: 'bánh hạt hướng dương', need: { sunflower: 2, wheat: 1 }, price: 210 },
    { id: 'cornbowl', en: 'sweet corn', vi: 'ngô xào', need: { corn: 3 }, price: 340, area: 2 },
    { id: 'smoothie', en: 'watermelon smoothie', vi: 'sinh tố dưa hấu', need: { watermelon: 2 }, price: 285, area: 3 },
    { id: 'fishsoup', en: 'fish soup', vi: 'canh cá', need: { potato: 1 }, fish: 1, price: 110 }
  ];
  function cropDef(id) { id = OLD_CROP[id] || id; return CROPS.filter(function (c) { return c.id === id; })[0] || CROPS[0]; }
  var GOODS = ANIMALS.map(function (a) { return { id: a.gid, en: a.pen, vi: a.pvi, val: a.val, from: a.id }; });
  var FISH = [{ id: 'minnow', en: 'minnow', vi: 'cá con', val: 10, w: 40 }, { id: 'carp', en: 'carp', vi: 'cá chép', val: 20, w: 25 }, { id: 'goldfish', en: 'goldfish', vi: 'cá vàng', val: 30, w: 15 },
    { id: 'catfish', en: 'catfish', vi: 'cá trê', val: 35, w: 12 }, { id: 'eel', en: 'eel', vi: 'con lươn', val: 50, w: 8 }];
  FISH.forEach(function (f) { GOODS.push({ id: f.id, en: f.en, vi: f.vi, val: f.val, fish: true }); });
  function gIcon(id) { var g = GOODS.filter(function (x) { return x.id === id; })[0]; return A.icon(id, g && g.fish ? 'fish' : 'good'); }
  function fishCount() { return FISH.reduce(function (a, f) { return a + ((farm.goods || {})[f.id] || 0); }, 0); }
  function goodDef(id) { return GOODS.filter(function (g) { return g.id === id; })[0] || GOODS[0]; }
  function goodName(g) { return lang === 'en' ? g.en : g.vi + ' (' + g.en + ')'; }
  function animalDef(id) { return ANIMALS.filter(function (c) { return c.id === id; })[0] || ANIMALS[0]; }
  function isOpen(d) { return !d.area || unlocked(d.area); }
  function canHere(c, ai) { return (c.area || 0) <= (ai > 0 ? ai : 0); }   // a crop grows in its own area and the ones after it
  function cropsHere(ai) { return CROPS.filter(function (c) { return canHere(c, ai); }); }
  function cropName(c) { return lang === 'en' ? c.en : c.vi + ' (' + c.en + ')'; }
  function dishName(d) { return lang === 'en' ? d.en : d.vi + ' (' + d.en + ')'; }
  function productName(a) { return lang === 'en' ? a.pen : a.pvi + ' (' + a.pen + ')'; }
  function canCook(d) { return isOpen(d) && (mode !== 'play' || lvOpen(LV_DISH, d.id)) && (!d.fish || fishCount() >= d.fish) && Object.keys(d.need).every(function (k) { return (farm.basket[k] || 0) >= d.need[k]; }); }
  var FREE_PLOTS = 4, MAX_ANIMALS = 8, START_COINS = 100, YIELD = 2, BOOST = 20;
  /* ---------- levels: XP from farm work and learning; each level opens more seeds and animals ---------- */
  var LV_CROP = { radish: 1, wheat: 1, potato: 2, carrot: 3, bean: 4, sunflower: 5, corn: 6, watermelon: 7 };
  var LV_ANIMAL = { chicken: 2, duck: 4, pig: 6, sheep: 8, cow: 10 };
  /* more opens as you level up: the kitchen, the market and fishing, then each dish, costume and pet */
  var LV_FEAT = { kitchen: 3, market: 4, fish: 5 };
  var LV_DISH = { salad: 3, bread: 3, chips: 4, soup: 5, beans: 6, fishsoup: 6, cookies: 7, cornbowl: 8, smoothie: 9 };
  var LV_SKIN = { gardener: 3, chef: 6, merchant: 9, scientist: 12, explorer: 15, knight: 18, wizard: 22, astronaut: 26, king: 30, dragon: 35 };   // spread out so the dearest costumes are long-term goals (a costume someone already owns stays theirs)
  var LV_PET = { cat: 4, dog: 7, bunny: 10, hamster: 14, duckling: 18, turtle: 22 };
  var MAX_LV = Infinity, lvEl = null, lvStar = null, xpFill = null, xpText = null;
  var STAR_SVG = PX.star ? PX.star.replace(' width="24" height="24"', '') : '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 5 L62.5 35.5 L95.5 38 L70 59.5 L78.5 92 L50 74.5 L21.5 92 L30 59.5 L4.5 38 L37.5 35.5 Z" fill="#FFD23F" stroke="#7A4A00" stroke-width="7" stroke-linejoin="round"/><path d="M50 19 L58 39.5 L79 41.5" fill="none" stroke="#FFF2A6" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function lvNeed(l) { return 15 + 10 * (l - 1); }   // XP to go from level l to l + 1: each level needs more than the last, and there is no top level
  function lvInfo(xp) { var l = 1, x = xp || 0; while (l < MAX_LV && x >= lvNeed(l)) { x -= lvNeed(l); l++; } return { l: l, x: x, need: lvNeed(l) }; }
  function level(f) { f = f || farm; return lvInfo(f ? f.xp : 0).l; }
  /* ---------- costumes (skins): bought with coins one after another; only the one being worn gives its perk ---------- */
  var SKINS = [
    { id: 'farmer', price: 0, en: 'Farmer', vi: 'nông dân', ic: '', perk: '' },
    { id: 'gardener', price: 500, en: 'Gardener', vi: 'người làm vườn', ic: '{@sprout}', perk: 'grow2' },
    { id: 'chef', price: 1000, en: 'Chef', vi: 'đầu bếp', ic: '{@pot}', perk: 'dish' },
    { id: 'merchant', price: 2000, en: 'Merchant', vi: 'thương nhân', ic: '{@tag}', perk: 'seedOff' },
    { id: 'scientist', price: 3500, en: 'Scientist', vi: 'nhà khoa học', ic: '{@flask}', perk: 'wilt' },
    { id: 'explorer', price: 6000, en: 'Explorer', vi: 'nhà thám hiểm', ic: '{@shoe}', perk: 'walk' },
    { id: 'knight', price: 10000, en: 'Knight', vi: 'hiệp sĩ', ic: '{@shield}', perk: 'retry' },
    { id: 'wizard', price: 16000, en: 'Wizard', vi: 'phù thuỷ', ic: '{@wand}', perk: 'hint' },
    { id: 'astronaut', price: 25000, en: 'Astronaut', vi: 'phi hành gia', ic: '{@rocket}', perk: 'growAll' },
    { id: 'king', price: 40000, en: 'King / Queen', say: 'King or Queen', vi: 'vua / nữ hoàng', ic: '{@crown}', perk: 'sell' },
    { id: 'dragon', price: 60000, en: 'Golden Dragon', vi: 'rồng vàng', ic: '{@dragon}', perk: 'xp' }
  ];
  var SKIN_BY = {}; SKINS.forEach(function (k, i) { k.i = i; SKIN_BY[k.id] = k; });
  function skinOf(f) { return (f && SKIN_BY[f.skin]) || SKINS[0]; }
  function owns(id) { return id === 'farmer' || (!!farm && (farm.skins || []).indexOf(id) >= 0); }
  function myPerk(p) { return !!farm && skinOf(farm).perk === p; }                          // what I do: prices, walking, XP, hints
  function farmPerk(p) { var c = cur(); return !!(c && c.farm) && skinOf(c.farm).perk === p; }   // the crops on the farm being shown
  function growMul(def) { return (farmPerk('growAll') || (farmPerk('grow2') && (def.id === 'radish' || def.id === 'wheat')) ? 0.9 : 1) * (farmPetPerk('grow') ? 0.95 : 1); }
  function growMs(def) { return def.min * 60000 * growMul(def); }
  function wiltMs() { return GAME_DAY * (farmPerk('wilt') ? 2 : 1) * (farmPetPerk('slow') ? 1.25 : 1); }
  function lockMs() { return myPerk('retry') ? 30000 : LOCK_MS; }
  function seedCost(c) { return myPerk('seedOff') ? Math.max(1, Math.floor(c.cost * 0.9)) : c.cost; }
  function dishPrice(d) { return myPerk('dish') ? Math.round(d.price * 1.1) : d.price; }
  function skinPerkText(k) { return k.perk ? t('pk_' + k.perk) : t('pk_none'); }
  function lvOpen(map, id) { return (map[id] || 1) <= level(); }
  function featOpen(k) { return mode !== 'play' || lvOpen(LV_FEAT, k); }
  var FEAT_NAME = { kitchen: 'ulKitchen', market: 'ulMarket', fish: 'ulFish' };
  function featLock(k) {   // true (and a short note) when this place is still locked for the student's level
    if (featOpen(k)) return false;
    var li = lvInfo(farm.xp), n = LV_FEAT[k];
    sfx('talk');
    openPanel(t('featLockT', { name: t({ kitchen: 'fsKitchen', market: 'fsMarket', fish: 'fsFish' }[k]), n: n }), null, function (body) {
      body.appendChild(h('div', { 'class': 'lvhero' }, [h('span', { 'class': 'lvstar big' + lvDigits(n), 'aria-hidden': 'true', html: STAR_SVG + '<b>' + n + '</b>' }),
        h('div', { 'class': 'lvhero-r' }, [xpBar(li, true), h('p', { text: t('featLockD', { l: li.l, x: li.need - li.x, m: li.l + 1 }) })])]));
      body.appendChild(h('div', { 'class': 'confirm-btns' }, [h('button', { type: 'button', 'class': 'gbuy', text: t('lvGo'), onclick: openLevel }),
        h('button', { type: 'button', 'class': 'btn btn-ghost', text: t('close'), onclick: closePanel })]));
    });
    return true;
  }
  function lvUnlocks(l) {
    var out = [];
    CROPS.forEach(function (c) { if (LV_CROP[c.id] === l) out.push(cropName(c)); });
    ANIMALS.forEach(function (a) { if (LV_ANIMAL[a.id] === l) out.push(lang === 'en' ? a.en : a.vi); });
    return out.concat(unlockItems(l).slice(out.length).map(function (it) { return it.name; }));
  }
  function lvDigits(l) { return l >= 1000 ? ' lv4' : l >= 100 ? ' lv3' : ''; }   // a smaller number when it has 3 or 4 digits
  function hudLevel() {   // the star shows the level; the bar under the name shows XP to the next level
    if (!lvEl || !me) return;
    var li = lvInfo(farm ? farm.xp : 0), l = li.l; lvEl.textContent = String(l); lvStar.classList.toggle('lv3', l >= 100 && l < 1000); lvStar.classList.toggle('lv4', l >= 1000);
    if (xpFill) { xpFill.style.width = (l < MAX_LV ? Math.round(100 * li.x / li.need) : 100) + '%'; xpText.textContent = l < MAX_LV ? li.x + ' / ' + li.need : 'MAX'; }
    lvStar.setAttribute('aria-label', t('lvStarL', { n: l }));
    meBtn.setAttribute('aria-label', me.name + ' · ' + t('lvT', { n: l }));
  }
  function unlockItems(l) {
    var out = [];
    CROPS.forEach(function (c) { if (LV_CROP[c.id] === l) out.push({ ic: A.icon(c.id, 'seedbag'), name: cropName(c) }); });
    ANIMALS.forEach(function (a) { if (LV_ANIMAL[a.id] === l) out.push({ ic: A.icon(a.id, 'animal'), name: lang === 'en' ? a.en : a.vi + ' (' + a.en + ')' }); });
    Object.keys(LV_FEAT).forEach(function (k) { if (LV_FEAT[k] === l) out.push({ ic: k === 'kitchen' ? A.icon('soup', 'dish') : k === 'fish' ? gIcon('carp') : null, html: k === 'market' ? ICON.coin : null, name: t(FEAT_NAME[k]) }); });
    DISHES.forEach(function (d) { if (LV_DISH[d.id] === l && (!d.fish || A.spots.fish)) out.push({ ic: A.icon(d.id, 'dish'), name: t('ulDish', { name: dishName(d) }) }); });
    SKINS.forEach(function (k) { if (LV_SKIN[k.id] === l) out.push({ el: skinPreview(k), name: t('ulSkin', { name: k.en + (lang === 'en' ? '' : ' (' + k.vi + ')') }) }); });
    PETS.forEach(function (p) { if (LV_PET[p.id] === l) out.push({ ic: petIcon(p.id, 44), name: t('ulPet', { name: p.en + (lang === 'en' ? '' : ' (' + p.vi + ')') }) }); });
    return out;
  }
  function xpBar(li, big) { var l = li.l; return h('span', { 'class': 'xp' + (big ? ' big' : ''), 'aria-hidden': 'true' }, [h('i', { style: 'width:' + (l < MAX_LV ? Math.round(100 * li.x / li.need) : 100) + '%' }), h('span', { text: l < MAX_LV ? li.x + ' / ' + li.need + ' XP' : 'MAX' })]); }
  function unlockPic(it) { return it.el ? h('span', { 'class': 'lvun-el' }, [it.el]) : it.ic ? iconImg(it.ic, 44) : h('span', { 'class': 'lvun-ic', html: it.html || ICON.sprout }); }
  function unlockList(items) { return h('ul', { 'class': 'lvun' }, items.map(function (it) { return h('li', {}, [unlockPic(it), h('span', { text: it.name })]); })); }
  function openLevel() {   // tapping the star: level, XP still needed, what opens next and how to earn XP
    var li = lvInfo(farm ? farm.xp : 0), l = li.l;
    openPanel(t('lvT', { n: l }), l < MAX_LV ? t('lvXP', { x: li.x, need: li.need }) : t('lvMax'), function (body) {
      body.appendChild(h('div', { 'class': 'lvhero' }, [h('span', { 'class': 'lvstar big' + lvDigits(l), 'aria-hidden': 'true', html: STAR_SVG + '<b>' + l + '</b>' }),
        h('div', { 'class': 'lvhero-r' }, [xpBar(li, true), h('p', { text: l < MAX_LV ? t('lvLeft', { n: li.need - li.x, l: l + 1 }) : t('lvMax') })])]));
      var shown = 0;
      for (var k = l + 1; k <= Math.max(l + 1, 40) && shown < 3; k++) { var items = unlockItems(k); if (items.length) { shown++; body.appendChild(sectionTitle(t('lvNextT', { n: k }))); body.appendChild(unlockList(items)); } }
      if (!shown) body.appendChild(h('p', { 'class': 'pn-note', text: t('lvNone') }));
      body.appendChild(sectionTitle(t('lvAreasT')));   // each area's level badge and what it still needs (these were on the map signs)
      body.appendChild(h('ul', { 'class': 'rows lv-areas' }, AREAS.map(function (ar, ai) {
        var open = unlocked(ai);
        return h('li', { 'class': 'row' + (open ? '' : ' locked') }, [h('span', { 'class': 'cefr-b', style: 'background:' + (CEFR_COL[ar.cefr] || '#2E9E44'), text: ar.cefr }),
          h('span', { 'class': 'grow' }, [h('span', { 'class': 't', text: (open ? '' : '{@lock} ') + areaName(ai) }), h('span', { 'class': 's', text: open ? t('lvOpenA') + ' · ' + t('learned', { n: learnedIn(ai), t: ar.words.length }) : lockNeed(ai) })])]);
      })));
      body.appendChild(sectionTitle(t('lvHowT'))); body.appendChild(h('p', { 'class': 'pn-note', text: t('lvHow') }));
    });
  }
  function addXP(n, x, y) {
    if (!farm || mode !== 'play' || !n) return;
    if (myPerk('xp')) { var ex = n * 0.15 + (farm.xb || 0), add = Math.floor(ex + 1e-9); farm.xb = Math.round((ex - add) * 100) / 100; n += add; }   // the dragon's +15%, fractions kept for later
    var before = level(); farm.xp = (farm.xp || 0) + n; queueFarm();
    if (x != null) floatAt(x, y, '+' + n + ' XP', '#E3D2FF');
    hudLevel();
    var after = level();
    if (after > before) setTimeout(function () { levelUp(after); }, 700);
  }
  function levelUp(l) {
    var bonus = 10 * l, u = lvUnlocks(l);
    addCoins(bonus); sfx('unlock'); shake(.25);
    floatAt(player.x, player.y - 40, t('lvT', { n: l }) + '!', '#E3D2FF');
    showLevelUp(l, bonus, unlockItems(l));
  }
  function showLevelUp(l, bonus, items) {   // a big LEVEL UP card with confetti and the rewards; waits until no question or panel is open
    if (busy()) { setTimeout(function () { showLevelUp(l, bonus, items); }, 800); return; }
    var old = game.querySelector('.lvup'); if (old) old.remove();
    var conf = h('div', { 'class': 'lvconf', 'aria-hidden': 'true' }), cols = ['#FFD23F', '#E2621B', '#2E9E44', '#2F6FD0', '#D23A3A', '#7B4FD6', '#F7A1C4'];
    if (!calm) for (var i = 0; i < 48; i++) conf.appendChild(h('i', { style: 'left:' + (Math.random() * 100).toFixed(1) + '%;background:' + cols[i % cols.length] + ';animation-delay:' + (Math.random() * .7).toFixed(2) + 's;animation-duration:' + (1.9 + Math.random() * 1.5).toFixed(2) + 's' + (i % 3 ? '' : ';border-radius:50%;width:9px;height:9px') }));
    var ok = h('button', { type: 'button', 'class': 'gbuy', text: t('lvOk'), onclick: function () { close(); } });
    var el = h('div', { 'class': 'lvup', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('lvBig') + ' ' + t('lvT', { n: l }) }, [conf, h('div', { 'class': 'lvcard' }, [
      h('span', { 'class': 'lvstar huge' + lvDigits(l), 'aria-hidden': 'true', html: STAR_SVG + '<b>' + l + '</b>' }),
      h('h3', { text: t('lvBig') }), h('p', { 'class': 'lvsub', text: t('lvT', { n: l }) }),
      h('h4', { text: t('lvGot') }),
      h('ul', { 'class': 'lvun' }, [h('li', {}, [h('span', { 'class': 'coinic', html: ICON.coin }), h('span', { text: t('lvCoins', { n: bonus }) })])].concat(items.map(function (it) { return h('li', {}, [unlockPic(it), h('span', { text: it.name })]); }))),
      ok])]);
    function close() { el.remove(); resetInput(); canvas.focus({ preventScroll: true }); }
    el.addEventListener('click', function (e) { if (e.target === el || e.target === conf) close(); });
    el.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    resetInput(); game.appendChild(el); setTimeout(function () { ok.focus(); }, 60);
  }
  /* saves from before levels: start at a level that matches what the student has already done */
  function startXP() {
    var plots = (farm.owned || []).filter(function (k) { return /^[0-4]-/.test(k); }).length;
    return totalLearned() * 4 + (farm.animals || []).length * 25 + Math.max(0, plots - FREE_PLOTS) * 8 + grDoneCount() * 10 + Object.keys(farm.zt || {}).length * 20;
  }
  /* learning is required: a crop grows one stage per watering (3 stages), a crop left dry for a game day wilts,
     a wrong harvest answer locks the crop for a minute; coins come only from correct answers and harvests */
  var STAGES = 3, GAME_DAY = 12 * 60000, LOCK_MS = 60000, COIN_CHECK = 2, COIN_WATER = 2;
  /* a wilted crop left 2 more game days dies; clearing it takes CLEAR_N right answers. Only crops that wilted after this
     change can die, so nobody comes back to a field that died while the rule did not exist yet */
  var DEAD_MS = 2 * GAME_DAY, DEAD_FROM = 1797015100000, CLEAR_N = 3;
  function stageLen(def) { return growMs(def) / STAGES; }
  function cropInfo(cr, now) {
    var def = cropDef(cr.c), L = stageLen(def);
    if (cr.s == null) {   // the demo farm (and crops sown before watering existed) just grow
      var tot = def.min * 60000, fr = grown(cr.t || 0, now) / tot;
      return fr >= 1 ? { s: STAGES, def: def } : { s: Math.max(0, Math.floor(fr * STAGES)), ws: 1, left: growEnd(cr.t || 0, tot) - now, def: def };
    }
    var st0 = Math.min(STAGES, cr.s), ws = cr.ws || 0, dry = cr.dry || 0, wl = !!cr.wl, end = ws ? growEnd(ws, L) : 0;
    if (st0 < STAGES && ws && now >= end) { st0++; dry = end; ws = 0; }
    if (st0 < STAGES && !ws && !wl && dry && now - dry >= wiltMs()) wl = true;
    var wiltAt = dry + wiltMs(), dd = !!cr.dd || (wl && st0 < STAGES && !ws && dry > 0 && wiltAt >= DEAD_FROM && now - wiltAt >= DEAD_MS);
    return { s: st0, ws: ws, dry: dry, wl: wl, dd: dd, left: ws ? end - now : 0, def: def };
  }
  function settleCrop(cr) {   // write the worked-out state back before changing a crop
    if (cr.s == null) return;
    var i = cropInfo(cr, Date.now());
    cr.s = i.s; cr.ws = i.ws; cr.dry = i.dry; cr.wl = i.wl; if (i.dd) cr.dd = 1;
  }
  function skipToMorning() {   // to the next 07:00; growth so far is kept exactly as it was
    var f = farm, now = Date.now(), c = ((cycSec(f, now) % CYCLE) + CYCLE) % CYCLE, keep = {};
    if (c < 420) return false;
    Object.keys(f.crops).forEach(function (k) {
      var cr = f.crops[k]; settleCrop(cr);
      var base = cr.s == null ? cr.t : cr.ws; if (base) keep[k] = grown(base, now);
    });
    f.skip = (f.skip || 0) + Math.ceil((CYCLE - c) * 1000) + 50;
    Object.keys(keep).forEach(function (k) { var cr = f.crops[k], b = growStart(now, keep[k]); if (cr.s == null) cr.t = b; else cr.ws = b; });
    queueFarm(); return true;
  }
  var LITTLE_FREE = ['L-0', 'L-1', 'L-2', 'L-3'], GRAM_FREE = ['G-0', 'G-1', 'G-2', 'G-3'];
  function plotPrice(f) { return 100 + 25 * Math.max(0, (f.owned || []).filter(function (k) { return k.charAt(0) !== 'L' && k.charAt(0) !== 'G'; }).length - FREE_PLOTS); }
  function newFarm() { return { v: 3, start: Date.now(), owned: ['0-0', '0-1', '0-2', '0-3'].concat(LITTLE_FREE, GRAM_FREE), xp: 0, crops: {}, bag: { radish: 6, wheat: 2 }, basket: {}, dishes: {}, rest: 0, animals: [], worth: 0, acc: { r: 0, n: 0 }, hq: 0, gram: {}, gseen: {} }; }
  function counts(o) {
    var out = {};
    if (o && typeof o === 'object') Object.keys(o).forEach(function (k) { var n = Math.floor(+o[k]) || 0, k2 = OLD_CROP[k] || k; if (n > 0) out[k2] = Math.min(9999, (out[k2] || 0) + n); });
    return out;
  }
  /* farms saved before 2026-12-12 had six areas of 12 plots; A1 and A2 are now one area of 16 plots */
  function upgradeFarm(f) {
    var MAP = [0, 0, 1, 2, 3, 4], owned = [], crops = {}, refund = 0, extra = 12;
    f.bag = f.bag || {};
    (f.owned || []).forEach(function (k) {
      var m = /^(\d)-(\d+)$/.exec(String(k)); if (!m) return;
      var a = +m[1], na = MAP[a], ni = a === 1 ? extra++ : +m[2], nk = na + '-' + ni, cr = f.crops && f.crops[k];
      if (na == null || ni > 15 || owned.indexOf(nk) >= 0) { refund += 40; if (cr) f.bag[cr.c] = (f.bag[cr.c] || 0) + 1; return; }
      owned.push(nk); if (cr) crops[nk] = cr;
    });
    f.owned = owned; f.crops = crops; f.v = 2; f.start = Date.now(); f.upgraded = refund + 1;   // read once in choose()
  }
  function cleanFarm(f) {
    f = f && typeof f === 'object' ? f : {};
    if (!f.v) return null;
    if (f.v < 2) upgradeFarm(f);
    if (f.v < 3) {   // v3: Khu A1–A2 became Khu A1 and Khu A2, so B1…C2 plots and tests move up one area
      var up = function (k) { var m = /^([1-4])-(\d+)$/.exec(k); return m ? (+m[1] + 1) + '-' + m[2] : k; }, cr = {};
      f.owned = (f.owned || []).map(up); Object.keys(f.crops || {}).forEach(function (k) { cr[up(k)] = f.crops[k]; }); f.crops = cr;
      if (f.zt && typeof f.zt === 'object') { var zt = {}; Object.keys(f.zt).forEach(function (k) { if (+k >= 1) zt[+k + 1] = 1; }); if (zt[2]) zt[1] = 1; f.zt = zt; }   // passed into B1 before: A2 is open too
      f.v = 3;
    }
    f.owned = Array.isArray(f.owned) ? f.owned.filter(function (k) { return /^[0-5LG]-([0-9]|1[0-5])$/.test(k); }) : [];
    LITTLE_FREE.concat(GRAM_FREE).forEach(function (k) { if (f.owned.indexOf(k) < 0) f.owned.push(k); });   // 4 free plots each in the Little and Grammar Farms   // every farm gets 4 free Little Farm plots
    f.crops = f.crops && typeof f.crops === 'object' ? f.crops : {};
    Object.keys(f.crops).forEach(function (k) { var c = f.crops[k]; if (!c || f.owned.indexOf(k) < 0) delete f.crops[k]; else c.c = OLD_CROP[c.c] || c.c; });
    f.bag = counts(f.bag); f.basket = counts(f.basket); f.dishes = counts(f.dishes); f.goods = counts(f.goods);
    if (!f.mq || typeof f.mq !== 'object') delete f.mq;
    if (Array.isArray(f.mail)) f.mail = f.mail.filter(function (m) { return m && typeof m.vi === 'string' && typeof m.en === 'string'; }).slice(0, 30); else delete f.mail;
    if (typeof f.mkSeen !== 'string') delete f.mkSeen;
    f.pets = Array.isArray(f.pets) ? f.pets.filter(function (p, i, a) { return PET_BY[p] && a.indexOf(p) === i; }) : []; if (!f.pets.length) delete f.pets;
    if (!f.pets || f.pets.indexOf(f.pet) < 0) delete f.pet;
    if (!f.qd || typeof f.qd !== 'object' || typeof f.qd.d !== 'string') delete f.qd;
    if (!f.fd || typeof f.fd !== 'object') delete f.fd;
    if (typeof f.mailSeen !== 'number') delete f.mailSeen;
    f.rest = Math.max(0, Math.floor(+f.rest) || 0); f.start = +f.start || Date.now(); f.skip = Math.max(0, +f.skip || 0); f.seen = +f.seen || 0;
    f.animals = Array.isArray(f.animals) ? f.animals.slice(0, MAX_ANIMALS) : [];
    if (f.zt && typeof f.zt === 'object') { var zt = {}; Object.keys(f.zt).forEach(function (k) { if (/^[1-9]$/.test(k) && +k < AREAS.length && f.zt[k]) zt[k] = 1; }); f.zt = zt; } else delete f.zt;
    if (f.zq && typeof f.zq === 'object') { var zq = {}; Object.keys(f.zq).forEach(function (k) { if (/^[0-9]$/.test(k) && +k < AREAS.length - 1 && f.zq[k]) zq[k] = 1; }); if (Object.keys(zq).length) f.zq = zq; else delete f.zq; } else delete f.zq;
    if (f.gram && typeof f.gram === 'object') { var gm = {}; Object.keys(f.gram).forEach(function (k) { var n = Math.floor(+f.gram[k]) || 0; if (n > 0) gm[k] = Math.min(99, n); }); f.gram = gm; } else f.gram = {};
    if (!f.gseen || typeof f.gseen !== 'object') f.gseen = {};
    if (f.ga && typeof f.ga === 'object') { var ga = {}; Object.keys(f.ga).forEach(function (k) { var v = f.ga[k]; if (Array.isArray(v)) { var n = Math.max(0, Math.floor(+v[1]) || 0); if (n) ga[k] = [Math.min(n, Math.max(0, Math.floor(+v[0]) || 0)), n]; } }); f.ga = ga; } else f.ga = {};
    if (typeof f.gd !== 'string') delete f.gd;
    f.acc = f.acc && typeof f.acc === 'object' ? { r: Math.max(0, Math.floor(+f.acc.r) || 0), n: Math.max(0, Math.floor(+f.acc.n) || 0) } : { r: 0, n: 0 };
    if (f.acc.r > f.acc.n) f.acc.r = f.acc.n;
    f.hq = Math.max(0, Math.floor(+f.hq) || 0);
    if (f.xp != null) f.xp = Math.max(0, Math.floor(+f.xp) || 0);
    if (!f.tk || typeof f.tk !== 'object' || typeof f.tk.d !== 'string' || !Array.isArray(f.tk.it)) delete f.tk;
    if (typeof f.dr !== 'string') delete f.dr;
    delete f.little;
    if (f.tut !== 1) delete f.tut;
    f.skins = Array.isArray(f.skins) ? f.skins.filter(function (k, i, a) { return SKIN_BY[k] && k !== 'farmer' && a.indexOf(k) === i; }) : [];
    if (!f.skins.length) delete f.skins;
    if (!SKIN_BY[f.skin] || f.skin === 'farmer' || (f.skins || []).indexOf(f.skin) < 0) delete f.skin;
    if (typeof f.hd !== 'string') delete f.hd;
    if (typeof f.sg !== 'string') delete f.sg;
    if (f.xb != null) { f.xb = Math.min(.99, Math.max(0, +f.xb || 0)); if (!f.xb) delete f.xb; }
    return f;
  }
  function worthOf(f, c) {
    var w = c + (f.owned || []).length * 100;
    (f.animals || []).forEach(function (a) { w += animalDef(a.k).price; });
    Object.keys(f.bag || {}).forEach(function (k) { w += (f.bag[k] || 0) * cropDef(k).cost; });
    Object.keys(f.crops || {}).forEach(function (k) { w += cropDef(f.crops[k].c).cost; });
    Object.keys(f.basket || {}).forEach(function (k) { w += (f.basket[k] || 0) * 5; });
    Object.keys(f.goods || {}).forEach(function (k) { w += (f.goods[k] || 0) * goodDef(k).val; });
    Object.keys(f.dishes || {}).forEach(function (k) { var d = DISHES.filter(function (x) { return x.id === k; })[0]; if (d) w += f.dishes[k] * d.price; });
    return Math.round(w);
  }

  /* ---------- state ---------- */
  var sb = null, players = [], me = null, prog = {}, farm = null, visitView = null, mode = 'boot', myRole = '', LIVE = null, CHESS = null;   // LIVE: other players and the chat (farm-live.js)
  function isStaffMe() { return myRole === 'teacher' || myRole === 'admin'; }
  var INTERVAL = [0, 1, 3, 7, 14, 30, 60, 120, 240];   /* days until the next review, by memory level 1-8 */
  var dirty = {}, statsDirty = false, farmDirty = false, saving = false, saveTimer = null;
  function cur() { return visitView || { farm: farm || DEMO.farm, prog: mode === 'demo' ? DEMO.prog : prog }; }
  function st(w) { return prog[w.id] || null; }
  function isDue(p) { return !!p && p.due_on <= today(); }
  var GRAMF = { cefr: 'A1–C2', topics: [], words: [] };   // the Grammar Farm has no words
  function AR(ai) { return ai === -2 ? GRAMF : ai < 0 ? LITTLE : AREAS[ai]; }
  function zoneCode(ai) { return AREAS[ai] ? AREAS[ai].cefr : String(ai + 1); }   // areas are named by their level: Khu A1–A2, Khu B1 … Khu C2
  function areaName(ai) { return ai === -2 ? t('gfT') : ai < 0 ? t('littleT') : t('zone', { n: zoneCode(ai) }); }
  function areaFull(ai) { return areaName(ai) + (ai < 0 ? ' · ' + AR(ai).cefr : ''); }   // Little Farm / Grammar Farm keep their level after the name; Khu B1 already says it
  function keyArea(k) { k = String(k); return k.charAt(0) === 'G' ? -2 : k.charAt(0) === 'L' ? -1 : +k.split('-')[0]; }   // plot keys: '0-3' (Area 1) … 'L-3' (Little Farm)
  function learnedIn(ai, pg) { pg = pg || prog; var n = 0; AR(ai).words.forEach(function (w) { if (pg[w.id]) n++; }); return n; }
  /* a new area opens after a 10-word test on the area before it (farm.zt); farms from before the test use the old rule */
  function oldUnlocked(ai, pg) { return ai === 0 || learnedIn(ai - 1, pg) >= need(ai - 1); }
  var CEFR_COL = { 'A1–A2': '#2E9E44', 'A1': '#2E9E44', 'A2': '#1E9C8A', 'B1': '#2F6FD0', 'B2': '#7B4FD6', 'C1': '#E2781B', 'C2': '#D23A3A', 'Pre-A1': '#D9548F', 'A1–C2': '#178C8C' };   // one colour per level, on every sign
  function lockNeed(ai, c) {   // what a locked area still needs
    c = c || cur(); if (ai <= 0) return t('lvTest');
    if (!unlocked(ai - 1, c.farm, c.prog)) return t('lvPrev', { n: zoneCode(ai - 1) });
    var left = need(ai - 1) - learnedIn(ai - 1, c.prog); return left > 0 ? t('lvNeedW', { n: left }) : t('lvTest');
  }
  function unlocked(ai, f, pg) { if (ai <= 0) return true;   // Area 1 and the Little Farm are always open
    f = f || cur().farm; return f && f.zt ? !!f.zt[ai] : oldUnlocked(ai, pg); }
  function canTest(ai) { return ai > 0 && ai < AREAS.length && !!farm && !unlocked(ai, farm) && unlocked(ai - 1, farm) && learnedIn(ai - 1) >= need(ai - 1) && gateDone(ai - 1) && quizDone(ai - 1); }
  /* the small quiz at an area's sign (10 of its words, 8 right): after its words and grammar, before the School test for the next area */
  var QUIZ_N = 10, QUIZ_PASS = 8;
  function quizDone(ai) { return unlocked(ai + 1, farm) || !!(farm && farm.zq && farm.zq[ai]); }
  function canQuiz(ai) { return ai >= 0 && ai < AREAS.length - 1 && !!farm && unlocked(ai, farm) && !quizDone(ai) && learnedIn(ai) >= need(ai) && gateDone(ai); }
  function learnedWords(ai) { return (ai == null ? ALL : AR(ai).words).filter(function (w) { return !!st(w); }); }
  function pickWord(ai) { var l = learnedWords(ai); if (!l.length) l = learnedWords(); return l.length ? l[Math.floor(Math.random() * l.length)] : null; }
  function quizWord() { var d = dueAll().slice(0, 6); if (d.length) return d[Math.floor(Math.random() * d.length)]; return pickWord(); }
  function dueIn(ai) { return AR(ai).words.filter(function (w) { return isDue(st(w)); }); }
  function dueAll() { return ALL.filter(function (w) { return isDue(st(w)); }).sort(function (a, b) { return st(a).due_on < st(b).due_on ? -1 : st(a).due_on > st(b).due_on ? 1 : 0; }); }
  function littleOn() { return mode === 'play' && !!farm && !!farm.little; }
  function littleNow() { return littleOn() && learnedIn(-1) < LITTLE.words.length; }   // still learning the Little Farm words
  var wantLittle = false;   // ticked when making a new character
  function totalLearned() { return Object.keys(prog).length; }
  function coins() { return me ? (me.pearls || 0) : 0; }
  function addCoins(n) { if (!me) return; me.pearls = Math.max(0, (me.pearls || 0) + n); statsDirty = true; hudCoins(true); queueFarm(); }

  /* a demo farm shown behind the log-in card */
  var DEMO = (function () {
    var f = { v: 2, start: Date.now() - 300000, owned: [], crops: {}, bag: {}, basket: {}, dishes: {}, animals: [], zt: { 1: 1, 2: 1 } }, pg = {}, now = Date.now();
    for (var a = 0; a < 3; a++) for (var i = 0; i < 16; i++) {
      if (a === 2 && i > 7) continue;
      f.owned.push(a + '-' + i);
      var cd = CROPS[(i + a * 2) % 6];
      if ((i + a) % 5 !== 4) f.crops[a + '-' + i] = { c: cd.id, t: now - (i % 4) * 0.34 * cd.min * 60000 };
    }
    ['chicken', 'duck', 'pig', 'sheep', 'cow', 'chicken'].forEach(function (k, n) { f.animals.push({ k: k, id: 'd' + n, t: now }); });
    AREAS[0].words.slice(0, 60).forEach(function (w) { pg[w.id] = { box: 3, due_on: '2999-01-01' }; });
    AREAS[1].words.slice(0, 45).forEach(function (w) { pg[w.id] = { box: 2, due_on: '2999-01-01' }; });
    return { farm: f, prog: pg };
  })();

  /* the game clock: 1 game hour = 1 real minute, a new farm starts on day 1 at 08:00 */
  /* ---------- day and night: a game day is 12 real minutes ----------
     Counted in real seconds from 07:00: day 7 min (07-18), sunset 1 min (18-20), night 3 min (20-05), sunrise 1 min (05-07).
     The clock runs from the farm's start time, so it keeps going while the game is closed; sleeping adds farm.skip. */
  var CYCLE = 720, SEGS = [[0, 420, 7, 11], [420, 480, 18, 2], [480, 660, 20, 9], [660, 720, 5, 2]];
  function cycSec(f, tm) { f = f || cur().farm; return ((tm || Date.now()) - ((f && f.start) || Date.now()) + ((f && f.skip) || 0)) / 1000 + 38; }   // new farms start at 08:00
  function hourAt(q) {
    var c = ((q % CYCLE) + CYCLE) % CYCLE;
    for (var i = 0; i < SEGS.length; i++) { var g = SEGS[i]; if (c < g[1]) return (g[2] + (c - g[0]) / (g[1] - g[0]) * g[3]) % 24; }
    return 7;
  }
  function dayAt(q) { return Math.floor((q + 160) / CYCLE) + 1; }   // midnight is 560 s into the cycle
  function gameHour() { return hourAt(cycSec()); }
  function isNight(hr) { hr = hr == null ? gameHour() : hr; return hr >= 20 || hr < 5; }
  function sleepTime() { var hr = gameHour(); return hr >= 18 || hr < 6; }
  function clockText() {
    var q = cycSec(), mm = Math.floor(hourAt(q) * 60);
    return t('day', { d: dayAt(q), t: pad(Math.floor(mm / 60)) + ':' + pad(mm % 60) });
  }
  /* crops grow at half speed at night: growth is counted on a clock where each 12 minutes hold 10.5 minutes of growing */
  function effAt(q) { var k = Math.floor(q / CYCLE), c = q - k * CYCLE; return k * 630 + (c < 480 ? c : c < 660 ? 480 + (c - 480) / 2 : 570 + (c - 660)); }
  function qOfEff(y) { var k = Math.floor(y / 630), r = y - k * 630; return k * CYCLE + (r < 480 ? r : r < 570 ? 480 + (r - 480) * 2 : 660 + (r - 570)); }
  function grown(t0, t1) { var f = cur().farm; return (effAt(cycSec(f, t1)) - effAt(cycSec(f, t0))) * 1000; }
  function growEnd(t0, need) { var f = cur().farm, q0 = cycSec(f, t0); return t0 + (qOfEff(effAt(q0) + need / 1000) - q0) * 1000; }
  function growStart(t1, done) { var f = cur().farm, q1 = cycSec(f, t1); return t1 - (q1 - qOfEff(effAt(q1) - done / 1000)) * 1000; }

  /* ---------- the game view ---------- */
  var game = $('game'), canvas = $('world'), ctx = canvas.getContext('2d');
  var panel = $('panel'), dlg = $('player');
  canvas.setAttribute('aria-label', t('mapLabel'));
  var dpr = 1, zoom = 0, zoomTarget = 2, baseZoom = 2, overview = false;
  var cam = { x: A.spawn.x, y: A.spawn.y };
  var player = { x: A.spawn.x, y: A.spawn.y, dir: 'down', anim: 0, moving: false, path: null, then: null };
  var keys = {}, stick = null, floats = [], pops = {}, trauma = 0, near = null, lastAct = '';
  var touchy = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  /* touch screens: no blue focus ring when a question opens (the browser focuses the first answer by itself); it comes back as soon as a keyboard is used */
  if (touchy) doc.body.classList.add('touch-ui');
  doc.addEventListener('keydown', function (e) { if (e.key === 'Tab' || /^Arrow/.test(e.key)) doc.body.classList.add('kb'); }, true);
  doc.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') doc.body.classList.remove('kb'); }, true);
  /* phones and tablets walk only with the joystick: no tap-to-go, no dragging on the map */
  var joyOnly = touchy && !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
  function fitZoom() { return Math.min(canvas.width / A.PW, canvas.height / A.PH) * .98; }
  function resize() {
    var r = canvas.getBoundingClientRect();   // the map sits under the top bar and beside the side strip
    dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.max(1, Math.round(r.width * dpr)); canvas.height = Math.max(1, Math.round(r.height * dpr));
    var css = Math.max(2, Math.min(4, Math.floor(Math.min(r.width / 300, r.height / 200))));
    baseZoom = Math.max(1, Math.round(css * dpr));
    zoomTarget = overview ? fitZoom() : baseZoom;
    if (!zoom) zoom = zoomTarget;
  }
  if (window.ResizeObserver) { var ro0 = new ResizeObserver(function () { layoutBars(); resize(); }); ro0.observe(game); ro0.observe(canvas); } else window.addEventListener('resize', function () { layoutBars(); resize(); });
  resize();
  function busy() { return panel.open || dlg.open || !overlay.hidden; }
  function live() { return mode === 'play' || mode === 'visit'; }

  /* things you can walk up to and use */
  var TOWN = ['pets', 'school', 'library', 'post', 'quest', 'stage', 'photo', 'chess', 'music', 'fish', 'bros', 'bridge'];
  var TOWN_IC = { pets: '{@paw}', school: '{@school}', library: '{@library}', post: '{@mail}', quest: '{@quest}', stage: '{@music}', photo: '{@camera}', chess: '{@star}', music: '{@music}', fish: '{@fish}', bros: '{@coffee}', bridge: '{@barrier}' };
  var TOWN_L = { pets: 'labelPets', school: 'labelSchool', library: 'labelLibrary', post: 'labelPost', quest: 'labelQuest', stage: 'labelStage', photo: 'labelPhoto', chess: 'labelChess', music: 'labelMusic', fish: 'labelFish', bros: 'labelBros', bridge: 'labelBridge' };
  /* each pet helps a little, but only the one walking with you: small on purpose, so a pet is nice to have, not a must */
  var PETS = [{ id: 'cat', en: 'cat', vi: 'con mèo', price: 800, perk: 'water', ic: '{@drop}' }, { id: 'dog', en: 'dog', vi: 'con chó', price: 1500, perk: 'dig', ic: '{@bone}' }, { id: 'bunny', en: 'rabbit', vi: 'con thỏ', price: 3000, perk: 'grow', ic: '{@sprout}' },
    { id: 'hamster', en: 'hamster', vi: 'chuột hamster', price: 5000, perk: 'sell', ic: '{@tag}' }, { id: 'duckling', en: 'duckling', vi: 'vịt con', price: 8000, perk: 'fish', ic: '{@fish}' }, { id: 'turtle', en: 'turtle', vi: 'con rùa', price: 12000, perk: 'slow', ic: '{@turtle}' }];
  function petPerk(p) { var d = mode === 'play' && farm && farm.pet && PET_BY[farm.pet]; return !!d && d.perk === p; }                   // what I do: watering coins, harvests, prices, fishing
  function farmPetPerk(p) { var c = cur(), d = c && c.farm && c.farm.pet && PET_BY[c.farm.pet]; return !!d && d.perk === p; }   // the crops on the farm being shown
  function coinWater() { return COIN_WATER + (petPerk('water') ? 1 : 0); }
  function fishDay() { return FISH_DAY + (petPerk('fish') ? 3 : 0); }
  var PET_BY = {}; PETS.forEach(function (p) { PET_BY[p.id] = p; });
  var TRUCK = { x: 530, y: 268 };   // where the market truck parks: on the road above the Seed Shop
  var SPOTS = (function () {
    var list = [], SP = A.spots;
    A.fields.forEach(function (f) {
      list.push({ type: 'sign', area: f.area, x: f.sign.x, y: f.sign.y + (f.gate === 'bottom' ? 8 : -2), r: 22 });
      f.plots.forEach(function (p, i) { list.push({ type: 'plot', area: f.area, i: i, key: (f.area === -2 ? 'G' : f.area < 0 ? 'L' : f.area) + '-' + i, p: p, x: p.x + p.w / 2, y: p.y + p.h / 2 + 4, r: 18 }); });
    });
    list.push({ type: 'shop', x: SP.shop.x + 34, y: SP.shop.y + SP.shop.h + 6, r: 30, box: SP.shop });
    TOWN.forEach(function (k) { var b = SP[k]; if (b) list.push({ type: k, x: b.x + b.w / 2, y: b.y + b.h + (k === 'fish' || k === 'bridge' ? 2 : 6), r: k === 'photo' || k === 'stage' ? 34 : 28, box: b }); });
    if (SP.market) list.push({ type: 'market', x: SP.market.x + SP.market.w / 2, y: SP.market.y + SP.market.h + 6, r: 30, box: SP.market });
    if (SP.costume) list.push({ type: 'costume', x: SP.costume.x + 34, y: SP.costume.y + SP.costume.h + 6, r: 30, box: SP.costume });
    list.push({ type: 'board', x: SP.board.x + 18, y: SP.board.y + SP.board.h + 6, r: 24, box: SP.board });
    list.push({ type: 'barn', x: SP.barn.x + 42, y: SP.barn.y + SP.barn.h + 6, r: 28, box: SP.barn });
    list.push({ type: 'restaurant', x: SP.restaurant.x + 42, y: SP.restaurant.y + SP.restaurant.h + 6, r: 30, box: SP.restaurant });
    list.push({ type: 'stall', x: SP.stall.x + 22, y: SP.stall.y + SP.stall.h + 6, r: 24, box: SP.stall });
    list.push({ type: 'house', x: SP.house.x + 42, y: SP.house.y + SP.house.h + 8, r: 24, box: SP.house });
    list.push({ type: 'truck', x: TRUCK.x, y: TRUCK.y + 8, r: 30, box: { x: TRUCK.x - 26, y: TRUCK.y - 26, w: 52, h: 28 } });
    var SG0 = A.signs;   // road signs: the crossroads signposts, the street names and the map board by the house
    SG0.posts.forEach(function (p, i) { list.push({ type: 'guide', i: i, x: p.x, y: p.y + 8, r: 22, box: { x: p.x - 12, y: p.y - 36, w: 24, h: 38 } }); });
    SG0.streets.forEach(function (p) { list.push({ type: 'street', st: p.st, x: p.x, y: p.y + 7, r: 18, box: { x: p.x - 10, y: p.y - 26, w: 20, h: 28 } }); });
    list.push({ type: 'mapb', x: SG0.map.x, y: SG0.map.y + 8, r: 24, box: { x: SG0.map.x - 20, y: SG0.map.y - 38, w: 40, h: 40 } });
    return list;
  })();
  function spotOf(type) { return SPOTS.filter(function (s) { return s.type === type; })[0]; }
  function signOf(ai) { return SPOTS.filter(function (s) { return s.type === 'sign' && s.area === ai; })[0]; }
  function plotOf(key) { return SPOTS.filter(function (s) { return s.key === key; })[0]; }

  /* animals wander inside the pen */
  var herd = [];
  function syncHerd() {
    var f = cur().farm, P = A.spots.pen, keep = {};
    herd.forEach(function (a) { keep[a.id] = a; });
    herd = (f.animals || []).map(function (a, n) {
      var o = keep[a.id] || { id: a.id, x: P.x + 24 + (n * 37) % (P.w - 48), y: P.y + 30 + (n * 23) % (P.h - 56), tx: 0, ty: 0, wait: Math.random() * 2, dir: 1, f: 0, anim: 0 };
      o.k = a.k; o.rec = a; return o;
    });
  }
  function stepHerd(dt) {
    var P = A.spots.pen;
    herd.forEach(function (a) {
      if (live() && Math.hypot(player.x - a.x, player.y - a.y) < 30) { a.wait = Math.max(a.wait, .6); a.f = 0; return; }   // stand still when the farmer comes over
      if (a.wait > 0) { a.wait -= dt; a.f = a.gz ? 5 : 0; if (a.wait <= 0) { a.tx = P.x + 16 + Math.random() * (P.w - 32); a.ty = P.y + 26 + Math.random() * (P.h - 44); } return; }
      var dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy);
      if (d < 1.5 || !a.tx) { a.wait = 1.5 + Math.random() * 3.5; a.gz = GRAZERS.test(a.k) && Math.random() < .6; return; }
      var sp = (a.k === 'cow' || a.k === 'sheep' ? 9 : 13) * dt;
      a.x += dx / d * Math.min(sp, d); a.y += dy / d * Math.min(sp, d); a.dir = dx < 0 ? -1 : 1;
      a.anim += dt * 8; a.f = Math.floor(a.anim) % 4;
    });
  }
  var GRAZERS = /^(cow|sheep|pig)$/;   // these eat grass while they stand
  /* ---------- the Pollan teachers and staff walking around the farm ----------
     To add someone, add a line: name (Vietnamese and English), kind (teacher, guard or cleaner) and how they look
     (see makePerson in farm-art.js). */
  var SKIN = ['#F1C7A0', '#E8B48C', '#F5D0B0', '#DDA57E'], BLACK = '#1E1A18', DARK = '#3A2418', BROWN = '#5A3420';
  var STAFF = [
    { vi: 'Thầy Bảo', en: 'Mr Bảo', kind: 'teacher', look: { skin: SKIN[1], hair: BLACK, style: 'short', glasses: true, shirt: '#2F6DB5', bottom: '#33384A', book: '#E85D3B' } },
    { vi: 'Thầy Minh', en: 'Mr Minh', kind: 'teacher', look: { skin: SKIN[0], hair: BLACK, style: 'short', shirt: '#1A7D3D', bottom: '#2E2E2E', book: '#F2C94C' } },
    { vi: 'Thầy Danh', en: 'Mr Danh', kind: 'teacher', look: { skin: SKIN[3], hair: DARK, style: 'short', shirt: '#F4F1EA', shirtD: '#D6D0C4', bottom: '#3A4150', book: '#2F6DB5' } },
    { vi: 'Cô Hân', en: 'Ms Hân', kind: 'teacher', look: { skin: SKIN[2], hair: BLACK, style: 'long', shirt: '#E85D75', skirt: true, bottom: '#2F3A5C' } },
    { vi: 'Cô Hiền', en: 'Ms Hiền', kind: 'teacher', look: { skin: SKIN[0], hair: DARK, style: 'bob', shirt: '#F2A93B', skirt: true, bottom: '#2F3A5C', book: '#1A7D3D' } },
    { vi: 'Cô Ngà', en: 'Ms Ngà', kind: 'teacher', look: { skin: SKIN[2], hair: BLACK, style: 'bun', shirt: '#8E5CC2', bottom: '#2E2E3A' } },
    { vi: 'Cô Hà', en: 'Ms Hà', kind: 'teacher', look: { skin: SKIN[1], hair: BLACK, style: 'pony', shirt: '#2FA3A3', skirt: true, bottom: '#5A3D2B' } },
    { vi: 'Cô Dương', en: 'Ms Dương', kind: 'teacher', look: { skin: SKIN[0], hair: BROWN, style: 'long', shirt: '#F5D547', shirtD: '#D9B52A', skirt: true, bottom: '#6B4A2B', book: '#C0392B' } },
    { vi: 'Cô Tiên', en: 'Ms Tiên', kind: 'teacher', look: { skin: SKIN[2], hair: BLACK, style: 'long', glasses: true, shirt: '#FFFFFF', shirtD: '#DADDE2', skirt: true, bottom: '#C0392B' } },
    { vi: 'Cô Nhi', en: 'Ms Nhi', kind: 'teacher', look: { skin: SKIN[0], hair: BROWN, style: 'bob', shirt: '#5DAE72', skirt: true, bottom: '#24323F', book: '#8E5CC2' } },
    { vi: 'Cô Duyên', en: 'Ms Duyên', kind: 'teacher', look: { skin: SKIN[1], hair: DARK, style: 'bun', glasses: true, shirt: '#D9534F', bottom: '#33384A' } },
    { vi: 'Cô Huyền', en: 'Ms Huyền', kind: 'teacher', look: { skin: SKIN[2], hair: BLACK, style: 'pony', shirt: '#4A90E2', skirt: true, bottom: '#E9E4D8', book: '#F2A93B' } },
    { vi: 'Cô Mai', en: 'Ms Mai', kind: 'teacher', look: { skin: SKIN[0], hair: BLACK, style: 'long', shirt: '#F28CB1', skirt: true, bottom: '#5B4A7A' } },
    { vi: 'Cô Nhung', en: 'Ms Nhung', kind: 'teacher', look: { skin: SKIN[1], hair: BLACK, style: 'long', shirt: '#3FA7D6', skirt: true, bottom: '#2F3A5C', book: '#F28CB1' } },
    { vi: 'Thầy Duy', en: 'Mr Duy', kind: 'teacher', look: { skin: SKIN[2], hair: BLACK, style: 'short', shirt: '#7B4FD6', bottom: '#2E2E2E', book: '#2FA3A3' } },
    { vi: 'Chú bảo vệ', en: 'The guard', kind: 'guard', look: { skin: SKIN[3], cap: '#2B3A67', shirt: '#7FA7C9', shirtD: '#5F86A8', bottom: '#2B3A67', badge: true } },
    { vi: 'Cô lao công', en: 'The cleaner', kind: 'cleaner', look: { skin: SKIN[1], scarf: '#E9A23B', shirt: '#5B9E5B', apron: '#BFE3F2', skirt: true, bottom: '#3E5F3E', broom: true } },
    // two students who walk around town together and chat about anything
    { vi: 'Rose', en: 'Rose', kind: 'student', look: { kid: true, skin: SKIN[0], hair: BROWN, style: 'pony', shirt: '#F28CB1', skirt: true, bottom: '#5B4A7A' } },
    { vi: 'Ben', en: 'Ben', kind: 'student', with: 'Rose', look: { kid: true, skin: SKIN[1], hair: BLACK, style: 'short', shirt: '#3FA7D6', bottom: '#2E3A5C' } }
  ];
  var LINES = {
    teacher: [
      ['Hello! Ready to learn some new words?', 'Chào em! Sẵn sàng học từ mới chưa?'],
      ['Practise a little every day.', 'Mỗi ngày luyện một chút nhé.'],
      ['Say the word out loud. It helps you remember.', 'Đọc to từ lên, em sẽ nhớ lâu hơn.'],
      ['Great job! Keep going!', 'Giỏi lắm! Cố lên nhé!'],
      ['Mistakes help us learn.', 'Sai cũng là một cách để học.'],
      ['Try to use a new word in a sentence.', 'Thử đặt một câu với từ mới nhé.'],
      ['What is your favourite word today?', 'Hôm nay em thích từ nào nhất?'],
      ['Sow a seed and learn a word!', 'Gieo một hạt, học một từ nhé!'],
      ['Look at the clouds today!', 'Nhìn mây hôm nay kìa!'],
      ['Water your plants before they get thirsty.', 'Nhớ tưới cây trước khi cây khát nhé.'],
      ['Have you visited the Grammar Farm yet?', 'Em đã ghé Nông trại Ngữ pháp chưa?'],
      ['Animals need food and love.', 'Thú nuôi cần thức ăn và tình thương.'],
      ['Reading a little every night is a great habit.', 'Đọc một chút mỗi tối là thói quen rất tốt.'],
      ['Can you spell "farm"? F-A-R-M!', 'Em đánh vần được từ "farm" không? F-A-R-M!'],
      ['Ask me anything. Questions are good!', 'Cứ hỏi {me} nhé. Đặt câu hỏi là tốt lắm!'],
      ['I love your farm. It is so green!', 'Nông trại của em xanh mướt, đẹp quá!'],
      ['Don’t forget to review your old words.', 'Đừng quên ôn lại các từ cũ nhé.'],
      ['Small steps every day make big progress.', 'Mỗi ngày một bước nhỏ sẽ thành tiến bộ lớn.'],
      ['The kitchen needs fresh vegetables!', 'Nhà Bếp đang cần rau tươi đó!'],
      ['English is more fun with friends.', 'Học tiếng Anh cùng bạn bè vui hơn nhiều.']
    ],
    guard: [
      ['Good morning! I keep the farm safe.', 'Chào buổi sáng! Chú trông nông trại cho các em.'],
      ['Walk carefully on the road!', 'Đi đường cẩn thận nhé!'],
      ['See you tomorrow!', 'Mai gặp lại nhé!'],
      ['I checked the farm this morning. All safe!', 'Sáng nay chú đi kiểm tra rồi, mọi thứ an toàn!'],
      ['Wow, you work hard!', 'Chà, cháu chăm chỉ quá!'],
      ['I saw a cat near the shop.', 'Chú thấy một con mèo gần cửa hàng đó.'],
      ['Stay on the path, please.', 'Đi trên đường nhé cháu.'],
      ['Did you close the barn door?', 'Cháu đóng cửa chuồng chưa?'],
      ['Have a good day!', 'Chúc cháu một ngày vui vẻ!']
    ],
    cleaner: [
      ['Keep the farm clean, please!', 'Giữ nông trại sạch đẹp nhé!'],
      ['Put your rubbish in the bin.', 'Bỏ rác vào thùng nhé.'],
      ['What a beautiful day!', 'Hôm nay trời đẹp quá!'],
      ['The road is clean now. Look!', 'Đường sạch rồi đó, nhìn nè!'],
      ['So many leaves today!', 'Hôm nay lá rụng nhiều quá!'],
      ['Wash your hands before you eat.', 'Rửa tay trước khi ăn nhé cháu.'],
      ['I like your hat!', 'Cô thích cái mũ của cháu ghê!'],
      ['A clean farm is a happy farm.', 'Nông trại sạch là nông trại vui.'],
      ['Thank you for helping!', 'Cảm ơn cháu đã giúp nhé!']
    ]
  };
  /* Rose and Ben, when you talk to them */
  LINES.student = [
    ['Hi! We are walking around the town.', 'Chào bạn! Tụi mình đang đi dạo quanh thị trấn.'],
    ['Do you want to be friends?', 'Bạn muốn làm bạn với tụi mình không?'],
    ['I learned a new word today: "rainbow"!', 'Hôm nay mình học từ mới: "rainbow" (cầu vồng)!'],
    ['My favourite place is the library.', 'Chỗ mình thích nhất là thư viện.'],
    ['Have you seen the fish in the river?', 'Bạn thấy cá dưới sông chưa?'],
    ['Let\u2019s practise English together!', 'Cùng luyện tiếng Anh nha!'],
    ['Your costume looks cool!', 'Trang phục của bạn ngầu ghê!'],
    ['See you at school!', 'Hẹn gặp bạn ở trường nha!']
  ];
  /* Phúc and Phong at the café table: when you talk to them */
  LINES.friend = [
    ['We are planning our farms for tomorrow.', 'Tụi anh đang tính chuyện nông trại ngày mai.'],
    ['Water your crops before they get thirsty!', 'Nhớ tưới cây trước khi cây khát nước nha em!'],
    ['I learned ten new words at the library today.', 'Hôm nay anh học được mười từ mới ở thư viện.'],
    ['Review a little every day. It really works!', 'Ôn một chút mỗi ngày, hiệu quả thật đó!'],
    ['Do you know "cà rốt" in English? Carrot!', 'Em biết "cà rốt" tiếng Anh là gì không? Carrot!'],
    ['Sell your crops at the Seed Shop in the daytime.', 'Bán nông sản ở Shop Hạt Giống vào ban ngày nhé.'],
    ['A farm grows a little every day. So does your English!', 'Nông trại lớn lên mỗi ngày, tiếng Anh của em cũng vậy!'],
    ['This coffee is really good.', 'Cà phê này ngon thật.']
  ];

  /* Bois Café is only for Phúc and Phong: when you try the door, one of them says so */
  var BROS_NO = [['Sorry, bois only!', 'Xin lỗi nha, quán chỉ dành cho hội anh em!'], ['Members only, bro.', 'Chỉ hội viên mới được vào thôi em.'], ['Only Phúc and Phong have the key!', 'Chỉ Phúc với Phong mới có chìa khóa!'], ['No entry. This is our secret base!', 'Cấm vào! Đây là căn cứ bí mật của tụi anh!']];
  var FRIEND_HI = [['Hi there!', 'Chào em!'], ['Hello!', 'Xin chào!'], ['Have a nice day!', 'Chúc em một ngày vui!']];
  var REC_N = { teacher: 8, guard: 3, cleaner: 3, friend: 0, student: 0 };   // how many lines at the top of each list have a recording
  /* each teacher's own tips (same order as STAFF) */
  var OWN = [
    [['I just finished a good book. Do you like reading?', 'Thầy vừa đọc xong một cuốn sách hay. Em có thích đọc sách không?'], ['Read the word, then read the sentence.', 'Đọc từ trước, rồi đọc cả câu nhé.']],
    [['Don’t be shy. Speak English with me!', 'Đừng ngại, nói tiếng Anh với thầy nào!'], ['Can you say "Good morning" in English?', 'Em nói "Chào buổi sáng" bằng tiếng Anh được không?']],
    [['Listen carefully, then say it again.', 'Nghe kỹ rồi nhắc lại nhé.'], ['Listen to English songs. Your ears learn fast!', 'Nghe nhạc tiếng Anh đi, tai em sẽ quen rất nhanh!']],
    [['Let’s sing: A, B, C, D…', 'Cùng hát nào: A, B, C, D…'], ['Songs help me remember new words.', 'Hát giúp cô nhớ từ mới đó.']],
    [['Spelling is like a puzzle. Try it!', 'Đánh vần giống như giải đố vậy. Thử xem!'], ['Write a new word three times.', 'Viết từ mới ba lần nhé.']],
    [['"She likes", not "she like". Remember the -s!', 'Là "she likes", không phải "she like". Nhớ thêm -s nhé!'], ['Grammar is the road. Words are the cars.', 'Ngữ pháp là con đường, từ vựng là những chiếc xe.']],
    [['Ship or sheep? Listen to the sound!', 'Ship hay sheep? Nghe kỹ âm nhé!'], ['Say "th" with your tongue out: think!', 'Đọc âm "th" thì đưa lưỡi ra nhé: think!']],
    [['Start every sentence with a capital letter.', 'Đầu câu nhớ viết hoa nhé.'], ['Write one sentence about your day.', 'Viết một câu về ngày hôm nay của em nhé.']],
    [['Learn words in groups: fruit, animals, colours.', 'Học từ theo nhóm: trái cây, con vật, màu sắc.'], ['Find something blue on the farm!', 'Tìm một thứ màu xanh dương trong nông trại nào!']],
    [['Learning is a game. Let’s play!', 'Học cũng là chơi. Cùng chơi nào!'], ['Guess my favourite fruit. It is yellow and long!', 'Đoán xem cô thích quả gì? Nó màu vàng và dài!']],
    [['Slow is fine. Say it clearly.', 'Nói chậm cũng được, miễn là rõ nhé.'], ['Listen for the stress: ba-NA-na!', 'Nghe trọng âm nhé: ba-NA-na!']],
    [['Once upon a time, there was a little penguin…', 'Ngày xửa ngày xưa, có một chú chim cánh cụt nhỏ…'], ['Tell me a story with three new words.', 'Kể cô nghe một câu chuyện có ba từ mới nhé.']],
    [['How are you today?', 'Hôm nay em thế nào?'], ['Answer in a full sentence: "I am happy."', 'Trả lời bằng câu đầy đủ nhé: "I am happy."']],
    [['Let’s learn five new words today!', 'Hôm nay mình học năm từ mới nhé!'], ['Use English every day, even one sentence.', 'Ngày nào cũng dùng tiếng Anh nhé, một câu thôi cũng được.']]
  ];
  /* a quick hello when the farmer walks past */
  var GREET = [['Hi!', 'Chào {you}!'], ['Hello there!', 'Xin chào!'], ['Nice to see you!', 'Gặp {you} vui quá!'], ['Have fun!', 'Chơi vui nhé!'], ['Keep it up!', 'Cố lên nhé!'], ['Hi, little farmer!', 'Chào bác nông dân nhí!']];
  /* staff talking to each other: [speaker, English, Vietnamese]; speaker 0 / 1 follow the kinds in the key; {x} is how the speaker calls the listener */
  var CHATS = {
    'teacher|teacher': [
      [[0, 'Hello! How are you today?', 'Chào {x}! Hôm nay {x} khỏe không?'], [1, 'I’m fine, thanks. And you?', 'Khỏe, cảm ơn {x}. Còn {x} thì sao?'], [0, 'Great, thank you!', 'Khỏe lắm!']],
      [[0, 'What are you teaching today?', 'Hôm nay {x} dạy bài gì vậy?'], [1, 'Animals! The kids love it.', 'Bài con vật! Các bé thích lắm.'], [0, 'Fun! I’m teaching colours.', 'Vui ghê! Mình dạy màu sắc.']],
      [[0, 'Look at this farm. So many crops!', 'Nhìn nông trại này kìa, nhiều cây ghê!'], [1, 'The kids study hard every day.', 'Các bé học chăm mỗi ngày mà.']],
      [[0, 'Would you like some coffee?', '{X} uống cà phê không?'], [1, 'Yes, please! Thank you.', 'Có, cảm ơn {x} nha!']],
      [[0, 'Is it going to rain?', 'Trời có mưa không nhỉ?'], [1, 'I hope not. I forgot my umbrella.', 'Mong là không, mình quên mang dù rồi.']],
      [[0, 'Have you seen my book?', '{X} có thấy cuốn sách của mình không?'], [1, 'It’s on the table in the restaurant.', 'Nó ở trên bàn trong nhà hàng đó.'], [0, 'Thank you!', 'Cảm ơn {x}!']],
      [[0, 'The kids did well on the test!', 'Các bé làm bài kiểm tra tốt lắm!'], [1, 'Wonderful! Let’s tell their parents.', 'Tuyệt quá! Mình báo phụ huynh nhé.']],
      [[0, 'What’s your favourite English word?', 'Từ tiếng Anh {x} thích nhất là gì?'], [1, '"Sunshine"! It sounds happy.', '"Sunshine"! Nghe vui ghê.'], [0, 'Mine is "penguin"!', 'Của mình là "penguin"!']],
      [[0, 'Lunch at the restaurant later?', 'Lát nữa ăn ở nhà hàng nhé?'], [1, 'Sure! I want noodle soup.', 'Được! Mình muốn ăn phở.']],
      [[0, 'Your class was so loud today!', 'Lớp {x} hôm nay vui ghê!'], [1, 'We were singing songs!', 'Tụi mình đang hát mà!']]
    ],
    'guard|teacher': [
      [[1, 'Hello! Is everything OK?', 'Chào {x}! Mọi thứ ổn chứ?'], [0, 'All good! The gate is open.', 'Ổn cả, cổng mở rồi {x} ạ.']],
      [[0, 'Hello! Busy day today?', 'Chào {x}! Hôm nay bận không?'], [1, 'Yes, lots of classes! Thank you for keeping us safe.', 'Bận lắm {x} ơi! Cảm ơn {x} trông nông trại nhé.']],
      [[1, 'Did you see a lost hat?', '{X} có thấy cái mũ ai đánh rơi không?'], [0, 'Yes! It’s at the gate.', 'Có, chú để ở cổng đó.']],
      [[0, 'It may rain later.', 'Lát nữa có thể mưa đó {x}.'], [1, 'Thanks! I’ll tell the kids.', 'Cảm ơn {x}, để dặn các bé mang áo mưa.']]
    ],
    'cleaner|teacher': [
      [[1, 'The road looks so clean!', 'Đường sạch quá {x} ơi!'], [0, 'Thank you! I sweep every morning.', 'Cảm ơn {x}, sáng nào cũng quét mà.']],
      [[0, 'Please tell the kids: no rubbish on the road!', '{X} nhắc các bé đừng xả rác ra đường nha!'], [1, 'Of course! A clean farm is a happy farm.', 'Dạ được! Nông trại sạch là nông trại vui.']],
      [[1, 'Would you like some tea?', '{X} uống trà không?'], [0, 'Yes, thank you! I’m a little tired.', 'Có, cảm ơn {x}! Hơi mệt chút.']],
      [[0, 'The wind is strong today!', 'Hôm nay gió to ghê!'], [1, 'Yes! Hold on to your hat.', 'Đúng vậy! Giữ mũ cẩn thận nha.']]
    ],
    'cleaner|guard': [
      [[1, 'Good job! Tea time?', 'Giỏi quá! Uống trà không {x}?'], [0, 'Yes! After I finish sweeping.', 'Có! Quét xong đã nha.']],
      [[0, 'Did you see the cat again?', '{X} lại thấy con mèo không?'], [1, 'Yes! It sleeps near the shop.', 'Có, nó ngủ gần cửa hàng đó.']],
      [[1, 'The farm looks great today.', 'Hôm nay nông trại đẹp quá.'], [0, 'Thanks to the kids. They work hard!', 'Nhờ các bé chăm chỉ đó!']]
    ]
  };
  CHATS['student|student'] = [   // Rose and Ben talk about anything at all
    [[0, 'What is your favourite animal?', 'Con vật {x} thích nhất là gì?'], [1, 'Dolphins! They are so smart.', 'Cá heo! Tụi nó thông minh lắm.'], [0, 'I like cats. They are soft.', 'Mình thích mèo, mềm mềm.']],
    [[0, 'Look at the sky! It is so blue.', 'Nhìn trời kìa! Xanh ghê.'], [1, 'That cloud looks like a rabbit.', 'Đám mây kia giống con thỏ ghê.']],
    [[0, 'What did you eat for breakfast?', 'Sáng nay {x} ăn gì?'], [1, 'Bread and milk. And you?', 'Bánh mì với sữa. Còn {x}?'], [0, 'Noodle soup. Yummy!', 'Hủ tiếu. Ngon lắm!']],
    [[1, 'Do you like football?', '{X} thích đá bóng không?'], [0, 'Yes! I play on Sundays.', 'Thích! Chủ nhật nào mình cũng đá.'], [1, 'Let us play together!', 'Hôm nào đá chung nha!']],
    [[0, 'If you had a superpower, what would it be?', 'Nếu có siêu năng lực, {x} muốn có gì?'], [1, 'Flying! I would fly to school.', 'Bay! Mình sẽ bay tới trường.'], [0, 'I want to talk to animals.', 'Mình muốn nói chuyện với con vật.']],
    [[1, 'How many planets are there?', 'Có bao nhiêu hành tinh vậy {x}?'], [0, 'Eight! Jupiter is the biggest.', 'Tám! Sao Mộc lớn nhất.'], [1, 'Wow, you know a lot!', 'Wow, {x} biết nhiều ghê!']],
    [[0, 'I drew a dinosaur yesterday.', 'Hôm qua mình vẽ một con khủng long.'], [1, 'Which one? The T-rex?', 'Con nào? Khủng long bạo chúa hả?'], [0, 'Yes! With a tiny hat.', 'Đúng! Còn đội cái mũ nhỏ xíu nữa.']],
    [[1, 'What is your favourite colour?', 'Màu {x} thích nhất là màu gì?'], [0, 'Purple. And yours?', 'Màu tím. Còn {x}?'], [1, 'Green, like the farm!', 'Màu xanh lá, giống nông trại!']],
    [[0, 'When is your birthday?', 'Sinh nhật {x} khi nào?'], [1, 'In May. I want a big cake.', 'Tháng Năm. Mình muốn cái bánh thật to.']],
    [[1, 'Did you finish your homework?', '{X} làm bài tập chưa?'], [0, 'Almost. Just one page left.', 'Gần xong rồi, còn một trang thôi.'], [1, 'Me too. Let us do it later.', 'Mình cũng vậy. Lát làm tiếp nha.']],
    [[0, 'I love rainy days.', 'Mình thích ngày mưa.'], [1, 'Why?', 'Sao vậy?'], [0, 'I can jump in the puddles!', 'Được nhảy vũng nước đó!']],
    [[1, 'Knock, knock!', 'Cốc cốc!'], [0, 'Who is there?', 'Ai đó?'], [1, 'Lettuce. Lettuce in, it is cold!', 'Lettuce. Cho mình vào đi, lạnh quá! (nghe giống "Let us in")'], [0, 'Ha ha! Good one.', 'Ha ha! Hay đó.']],
    [[0, 'What do you want to be when you grow up?', 'Lớn lên {x} muốn làm gì?'], [1, 'A pilot! And you?', 'Phi công! Còn {x}?'], [0, 'A vet. I want to help animals.', 'Bác sĩ thú y. Mình muốn giúp con vật.']],
    [[1, 'I can count to twenty in English.', 'Mình đếm được tới hai mươi bằng tiếng Anh.'], [0, 'Show me!', 'Đếm thử đi!'], [1, 'One, two, three... twenty!', 'One, two, three... twenty!'], [0, 'Great job!', 'Giỏi quá!']],
    [[0, 'Do you have a pet?', '{X} có nuôi thú cưng không?'], [1, 'A little fish called Bubbles.', 'Một con cá nhỏ tên là Bubbles.'], [0, 'That is a cute name!', 'Tên dễ thương ghê!']],
    [[1, 'Ice cream or cake?', 'Kem hay bánh kem?'], [0, 'Ice cream! Chocolate, please.', 'Kem! Vị sô-cô-la nha.'], [1, 'I like strawberry best.', 'Mình thích vị dâu nhất.']],
    [[0, 'Christmas is coming soon!', 'Sắp tới Giáng sinh rồi!'], [1, 'I want a new bike.', 'Mình muốn một chiếc xe đạp mới.'], [0, 'I want a big box of crayons.', 'Mình muốn một hộp bút màu thật to.']],
    [[1, 'Can you whistle?', '{X} huýt sáo được không?'], [0, 'No, I can not. Can you?', 'Không được. {X} được không?'], [1, 'A little. Listen!', 'Được chút xíu. Nghe nè!']],
    [[0, 'What is your favourite book?', 'Cuốn sách {x} thích nhất là gì?'], [1, 'A book about space and rockets.', 'Một cuốn về vũ trụ và tên lửa.'], [0, 'I like stories about dragons.', 'Mình thích truyện về rồng.']],
    [[1, 'Let us race to the bridge!', 'Thi chạy tới cây cầu đi!'], [0, 'No running near the river!', 'Không chạy gần sông nha!'], [1, 'Okay, let us walk then.', 'Ừ, vậy mình đi bộ.']],
    [[0, 'Robots are so cool.', 'Rô-bốt ngầu ghê.'], [1, 'I want a robot that cleans my room.', 'Mình muốn một con rô-bốt dọn phòng giùm.'], [0, 'Ha ha, me too!', 'Ha ha, mình cũng vậy!']],
    [[1, 'Is the moon made of cheese?', 'Mặt trăng làm bằng phô mai hả?'], [0, 'No, silly! It is rock.', 'Không phải đâu! Là đá đó.'], [1, 'I know. I am joking!', 'Mình biết mà, giỡn thôi!']],
    [[0, 'I helped my mum cook today.', 'Hôm nay mình phụ mẹ nấu ăn.'], [1, 'What did you make?', 'Hai mẹ con làm món gì?'], [0, 'Fried rice with eggs!', 'Cơm chiên trứng!']],
    [[1, 'What sound does a cow make?', 'Con bò kêu sao?'], [0, 'Moo! And a duck?', 'Moo! Còn con vịt?'], [1, 'Quack, quack!', 'Quack, quack!']],
    [[0, 'Which season do you like?', '{X} thích mùa nào?'], [1, 'Summer. No school!', 'Mùa hè. Được nghỉ học!'], [0, 'But I like school!', 'Nhưng mình thích đi học mà!']]
  ];
  CHATS['student|teacher'] = [   // the student speaks first
    [[0, 'Good morning, teacher!', 'Chào {x} ạ!'], [1, 'Good morning! Are you having fun?', 'Chào em! Chơi vui không?'], [0, 'Yes, a lot!', 'Dạ vui lắm ạ!']],
    [[0, 'Teacher, how do you spell "friend"?', '{X} ơi, "friend" đánh vần sao ạ?'], [1, 'F, R, I, E, N, D.', 'F, R, I, E, N, D.'], [0, 'Thank you!', 'Dạ em cảm ơn {x}!']],
    [[1, 'Did you review your words today?', 'Hôm nay em ôn từ chưa?'], [0, 'Yes! I got them all right.', 'Dạ rồi! Em đúng hết luôn.'], [1, 'Excellent!', 'Giỏi lắm!']]
  ];
  CHATS['friend|friend'] = [   // Phúc and Phong talk about their farms and learning English
    [[0, 'How many words did you learn today?', 'Hôm nay {x} học được bao nhiêu từ?'], [1, 'Twenty! Then I planted carrots.', 'Hai mươi từ! Xong mình đi trồng cà rốt.']],
    [[0, 'My wheat is almost ready.', 'Lúa mì của mình sắp thu hoạch rồi.'], [1, 'Great! Let us bake some bread.', 'Tuyệt! Mình làm bánh mì đi.']],
    [[0, 'Did you finish your review today?', 'Hôm nay {x} ôn bài chưa?'], [1, 'Yes! I got every word right.', 'Rồi! Mình đúng hết luôn.'], [0, 'Well done!', 'Giỏi quá!']],
    [[0, 'What does "harvest" mean?', '"Harvest" nghĩa là gì vậy {x}?'], [1, 'It means picking the crops.', 'Nghĩa là thu hoạch đó.'], [0, 'Thanks! A new word for me.', 'Cảm ơn nha! Thêm một từ mới.']],
    [[0, 'I want to open the next area.', 'Mình muốn mở khu tiếp theo.'], [1, 'Study the grammar first.', 'Vậy học ngữ pháp trước đi.'], [0, 'Then the quiz at the sign, then the School test!', 'Rồi làm bài kiểm tra nhỏ ở bảng gỗ, rồi thi ở Trường!']],
    [[0, 'Do not forget to water your plants!', 'Nhớ tưới cây nha!'], [1, 'I forgot once and they wilted.', 'Có lần mình quên, cây héo hết.']],
    [[0, 'My chickens laid three eggs today.', 'Hôm nay gà của mình đẻ ba quả trứng.'], [1, 'Eggs! Let us bake some cookies.', 'Trứng! Mình làm bánh quy đi.']],
    [[0, 'Is it "a apple" or "an apple"?', 'Là "a apple" hay "an apple" vậy {x}?'], [1, '"An apple". Before a, e, i, o, u we say "an".', 'Là "an apple". Trước a, e, i, o, u thì dùng "an".']],
    [[0, 'The market is busy today.', 'Hôm nay chợ phiên đông ghê.'], [1, 'I sold all my potatoes!', 'Mình bán hết khoai tây rồi!']],
    [[0, 'Shall we go fishing later?', 'Lát nữa đi câu cá không {x}?'], [1, 'Sure! I need fish for soup.', 'Được! Mình cần cá để nấu canh.']],
    [[0, 'This coffee is so good.', 'Cà phê này ngon ghê.'], [1, 'Coffee and new words. A perfect day!', 'Cà phê với từ mới, ngày hoàn hảo!']],
    [[0, 'How do you say "hướng dương" in English?', '"Hướng dương" tiếng Anh nói sao {x}?'], [1, 'Sunflower! I grow them in my farm.', 'Sunflower! Mình có trồng trong nông trại đó.']]
  ];
  var CAFE3 = [
    [[2, 'Hi! What are you two talking about?', 'Chào! Hai bạn đang nói chuyện gì vậy?'], [0, 'Our farms! My carrots are growing fast.', 'Nông trại tụi mình nè! Cà rốt của mình lớn nhanh lắm.'], [1, 'And I learned fifty words this week.', 'Còn mình học được năm mươi từ tuần này.'], [2, 'Wonderful! Keep it up!', 'Tuyệt quá! Cố lên nhé!']],
    [[2, 'Can you spell "coffee"?', 'Đánh vần chữ "coffee" được không?'], [1, 'C, O, double F, double E!', 'C, O, hai chữ F, hai chữ E!'], [2, 'Perfect!', 'Chính xác!']],
    [[0, 'Would you like a coffee?', 'Uống cà phê không?'], [2, 'Yes, please! Not too sweet.', 'Có chứ! Ít ngọt thôi nha.'], [1, 'One coffee, coming up!', 'Một ly cà phê, có ngay!']],
    [[2, 'Did you do your review today?', 'Hôm nay hai bạn ôn bài chưa?'], [0, 'Yes! Ten words this morning.', 'Rồi! Sáng nay mười từ.'], [2, 'Great. Review every day!', 'Giỏi lắm, ngày nào cũng ôn nhé!']],
    [[2, 'What is your favourite English word?', 'Từ tiếng Anh hai bạn thích nhất là gì?'], [1, '"Watermelon"! It is long and sweet.', '"Watermelon"! Vừa dài vừa ngọt.'], [0, 'Mine is "sunflower".', 'Của mình là "sunflower".']],
    [[2, 'How do you say "nông trại" in English?', '"Nông trại" tiếng Anh nói sao nhỉ?'], [0, '"Farm"!', '"Farm"!'], [2, 'Very good!', 'Giỏi lắm!']],
    [[2, 'What does "delicious" mean?', '"Delicious" nghĩa là gì nhỉ?'], [0, 'It means very, very tasty!', 'Là ngon ơi là ngon đó!'], [2, 'Like this coffee!', 'Giống ly cà phê này!']],
    [[1, 'Are we ready for the School test?', 'Tụi mình làm bài kiểm tra ở Trường được chưa?'], [2, 'Learn your words and grammar first.', 'Học đủ từ và ngữ pháp trước đã nhé.'], [0, 'Then pass the quiz at the sign!', 'Rồi qua bài kiểm tra nhỏ ở bảng gỗ nữa!']]
  ];
  var CAFE_BYE = [[2, 'Time to go back to class. See you!', 'Tới giờ vào lớp rồi, gặp lại sau nhé!'], [0, 'Bye! Come back for coffee!', 'Tạm biệt! Lát ghé uống cà phê nha!'], [1, 'See you later!', 'Hẹn gặp lại!']];
  /* Mr Duy and Mr Minh sometimes walk over to the café and join in (Mr Duy more often); one visitor at a time */
  var cafeGuests = [null, null], cafeCd = 20;   // one chair each at the front of the table
  function cafeHere() { return cafeGuests.filter(function (g) { return g && g.atCafe; }); }
  function cafeFree(n) { if (n.seat != null) { cafeGuests[n.seat] = null; n.seat = null; } }
  var CAFE_VISIT = { 'Thầy Duy': .3, 'Thầy Minh': .12 };   // Mr Duy comes more often
  function cafeSitters() { return staff.filter(function (m) { return m.sit; }); }
  function cafeWant(n) {
    if (!A.cafe || !A.cafeSeats || cafeCd > 0 || Math.random() >= (CAFE_VISIT[n.d.vi] || 0)) return null;
    var si = !cafeGuests[0] ? 0 : !cafeGuests[1] ? 1 : -1; if (si < 0) return null;
    cafeGuests[si] = n; n.seat = si; n.cafeGo = true; n.task = null; cafeCd = 15;
    return { x: A.cafeSeats[si].x, y: A.cafeSeats[si].y };   // their chair in front of the table
  }
  function cafeTrio(ex, g) {
    var ss = cafeSitters(); g = g || cafeHere().filter(function (m) { return !m.chat && !m.say; })[0];
    if (ss.length < 2 || !g || !g.atCafe) return false;
    if (ss.some(function (m) { return m.chat; }) || g.chat) return false;
    var ch = { s: [ss[0], ss[1], g], ex: ex, i: 0, t: 0 };
    ch.s.forEach(function (m) { m.chat = ch; m.say = null; });
    return true;
  }
  var DUE_LINE = ['You have words to review today!', 'Hôm nay em có {n} từ cần ôn đó!'];
  function staffName(n) { return lang === 'en' ? n.d.en : n.d.vi; }
  /* places to stand, spread over the whole town (field gates, the pond, the bridge, the mill, the pen...), not all by the house */
  var STAND = (function () {
    var SP = A.spots, D = A.deco, L = [];
    function add(x, y) {
      var st = standBy(Math.round(x), Math.round(y), [[0, 0], [10, 0], [-10, 0], [0, 10], [0, -10], [14, 8], [-14, 8], [20, 0], [-20, 0]]);
      if (st && Math.hypot(st.x - A.spawn.x, st.y - A.spawn.y) > 110 && !L.some(function (q) { return Math.hypot(q.x - st.x, q.y - st.y) < 44; })) L.push(st);
    }
    A.fields.forEach(function (f) { add(f.x + f.w - 14, f.gate === 'bottom' ? f.y + f.h + 24 : f.y - 16); add(f.x + 14, f.gate === 'bottom' ? f.y + f.h + 24 : f.y - 16); });
    [SP.shop, SP.barn, SP.restaurant, SP.stall, SP.mill].forEach(function (b) { add(b.x + b.w + 16, b.y + b.h + 12); });
    add(D.pond.x + 74, D.pond.y + 8); add(D.pond.x, D.pond.y + 54); add(SP.pen.x - 16, SP.pen.y + SP.pen.h - 24); add(SP.paddock.x + SP.paddock.w + 18, SP.paddock.y + 40);
    add(520, D.river.y - 18); add(400, D.river.y - 18); add(D.center.x + 34, D.center.y + 8); add(SP.well.x - 18, SP.well.y + 22);
    return L;
  })();
  var staffAll = [];
  function freeStand(n) {   // a standing place nobody else is at or walking to
    var others = staffAll.filter(function (m) { return m !== n; }).map(function (m) { return m.goal || m; });
    var free = STAND.filter(function (q) { return (n.x == null || Math.hypot(q.x - n.x, q.y - n.y) > 24) && !others.some(function (o) { return Math.hypot(o.x - q.x, o.y - q.y) < 60; }); });
    return free.length ? free[Math.floor(Math.random() * free.length)] : null;
  }
  /* where each kind likes to walk: teachers go from one standing place to another (sometimes along a road), the guard stays by the bridge, the cleaner by the buildings */
  function staffSpot(n) {
    var SP = A.spots, rs = A.roads;
    if ((n.d.kind === 'teacher' || n.d.kind === 'student') && (n.x == null || Math.random() < .75)) { var fs0 = freeStand(n); if (fs0) return { x: fs0.x, y: fs0.y }; }
    for (var k = 0; k < 20; k++) {
      var x, y;
      if (n.d.kind === 'guard') { x = 464 + (Math.random() - .5) * 200; y = A.deco.river.y - 30 - Math.random() * 50; }
      else if (n.d.kind === 'cleaner') {
        var b = [SP.shop, SP.restaurant, SP.barn, SP.stall][Math.floor(Math.random() * 4)];
        x = b.x + Math.random() * b.w; y = b.y + b.h + 8 + Math.random() * 24;
      } else { var r = rs[Math.floor(Math.random() * rs.length)]; x = r[0] + 8 + Math.random() * (r[2] - 16); y = r[1] + 10 + Math.random() * (r[3] - 14); }
      if (!hit(x, y)) return { x: x, y: y };
    }
    return { x: A.spawn.x, y: A.spawn.y + 30 };
  }
  var staff = STAFF.map(function (d, i) {
    var n = { d: d, i: i, art: A.makePerson(d.look), dir: 'down', f: 0, anim: Math.random() * 2, path: null, wait: Math.random() * 3, say: null, recent: [], chatCd: 4 + Math.random() * 16, greetCd: 0 };
    var p = staffSpot(n); n.x = p.x; n.y = p.y; n.goal = p; staffAll.push(n);
    return n;
  });
  staff.forEach(function (n) {   // Ben walks beside Rose (and she waits for him)
    if (!n.d.with) return;
    var L = staff.filter(function (m) { return m.d.vi === n.d.with; })[0]; if (!L) return;
    n.lead = L; L.pal = n; n.x = L.x - 14; n.y = L.y + 3; if (hit(n.x, n.y)) { n.x = L.x; n.y = L.y; }
  });
  /* Phúc and Phong: they sit at the café table drinking coffee and chat about their farms and English. They never walk. */
  if (A.cafe && A.makeSitter) [
    { vi: 'Phúc', en: 'Phúc', kind: 'friend', look: { skin: SKIN[0], hair: BLACK, style: 'short', big: true, shirt: '#3B6FB6', bottom: '#2E2E3A' }, dx: -16, dir: 'right' },
    { vi: 'Phong', en: 'Phong', kind: 'friend', look: { skin: SKIN[1], hair: DARK, style: 'short', shirt: '#E8833A', shirtD: '#C46A28', bottom: '#3A4150' }, dx: 16, dir: 'left' }
  ].forEach(function (d) {
    staff.push({ d: d, i: -1, art: A.makeSitter(d.look), sit: true, x: A.cafe.x + d.dx, y: A.cafe.y + 1, dir: d.dir, f: 0, anim: 0, path: null, wait: 0, say: null, recent: [], chatCd: 3 + Math.random() * 6, greetCd: 0, sip: 2 + Math.random() * 6 });
  });
  function stepSitter(n, dt) {
    n.dir = n.d.dir;
    if (n.chat) { if (n.chat.s[0] === n) stepChat(n.chat, dt); }
    else if (n.chatCd > 10) n.chatCd = 10;   // they talk often
    if (!n.chat && n === cafeSitters()[0] && cafeHere().some(function (g) { return !g.say && !g.chat; }) && n.chatCd <= 0 && !(Math.hypot(player.x - n.x, player.y - n.y) < 30)) cafeTrio(pickFrom(CAFE3, null, function (c) { return c[0][1]; }));
    var dp = Math.hypot(player.x - n.x, player.y - n.y);
    if (live() && dp < 40 && !n.say && !n.chat && !(n.greetCd > 0)) { n.greetCd = 50 + Math.random() * 40; if (Math.random() < .6) { var gl = pickFrom(FRIEND_HI, n, function (l) { return l[0]; }); n.say = { en: gl[0], vi: gl[1], t: 2.6 }; } }
    if (n.say || calm) { n.f = 0; return; }
    n.sip -= dt; n.f = n.sip <= 0 ? 1 : 0;   // a sip now and then
    if (n.sip < -1.4) n.sip = 4 + Math.random() * 7;
  }
  /* things staff do around the map. Only for show: nothing here touches a student's farm, and new trees last until the page is closed */
  var TREE_KINDS = { round: 1, apple: 1, orange: 1, pine: 1, bush: 1, bushF: 1, bushY: 1 }, saplings = [], MAX_SAPS = 10, plantCd = 15;
  function standBy(x, y, offs) { for (var k = 0; k < offs.length; k++) { var sx = x + offs[k][0], sy = y + offs[k][1]; if (!hit(sx, sy)) return { x: sx, y: sy }; } return null; }
  var WATER_SPOTS = A.props.filter(function (q) { return TREE_KINDS[q.kind] && q.x > 3 * A.T && q.x < A.PW - 3 * A.T && q.y > 3 * A.T && q.y < A.PH - 3 * A.T; }).map(function (q) {
    var st = standBy(q.x, q.y, [[14, 3], [-14, 3], [0, 10]]); return st && { x: q.x, y: q.y, st: st };
  }).filter(Boolean);
  var SAP_SPOTS = [];
  for (var sk0 = 0; sk0 < 2500 && SAP_SPOTS.length < 40; sk0++) {
    var sx0 = Math.round(3 * A.T + Math.random() * (A.PW - 6 * A.T)), sy0 = Math.round(3 * A.T + Math.random() * (A.PH - 6 * A.T));
    if (!A.isFree(sx0 - 14, sy0 - 22, 28, 34) || A.props.some(function (q) { return Math.abs(q.x - sx0) < 30 && Math.abs(q.y - sy0) < 34; }) || SAP_SPOTS.some(function (q) { return Math.abs(q.x - sx0) < 40 && Math.abs(q.y - sy0) < 34; })) continue;
    var st0 = standBy(sx0, sy0, [[12, 3], [-12, 3]]); if (st0) SAP_SPOTS.push({ x: sx0, y: sy0, st: st0 });
  }
  var WL0 = A.spots.well, BD0 = A.spots.board, PN0 = A.spots.pen;
  var FIXED = {
    board: { st: standBy(BD0.x + BD0.w / 2, BD0.y + BD0.h, [[0, 10], [0, 16], [-8, 12], [8, 12]]), fx: BD0.x + BD0.w / 2, fy: BD0.y },
    well: { st: standBy(WL0.x + 15, WL0.y + WL0.h, [[0, 8], [0, 14], [-22, -6], [22, -6]]), fx: WL0.x + 15, fy: WL0.y + 20 },
    feed: PN0.gate ? { st: standBy(PN0.x, PN0.gate.y + PN0.gate.h / 2, [[-10, 0], [-16, 0], [-12, 8]]), fx: PN0.x + 30, fy: PN0.gate.y + PN0.gate.h / 2 } : null
  };
  var TASKS = { teacher: ['water', 'water', 'plant', 'board', 'well', 'feed'], cleaner: ['water', 'water', 'well'], guard: ['board', 'well', 'feed'] };
  var TASK_LINES = {
    water: [['These plants are thirsty!', 'Mấy cây này khát nước rồi!'], ['Grow, little tree, grow!', 'Lớn nhanh nào, cây ơi!'], ['A little water every day.', 'Mỗi ngày một chút nước nhé.']],
    plant: [['Let’s plant a tree!', 'Cùng trồng một cây nào!'], ['Trees make the farm cool.', 'Cây xanh làm nông trại mát hơn.']],
    planted: [['A new tree!', 'Thêm một cây mới rồi!'], ['Grow big and strong!', 'Mau lớn nhé cây ơi!']],
    well: [['Fresh water from the well.', 'Nước giếng mát ghê.'], ['This bucket is heavy!', 'Xô nước nặng quá!']],
    feed: [['Dinner time, animals!', 'Đến giờ ăn rồi các bạn thú ơi!'], ['Here you go, little friends!', 'Ăn đi nè các bạn nhỏ!']],
    board: [['Let’s read the news.', 'Xem bảng tin có gì mới nào.'], ['Hmm, any news today?', 'Hôm nay có tin gì mới không ta?']]
  };
  function nearPick(list, n, k) {   // one of the k closest, so jobs are close by
    var srt = list.map(function (o) { return [Math.hypot(o.st.x - n.x, o.st.y - n.y), o]; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, k);
    return srt.length ? srt[Math.floor(Math.random() * srt.length)][1] : null;
  }
  function taskOf(m) { return m.task || m.doing; }
  function pickTask(n) {
    var L = TASKS[n.d.kind], ty = L && L[Math.floor(Math.random() * L.length)], o, t;
    if (!L) return null;   // Rose and Ben just walk and talk
    if (ty === 'water') {
      var sp = saplings.filter(function (q) { return q.age < 140; });
      o = sp.length && Math.random() < .5 ? nearPick(sp, n, 3) : nearPick(WATER_SPOTS, n, 4);
      if (!o || staff.some(function (m) { var u = taskOf(m); return m !== n && u && u.st === o.st; })) return null;
      t = { type: 'water', st: o.st, fx: o.x, fy: o.y, sap: o.age != null ? o : null, dur: 5 + Math.random() * 3 };
    } else if (ty === 'plant') {
      if (saplings.length >= MAX_SAPS || plantCd > 0) return null;   // one new tree now and then
      o = nearPick(SAP_SPOTS.filter(function (q) { return !q.used && !staff.some(function (m) { var u = taskOf(m); return u && u.spot === q; }); }), n, 4);
      if (!o) return null;
      t = { type: 'plant', st: o.st, fx: o.x, fy: o.y, spot: o, dur: 5 };
    } else {
      var f = FIXED[ty];
      if (!f || !f.st || Math.hypot(f.st.x - n.x, f.st.y - n.y) > 300 || staff.some(function (m) { var u = taskOf(m); return m !== n && u && u.type === ty; })) return null;
      t = { type: ty, st: f.st, fx: f.fx, fy: f.fy, dur: ty === 'board' ? 4 + Math.random() * 3 : 5 + Math.random() * 2 };
    }
    n.task = t; return t.st;
  }
  function taskSay(n, key) { var L = TASK_LINES[key], ln = L[Math.floor(Math.random() * L.length)]; n.say = { en: ln[0], vi: fillLine(ln[1], n), t: 2.8 }; }
  function startTask(n) {
    var t = n.task; n.task = null;
    if (!t || !t.st) return false;
    if (Math.hypot(n.x - t.st.x, n.y - t.st.y) > 10 || (t.type === 'plant' && (t.spot.used || saplings.length >= MAX_SAPS))) return false;
    if (t.type === 'plant') { t.spot.used = true; plantCd = 50; }
    n.doing = t; t.t = t.dur; n.wait = t.dur; t.dir = n.dir = faceTo(n, t.fx, t.fy);
    if (!n.say && Math.random() < .5) taskSay(n, t.type);
    return true;
  }
  function endTask(n) {
    var t = n.doing; n.doing = null;
    if (t.type === 'plant') { saplings.push({ x: t.spot.x, y: t.spot.y, st: t.spot.st, age: 0 }); if (!n.say && Math.random() < .5) taskSay(n, 'planted'); }
    if (t.type === 'water' && t.sap) t.sap.age += 40;   // watered saplings grow faster
  }
  function drawSapling(q) {
    var x = q.x, y = q.y, R = function (a, b, c, d, e) { A.rect(ctx, a, b, c, d, e); };
    A.oval(ctx, x, y - 1, 5, 2, '#7A4E2D');
    if (q.age < 45) { R(x, y - 6, 1, 5, '#3E8E2E'); R(x - 2, y - 6, 2, 1, '#5DB54A'); R(x + 1, y - 8, 2, 1, '#6CC24A'); }
    else if (q.age < 140) { R(x, y - 10, 2, 9, '#8E5E38'); A.oval(ctx, x + 1, y - 13, 5, 4, '#4FA83A'); A.oval(ctx, x, y - 14, 3, 2, '#6CC24A'); }
    else { R(x - 1, y - 13, 3, 12, '#7A4E2D'); A.oval(ctx, x, y - 19, 9, 7, '#3E8E2E'); A.oval(ctx, x - 1, y - 21, 6, 4, '#5DB54A'); R(x - 3, y - 23, 2, 1, '#8AD86A'); }
  }
  function drawTool(n) {
    var d = n.doing, px = snapPx(n.x), py = snapPx(n.y), s = n.dir === 'left' ? -1 : n.dir === 'right' ? 1 : 0, dx = s || 1;
    var hx = Math.round(px + (s ? s * 6 : 5)), hy = Math.round(py - 12), R = function (a, b, c, e, f) { A.rect(ctx, a, b, c, e, f); }, k, ph;
    if (d.type === 'water') {
      R(hx - 2, hy, 5, 4, '#5B8FD6'); R(hx - 1, hy - 2, 3, 1, '#3F6FB0'); R(hx + dx * 3, hy + 1, 3, 1, '#3F6FB0');
      for (k = 0; k < 3; k++) { ph = calm ? k / 3 : (clock * 1.6 + k / 3) % 1; R(Math.round(hx + dx * (5 + ph * 3)), Math.round(hy + 1 + ph * 11), 1, 2, '#7CC8F2'); }
    } else if (d.type === 'plant') {
      var b = calm ? 0 : Math.round((Math.sin(clock * 6) + 1) * 1.5);
      A.oval(ctx, d.fx, d.fy - 1, 4, 2, '#7A4E2D');
      R(hx, hy - 4 + b, 1, 9, '#8E5E38'); R(hx - 1, hy + 5 + b, 3, 3, '#A9AFB8');
      if (b > 2) { R(d.fx - 3, d.fy - 4, 1, 1, '#7A4E2D'); R(d.fx + 2, d.fy - 5, 1, 1, '#7A4E2D'); }
    } else if (d.type === 'well') {
      var wb = calm ? 0 : Math.round(Math.sin(clock * 3) * 2);
      R(hx - 2, hy - 1 + wb, 5, 1, '#5A5F66'); R(hx - 2, hy + wb, 5, 4, '#8A8F99'); R(hx - 1, hy + wb, 3, 1, '#3FA9E0');
    } else if (d.type === 'feed') {
      R(hx - 2, hy, 4, 4, '#C99A65'); R(hx - 1, hy, 2, 1, '#E9D2A6');
      for (k = 0; k < 5; k++) { ph = calm ? k / 5 : (clock * 1.2 + k / 5) % 1; R(Math.round(hx + dx * (2 + ph * 12)), Math.round(hy + ph * ph * 12 - ph * 4), 1, 1, '#F2C230'); }
    }
  }
  var pathBudget = 0;
  function stepStaff(dt) {
    saplings.forEach(function (q) { q.age += dt; }); if (plantCd > 0) plantCd -= dt;
    pathBudget = 1;   // at most one path search a frame, so phones stay smooth
    if (cafeCd > 0) cafeCd -= dt;
    staff.forEach(function (n) {
      if (n.say) { n.say.t -= dt; if (n.say.t <= 0) n.say = null; }
      if (n.chatCd > 0) n.chatCd -= dt;
      if (n.greetCd > 0) n.greetCd -= dt;
      if (n.sit) return stepSitter(n, dt);
      if (n.chat && n.chat.s[0] === n) stepChat(n.chat, dt);
      if (n.chat) {   // talking with another person: stand still, face them
        var o = n.chat.s[0] === n ? n.chat.s[1] : n.chat.s[0];
        n.f = 0; n.dir = faceTo(n, o.x, o.y); return;
      }
      var dp = Math.hypot(player.x - n.x, player.y - n.y);
      if (live() && dp < 44 && !n.say && !(n.greetCd > 0)) {   // say hello as the farmer walks past
        n.greetCd = 40 + Math.random() * 50;
        if (Math.random() < .75) { var gl = pickFrom(GREET.concat([timeLine()]), n, function (l) { return l[0]; }); n.say = { en: gl[0], vi: fillLine(gl[1], n), t: 2.6 }; }
      }
      if (live() && dp < 26) {   // stop and look at the farmer
        n.f = 0; n.wait = Math.max(n.wait, .8);
        var fx = player.x - n.x, fy = player.y - n.y;
        n.dir = Math.abs(fx) > Math.abs(fy) ? (fx > 0 ? 'right' : 'left') : (fy > 0 ? 'down' : 'up');
        return;
      }
      if (n.lead) {   // Ben: keep beside Rose
        var Ld = n.lead, gx = Ld.x + (Ld.x < n.x ? 14 : -14), gy = Ld.y + 3, dl = Math.hypot(gx - n.x, gy - n.y);
        n.repath = (n.repath || 0) - dt;
        if (dl < 10) { n.path = null; n.f = 0; n.dir = Ld.path ? Ld.dir : faceTo(n, Ld.x, Ld.y); return; }
        if (dl > 160) { n.x = Ld.x; n.y = Ld.y + 2; n.path = null; return; }   // lost: catch up at once
        if ((!n.path || !n.path.length || n.repath <= 0) && pathBudget > 0) { pathBudget--; n.repath = 1; n.path = findPath(gx, gy, n); if (n.path && !n.path.length) n.path = null; }
        if (!n.path) { n.f = 0; return; }
        n.wait = 0;
      }
      if (n.pal && n.path && Math.hypot(n.pal.x - n.x, n.pal.y - n.y) > 56) { n.f = 0; return; }   // Rose waits for Ben to catch up
      if (n.wait > 0 && n.atCafe) {   // at the café: sit on a chair at the table, then say goodbye and go
        n.dir = 'up'; n.f = 0; n.wait -= dt;
        if (n.wait <= 0) {
          if (!n.saidBye && cafeTrio(CAFE_BYE, n)) { n.saidBye = true; n.wait = .5; }
          else { n.atCafe = false; cafeFree(n); cafeCd = cafeHere().length ? 20 : 60 + Math.random() * 60; n.chatCd = 20; n.y += 4; }
        }
        return;
      }
      if (n.wait > 0) {
        n.wait -= dt;
        if (n.doing) {   // busy with a job on the map
          n.doing.t -= dt; n.dir = n.doing.dir; n.f = 0;
          if (n.doing.t <= 0) { endTask(n); n.wait = Math.min(n.wait, .6); }
          return;
        }
        if (n.d.kind === 'cleaner' && !calm) { n.anim += dt * 3; n.f = Math.floor(n.anim) % 2; } else n.f = 0;   // sweeping
        return;
      }
      if (!n.path || !n.path.length) {
        if (pathBudget <= 0) return;
        pathBudget--;
        if (n.pal && Math.hypot(n.pal.x - n.x, n.pal.y - n.y) > 30) { n.wait = .6; return; }
        var tg = cafeWant(n) || (Math.random() < .55 && pickTask(n)) || staffSpot(n); n.goal = tg; n.path = findPath(tg.x, tg.y, n);
        if (!n.path || !n.path.length) { n.path = null; n.task = null; n.wait = 1 + Math.random() * 2; if (n.cafeGo) { n.cafeGo = false; cafeFree(n); cafeCd = 30; } }
        return;
      }
      var tp = n.path[0], dx = tp.x - n.x, dy = tp.y - n.y, d = Math.hypot(dx, dy), sp = (n.d.kind === 'guard' ? 20 : n.lead && Math.hypot(n.lead.x - n.x, n.lead.y - n.y) > 30 ? 32 : 24) * dt;
      if (d < 1.2) {
        n.path.shift();
        if (!n.path.length) { n.path = null; if (n.cafeGo) { n.cafeGo = false; n.atCafe = true; n.saidBye = false; n.wait = 25 + Math.random() * 20; n.dir = 'up'; n.f = 0; if (n.seat != null) { n.x = A.cafeSeats[n.seat].x; n.y = A.cafeSeats[n.seat].y; } return; } if (n.task && startTask(n)) return; n.task = null; n.wait = 2 + Math.random() * (n.d.kind === 'teacher' ? 5 : 3); }
        return;
      }
      n.x += dx / d * Math.min(sp, d); n.y += dy / d * Math.min(sp, d);
      var side = n.dir === 'left' || n.dir === 'right', ax = Math.abs(dx), ay = Math.abs(dy);
      if (side ? ay > ax * 1.6 : ax > ay * 1.6) side = !side;   // no flicking between two faces on a slanted path
      n.dir = side ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
      n.anim += dt * 5; n.f = Math.floor(n.anim) % 2;
    });
    if ((chatT -= dt) > 0) return;
    chatT = .4;   // two people who meet may stop for a little talk
    for (var i = 0; i < staff.length; i++) for (var j = i + 1; j < staff.length; j++) {
      var a = staff[i], b = staff[j];
      if (a.chat || b.chat || a.say || b.say || a.doing || b.doing || a.chatCd > 0 || b.chatCd > 0) continue;
      if (!a.sit !== !b.sit || a.atCafe || b.atCafe || a.cafeGo || b.cafeGo) continue;   // the two at the café only talk to each other (and with a visitor)
      if (a.sit && cafeHere().length) continue;
      if (Math.hypot(a.x - b.x, a.y - b.y) > 38) continue;
      if (live() && (Math.hypot(player.x - a.x, player.y - a.y) < 30 || Math.hypot(player.x - b.x, player.y - b.y) < 30)) continue;
      if (Math.random() < .6) startChat(a, b); else { a.chatCd = b.chatCd = 6; }
    }
  }
  var chatT = 1;
  /* their voices: ElevenLabs recordings (audio/staff), the device voice only if a recording cannot load */
  var STAFF_REC = window.POLLAN_STAFF_AUDIO || {}, staffBuf = {};
  function staffVoice(n) { return /^Thầy/.test(n.d.vi) || n.d.kind === 'guard' ? 'male' : 'female'; }
  function loadStaff(v) {
    if (!staffBuf[v] && window.fetch && (window.AudioContext || window.webkitAudioContext)) {
      var c = audio();
      staffBuf[v] = fetch('audio/staff/' + v + '.mp3?v=20261212a').then(function (r) {
        if (!r.ok) throw new Error('audio ' + r.status);
        return r.arrayBuffer();
      }).then(function (ab) { return new Promise(function (ok, no) { c.decodeAudioData(ab, ok, no); }); });
      staffBuf[v].catch(function () { staffBuf[v] = null; });
    }
    return staffBuf[v];
  }
  function sayStaff(v, i, text) {
    if (!voiceVol) return;
    var tm = STAFF_REC[v] && STAFF_REC[v][i], c;
    if (!tm) { tts(text); return; }
    var my = ++recSeq, late = false, file = 'audio/staff/' + v + '.mp3?v=20261212a';
    if (!canWA) { playEl(file, tm, text); return; }
    try { c = audio(); if (canTTS) speechSynthesis.cancel(); } catch (e) { playEl(file, tm, text); return; }
    if (recSrc) { try { recSrc.stop(); } catch (e) {} recSrc = null; }
    var timer = canTTS ? setTimeout(function () { if (my === recSeq) { late = true; tts(text); } }, 4000) : 0;
    var p = loadStaff(v);
    if (!p) { clearTimeout(timer); playEl(file, tm, text); return; }
    p.then(function (buf) {
      clearTimeout(timer);
      if (my !== recSeq || (late && ttsBusy())) return;
      playClip(c, clipOf(c, 's:' + v + i, buf, tm), file, tm, text);   // its own short clip: some browsers (iPhone Safari) ignore a start offset and would always play the first sentence
    }).catch(function () { clearTimeout(timer); if (my === recSeq && !late) playEl(file, tm, text); });
  }
  /* how a speaker calls the listener in Vietnamese */
  function addr(sp, ls) {
    var th = /^Thầy/.test(ls.d.vi);
    if (sp.d.kind === 'student' && ls.d.kind === 'student') return 'bạn';
    if (ls.d.kind === 'student') return 'em';
    if (sp.d.kind === 'teacher') return ls.d.kind === 'teacher' ? (th ? 'anh' : 'chị') : ls.d.kind === 'guard' ? 'chú' : 'cô';
    if (ls.d.kind === 'teacher') return th ? 'thầy' : 'cô';
    return sp.d.kind === 'guard' ? 'chị' : 'anh';
  }
  function fillLine(s, sp, ls) {
    var you = sp.d.kind === 'teacher' ? 'em' : sp.d.kind === 'student' ? 'bạn' : 'cháu', me = /^Thầy/.test(sp.d.vi) ? 'thầy' : 'cô', x = ls ? addr(sp, ls) : '';
    function cap(w) { return w.charAt(0).toUpperCase() + w.slice(1); }
    return s.replace(/\{you\}/g, you).replace(/\{You\}/g, cap(you)).replace(/\{me\}/g, me).replace(/\{x\}/g, x).replace(/\{X\}/g, cap(x));
  }
  function timeLine() {
    var hr = gameHour();
    return hr < 5 || hr >= 21 ? ['It’s late. Sleep well tonight!', 'Khuya rồi, tối nay ngủ ngon nhé!']
      : hr < 11 ? ['Good morning! Did you have breakfast?', 'Chào buổi sáng! {You} ăn sáng chưa?']
      : hr < 13 ? ['Lunch time! I’m hungry.', 'Tới giờ ăn trưa rồi, đói bụng quá!']
      : hr < 18 ? ['Good afternoon! What a nice day.', 'Chào buổi chiều! Hôm nay trời đẹp ghê.']
      : ['Good evening! Look, the stars are coming out.', 'Chào buổi tối! Nhìn kìa, sao sắp lên rồi.'];
  }
  var saidRecently = [];   // the last lines anyone said, so people nearby don't repeat each other
  function said(k) { saidRecently.push(k); if (saidRecently.length > 12) saidRecently.shift(); }
  function pickFrom(pool, n, key) {
    var fresh = pool.filter(function (p) { var k = key(p); return saidRecently.indexOf(k) < 0 && (!n || n.recent.indexOf(k) < 0); });
    var p = (fresh.length ? fresh : pool)[Math.floor(Math.random() * (fresh.length || pool.length))];
    said(key(p)); if (n) { n.recent.push(key(p)); if (n.recent.length > 8) n.recent.shift(); }
    return p;
  }
  function pickLine(n) {
    var kind = n.d.kind, pool = [];
    LINES[kind].forEach(function (ln, k) { pool.push({ ln: ln, rec: k < REC_N[kind] ? (kind === 'teacher' ? k : 9 + k) : -1 }); });
    (OWN[n.i] || []).forEach(function (ln) { pool.push({ ln: ln, rec: -1 }, { ln: ln, rec: -1 }); });   // their own tips come up more often
    pool.push({ ln: timeLine(), rec: -1 });
    return pickFrom(pool, n, function (p) { return p.ln[0]; });
  }
  function faceTo(n, x, y) { var fx = x - n.x, fy = y - n.y; return Math.abs(fx) > Math.abs(fy) ? (fx > 0 ? 'right' : 'left') : (fy > 0 ? 'down' : 'up'); }
  function endChat(ch, cd) { ch.s.forEach(function (m) { m.chat = null; m.chatCd = cd + Math.random() * cd; }); }
  function startChat(a, b) {
    var C = CHATS[[a.d.kind, b.d.kind].sort().join('|')];
    if (!C) return;
    var s = a.d.kind < b.d.kind || (a.d.kind === b.d.kind && Math.random() < .5) ? [a, b] : [b, a];
    var ex = pickFrom(C, null, function (c) { return c[0][1]; });
    a.chat = b.chat = { s: s, ex: ex, i: 0, t: 0 };
  }
  function stepChat(ch, dt) {
    if ((ch.t -= dt) > 0) return;
    if (ch.i >= ch.ex.length) { endChat(ch, ch.s[0].d.kind === 'student' && ch.s[1].d.kind === 'student' ? 9 : 30); ch.s.forEach(function (m) { m.wait = Math.max(m.wait, .6); }); return; }
    var ln = ch.ex[ch.i], sp = ch.s[ln[0]], ls = ch.s[1 - ln[0]];
    sp.say = { en: ln[1], vi: fillLine(ln[2], sp, ls), t: 2.9 }; ch.i++; ch.t = 3.1;
    if (soundOn && live() && Math.hypot(player.x - sp.x, player.y - sp.y) < 90) sfx('talk');
  }
  var TALK_CD = 6, talkGapAt = 0;   // seconds before the same person can be asked again (and a short gap before anyone can)
  function talkWait(n) { return Math.max(0, (n.talkAt || 0) - Date.now(), talkGapAt - Date.now()) / 1000; }
  function talkTo(n) {
    var due = mode === 'play' ? dueAll().length : 0, ln, idx, wl;
    if (n.chat) { n.chat.s.forEach(function (m) { m.say = null; }); endChat(n.chat, 15); }
    if (n.d.kind === 'teacher' && due && !n.toldDue) { n.toldDue = true; ln = [DUE_LINE[0], DUE_LINE[1].replace('{n}', due)]; idx = 8; }
    else if (mode === 'play' && questTarget && Math.random() < .35 && (wl = dirLine(questTarget)) && !wl.here) { ln = [wl.en, wl.vi]; idx = -1; }
    else { var p = pickLine(n); ln = p.ln; idx = p.rec; }
    n.say = { en: ln[0], vi: fillLine(ln[1], n), t: 5 }; n.wait = Math.max(n.wait, 5); n.greetCd = 30; n.talkAt = Date.now() + TALK_CD * 1000; talkGapAt = Date.now() + 1500;
    if (!soundOn) return;
    if (idx >= 0) sayStaff(staffVoice(n), idx, ln[0]); else sfx('talk');
  }

  function animalReady(rec) { return Date.now() - (rec.t || 0) >= animalDef(rec.k).min * 60000; }

  /* plot status for the farm being shown */
  function plotState(sp) {
    var c = cur(), f = c.farm;
    if (!unlocked(sp.area, f, c.prog)) return { s: 'locked' };
    if ((f.owned || []).indexOf(sp.key) < 0) return { s: 'forsale' };
    var cr = f.crops && f.crops[sp.key];
    if (!cr) return { s: 'empty' };
    var now = Date.now(), i = cropInfo(cr, now), def = i.def, w = (cr.w && WORD[cr.w]) || null;
    if (i.s >= STAGES) return { s: 'ripe', crop: def, stage: 3, word: w, lock: cr.hl && cr.hl > now ? cr.hl - now : 0 };
    if (i.dd) return { s: 'dead', crop: def, stage: i.s, word: w, n: cr.dc || 0 };
    if (i.wl) return { s: 'wilted', crop: def, stage: i.s, word: w };
    if (i.ws) return { s: 'growing', crop: def, stage: i.s, left: i.left, word: w };
    return { s: 'thirsty', crop: def, stage: i.s, word: w };
  }

  /* ---------- walking: collision, keyboard, joystick, tap-to-go with path finding ---------- */
  function hit(x, y) { return A.isBlockedPx(x - 4, y - 4) || A.isBlockedPx(x + 3, y - 4) || A.isBlockedPx(x - 4, y - 1) || A.isBlockedPx(x + 3, y - 1) || shutAt(x - 4, y - 4, 7, 3); }
  /* a locked field keeps its gate shut: drawn and checked every frame, since what is locked depends on the student */
  var shutList = [], shutKey = '', shutGrid = null;
  function gateRect(f) { return { x: f.x + f.w / 2 - 16, y: f.gate === 'bottom' ? f.y + f.h - 10 : f.y, w: 32, h: 10, f: f }; }
  function updShut() {
    var c = cur(), list = [];
    if (c && c.farm) A.fields.forEach(function (f) {
      var shut = !unlocked(f.area, c.farm, c.prog) || (f.area === -2 && mode === 'play' && !gfOpen());
      var inside = player.x > f.x && player.x < f.x + f.w && player.y > f.y && player.y < f.y + f.h;   // never shut someone in
      if (shut && !inside) list.push(gateRect(f));
    });
    shutList = list;
    var key = list.map(function (r) { return r.f.area; }).join(',');
    if (key !== shutKey) { shutKey = key; shutGrid = null; }
  }
  function shutAt(x, y, w, h) { if (!shutList) return false; for (var i = 0; i < shutList.length; i++) { var r = shutList[i]; if (x < r.x + r.w && x + w > r.x && y < r.y + r.h && y + h > r.y - 2) return true; } return false; }
  function blockedNow() {
    if (!shutList || !shutList.length) return A.blocked;
    if (!shutGrid) {
      shutGrid = A.blocked.slice();
      shutList.forEach(function (r) { for (var yy = r.y - 2; yy < r.y + r.h; yy += 2) for (var xx = r.x; xx < r.x + r.w; xx += 2) shutGrid[Math.floor(yy / A.C8) * A.GW + Math.floor(xx / A.C8)] = 1; });
    }
    return shutGrid;
  }
  function drawGate(r) {
    var gi = A.gateImg && A.gateImg(r.f.area);
    if (gi) { ctx.drawImage(gi, Math.round(r.x + 16 - gi.width / 2), Math.round(r.y + 10 - gi.height)); return; }
    var x = Math.round(r.x), y = Math.round(r.y), R = function (a, b, c, d, e) { A.rect(ctx, a, b, c, d, e); };
    for (var xx = x + 2; xx < x + 31; xx += 4) R(xx, y + 1, 2, 8, '#B5895A');
    R(x, y + 2, 32, 2, '#9A6A40'); R(x, y + 6, 32, 2, '#9A6A40');
    R(x - 1, y, 3, 10, '#7A4E2D'); R(x + 30, y, 3, 10, '#7A4E2D'); R(x - 1, y, 3, 1, '#A87A4D'); R(x + 30, y, 3, 1, '#A87A4D');
    R(x + 14, y, 4, 1, '#8A8F99'); R(x + 14, y + 1, 1, 2, '#8A8F99'); R(x + 17, y + 1, 1, 2, '#8A8F99');
    R(x + 13, y + 3, 6, 5, '#F2C230'); R(x + 13, y + 3, 6, 1, '#FFE07A'); R(x + 15, y + 5, 2, 2, '#7A4E2D');
  }
  function clearLine(a, b) {
    var d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.ceil(d / 3);
    for (var i = 1; i <= n; i++) if (hit(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n)) return false;
    return true;
  }
  function findPath(tx, ty, who) {
    who = who || player;
    var GW = A.GW, GH = A.GH, C8 = A.C8, B = blockedNow();
    var sx = Math.floor(who.x / C8), sy = Math.floor((who.y - 2) / C8), ex = Math.floor(tx / C8), ey = Math.floor((ty - 2) / C8);
    if (ex < 0 || ey < 0 || ex >= GW || ey >= GH) return null;
    var goalFree = !B[ey * GW + ex];
    if (!goalFree) {
      var best = null, bd = 1e9;
      for (var r = 1; r <= 6 && !best; r++) for (var j = -r; j <= r; j++) for (var i = -r; i <= r; i++) {
        var x = ex + i, y = ey + j; if (x < 0 || y < 0 || x >= GW || y >= GH || B[y * GW + x]) continue;
        var d = i * i + j * j; if (d < bd) { bd = d; best = [x, y]; }
      }
      if (!best) return null; ex = best[0]; ey = best[1];
    }
    var prev = new Int32Array(GW * GH).fill(-1), q = [sx + sy * GW], head = 0, goal = ex + ey * GW;
    prev[q[0]] = q[0];
    var DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    while (head < q.length) {
      var c = q[head++]; if (c === goal) break;
      var cx = c % GW, cy = (c / GW) | 0;
      for (var k = 0; k < 8; k++) {
        var nx = cx + DIRS[k][0], ny = cy + DIRS[k][1];
        if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) continue;
        var n = nx + ny * GW; if (prev[n] !== -1 || B[n]) continue;
        if (k > 3 && (B[cx + ny * GW] || B[nx + cy * GW])) continue;
        prev[n] = c; q.push(n);
      }
    }
    if (prev[goal] === -1) return null;
    var pts = [], cc = goal;
    while (cc !== prev[cc]) { pts.push({ x: (cc % GW) * C8 + 4, y: ((cc / GW) | 0) * C8 + 6 }); cc = prev[cc]; }
    pts.reverse();
    if (goalFree && pts.length) pts[pts.length - 1] = { x: tx, y: ty };
    // skip corners we can walk straight past
    var out = [], from = { x: who.x, y: who.y };
    for (var m = 0; m < pts.length; m++) {
      var nxt = pts[m + 1];
      if (nxt && clearLine(from, nxt)) continue;
      out.push(pts[m]); from = pts[m];
    }
    return out;
  }
  /* chess: farm-chess.js says where you sit ({ tbl, side }) or null. You sit on that stool until you walk; then you
     stand up on free grass beside it (the stools are inside the tables' blocked area) */
  function chessSeat(info) {
    var s = info && A.chessSeats && A.chessSeats[info.tbl] && A.chessSeats[info.tbl][info.side];
    if (!s || mode !== 'play') { standUp(); return; }
    player.x = s.x; player.y = s.y; player.dir = s.dir; player.path = null; player.then = null; player.moving = false; player.anim = 0; player.sitting = true;
    if (LIVE && LIVE.posNow) LIVE.posNow();
  }
  function standUp() {
    if (!player.sitting) return;
    player.sitting = false;
    for (var r = 4; r <= 64 && hit(player.x, player.y); r += 4) {
      var tries = [[0, r], [-r, 0], [r, 0], [0, -r], [-r, r], [r, r]];
      for (var k = 0; k < tries.length; k++) if (!hit(player.x + tries[k][0], player.y + tries[k][1])) { player.x += tries[k][0]; player.y += tries[k][1]; break; }
    }
    if (LIVE && LIVE.posNow) LIVE.posNow();
  }
  function walkTo(x, y, then) {
    standUp();
    player.path = findPath(x, y);
    player.then = player.path ? then || null : null;
    if (player.path && !player.path.length) { player.path = null; if (then) then(); }
    else if (!player.path && then) then();
  }
  function moveBy(dx, dy) {
    var moved = false;
    if (dx && !hit(player.x + dx, player.y)) { player.x += dx; moved = true; }
    if (dy && !hit(player.x, player.y + dy)) { player.y += dy; moved = true; }
    if (Math.abs(dx) > Math.abs(dy)) player.dir = dx > 0 ? 'right' : 'left'; else if (dy) player.dir = dy > 0 ? 'down' : 'up';
    return moved;
  }
  function inputVec() {
    var x = 0, y = 0;
    if (keys.ArrowLeft || keys.KeyA) x -= 1; if (keys.ArrowRight || keys.KeyD) x += 1;
    if (keys.ArrowUp || keys.KeyW) y -= 1; if (keys.ArrowDown || keys.KeyS) y += 1;
    if (joy) { var jm = Math.hypot(joy.x, joy.y); if (jm > .18) { x = joy.x; y = joy.y; } }
    else if (stick && stick.active && stick.mouse) {   // computer: hold the mouse button and the farmer walks toward the pointer
      var o = camOffset(), mx = stick.x - (player.x * zoom + o.x) / dpr, my = stick.y - ((player.y - 8) * zoom + o.y) / dpr, mm = Math.hypot(mx, my);
      if (mm > 14) { x = mx / mm; y = my / mm; }
    }
    else if (stick && stick.active) {
      var dx = (stick.x - stick.sx) / 44, dy = (stick.y - stick.sy) / 44, m = Math.hypot(dx, dy);
      if (m > .2) { var k = Math.min(1, (m - .2) / .8) / m; x = dx * k; y = dy * k; }
    }
    var l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
    return { x: x, y: y };
  }

  /* the nearest thing to use */
  function nearest() {
    var best = null, bd = 1e9;
    if (player.sitting) { var cs = SPOTS.filter(function (s) { return s.type === 'chess'; })[0]; if (cs) return cs; }   // on a chess stool: E opens your game
    SPOTS.forEach(function (s) {
      if (s.type === 'truck' && !truckHere()) return;
      var d = Math.hypot(player.x - s.x, player.y - s.y);
      if (s.type === 'plot') { var p = s.p; if (player.x >= p.x - 3 && player.x <= p.x + p.w + 3 && player.y >= p.y && player.y <= p.y + p.h + 6) d *= .5; }
      if (d < s.r && d < bd) { bd = d; best = s; }
    });
    herd.forEach(function (a) { var d = Math.hypot(player.x - a.x, player.y - a.y); if (d < 20 && d < bd) { bd = d; best = { type: 'animal', a: a, x: a.x, y: a.y, r: 20 }; } });
    staff.forEach(function (n) { var d = Math.hypot(player.x - n.x, player.y - n.y); if (d < 24 && d < bd) { bd = d; best = { type: 'npc', n: n, x: n.x, y: n.y, r: 24 }; } });
    return best;
  }
  function describe(it) {
    if (!it) return { label: joyOnly ? t('hintTouch') : t('hintKeys'), idle: true, hint: true };
    if (it.type === 'npc') return talkWait(it.n) > 0 ? { label: t('aTalk'), sub: staffName(it.n) + ' · ' + Math.ceil(talkWait(it.n)) + 's', idle: true } : { label: t('aTalk'), sub: staffName(it.n) };
    if (it.type === 'guide') return { label: t('aGuide'), sub: SG.posts[it.i].st.map(function (k) { return STREETS[k].en; }).join(' · ') };
    if (it.type === 'street') return { label: t('aStreet'), sub: STREETS[it.st].en };
    if (it.type === 'mapb') return { label: t('aMapB') };
    if (mode === 'visit' && it.type !== 'board') return { label: t('aVisiting'), sub: visitView.name, idle: true };
    switch (it.type) {
      case 'sign': return { label: t('aSign'), sub: areaFull(it.area) };
      case 'plot':
        var ps = plotState(it);
        if (ps.s === 'locked') return { label: t('aLocked'), sub: areaFull(it.area) };
        if (ps.s === 'forsale') return { label: t('aBuyPlot'), sub: plotPrice(farm) + ' ' + t('coins') };
        if (it.area === -2 && !gfOpen()) return { label: t('gfLittle'), idle: true };
        if (ps.s === 'empty') return { label: t('aPlant'), sub: it.area === -2 ? (gfTopic() ? gfTopic().name : '') : t('plusWord') };
        // never the plot's word here: it is the answer to the question
        if (ps.s === 'ripe') return ps.lock ? { label: t('harvWait', { t: secs(ps.lock) }), sub: cropName(ps.crop), idle: true } : { label: t('aHarvest'), sub: cropName(ps.crop) + ' +' + YIELD };
        if (ps.s === 'dead') return { label: t('aClear'), sub: t('clearSub', { n: CLEAR_N - ps.n }) };
        if (ps.s === 'wilted') return { label: t('aRevive'), sub: cropName(ps.crop) };
        if (ps.s === 'thirsty') return { label: t('aWater'), sub: cropName(ps.crop) };
        return { label: t('aGrowing', { crop: cropName(ps.crop) }), sub: t('aLeft', { t: fmtDur(ps.left) }), idle: true };
      case 'shop': return mode === 'play' && isNight() ? { label: t('aShopShut'), sub: t('shopOpens'), idle: true } : { label: t('aShop') };
      case 'truck': return { label: t('aTruck'), sub: t(truckReady() ? 'truckSubOk' : 'truckSub', { c: farm.tk.c }) };
      case 'barn': return { label: t('aBarn') };
      case 'pets': case 'school': case 'library': case 'post': case 'quest': case 'stage': case 'photo': case 'chess': case 'music': case 'fish': case 'bros': case 'bridge': return townAction(it.type);
      case 'market': return !featOpen('market') ? { label: t('aMarket'), sub: t('lvLock', { n: LV_FEAT.market }) } : { label: t('aMarket'), sub: mkNew ? '{@bell} ' + t('mkNewSub', { n: mkNew }) : t('mkSub') };
      case 'costume': return { label: t('aCostume'), sub: '{@shirt} ' + t('skSub') };
      case 'board': return { label: t('aBoard') };
      case 'restaurant': return featOpen('kitchen') ? { label: t('aRest') } : { label: t('aRest'), sub: t('lvLock', { n: LV_FEAT.kitchen }) };
      case 'stall': var nd = dishCount(); return { label: t('aStall'), sub: !featOpen('kitchen') ? t('lvLock', { n: LV_FEAT.kitchen }) : nd ? t('stallSub', { n: nd }) : null };
      case 'house': return mode === 'play' && sleepTime() ? { label: t('aSleep'), sub: t('aSleepSub') } : { label: t('aHouse'), sub: '{@shirt} ' + t('skWardT') };
      case 'animal':
        var def = animalDef(it.a.k);
        if (animalReady(it.a.rec)) return { label: t('aCollect', { p: productName(def) }), sub: '+1 ' + def.pen };
        return { label: lang === 'en' ? def.en : def.vi + ' (' + def.en + ')', sub: t('aLeft', { t: fmtDur(def.min * 60000 - (Date.now() - it.a.rec.t)) }), idle: true };
    }
    return { label: '' };
  }
  function act(it) {
    if (!it || !live()) return;
    if (it.type === 'npc') { if (talkWait(it.n) > 0) return; return talkTo(it.n); }   // a short wait between talks, so tapping fast does not spam
    if (it.type === 'guide') return openGuide(it.i);
    if (it.type === 'street') return readStreet(it.st);
    if (it.type === 'mapb') return openMap();
    if (mode === 'visit') { if (it.type === 'board') openBoard('rank'); else toast(t('visitOnly')); return; }
    switch (it.type) {
      case 'sign': return it.area === -2 ? openGrammar() : openBook(it.area);
      case 'shop': return openShop(true);
      case 'truck': return openTruck();
      case 'barn': return openBarn();
      case 'costume': return openCostume();
      case 'market': return featLock('market') || openMarket();
      case 'pets': case 'school': case 'library': case 'post': case 'quest': case 'stage': case 'photo': case 'chess': case 'music': case 'fish': case 'bros': case 'bridge': return townAct(it.type);
      case 'board': return openBoard('rank');
      case 'restaurant': return featLock('kitchen') || openRestaurant();
      case 'stall': return featLock('kitchen') || openStall();
      case 'house': return sleepTime() ? openBed() : dk() ? openWardrobe() : openHome();
      case 'animal': return collect(it.a);
      case 'plot':
        var ps = plotState(it);
        if (ps.s === 'locked') return openBook(it.area);
        if (it.area === -2 && !gfOpen()) return toast(t('gfLittle'));
        if (ps.s === 'forsale') return buyPlot(it);
        if (ps.s === 'empty') return openSow(it);
        if (ps.s === 'ripe') return ps.lock ? toast(t('harvLock', { t: secs(ps.lock) })) : askHarvest(it);
        if (ps.s === 'dead') return askClear(it);
        if (ps.s === 'thirsty' || ps.s === 'wilted') return askWater(it);
        return toast(t('aGrowing', { crop: cropName(ps.crop) }) + ' · ' + t('aLeft', { t: fmtDur(ps.left) }));
    }
  }

  /* ---------- farm actions ---------- */
  function buyPlot(it) {   // ask first; nothing is bought until "Buy" is pressed
    var price = plotPrice(farm), short = price - coins();
    openPanel(t('plotBuyT'), coinSub(), function (body) {
      body.appendChild(h('p', { 'class': 'confirm-q', text: t('plotBuyQ', { n: fmtNum(price) }) }));
      if (short > 0) body.appendChild(h('p', { 'class': 'pn-note warn', text: t('plotNeed', { n: fmtNum(short) }) }));
      body.appendChild(h('div', { 'class': 'confirm-btns' }, [
        h('button', { type: 'button', 'class': 'gbuy', disabled: short > 0, text: t('plotBuy') + ' · ' + fmtNum(price), onclick: function () { closePanel(); doBuyPlot(it); } }),
        h('button', { type: 'button', 'class': 'btn btn-ghost', text: t('cancel'), onclick: closePanel })]));
    });
  }
  function doBuyPlot(it) {
    var price = plotPrice(farm);
    if (farm.owned.indexOf(it.key) >= 0) return;
    if (coins() < price) { sfx('wrong'); return toast(t('noCoins')); }
    farm.owned.push(it.key); addCoins(-price); sfx('buy'); pop(it.key); floatAt(it.x, it.y - 18, '-' + price, '#FFE08A');
    toast(t('bought', { what: lang === 'en' ? 'a plot' : 'ô đất' })); addXP(3);
  }
  function plant(it, cropId, w) {
    if (!(farm.bag[cropId] > 0) || farm.crops[it.key]) return false;
    farm.bag[cropId]--; if (!farm.bag[cropId]) delete farm.bag[cropId];
    var now = Date.now();
    farm.crops[it.key] = { c: cropId, t: now, w: w ? w.id : null, s: 0, ws: now, dry: 0 };   // sowing waters the first stage
    queueFarm(); sfx('plant'); pop(it.key);
    toast(t('planted', { crop: cropName(cropDef(cropId)) }));
    addXP(1, it.x, it.y - 34); qBump('plant');
    return true;
  }
  /* sowing is how new words are learnt: one new word from the plot's area for every seed */
  function openSow(it) {
    var inBag = CROPS.filter(function (c) { return farm.bag[c.id] > 0; }), kinds = inBag.filter(function (c) { return canHere(c, it.area); }), notHere = inBag.filter(function (c) { return !canHere(c, it.area); });
    if (!inBag.length) { sfx('wrong'); return needSeeds(); }   // seeds are bought at the Seed Shop only: walk there
    if (!kinds.length) { sfx('wrong'); return toast(t('noCropHere', { area: areaName(it.area), list: notHere.map(function (c) { return cropName(c) + ': ' + t('zoneUp', { n: zoneCode(c.area) }); }).join('; ') })); }
    openPanel(t('sowT'), areaFull(it.area), function (body) {
      body.appendChild(h('p', { 'class': 'pn-note' + (it.area === -2 ? ' gr-today' : ''), text: t(it.area === -2 ? 'gfSow' : 'sowNote') }));
      if (it.area === -1) body.appendChild(h('p', { 'class': 'pn-note', text: t('littleSow') }));
      if (notHere.length) body.appendChild(h('p', { 'class': 'pn-note not-here', text: '{@lock} ' + t('notHere', { list: notHere.map(function (c) { return cropName(c) + ': ' + t('zoneUp', { n: zoneCode(c.area) }); }).join('; ') }) }));
      body.appendChild(h('ul', { 'class': 'rows' }, kinds.map(function (c) {
        return h('li', { 'class': 'row' }, [iconImg(A.icon(c.id, 'seedbag')), h('span', { 'class': 'grow' }, [h('span', { 'class': 't', text: cropName(c) }), facts([[t('sdHave'), String(farm.bag[c.id])], [t('sdTime'), fmtDur(growMs(c))], [t('sdSell'), t('xuN', { n: c.sell })], [t('sdProfit'), '+' + t('xuN', { n: c.sell - seedCost(c) }), 'g']])]),
          h('button', { type: 'button', 'class': 'gbuy', text: t('plantBtn'), onclick: function () { closePanel(); sow(it, c.id); } })]);
      })));
    });
  }
  function nextWord(ai) {
    return AR(ai).words.filter(function (w) { return !st(w); })[0] || null;
  }
  /* sowing: the "+1 Từ mới" card, then a quick check (choose the meaning); wrong shows the card again */
  function sow(it, cropId) {
    if (it.area === -2) return gfSow(it, cropId);
    var w = nextWord(it.area), misses = 0;
    if (!w) { plant(it, cropId, pickWord(it.area)); toast(t('allLearned')); return; }
    wordCard(w, check);
    function check() {
      askOne(t('checkT'), w, t('checkAsk'), [h('p', { 'class': 'prompt' }, [w.en, ' ', speakBtn(w.en)])], 'vi', function (ok, fb) {
        countAnswer(ok);
        if (!ok) {
          misses++; sfx('wrong');
          fb.appendChild(h('p', { 'class': 'feedback no' }, [t('wrong'), h('small', { text: t('answer', { en: w.en, vi: w.vi }) })])); fb.appendChild(vocabWhy(w));
          fb.appendChild(h('div', { 'class': 'next-row' }, [h('button', { type: 'button', 'class': 'btn btn-primary', text: t('seeAgain'), onclick: function () { wordCard(w, check); } })]));
          focusBtn(fb); return;
        }
        sfx('right'); fb.appendChild(h('p', { 'class': 'feedback ok', text: t('checkOk', { n: COIN_CHECK }) }));
        later(function () {
          backToFarm();
          if (!plant(it, cropId, w)) return;
          revealAt[it.key] = Date.now();
          prog[w.id] = { word_id: w.id, box: 1, due_on: addDays(1), learned_on: today(), wrong: misses };
          queueSave(w.id); addCoins(COIN_CHECK); qBump('learn');
          floatAt(it.x, it.y - 30, t('plusWord'), '#C8F1FF'); refreshHud();
          if (w.little && littleOn() && !littleNow()) setTimeout(function () { toast(t('littleDone')); sfx('unlock'); }, 1200);
        });
      });
    }
  }
  function waterNow(it, pay) {
    var c2 = farm.crops[it.key]; if (!c2) return;
    settleCrop(c2); if (c2.s >= STAGES) return;
    c2.ws = Date.now(); c2.wl = false; c2.dry = 0; queueFarm();
    if (pay) { var cw = coinWater(); addCoins(cw); floatAt(it.x, it.y - 20, '+' + cw, '#BFE3FF'); }
    addXP(1, it.x, it.y - 34);
    pop(it.key); sfx('plant');
  }
  /* about 1 in 3 waterings and harvests ask a question on the grammar topic being learnt instead of the plot's word */
  function gramTurn(cr) { return false; /* the word fields only ask words now: grammar is learnt at the Grammar Farm */ var g = grCurrent(); return !littleNow() && GRAMMAR.length && !(cr.w && WORD[cr.w] && WORD[cr.w].pic) && !!g && !!(farm.gseen && farm.gseen[g.id]) && Math.random() < 1 / 3; }   // never a topic the lesson has not taught yet
  function farmGram(it, kind, gg) {
    var g = gg || grCurrent(), cr = farm.crops[it.key]; if (!g || !cr) return;
    var def = cropDef(cr.c), wilted = !!cr.wl;
    grQuestion(g, (kind === 'water' ? t(wilted ? 'reviveT' : 'waterT') : t('harvT') + ' · ' + cropName(def)) + ' · ' + t('grFarmT'), function (ok, fb, q, finished) {
      grFeedback(fb, ok, q, g, finished, ok ? (kind === 'water' ? t(wilted ? 'revived' : 'watered', { n: COIN_CHECK }) : t('harvOk', { n: YIELD, crop: cropName(def) })) : 'farm');
      if (!ok) {
        if (kind === 'harvest') { var c2 = farm.crops[it.key]; if (c2) { c2.hl = Date.now() + lockMs(); queueFarm(); } }
        fb.appendChild(h('div', { 'class': 'next-row' + (kind === 'water' ? ' two' : '') }, kind === 'water' ? [
          h('button', { type: 'button', 'class': 'btn btn-primary', text: t('tryAgain'), onclick: function () { farmGram(it, 'water', gg); } }),
          h('button', { type: 'button', 'class': 'btn btn-ghost', text: t('back'), onclick: backToFarm })
        ] : [h('button', { type: 'button', 'class': 'btn btn-primary', text: t('back'), onclick: backToFarm })]));
        focusBtn(fb); return;
      }
      later(function () { backToFarm(); if (kind === 'water') waterNow(it, false); else if (farm.crops[it.key]) harvest(it, def); }, 1400);
    });
  }
  /* a dead crop: answer CLEAR_N words right (the plot's own word first, then words due for review) to clear the plot.
     Right answers count even if you stop halfway; a wrong one shows why and asks again */
  var clearUsed = {}, clearCur = {};   // words already answered for each dead plot, and the one being asked (a wrong answer asks it again)
  function clearWord(it, cr) {
    var used = clearUsed[it.key] = clearUsed[it.key] || [], ok = function (w) { return w && used.indexOf(w.id) < 0; };
    if (!(cr.dc || 0) && cr.w && ok(WORD[cr.w])) return WORD[cr.w];
    var pool = dueAll().filter(ok); if (!pool.length) pool = learnedWords(it.area > -1 ? it.area : null).filter(ok); if (!pool.length) pool = learnedWords().filter(ok);
    if (!pool.length) { clearUsed[it.key] = []; pool = learnedWords(); }
    return pool.length ? pool[Math.floor(Math.random() * Math.min(pool.length, 6))] : null;
  }
  function askClear(it) {
    var cr = farm.crops[it.key]; if (!cr) return;
    settleCrop(cr);
    var w = clearCur[it.key] || clearWord(it, cr), done = cr.dc || 0;
    clearCur[it.key] = w;
    if (!w) { delete farm.crops[it.key]; queueFarm(); pop(it.key); return toast(t('clearDone')); }   // no words learnt yet: nothing to ask
    warm([w]);
    var prompt = canSpeak ? [h('button', { type: 'button', 'class': 'speak big', 'aria-label': t('playAgain'), html: ICON.speak, onclick: function () { speak(w.en); } })] : [h('p', { 'class': 'prompt', text: w.en })];
    askOne(t('clearT', { i: done + 1, n: CLEAR_N }), w, t('clearAsk'), prompt, 'vi', function (ok, fb) {
      noteAnswer(w, ok);
      if (!ok) { wrongBox(fb, w, function () { askClear(it); }); return; }
      sfx('right'); (clearUsed[it.key] = clearUsed[it.key] || []).push(w.id); delete clearCur[it.key];
      cr.dc = done + 1; queueFarm();
      if (cr.dc < CLEAR_N) {
        fb.appendChild(h('p', { 'class': 'feedback ok' }, [t('clearOk', { n: CLEAR_N - cr.dc }), h('small', { text: w.en + ' – ' + w.vi })]));
        return later(function () { askClear(it); }, 1100);
      }
      fb.appendChild(h('p', { 'class': 'feedback ok' }, [t('clearDone'), h('small', { text: w.en + ' – ' + w.vi })]));
      later(function () { backToFarm(); delete farm.crops[it.key]; delete clearUsed[it.key]; queueFarm(); pop(it.key); sfx('harvest'); addXP(2, it.x, it.y - 34); refreshSoon(); });
    });
    speak(w.en);
  }
  /* watering: listen to the plot's word and choose its meaning; it also saves a wilted crop */
  function askWater(it) {
    var cr = farm.crops[it.key]; if (!cr) return;
    settleCrop(cr);
    if (cr.g) return farmGram(it, 'water', GR_BY_ID[cr.g] || gfTopic());   // a Grammar Farm plot asks its own topic
    if (gramTurn(cr)) return farmGram(it, 'water');
    var w = (cr.w && WORD[cr.w]) || pickWord(it.area), wilted = !!cr.wl;
    if (!w) return toast(t('needWords'));
    if (!cr.w) cr.w = w.id;
    warm([w]);
    var prompt = canSpeak ? [h('button', { type: 'button', 'class': 'speak big', 'aria-label': t('playAgain'), html: ICON.speak, onclick: function () { speak(w.en); } })] : [h('p', { 'class': 'prompt', text: w.en })];
    askOne(wilted ? t('reviveT') : t('waterT'), w, t('waterAsk'), prompt, 'vi', function (ok, fb) {
      noteAnswer(w, ok);
      if (!ok) { wrongBox(fb, w, function () { askWater(it); }); return; }
      sfx('right'); qBump('water'); fb.appendChild(h('p', { 'class': 'feedback ok' }, [t(wilted ? 'revived' : 'watered', { n: coinWater() }), h('small', { text: w.en + ' – ' + w.vi })]));
      later(function () { backToFarm(); waterNow(it, true); revealAt[it.key] = Date.now(); });
    });
    speak(w.en);
  }
  /* harvesting: a harder question on the plot's word, taking turns: type it from the meaning, fill it into the
     example sentence, or type what you hear; a wrong answer locks the crop for a minute */
  function fillable(w) { return !!w.ex && w.ex.toLowerCase().indexOf(w.en.toLowerCase()) >= 0; }
  function blanked(w) { var i = w.ex.toLowerCase().indexOf(w.en.toLowerCase()); return w.ex.slice(0, i) + '______' + w.ex.slice(i + w.en.length); }
  function askHarvest(it) {
    var cr = farm.crops[it.key]; if (!cr) return;
    if (cr.g) { var hg = GR_BY_ID[cr.g] || gfTopic(); return hg ? farmGram(it, 'harvest', hg) : harvest(it, cropDef(cr.c)); }
    if (gramTurn(cr)) return farmGram(it, 'harvest');
    var def = cropDef(cr.c), w = (cr.w && WORD[cr.w]) || pickWord(it.area);
    if (!w) return harvest(it, def);
    if (!cr.w) cr.w = w.id;
    if (w.pic) return harvestPic(it, def, w);
    var order = ['type', 'fill', 'hear'], k = 'type';
    farm.hq = farm.hq || 0;
    for (var i = 0; i < 3; i++) { var k2 = order[(farm.hq + i) % 3]; if (k2 === 'type' || (k2 === 'fill' && fillable(w)) || (k2 === 'hear' && canSpeak)) { k = k2; break; } }
    farm.hq++;
    var ask, prompt;
    if (k === 'fill') { ask = t('askFill'); prompt = [h('p', { 'class': 'fill-ex', text: blanked(w) }), w.exVi ? h('p', { 'class': 'ex-vi', text: w.exVi }) : null]; }
    else if (k === 'hear') { ask = t('askHear'); prompt = [h('button', { type: 'button', 'class': 'speak big', 'aria-label': t('playAgain'), html: ICON.speak, onclick: function () { speak(w.en); } })]; warm([w]); }
    else { ask = t('askType'); prompt = [h('p', { 'class': 'prompt', text: '“' + w.vi + '”' })]; }
    oneTyped(t('harvT') + ' · ' + cropName(def), w, ask, prompt, function (ok, fb) {
      noteAnswer(w, ok);
      if (!ok) {
        var c2 = farm.crops[it.key]; if (c2) { c2.hl = Date.now() + lockMs(); queueFarm(); }
        sfx('wrong');
        fb.appendChild(h('p', { 'class': 'feedback no' }, [t('harvNo'), h('small', { text: t('answer', { en: w.en, vi: w.vi }) })])); fb.appendChild(vocabWhy(w));
        fb.appendChild(h('div', { 'class': 'next-row' }, [h('button', { type: 'button', 'class': 'btn btn-primary', text: t('back'), onclick: backToFarm })]));
        speak(w.en); focusBtn(fb); return;
      }
      sfx('right'); speak(w.en);
      fb.appendChild(h('p', { 'class': 'feedback ok' }, [t('harvOk', { n: YIELD, crop: cropName(def) }), h('small', { text: w.en + ' – ' + w.vi })]));
      later(function () { backToFarm(); if (farm.crops[it.key]) harvest(it, def); }, 1200);
    });
    if (k === 'hear') speak(w.en);
  }
  function harvest(it, def) {
    if (!farm.crops[it.key]) return;
    delete farm.crops[it.key];
    var k = YIELD, dug = petPerk('dig') && Math.random() < .15; if (dug) k++;   // the dog sometimes digs up one more
    farm.basket[def.id] = (farm.basket[def.id] || 0) + k;
    queueFarm(); sfx('harvest'); pop(it.key); shake(.18);
    floatAt(it.x, it.y - 20, '+' + k + ' ' + cropName(def), '#C8F7C5');
    toast(dug ? t('petDug', { crop: cropName(def), k: k }) : t('harvested', { crop: cropName(def), k: YIELD })); bumpBag(); addXP(2, it.x, it.y - 34); qBump('harvest');
  }
  function collect(a) {
    var def = animalDef(a.k);
    if (!animalReady(a.rec)) return toast(t('notReady', { a: lang === 'en' ? def.en : def.vi, p: productName(def), t: fmtDur(def.min * 60000 - (Date.now() - a.rec.t)) }));
    var w = quizWord();
    if (!w) { sfx('wrong'); return toast(t('needWords')); }
    warm([w]);
    askOne(t('aCollect', { p: productName(def) }), w, t('askMeaning'), [h('p', { 'class': 'prompt' }, [w.en, ' ', speakBtn(w.en)])], 'vi', function (ok, fb) {
      noteAnswer(w, ok);
      if (!ok) { wrongBox(fb, w, function () { collect(a); }); return; }
      sfx('right'); fb.appendChild(h('p', { 'class': 'feedback ok', text: t('animalGot', { p: productName(def) }) }));
      later(function () {
        backToFarm(); if (!animalReady(a.rec)) return;
        a.rec.t = Date.now(); farm.goods = farm.goods || {}; farm.goods[def.gid] = (farm.goods[def.gid] || 0) + 1; queueFarm(); bumpBag(); qBump('collect');
        sfx('harvest'); floatAt(a.x, a.y - 20, '+1 ' + def.pen, '#FFE08A'); addXP(2, a.x, a.y - 34);
      });
    });
    speak(w.en);
  }
  /* a picture word from the Little Farm asked on the farm: harvest needs 1 of 4 pictures */
  function harvestPic(it, def, w) {
    onePic(t('harvT') + ' · ' + cropName(def), w, 4, function (ok, fb) {
      noteAnswer(w, ok);
      if (!ok) {
        var c2 = farm.crops[it.key]; if (c2) { c2.hl = Date.now() + lockMs(); queueFarm(); }
        sfx('wrong');
        fb.appendChild(h('p', { 'class': 'feedback no' }, [t('harvNo'), h('small', { text: t('answer', { en: w.en, vi: w.vi }) })])); fb.appendChild(vocabWhy(w));
        fb.appendChild(h('div', { 'class': 'next-row' }, [h('button', { type: 'button', 'class': 'btn btn-primary', text: t('back'), onclick: backToFarm })]));
        speak(w.en); focusBtn(fb); return;
      }
      sfx('right'); speak(w.en);
      fb.appendChild(h('p', { 'class': 'feedback ok' }, [t('harvOk', { n: YIELD, crop: cropName(def) }), h('small', { text: w.en + ' – ' + w.vi })]));
      later(function () { backToFarm(); if (farm.crops[it.key]) harvest(it, def); }, 1200);
    });
  }
  function sellPrice(c) { return Math.ceil(c.sell / YIELD * (myPerk('sell') ? 1.1 : 1) * (petPerk('sell') ? 1.05 : 1)); }
  function sellCrop(c, n) {
    n = Math.min(n, farm.basket[c.id] || 0); if (n <= 0) return;
    farm.basket[c.id] -= n; if (!farm.basket[c.id]) delete farm.basket[c.id];
    var got = n * sellPrice(c); addCoins(got); sfx('coin'); qBump('sell', n); toast(t('sold', { n: n, crop: cropName(c), c: got })); refreshHud();
  }
  function sellGood(g, n) {
    n = Math.min(n, (farm.goods || {})[g.id] || 0); if (n <= 0) return;
    farm.goods[g.id] -= n; if (!farm.goods[g.id]) delete farm.goods[g.id];
    var got = n * g.val; addCoins(got); sfx('coin'); qBump('sell', n); toast(t('sold', { n: n, crop: goodName(g), c: got })); refreshHud();
  }
  function buyAnimal(def) {
    if (!lvOpen(LV_ANIMAL, def.id)) return;
    if (farm.animals.length >= MAX_ANIMALS) { sfx('wrong'); return toast(t('penFull')); }
    if (coins() < def.price) { sfx('wrong'); return toast(t('noCoins')); }
    farm.animals.push({ k: def.id, id: Math.random().toString(36).slice(2, 9), t: Date.now() });
    addCoins(-def.price); syncHerd(); sfx('buy'); toast(t('bought', { what: lang === 'en' ? 'a ' + def.en : def.vi }));
  }
  function buySeeds(def, n) {
    if (!lvOpen(LV_CROP, def.id)) return false;
    var cost = seedCost(def) * n;
    if (!isOpen(def)) return false;
    if (coins() < cost) { sfx('wrong'); toast(t('noCoins')); return false; }
    farm.bag[def.id] = (farm.bag[def.id] || 0) + n; addCoins(-cost); sfx('buy');
    toast(t('bought', { what: n + ' × ' + cropName(def) })); return true;
  }
  /* grammar progress lives in the farm: gram[id] = right answers, gseen[id] = the lesson was shown */
  /* ---------- the Grammar Farm (area -2): plots grow by grammar, one topic per plot ---------- */
  var GR_BY_ID = {}; GRAMMAR.forEach(function (g) { GR_BY_ID[g.id] = g; });
  function gfOpen() { return !littleNow(); }
  function gfTopic() { return grCurrent() || grPick(); }   // the topic being learnt, or a finished one to review
  function gfSow(it, cropId) {
    var g = gfTopic();
    if (!g) { toast(t('gfNone')); return; }
    farm.gseen = farm.gseen || {};
    function lesson() {
      farm.gseen[g.id] = 1;
      var go = h('button', { type: 'button', 'class': 'btn btn-primary', text: t('gfCheck'), onclick: ask });
      oneFrame(t('gfLesson') + ' · ' + cropName(cropDef(cropId)), [h('div', { 'class': 'gr-lesson' }, [h('h3', { 'class': 'gr-title', text: g.name }), g.name !== g.topic ? h('p', { 'class': 'gr-en-t', lang: 'en', text: g.topic }) : null].concat(grLesson(g), [h('div', { 'class': 'next-row' }, [go])]))]);
      setTimeout(function () { go.focus({ preventScroll: true }); }, 30);
    }
    function ask() {
      grQuestion(g, t('checkT') + ' · ' + t('gfT'), function (ok, fb, q, fin) {
        grFeedback(fb, ok, q, g, fin, ok ? t('gfSown') : 'farm');
        if (!ok) {
          fb.appendChild(h('div', { 'class': 'next-row two' }, [
            h('button', { type: 'button', 'class': 'btn btn-primary', text: t('gfLessonAgain'), onclick: lesson }),
            h('button', { type: 'button', 'class': 'btn btn-ghost', text: t('back'), onclick: backToFarm })]));
          focusBtn(fb); return;
        }
        later(function () {
          backToFarm();
          if (!plant(it, cropId, null)) return;
          farm.crops[it.key].g = g.id; queueFarm();
          floatAt(it.x, it.y - 30, t('gfPlus'), '#C8F1FF'); refreshHud();
        }, 1400);
      });
    }
    lesson();
  }
  function grDone(g) { return !!farm && (farm.gram[g.id] || 0) >= GR_NEED; }
  function grNowIn(ai) {   // each open area teaches its own topics in order: the first unfinished one
    if (!unlocked(ai)) return null;
    for (var i = 0; i < GRAMMAR.length; i++) if (GRAMMAR[i].area === ai && !grDone(GRAMMAR[i])) return GRAMMAR[i];
    return null;
  }
  function grCurrent() {   // the topic cooking asks about: the student's current area first, then any open area not finished
    var c = grNowIn(currentArea()); if (c) return c;
    for (var i = 0; i < AREAS.length; i++) { c = grNowIn(i); if (c) return c; }
    return null;
  }
  function grOpen(g) { return unlocked(g.area) && (grDone(g) || g === grNowIn(g.area)); }
  function grDoneCount() { return GRAMMAR.filter(grDone).length; }
  function grPick() { var c = grCurrent(); if (c) return c; var done = GRAMMAR.filter(function (g) { return unlocked(g.area) && grDone(g); }); return done.length ? done[Math.floor(Math.random() * done.length)] : null; }
  var CAT_VI = { 'Sentences': 'Câu', 'Tenses': 'Thì', 'Prepositions': 'Giới từ', 'Modals': 'Động từ khuyết thiếu', 'Sentences & Questions': 'Câu và câu hỏi',
    'Nouns & Determiners': 'Danh từ và từ hạn định', 'Conditionals': 'Câu điều kiện', 'Passive': 'Câu bị động', 'Adjectives & Adverbs': 'Tính từ và trạng từ',
    'Pronouns & Possessives': 'Đại từ và sở hữu', 'Reported Speech': 'Câu tường thuật' };
  function catName(c) { return lang === 'vi' && CAT_VI[c] ? CAT_VI[c] : c; }
  function lowLevel(g) { return /^A/.test(g.level); }   // A1, A2, A2+: Vietnamese first
  function esc(x) { return String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function formHtml(x) { return esc(x).replace(/&lt;(\/?)([sve])&gt;/g, function (m, c, k) { return c ? '</span>' : '<span class="f' + k + '">'; }); }   // <s>subject</s> <v>verb</v> <e>ending</e>
  function formsEl(g) {
    if (!g.forms.length) return g.formula ? h('div', { 'class': 'gr-formula' }, [h('p', { 'class': 'gr-h', text: t('grFormula') }), h('p', { text: g.formula })]) : null;
    return h('div', { 'class': 'gr-formula' }, [h('p', { 'class': 'gr-h', text: t('grFormula') }), h('div', { 'class': 'gr-forms' }, g.forms.map(function (r) {
      var lab = String(r[0] || ''), k = lab === '+' ? 'pos' : lab === '−' || lab === '-' ? 'neg' : lab === '?' ? 'que' : 'oth';
      return h('div', { 'class': 'gr-row-f ' + k }, [h('span', { 'class': 'gr-lab', text: lab === '-' ? '−' : lab }), h('span', { 'class': 'gr-pat', html: formHtml(r[1]) }), r[2] ? h('span', { 'class': 'gr-exm', text: r[2] }) : null]);
    }))]);
  }
  function grLesson(g) {   // the rule, the formula and the examples
    var ex = (g.examples || []).filter(function (e) { return e && e[0]; }), lo = lowLevel(g);
    var en = g.explain[0] ? h('p', { 'class': lo ? 'gr-vi' : 'gr-en', text: g.explain[0] }) : null, vi = g.explain[1] ? h('p', { 'class': lo ? 'gr-en' : 'gr-vi', text: g.explain[1] }) : null;
    return [
      h('p', { 'class': 'gr-tags' }, [h('span', { 'class': 'chipl', text: g.level }), g.cat ? h('span', { 'class': 'chipl', text: catName(g.cat) }) : null]),
      h('div', { 'class': 'gr-box' }, [h('p', { 'class': 'gr-h', text: t('grRule') })].concat(lo ? [vi, en] : [en, vi])),
      formsEl(g),
      ex.length ? h('div', { 'class': 'gr-box' }, [h('p', { 'class': 'gr-h', text: t('grEx') }), h('ul', { 'class': 'gr-ex' }, ex.map(function (e) {
        return h('li', null, [speakBtn(e[0], 'say'), h('span', null, [h('b', { text: e[0] }), e[1] ? h('small', { text: e[1] }) : null])]);
      }))]) : null
    ];
  }
  function grSentence(q, fill) {   // the sentence with its gap, or with the answer in the gap
    var parts = String(q[0]).split('___');
    return h('p', { 'class': 'prompt gr-q' }, [parts[0], fill ? h('b', { 'class': 'gr-fill', text: q[1] }) : h('span', { 'class': 'gr-gap', text: '_____' }), parts.slice(1).join('___')]);
  }
  /* one grammar question; done(ok, fb, g, finishedNow) */
  function grQuestion(g, title, done) {
    farm.gq = farm.gq || {};
    var k = (farm.gq[g.id] || 0) % g.qs.length, q = g.qs[k], fb = h('div', { 'aria-live': 'polite' });
    farm.gq[g.id] = k + 1;
    var right = String(q[1]), options = shuffle(q.slice(1).map(String).filter(function (x, i, a) { return a.indexOf(x) === i; }));
    var opts = h('div', { 'class': 'opts' }, options.map(function (o, n) {
      return h('button', { type: 'button', 'class': 'opt', text: (n + 1) + '. ' + o, onclick: function () {
        opts.querySelectorAll('.opt').forEach(function (b) { b.disabled = true; });
        var ok = o === right; this.classList.add(ok ? 'right' : 'wrong');
        if (!ok) opts.querySelectorAll('.opt').forEach(function (b, kk) { if (options[kk] === right) b.classList.add('right'); });
        countAnswer(ok);
        farm.ga = farm.ga || {}; var before = grDone(g), ga = farm.ga[g.id] || [0, 0];
        farm.ga[g.id] = [ga[0] + (ok ? 1 : 0), ga[1] + 1];
        if (ok) { farm.gram[g.id] = Math.min(99, (farm.gram[g.id] || 0) + 1); addCoins(COIN_CHECK); sfx('right'); } else sfx('wrong');
        var fin = !before && grDone(g);
        if (fin && farm.gd !== today()) { farm.gd = today(); addCoins(GR_BONUS); addXP(8); setTimeout(function () { toast(t('grBonus', { n: GR_BONUS })); }, 600); }
        queueFarm();
        done(ok, fb, q, fin);
      } });
    }));
    oneFrame(title, [h('div', { 'class': 'q' }, [h('p', { 'class': 'ask', text: g.name + ' · ' + t('grAsk') }), grSentence(q)]), opts, fb]);
    var f = opts.querySelector('.opt'); if (f) f.focus({ preventScroll: true });
  }
  function grFeedback(fb, ok, q, g, finished, okText) {
    if (ok) {
      fb.appendChild(h('p', { 'class': 'feedback ok' }, [okText, h('small', { text: t('grStep', { d: Math.min(GR_NEED, farm.gram[g.id] || 0), n: GR_NEED }) })]));
      if (finished) { sfx('unlock'); var nx = grNowIn(g.area); fb.appendChild(h('p', { 'class': 'feedback ok' }, [t('grFinished', { t: g.name }), nx ? h('small', { text: t('grNext', { t: nx.name }) }) : null])); }
    } else {
      fb.appendChild(h('div', { 'class': 'feedback no' }, [t(okText === 'cook' ? 'grNo' : 'grNoP'), h('small', null, [t('grAns', { s: '' }), grSentence(q, true)])]));
      fb.appendChild(grWhy(q, g));
    }
  }
  /* why the right answer is right: Vietnamese for A1–A2, English with a Vietnamese button from B1; and the structure again */
  function grWhy(q, g) {
    var kids = [];
    if (q.why) {
      if (lowLevel(g) || !q.whyVi) kids.push(h('span', { text: '{@bulb} ' + q.why }));
      else {
        var vi = false, wt = h('span', { text: '{@bulb} ' + q.why }), vb = h('button', { type: 'button', 'class': 'linkish', text: t('inVi'), onclick: function () { vi = !vi; pxText(wt, '{@bulb} ' + (vi ? q.whyVi : q.why)); vb.textContent = vi ? t('inEn') : t('inVi'); } });
        kids.push(wt, ' ', vb);
      }
    }
    kids.push(h('button', { type: 'button', 'class': 'linkish why-more', text: t('seeStruct'), onclick: function () { showStruct(g); } }));
    return h('div', { 'class': 'gr-why' }, kids);
  }
  function showStruct(g) {   // on top of the question, which stays open underneath
    openPanel(g.name, g.level, function (body) { grLesson(g).forEach(function (x) { if (x) body.appendChild(x); }); });
  }
  /* a missed word: its meaning and example, and its card again */
  function vocabWhy(w) {
    return h('div', { 'class': 'gr-why' }, [h('span', { text: '{@bulb} ' + t('meansT', { en: w.en, vi: w.vi }) + (w.ex ? ' · ' + w.ex : '') }),
      h('button', { type: 'button', 'class': 'linkish why-more', text: t('seeWord'), onclick: function () { showWord(w); } })]);
  }
  function showWord(w) {
    openPanel(w.en, w.cefr, function (body) {
      body.appendChild(h('div', { 'class': 'flash' }, [w.pic ? picEl(w, 'big') : null, h('p', { 'class': 'word' }, [w.en, ' ', speakBtn(w.en)]),
        w.ipa ? h('p', { 'class': 'ipa-line' }, [ipaEl(w)]) : null,
        h('p', { 'class': 'meta' }, [w.pos ? h('span', { 'class': 'pos', text: posLabel(w.pos) }) : null, cefrEl(w)]), h('p', { 'class': 'meaning', text: w.vi }),
        w.ex ? h('div', { 'class': 'example' }, [exampleNode(w), w.exVi ? h('p', { 'class': 'ex-vi', text: w.exVi }) : null]) : null]));
      speak(w.en);
    });
  }
  /* cooking a dish needs one right answer on the grammar topic being learnt (the lesson first, the first time) */
  function cookPic(d, w) {
    onePic(t('cookPicT'), w, 3, function (ok, fb) {
      noteAnswer(w, ok);
      if (!ok) { wrongBox(fb, w, function () { cookPic(d, w); }); return; }
      if (!canCook(d)) return backToFarm();
      cook(d); addCoins(COIN_CHECK); sfx('right');
      fb.appendChild(h('p', { 'class': 'feedback ok', text: t('grOkCook', { dish: dishName(d).charAt(0).toUpperCase() + dishName(d).slice(1), n: COIN_CHECK }) }));
      later(function () { backToFarm(); openRestaurant(); }, 1300);
    });
  }
  function cookAsk(d) {
    if (!canCook(d)) return;
    if (littleNow()) { var lw = quizWord(); if (!lw || !lw.pic) { cook(d); return openRestaurant(); } closePanel(); return cookPic(d, lw); }
    var g = grPick();
    if (!g) { cook(d); return openRestaurant(); }
    closePanel();
    function ask() {
      grQuestion(g, t('grCookT'), function (ok, fb, q, finished) {
        if (ok) cook(d);
        grFeedback(fb, ok, q, g, finished, ok ? t('grOkCook', { dish: dishName(d).charAt(0).toUpperCase() + dishName(d).slice(1), n: COIN_CHECK }) : 'cook');
        fb.appendChild(h('div', { 'class': 'next-row two' }, ok ? [
          h('button', { type: 'button', 'class': 'btn btn-primary', text: t('grBackRest'), onclick: function () { backToFarm(); openRestaurant(); } }),
          h('button', { type: 'button', 'class': 'btn btn-ghost', text: t('back'), onclick: backToFarm })
        ] : [
          h('button', { type: 'button', 'class': 'btn btn-primary', text: t('tryAgain'), onclick: ask }),
          h('button', { type: 'button', 'class': 'btn btn-ghost', text: t('grReadRule'), onclick: function () { lesson(ask); } })
        ]));
        focusBtn(fb);
      });
    }
    function lesson(then) {
      farm.gseen[g.id] = 1; queueFarm();
      var go = h('button', { type: 'button', 'class': 'btn btn-primary plant-btn', text: t('grToQ'), onclick: then });
      oneFrame(t('grLessonT'), [h('div', { 'class': 'gr-lesson' }, [h('h3', { 'class': 'gr-title', text: g.name }), g.name !== g.topic ? h('p', { 'class': 'gr-en-t', lang: 'en', text: g.topic }) : null].concat(grLesson(g), [go]))]);
      go.focus({ preventScroll: true });
    }
    if (!farm.gseen[g.id]) lesson(ask); else ask();
  }
  /* the grammar book: areas as tabs, topics in order; finished and current topics open, later ones locked */
  function gramToday() { return mode === 'play' && !!farm && !littleNow() && totalLearned() > 0 && farm.gd !== today() && !!grCurrent(); }   // today's +30 not earned yet
  function openGrammar(ai) {
    if (mode !== 'play' || !farm) return;
    if (ai == null) { var c = grCurrent(); ai = c ? c.area : currentArea(); }
    var area = AREAS[ai], list = GRAMMAR.filter(function (g) { return g.area === ai; }), cur = grNowIn(ai);
    openPanel(t('grT', { n: zoneCode(ai), cefr: area.cefr }), t('grSub', { d: list.filter(grDone).length, t: list.length }), function (body) {
      body.appendChild(h('div', { 'class': 'tabs', role: 'tablist' }, AREAS.map(function (a, i) {
        return h('button', { type: 'button', 'class': 'tab', role: 'tab', 'aria-selected': String(i === ai), onclick: function () { openGrammar(i); }, text: (unlocked(i) ? '' : '{@lock} ') + t('zone', { n: zoneCode(i) }) });
      })));
      if (!unlocked(ai)) return body.appendChild(h('p', { 'class': 'pn-note', text: t('grLocked', { n: zoneCode(ai) }) }));
      if (!list.length) return body.appendChild(h('p', { 'class': 'pn-note', text: t('grNone') }));
      if (gramToday()) { var gt = grCurrent(); body.appendChild(h('p', { 'class': 'pn-note gr-today', text: t('grToday', { t: gt.name, d: Math.min(GR_NEED, farm.gram[gt.id] || 0), n: GR_NEED, c: GR_BONUS }) })); }
      body.appendChild(h('p', { 'class': 'pn-note', text: cur ? t('grNote', { n: GR_NEED }) : t('grAllDone') }));
      var lastLv = '';
      list.forEach(function (g) {
        var key = isGate(g) && ai < AREAS.length - 1 ? 'gate' : g.level; if (key !== lastLv) { lastLv = key; body.appendChild(sectionTitle(key === 'gate' ? t('grGateH', { n: zoneCode(ai + 1) }) : g.level)); }
        var done = grDone(g), now = g === cur, open = done || now, n = Math.min(GR_NEED, farm.gram[g.id] || 0);
        body.appendChild(h('button', { type: 'button', 'class': 'gr-row' + (now ? ' now' : '') + (done ? ' done' : ''), disabled: !open, onclick: function () { openTopic(g); } }, [
          h('span', { 'class': 'gr-st', 'aria-hidden': 'true', text: done ? '✓' : now ? '▶' : '{@lock}' }),
          h('span', { 'class': 'grow' }, [h('span', { 'class': 't', text: g.name }), h('span', { 'class': 's', text: catName(g.cat) + (g.name !== g.topic ? ' · ' + g.topic : '') })]),
          h('span', { 'class': 'chipl' + (done ? ' g' : ''), text: done ? t('grDoneTag') : now ? t('grNow') + ' · ' + n + '/' + GR_NEED : t('grLockTag') })
        ]));
      });
      var nowRow = body.querySelector('.gr-row.now'); if (nowRow) setTimeout(function () { try { nowRow.scrollIntoView({ block: 'center' }); } catch (e) {} }, 60);
    });
  }
  function openTopic(g) {
    if (!grOpen(g)) return;
    farm.gseen[g.id] = 1; queueFarm();
    var n = Math.min(GR_NEED, farm.gram[g.id] || 0);
    openPanel(g.name, t('zone', { n: zoneCode(g.area) }) + (g.level !== zoneCode(g.area) ? ' · ' + g.level : ''), function (body) {
      grLesson(g).forEach(function (x) { if (x) body.appendChild(x); });
      body.appendChild(h('div', { 'class': 'two-btns', style: 'display:flex;gap:.5rem;margin-top:.8rem' }, [
        h('button', { type: 'button', 'class': 'gbuy', text: grDone(g) ? t('grReview') : t('grPractise', { d: n, n: GR_NEED }), onclick: function () { closePanel(); practise(g); } }),
        h('button', { type: 'button', 'class': 'btn btn-ghost', style: 'flex:1;min-height:48px', text: t('grBackBook'), onclick: function () { openGrammar(g.area); } })
      ]));
    });
  }
  function practise(g) {
    grQuestion(g, t('bGram') + ' · ' + g.level, function (ok, fb, q, finished) {
      grFeedback(fb, ok, q, g, finished, t('grOk', { n: COIN_CHECK }));
      var nx = finished ? grNowIn(g.area) : g;
      fb.appendChild(h('div', { 'class': 'next-row two' }, [
        nx ? h('button', { type: 'button', 'class': 'btn btn-primary', text: finished ? t('grNext', { t: nx.name }) : t('grNextQ'), onclick: function () { if (finished) { backToFarm(); openTopic(nx); } else practise(g); } }) : null,
        h('button', { type: 'button', 'class': 'btn btn-ghost', text: t('grBackBook'), onclick: function () { backToFarm(); openGrammar(g.area); } })
      ]));
      focusBtn(fb);
    });
  }
  function cook(d) {
    if (!canCook(d)) return;
    Object.keys(d.need).forEach(function (k) { farm.basket[k] -= d.need[k]; if (farm.basket[k] <= 0) delete farm.basket[k]; });
    for (var fi = 0; fi < (d.fish || 0); fi++) { var fk = FISH.slice().sort(function (a, b) { return (farm.goods[b.id] || 0) - (farm.goods[a.id] || 0); })[0].id; farm.goods[fk]--; if (!farm.goods[fk]) delete farm.goods[fk]; }
    farm.dishes[d.id] = (farm.dishes[d.id] || 0) + 1; queueFarm(); sfx('plant'); qBump('cook');
    toast(t('cooked', { dish: dishName(d) }));
    var rs = spotOf('restaurant'); addXP(3, rs.x, rs.y - 52);
  }
  function dishCount() { return farm ? Object.keys(farm.dishes).reduce(function (a, k) { return a + (farm.dishes[k] || 0); }, 0) : 0; }
  function sellDish(d, one) {
    var have = farm.dishes[d.id] || 0; if (!have) return;
    var n = one ? 1 : have, c = n * dishPrice(d), s = spotOf('stall');
    farm.dishes[d.id] = have - n; if (!farm.dishes[d.id]) delete farm.dishes[d.id];
    farm.rest = (farm.rest || 0) + c; queueFarm();
    addCoins(c); sfx('coin'); floatAt(s.x, s.y - 54, '+' + c, '#FFE08A'); addXP(n);
    toast(t('sold', { n: n, dish: dishName(d), crop: dishName(d), c: c }));
  }

  /* ---------- game feel: floating numbers, pops, a small shake ---------- */
  /* gains show on the bar (coins, words) or the bag, never over the player or a plot */
  function floatAt(x, y, text, color) { floats.push({ x: x, y: y - 8, text: text, color: color || '#fff', t: 0 }); }   // drawn above the plot or the player
  function topBand() {   // canvas pixels covered by the top bar and the top message
    var cr = canvas.getBoundingClientRect(), k = canvas.height / (cr.height || 1), b = 0;
    [hudEls[0], questBtn, toastEl, dirEl].forEach(function (el) { if (el && !el.hidden) { var r = el.getBoundingClientRect(); if (r.height) b = Math.max(b, (r.bottom - cr.top) * k); } });
    return b;
  }
  function pop(key) { pops[key] = performance.now(); }
  function shake(n) { if (!calm) trauma = Math.min(1, trauma + n); }
  var toastEl = null, toastTimer = null, revealAt = {}, REVEAL_MS = 3000;
  /* one message at a time, under the top bar where the hint is; the rest wait. Each stays 4 s or until tapped. */
  var toastQ = [], toastOn = false, questText = '', questUntil = 0, questTimer = null;
  function toast(msg) {
    if (!toastEl || !msg) return;
    if ((toastOn && toastEl._msg === msg) || toastQ.indexOf(msg) >= 0) return;
    toastQ.push(msg); if (toastQ.length > 4) toastQ.shift();
    if (!toastOn) nextToast();
  }
  function nextToast() {
    var m = toastQ.shift();
    if (!m) { toastOn = false; toastEl.hidden = true; if (questBtn && mode === 'play') refreshQuest(); slotTick(); return; }
    toastOn = true; toastEl._msg = m; pxText(toastEl, m); placeQuest(); toastEl.hidden = false; toastEl.style.opacity = '1';
    slotTick();
    clearTimeout(toastTimer); toastTimer = setTimeout(endToast, 4000);
  }
  function endToast() { clearTimeout(toastTimer); toastEl.style.opacity = '0'; toastTimer = setTimeout(nextToast, 220); }

  /* ---------- the loop ---------- */
  var last = performance.now(), clock = 0;
  function frame(now) {
    var dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; clock += dt;
    try { update(dt); draw(); } catch (e) { if (window.console) console.error(e); }
    requestAnimationFrame(frame);
  }
  function update(dt) {
    petTick(dt);
    if ((propT -= dt) <= 0) { propT = 1; propLook(); }
    stepLife(dt);
    var on = live() && !busy();
    if (on) {
      var v = inputVec(), sp = 78 * dt * (myPerk('walk') ? 1.2 : 1), moving = false;
      if (v.x || v.y) { standUp(); player.path = null; player.then = null; moving = moveBy(v.x * sp, v.y * sp); }
      else if (player.path && player.path.length) {
        var tgt = player.path[0], dx = tgt.x - player.x, dy = tgt.y - player.y, d = Math.hypot(dx, dy);
        if (d < 1.2) { player.path.shift(); if (!player.path.length) { player.path = null; var then = player.then; player.then = null; if (then) then(); } }
        else {
          moving = moveBy(dx / d * Math.min(sp, d), dy / d * Math.min(sp, d));
          if (!moving) {   // blocked: if we are next to where we were going, count it as arrived
            var end = player.path[player.path.length - 1], cb = player.then;
            player.path = null; player.then = null;
            if (cb && Math.hypot(end.x - player.x, end.y - player.y) < 16) cb();
          }
        }
      }
      player.moving = moving; if (moving) player.anim += dt * 9; else player.anim = 0;
    } else player.moving = false;
    updShut(); stepHerd(dt); stepStaff(dt); ambient(dt);
    if (LIVE) LIVE.tick(dt);
    // the camera follows with frame-rate independent smoothing and stays inside the map
    zoom += (zoomTarget - zoom) * (1 - Math.exp(-10 * dt)); if (Math.abs(zoom - zoomTarget) < .01) zoom = zoomTarget;
    var tx = player.x, ty = player.y - 8;
    if (overview) { tx = A.PW / 2; ty = A.PH / 2; }
    if (mode === 'demo' || mode === 'boot') { tx = A.spawn.x + Math.sin(clock * .12) * 160; ty = A.spawn.y - 40 + Math.cos(clock * .09) * 90; }
    var dkOn = (dkTop || dkBot) && mode === 'play' && !overview, pt = dkOn ? dkTop * dpr / zoom : 0, pb = dkOn ? dkBot * dpr / zoom : 0;
    ty -= (pt - pb) / 2;   // computers: centre the player between the top panels and the hotbar
    var k = 1 - Math.exp(-7 * dt); cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
    var vw = canvas.width / zoom, vh = canvas.height / zoom;
    cam.x = vw >= A.PW ? A.PW / 2 : Math.max(vw / 2, Math.min(A.PW - vw / 2, cam.x));
    cam.y = vh - pt - pb >= A.PH ? A.PH / 2 + (pb - pt) / 2 : Math.max(vh / 2 - pt, Math.min(A.PH - vh / 2 + pb, cam.y));
    trauma = Math.max(0, trauma - dt * 1.6);
    floats = floats.filter(function (f) { f.t += dt; return f.t < 1.3; });
    near = live() ? nearest() : null;
    if (mode === 'play') hudClock();
    stepLoader();
    if (live()) {
      var d2 = describe(near); d2.ty = near ? near.type : '';
      var key = d2.ty + '|' + d2.label + '|' + (d2.sub || '') + '|' + !!d2.idle + '|' + dk();
      if (key !== actKey) { actKey = key; setAct(d2); }
    }
  }
  /* ---------- life on the map: a dog and a cat, ducks, butterflies, birds, cloud shadows, smoke ----------
     All of it is decoration: nothing here blocks the way or can be used. */
  var DC = A.deco, SPd = A.spots, R3 = A.rect, O3 = A.oval;
  function areaPt(ar) { return { x: ar.x + Math.random() * ar.w, y: ar.y + Math.random() * ar.h }; }
  var critters = [];
  function addCritter(k, ar, sp) { var q = areaPt(ar); critters.push({ k: k, ar: ar, x: q.x, y: q.y, tx: q.x, ty: q.y, dir: Math.random() < .5 ? -1 : 1, f: 0, anim: 0, wait: Math.random() * 4, sp: sp, peck: 0 }); }
  (function () {
    /* no chickens, cows or sheep here: the only farm animals on the map are the ones the player bought (in the pasture) */
    var H0 = SPd.house, lawn = { x: H0.x - 6, y: H0.y - 92, w: 150, h: 70 };
    addCritter('dog', lawn, 22);
  })();
  var CAT = { x: SPd.house.x + 26, y: SPd.house.y + SPd.house.h + 6 };
  var DUCKS = [0, 1, 2].map(function (i) { return { a: i * 2.1, sp: (i % 2 ? -1 : 1) * (.18 + i * .04), rx: 24 - i * 4, ry: 14 - i * 3 }; });
  var BUTTERS = DC.blooms.slice(0, 12).map(function (b, i) { return { x: b[0], y: b[1], p: i * 1.7, s: .7 + (i % 4) * .15, c: ['#FFD23F', '#FF8FB1', '#FFFFFF', '#9B5BFF', '#4DB8FF', '#FF8A3D'][i % 6] }; });
  var BIRDS = [0, 1, 2, 3].map(function (i) { return { x: Math.random() * A.PW, y: 60 + Math.random() * (A.PH - 200), vx: 26 + Math.random() * 14, ph: i * 1.3 }; });
  var CLOUDS = [0, 1, 2, 3].map(function (i) { return { x: i * A.PW / 3.2 - 100, y: 40 + (i * 233) % (A.PH - 160), s: 1.6 + (i % 3) * .5 }; });
  var CHIMNEYS = [[SPd.house.x + 65, SPd.house.y + 2], [SPd.restaurant.x + 66, SPd.restaurant.y]];
  var cloudCv = (function () {
    var c = doc.createElement('canvas'); c.width = 100; c.height = 50; var g = c.getContext('2d'); g.fillStyle = '#000';
    [[32, 28, 26, 15], [58, 21, 24, 16], [76, 30, 21, 13], [48, 34, 30, 12]].forEach(function (e) { g.beginPath(); g.ellipse(e[0], e[1], e[2], e[3], 0, 0, Math.PI * 2); g.fill(); });
    return c;
  })();
  function stepLife(dt) {
    critters.forEach(function (a) {
      if (a.wait > 0) {
        a.wait -= dt; a.f = a.gz ? 5 : 0; a.peck = (a.k === 'chicken' || a.k === 'rooster') && !calm && (a.wait % 1.3) < .22 ? 1 : 0;
        if (a.wait <= 0) { var q = areaPt(a.ar); a.tx = q.x; a.ty = q.y; }
        return;
      }
      var dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy);
      if (d < 1.5) { a.wait = 2 + Math.random() * (a.k === 'dog' ? 3 : 6); a.peck = 0; a.gz = GRAZERS.test(a.k) && Math.random() < .65; return; }
      var st = a.sp * dt; a.x += dx / d * Math.min(st, d); a.y += dy / d * Math.min(st, d); a.dir = dx < 0 ? -1 : 1;
      a.anim += dt * (a.k === 'dog' ? 9 : 8); a.f = a.k === 'dog' ? Math.floor(a.anim) % 2 : Math.floor(a.anim) % 4;
    });
    DUCKS.forEach(function (u) { u.a += dt * u.sp; });
    BIRDS.forEach(function (b) { b.x += b.vx * dt; if (b.x > A.PW + 40) { b.x = -40; b.y = 60 + Math.random() * (A.PH - 200); } });
    CLOUDS.forEach(function (c) { c.x += 5 * dt; if (c.x > A.PW + 60) c.x = -100 * c.s - 60; });
  }
  function inView(x, y, vx, vy, vw, vh, m) { return x > vx - m && x < vx + vw + m && y > vy - m && y < vy + vh + m * 2; }
  function drawDog(a) {
    var f = a.f, w = calm ? 0 : Math.round(Math.sin(clock * 12));
    ctx.save(); ctx.translate(snapPx(a.x), snapPx(a.y)); if (a.dir < 0) ctx.scale(-1, 1);
    O3(ctx, 0, 0, 7, 2, 'rgba(0,0,0,.18)');
    [[-5, f], [-2, 1 - f], [2, f], [4, 1 - f]].forEach(function (l) { R3(ctx, l[0], -4, 2, 4 - l[1], '#A8692E'); });
    R3(ctx, -7, -11 + w, 2, 4, '#C98A3F'); R3(ctx, -6, -9, 12, 5, '#C98A3F'); R3(ctx, -5, -5, 9, 1, '#E2B07A');
    R3(ctx, 4, -13, 6, 6, '#C98A3F'); R3(ctx, 9, -10, 3, 3, '#E2B07A'); R3(ctx, 11, -10, 1, 1, '#2B2B2B'); R3(ctx, 7, -11, 1, 1, '#2B2B2B'); R3(ctx, 4, -14, 2, 5, '#8E5A2A'); R3(ctx, 4, -8, 3, 2, '#E0412F');
    ctx.restore();
  }
  function drawCat() {
    var x = CAT.x, y = CAT.y, fl = !calm && Math.sin(clock * 1.3) > .85 ? 1 : 0, br = !calm && Math.sin(clock * 2) > 0 ? 1 : 0;
    O3(ctx, x, y, 7, 2, 'rgba(0,0,0,.16)');
    R3(ctx, x - 8, y - 2 - fl, 4, 1, '#8A9099'); R3(ctx, x - 9, y - 3 - fl, 1, 1, '#8A9099');
    O3(ctx, x, y - 3, 5, 2 + br, '#9AA0A8'); R3(ctx, x - 2, y - 5, 1, 2, '#7D828C'); R3(ctx, x + 1, y - 5, 1, 2, '#7D828C');
    O3(ctx, x + 4, y - 4, 3, 2, '#A7ADB6'); R3(ctx, x + 2, y - 7, 1, 2, '#9AA0A8'); R3(ctx, x + 6, y - 7, 1, 2, '#9AA0A8'); R3(ctx, x + 3, y - 4, 1, 1, '#3B3F46'); R3(ctx, x + 5, y - 4, 1, 1, '#3B3F46');
    if (calm) return;
    var ph = (clock * .45) % 1; ctx.globalAlpha = 1 - ph;   // a little "z" floating up
    var zx = Math.round(x + 7 + ph * 4), zy = Math.round(y - 10 - ph * 9);
    R3(ctx, zx, zy, 3, 1, '#FFFFFF'); R3(ctx, zx + 1, zy + 1, 1, 1, '#FFFFFF'); R3(ctx, zx, zy + 2, 3, 1, '#FFFFFF'); ctx.globalAlpha = 1;
  }
  function lifeEnts(ents, vx, vy, vw, vh) {
    critters.forEach(function (a) {
      if (!inView(a.x, a.y, vx, vy, vw, vh, 20)) return;
      ents.push({ y: a.y, fd: a.k === 'dog' ? function () { drawDog(a); } : function () { A.drawAnimal(ctx, a.k, snapPx(a.x), snapPx(a.y) + a.peck, a.dir, a.f, calm ? 0 : clock + a.x * .01); } });
    });
    if (inView(CAT.x, CAT.y, vx, vy, vw, vh, 20)) ents.push({ y: CAT.y, fd: drawCat });
  }
  function drawGroundLife(vx, vy, vw, vh) {   // on the ground and the water, under everything that stands
    var Pn = DC.pond, F = DC.fall;
    if (inView(Pn.x, Pn.y, vx, vy, vw, vh, 60)) DUCKS.forEach(function (u, i) {
      var x = Math.round(Pn.x - 12 + Math.cos(u.a) * u.rx), y = Math.round(Pn.y - 6 + Math.sin(u.a) * u.ry) + (calm || Math.sin(clock * 2 + i) > 0 ? 0 : 1), d = -Math.sin(u.a) * u.sp < 0 ? -1 : 1;
      ctx.save(); ctx.translate(x, y); if (d < 0) ctx.scale(-1, 1);
      R3(ctx, -6, 1, 12, 1, 'rgba(255,255,255,.45)'); O3(ctx, 0, -1, 4, 2, i === 1 ? '#B07A4F' : '#F6F2E7'); R3(ctx, -5, -3, 2, 1, '#E4DED0');
      R3(ctx, 2, -6, 3, 3, i === 1 ? '#8C5E3A' : '#2E7D4F'); R3(ctx, 2, -3, 3, 1, '#FFFFFF'); R3(ctx, 5, -5, 2, 1, '#F2A900'); R3(ctx, 3, -5, 1, 1, '#111111');
      ctx.restore();
    });
    if (inView(F.x, F.y, vx, vy, vw, vh, 40)) {   // the waterfall: streaks falling into a ring of foam
      R3(ctx, F.x, F.y, F.w, 2, '#D6F1FC');
      for (var i = 0; i < 6; i++) { var yy = F.y + 2 + ((calm ? i * 9 : clock * 46 + i * 9) % (F.h - 6)); R3(ctx, F.x + 1 + i * 2, Math.round(yy), 1, 5, '#FFFFFF'); R3(ctx, F.x + 2 + i * 2, Math.round((yy + F.h / 2) % (F.h - 4) + F.y), 1, 3, '#CFEFFC'); }
      O3(ctx, F.x + F.w / 2, F.y + F.h - 1, 11, 3, '#D6F1FC');
      for (i = 0; i < 7; i++) { var ph = (clock * 1.4 + i * .37) % 1; R3(ctx, Math.round(F.x - 6 + i * 4 + ph * 2), Math.round(F.y + F.h - 2 - ph * 4), 2, 1, '#FFFFFF'); }
    }
    DC.grass.forEach(function (gq) {   // tall grass swaying in the wind
      var x = gq[0], y = gq[1]; if (!inView(x, y, vx, vy, vw, vh, 10)) return;
      var sw = calm ? 0 : Math.round(Math.sin(clock * 1.8 + x * .07 + y * .03)), c1 = gq[2] === 1 ? '#3E8E2E' : '#4E9F35', c2 = gq[2] === 2 ? '#8CCB5E' : '#6CC24A';
      [[0, 5], [2, 7], [4, 6], [6, 4]].forEach(function (b, j) { if (j === 3 && gq[2] === 0) return; R3(ctx, x + b[0], y - b[1] + 2, 1, b[1] - 2, c1); R3(ctx, x + b[0] + sw, y - b[1], 1, 2, c2); });
    });
  }
  function drawAirLife(vx, vy, vw, vh, lit) {   // above everything: smoke, butterflies, birds and cloud shadows
    CHIMNEYS.forEach(function (ch) {
      if (!inView(ch[0], ch[1], vx, vy, vw, vh, 40)) return;
      for (var i = 0; i < 5; i++) {
        var age = calm ? i / 5 : (clock * .22 + i / 5) % 1, r = Math.round(2 + age * 4);
        O3(ctx, Math.round(ch[0] + age * 8 + Math.sin(age * 6 + i) * 1.5), Math.round(ch[1] - 2 - age * 28), r, Math.max(1, Math.round(r * .8)), 'rgba(236,236,236,' + (.6 * (1 - age)).toFixed(2) + ')');
      }
    });
    var MU = A.spots.music;   // the Music Corner: three little notes float up from the window (one still frame in calm mode)
    if (MU && inView(MU.x + MU.w / 2, MU.y + 20, vx, vy, vw, vh, 50)) {
      var ncol = ['#E0568C', '#2F9FD6', '#F2B230'];
      for (var ni = 0; ni < 3; ni++) {
        var na = calm ? (ni + .4) / 3 : (clock * .3 + ni / 3) % 1, nx = Math.round(MU.x + 12 + ni * 8 + Math.sin(na * 7 + ni * 2) * 3), ny = Math.round(MU.y + 24 - na * 30);
        ctx.globalAlpha = Math.max(0, Math.min(1, (1 - na) * 1.8));
        R3(ctx, nx, ny + 4, 3, 2, ncol[ni]); R3(ctx, nx + 2, ny, 1, 5, ncol[ni]); R3(ctx, nx + 3, ny, 2, 1, ncol[ni]); R3(ctx, nx + 4, ny + 1, 1, 2, ncol[ni]);
      }
      ctx.globalAlpha = 1;
    }
    var day = 1 - Math.min(1, lit * 2.5); if (day <= 0) return;
    ctx.globalAlpha = day;
    BUTTERS.forEach(function (b) {
      var x = Math.round(b.x + Math.sin(clock * .7 * b.s + b.p) * 16), y = Math.round(b.y - 6 + Math.cos(clock * .9 * b.s + b.p * 2) * 9 + Math.sin(clock * 3 + b.p) * 2);
      if (!inView(x, y, vx, vy, vw, vh, 10)) return;
      if (calm || Math.floor(clock * 9 + b.p) % 2) { R3(ctx, x - 2, y, 2, 2, b.c); R3(ctx, x + 1, y, 2, 2, b.c); } else { R3(ctx, x - 1, y, 1, 2, b.c); R3(ctx, x + 1, y, 1, 2, b.c); }
      R3(ctx, x, y, 1, 2, '#3B2A1A');
    });
    BIRDS.forEach(function (b, i) {   // small songbirds flying across, flapping and gliding, with a shadow on the ground
      var x = Math.round(b.x), y = Math.round(b.y + Math.sin(clock * 1.2 + b.ph) * 6); if (!inView(x, y, vx, vy, vw, vh, 14)) return;
      var col = [['#4A86D8', '#2F5FA8', '#F4EEDC'], ['#D8343D', '#9C1F27', '#F2C9A0'], ['#9A6A40', '#6E452A', '#EAD9BC'], ['#F2C230', '#C99A1A', '#FFF3C4']][i % 4];
      var glide = Math.sin(clock * .7 + b.ph) > .4, fr = calm || glide ? 1 : [0, 1, 2, 1][Math.floor(clock * 10 + b.ph * 3) % 4];
      O3(ctx, x, y + 22, 4, 1, 'rgba(0,0,0,.13)');
      R3(ctx, x - 7, y - 1, 3, 2, col[1]); R3(ctx, x - 8, y - 2, 2, 1, col[1]);                      // tail
      R3(ctx, x - 4, y - 2, 8, 4, col[0]); R3(ctx, x - 3, y + 1, 6, 1, col[2]);                       // body and belly
      R3(ctx, x + 3, y - 4, 4, 4, col[0]); R3(ctx, x + 5, y - 3, 1, 1, '#111111'); R3(ctx, x + 7, y - 2, 2, 1, '#F29A2E');   // head, eye, beak
      if (fr === 0) { R3(ctx, x - 3, y - 6, 5, 4, col[1]); R3(ctx, x - 2, y - 8, 3, 2, col[1]); R3(ctx, x - 2, y - 6, 3, 1, col[0]); }   // wings up
      else if (fr === 1) { R3(ctx, x - 5, y - 2, 7, 2, col[1]); R3(ctx, x - 4, y - 2, 5, 1, col[0]); }                                  // wings level
      else { R3(ctx, x - 3, y + 2, 5, 3, col[1]); R3(ctx, x - 2, y + 5, 3, 1, col[1]); }                                               // wings down
    });
    ctx.globalAlpha = .08 * day;
    CLOUDS.forEach(function (c) { var w = 100 * c.s, hh = 50 * c.s; if (c.x + w < vx || c.x > vx + vw || c.y + hh < vy || c.y > vy + vh) return; ctx.drawImage(cloudCv, Math.round(c.x), Math.round(c.y), Math.round(w), Math.round(hh)); });
    ctx.globalAlpha = 1;
  }

  /* ---------- Christmas in the farm (December only): the big tree, a snowman, wreaths and lights on the roofs ---------- */
  var XBULBS = (function () {
    var L = [], H0 = SPd.house, S0 = SPd.shop, R0 = SPd.restaurant, F0 = SPd.stall, i, w;
    for (i = 0; i < 30; i += 3) { w = Math.min(84, 26 + i * 2); L.push([H0.x + 42 - w / 2, H0.y + 8 + i, H0.y + H0.h], [H0.x + 41 + w / 2, H0.y + 8 + i, H0.y + H0.h]); }
    for (i = 4; i < 82; i += 6) L.push([H0.x + i, H0.y + 38, H0.y + H0.h]);
    for (i = 3; i < 66; i += 5) L.push([S0.x + i, S0.y + 10, S0.y + S0.h]);
    for (i = 0; i < 26; i += 3) { w = Math.min(84, 40 + i * 2); L.push([R0.x + 42 - w / 2, R0.y + 8 + i, R0.y + R0.h], [R0.x + 41 + w / 2, R0.y + 8 + i, R0.y + R0.h]); }
    for (i = 3; i < 82; i += 6) L.push([R0.x + i, R0.y + 34, R0.y + R0.h]);
    for (i = 2; i < 43; i += 5) L.push([F0.x + i, F0.y + 9, F0.y + F0.h]);
    return L.map(function (b) { return [Math.round(b[0]), Math.round(b[1]), b[2]]; });
  })();
  var XCOLS = ['#FF4D4D', '#FFD23F', '#4DB8FF', '#7CE07C'], xTreeLights = [];
  function xmasEnts(ents, vx, vy, vw, vh) {
    var k = calm ? 0 : Math.floor(clock * 2), Ce = DC.center, Pn = DC.pond;
    var groups = {};
    XBULBS.forEach(function (b, i) { (groups[b[2]] = groups[b[2]] || []).push([b[0], b[1], i]); });
    Object.keys(groups).forEach(function (gy) { ents.push({ y: +gy + .02, fd: function () { groups[gy].forEach(function (b) { R3(ctx, b[0], b[1], 1, 1, '#2E4A2E'); R3(ctx, b[0], b[1] + 1, 1, 2, XCOLS[(b[2] + k) % 4]); }); } }); });
    [[SPd.house.x + 42, SPd.house.y + 57, SPd.house.y + SPd.house.h, '#7A4E2D'], [SPd.restaurant.x + 42, SPd.restaurant.y + 58, SPd.restaurant.y + SPd.restaurant.h, '#8E5A3C']].forEach(function (wr) {
      ents.push({ y: wr[2] + .03, fd: function () { O3(ctx, wr[0], wr[1], 4, 4, '#2E8B3E'); O3(ctx, wr[0], wr[1], 2, 2, wr[3]); R3(ctx, wr[0] - 3, wr[1] - 2, 1, 1, '#D8343D'); R3(ctx, wr[0] + 3, wr[1] - 1, 1, 1, '#D8343D'); R3(ctx, wr[0] - 2, wr[1] + 3, 4, 2, '#D8343D'); R3(ctx, wr[0] - 1, wr[1] + 5, 1, 2, '#D8343D'); R3(ctx, wr[0] + 1, wr[1] + 5, 1, 2, '#D8343D'); } });
    });
    var sx = Pn.x - 72, sy = Pn.y + 22;   // the snowman by the pond
    if (inView(sx, sy, vx, vy, vw, vh, 30)) ents.push({ y: sy, fd: function () {
      O3(ctx, sx, sy, 8, 2, 'rgba(0,0,0,.15)'); O3(ctx, sx, sy - 6, 7, 6, '#F4F8FC'); O3(ctx, sx, sy - 15, 5, 5, '#FFFFFF'); O3(ctx, sx, sy - 22, 4, 4, '#FFFFFF');
      R3(ctx, sx - 4, sy - 18, 8, 2, '#D8343D'); R3(ctx, sx + 2, sy - 18, 2, 5, '#D8343D'); R3(ctx, sx - 4, sy - 29, 8, 2, '#2B2B2B'); R3(ctx, sx - 3, sy - 33, 6, 4, '#2B2B2B'); R3(ctx, sx - 3, sy - 30, 6, 1, '#D8343D');
      R3(ctx, sx - 2, sy - 24, 1, 1, '#2B2B2B'); R3(ctx, sx + 1, sy - 24, 1, 1, '#2B2B2B'); R3(ctx, sx, sy - 22, 3, 1, '#F28C28'); R3(ctx, sx, sy - 14, 1, 1, '#2B2B2B'); R3(ctx, sx, sy - 10, 1, 1, '#2B2B2B');
      R3(ctx, sx - 10, sy - 17, 5, 1, '#6E452A'); R3(ctx, sx - 11, sy - 18, 1, 1, '#6E452A'); R3(ctx, sx + 5, sy - 16, 5, 1, '#6E452A'); R3(ctx, sx + 10, sy - 17, 1, 1, '#6E452A');
    } });
    xTreeLights = [];
    var tx = Ce.x, ty = Ce.y;   // the big tree on the town lawn
    if (inView(tx, ty, vx, vy, vw, vh, 50)) ents.push({ y: ty, fd: function () {
      O3(ctx, tx, ty - 1, 16, 3, 'rgba(0,0,0,.2)'); R3(ctx, tx - 2, ty - 9, 4, 9, '#6E452A');
      function lwAt(r) { return Math.max(1, Math.round(12 * (1 - r / 54) + (12 - r % 13) * .38 + 1)); }   // a tall cone in four layers, each wider at its bottom
      for (var r = 0; r < 52; r++) { var lw = lwAt(r); R3(ctx, tx - lw, ty - 9 - r, lw * 2, 1, r % 13 === 0 ? '#25773A' : (r % 2 ? '#2E8B3E' : '#2A8238')); }
      var n = 0;
      for (var lv = 0; lv < 4; lv++) for (var j = 0; j < 7; j++) {
        var ro = lv * 13 + 3 + (j % 2) * 4, ry = ty - 9 - ro, half = lwAt(ro) - 3, rx = Math.round(tx - half + (j / 6) * half * 2);
        var c = XCOLS[(n + k) % 4]; R3(ctx, rx, ry, 2, 2, c); xTreeLights.push([rx + 1, ry + 1, c]); n++;
      }
      R3(ctx, tx - 1, ty - 67, 2, 7, '#FFD23F'); R3(ctx, tx - 3, ty - 65, 6, 2, '#FFD23F'); R3(ctx, tx - 2, ty - 66, 4, 4, '#FFE88A'); xTreeLights.push([tx, ty - 64, '#FFE07A']);
      [[-19, '#D8343D', '#FFD23F'], [11, '#2E6FD0', '#FFFFFF'], [-10, '#7CE07C', '#D8343D']].forEach(function (pq, i) { var px = tx + pq[0], pw = i === 2 ? 7 : 8; R3(ctx, px, ty - 6, pw, 6, pq[1]); R3(ctx, px + 3, ty - 6, 2, 6, pq[2]); R3(ctx, px, ty - 4, pw, 1, pq[2]); });
    } });
  }
  function xmasGlow(lit, z, ox, oy, W, Hh) {   // the bulbs shine through the dark at night
    if (lit < .1) return;
    ctx.globalCompositeOperation = 'lighter';
    var k = calm ? 0 : Math.floor(clock * 2);
    XBULBS.map(function (b, i) { return [b[0] + .5, b[1] + 2, XCOLS[(i + k) % 4]]; }).concat(xTreeLights).forEach(function (b) {
      var x = ox + b[0] * z, y = oy + b[1] * z; if (x < -20 || y < -20 || x > W + 20 || y > Hh + 20) return;
      ctx.globalAlpha = .18 * lit; ctx.fillStyle = b[2]; ctx.fillRect(x - 3 * z, y - 3 * z, 6 * z, 6 * z);
      ctx.globalAlpha = .7 * lit; ctx.fillRect(x - z, y - z, 2 * z, 2 * z);
    });
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }

  /* ---------- the site's festival theme, drawn inside the game (the site's own falling layer is off on this page) ---------- */
  var FESTS = ['christmas', 'tet', 'midautumn', 'halloween'], festParts = [], festLast = 0, festGr = {};
  function festNow() {   // Christmas shows in the farm in December only, so it ends by itself after New Year
    var f = doc.documentElement.getAttribute('data-fest');
    if (f === 'christmas' && new Date().getMonth() !== 11) f = 'none';
    return FESTS.indexOf(f) >= 0 ? f : 'none';
  }
  var fest = festNow();
  window.addEventListener('pollan:fest', function () { fest = festNow(); festParts = []; propLook(); });
  var propT = 0;
  function propLook() {
    if (!A.propImg) return;
    var arch = A.propImg(fest === 'christmas' ? 'photoXmas' : fest === 'tet' ? 'photoTet' : 'photo') || A.propImg('photo');
    var box = A.propImg(mode === 'play' && farm && mailNew() ? 'mailboxLit' : 'mailbox');
    A.props.forEach(function (p) { if (p.kind === 'photo' && arch) p.img = arch; else if (p.kind === 'mailbox' && box) p.img = box; });
  }
  function festGround() {   // snow on the grass at Christmas, fallen petals at Tết, leaves at Halloween: made once from the map's grass
    var spec = { christmas: { cols: [[250, 253, 255, 225], [228, 241, 251, 210]], blobs: 300, r: 8, specks: 2600 },
      tet: { cols: [[255, 183, 201, 255], [255, 210, 63, 255], [255, 224, 122, 255]], blobs: 0, specks: 900 },
      halloween: { cols: [[200, 100, 30, 255], [142, 74, 28, 255], [224, 150, 46, 255]], blobs: 0, specks: 700 } }[fest];
    if (!spec) return;
    if (!festGr[fest]) {
      var W0 = A.PW, H0 = A.PH, c = document.createElement('canvas'); c.width = W0; c.height = H0;
      var g = c.getContext('2d'), src = A.world.getContext('2d').getImageData(0, 0, W0, H0).data, img = g.createImageData(W0, H0), out = img.data, seed = 20261225;
      var rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      var grass = function (x, y) { if (x < 0 || y < 0 || x >= W0 || y >= H0) return false; var i = (y * W0 + x) * 4; return src[i + 1] > 150 && src[i + 1] > src[i] + 40 && src[i + 1] > src[i + 2] + 60; };
      var put = function (x, y, col) { if (!grass(x, y)) return; var i = (y * W0 + x) * 4; out[i] = col[0]; out[i + 1] = col[1]; out[i + 2] = col[2]; out[i + 3] = col[3]; };
      for (var n = 0; n < spec.blobs; n++) {
        var cx = Math.floor(rnd() * W0), cy = Math.floor(rnd() * H0), r = 2 + Math.floor(rnd() * spec.r), col = spec.cols[n % spec.cols.length];
        for (var yy = -r; yy <= r; yy++) for (var xx = -Math.ceil(r * 1.6); xx <= Math.ceil(r * 1.6); xx++) {
          if (xx * xx / (r * r * 2.56) + yy * yy / (r * r) < 1 - rnd() * .4) put(cx + xx, cy + yy, col);
        }
      }
      for (n = 0; n < spec.specks; n++) { var sx = Math.floor(rnd() * W0), sy = Math.floor(rnd() * H0), sc = spec.cols[Math.floor(rnd() * spec.cols.length)]; put(sx, sy, sc); if (fest !== 'christmas') put(sx + 1, sy, sc); }
      g.putImageData(img, 0, 0); festGr[fest] = c;
    }
    ctx.drawImage(festGr[fest], 0, 0);
  }
  function festMake(x, y) {
    var R0 = Math.random;
    if (fest === 'christmas') return { x: x, y: y, s: R0() < .3 ? 2 : 1, c: R0() < .5 ? '#FFFFFF' : '#E6F2FF', vx: -2 + R0() * 4, vy: 12 + R0() * 12, sw: 5 + R0() * 6, w: 1 + R0() * 1.5, ph: R0() * 7, t: 0 };
    if (fest === 'tet') return { x: x, y: y, s: 2, c: ['#FFB7C9', '#FFD23F', '#FF9FB8'][Math.floor(R0() * 3)], vx: 4 + R0() * 5, vy: 7 + R0() * 7, sw: 6 + R0() * 6, w: 1.5 + R0(), ph: R0() * 7, t: 0, flat: true };
    if (fest === 'midautumn') return { x: x, y: y, s: 2, c: '#FFC23A', vx: -1 + R0() * 2, vy: -(4 + R0() * 5), sw: 3 + R0() * 3, w: .6 + R0() * .6, ph: R0() * 7, t: 0, glow: true };
    return { x: x, y: y, s: 2, c: ['#E0742A', '#B5541E', '#F2A03A'][Math.floor(R0() * 3)], vx: 2 + R0() * 4, vy: 10 + R0() * 8, sw: 10 + R0() * 8, w: 1.2 + R0(), ph: R0() * 7, t: 0, flat: true };
  }
  function festFall(vx, vy, vw, vh, lit) {   // in map pixels, so it falls in the farm, under the buttons
    if (fest === 'none' || calm) return;
    var now = performance.now(), dt = festLast && now - festLast < 200 ? (now - festLast) / 1000 : 0; festLast = now;
    var want = Math.round(Math.max(14, Math.min(fest === 'midautumn' ? 18 : fest === 'christmas' ? 80 : 45, vw * vh / (fest === 'christmas' ? 1800 : 3200))));
    while (festParts.length < want) festParts.push(festMake(vx + Math.random() * vw, vy + Math.random() * vh));
    festParts.length = want;
    festParts.forEach(function (p) {
      p.t += dt; p.x += (p.vx + Math.sin(p.t * p.w + p.ph) * p.sw) * dt; p.y += p.vy * dt;
      p.x = vx + (((p.x - vx) % vw) + vw) % vw; p.y = vy + (((p.y - vy) % vh) + vh) % vh;
      var x = snapPx(p.x), y = snapPx(p.y);
      if (p.glow) { ctx.globalAlpha = .18 + .3 * lit; ctx.fillStyle = '#FFB347'; ctx.beginPath(); ctx.arc(x + 1, y + 1, 4, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
      ctx.fillStyle = p.c;
      if (p.flat) { var turn = Math.sin(p.t * 3 + p.ph) > 0; ctx.fillRect(x, y, turn ? 2 : 1, turn ? 1 : 2); }
      else ctx.fillRect(x, y, p.s, p.s);
    });
  }
  function festDecor(lit) {   // a few things by the house for the festival
    var H = A.spots.house, R2 = A.rect, L = [], bx = H.x - 4, by = H.y + H.h + 6;
    function glowAt(x, y, r, col) { if (lit < .05) return; ctx.globalAlpha = .35 * lit; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
    if (fest === 'christmas') L.push({ y: by, fd: function () {
      A.oval(ctx, bx, by - 1, 10, 2, 'rgba(0,0,0,.2)');
      R2(ctx, bx - 2, by - 5, 4, 5, '#7A4E2D');
      [[20, 11, 6], [16, 16, 6], [12, 21, 5], [8, 25, 4], [4, 28, 3]].forEach(function (l) { R2(ctx, bx - l[0] / 2, by - l[1], l[0], l[2], '#2E8B3E'); R2(ctx, bx - l[0] / 2, by - l[1] + l[2] - 1, l[0], 1, '#25773A'); R2(ctx, bx - l[0] / 2 + 1, by - l[1], 2, 1, '#62BE5E'); });
      R2(ctx, bx - 1, by - 32, 2, 4, '#FFD23F'); R2(ctx, bx - 2, by - 31, 4, 2, '#FFD23F'); glowAt(bx, by - 30, 5, '#FFE07A');
      var cols = ['#FF4D4D', '#FFD23F', '#4DB8FF', '#FF8FD8'], k = calm ? 0 : Math.floor(clock * 2);
      [[-8, -8], [6, -7], [-4, -10], [2, -13], [-6, -14], [5, -16], [-3, -18], [3, -20], [-1, -23], [1, -26]].forEach(function (q, i) { var cc = cols[(i + k) % 4]; R2(ctx, bx + q[0], by + q[1], 1, 1, cc); });
      R2(ctx, bx + 6, by - 5, 6, 5, '#D8343D'); R2(ctx, bx + 8, by - 5, 2, 5, '#FFD23F'); R2(ctx, bx + 6, by - 3, 6, 1, '#FFD23F');
      R2(ctx, bx - 13, by - 4, 6, 4, '#2E6FD0'); R2(ctx, bx - 11, by - 4, 2, 4, '#FFFFFF');
    } });
    else if (fest === 'tet') L.push({ y: by, fd: function () {
      A.oval(ctx, bx, by - 1, 8, 2, 'rgba(0,0,0,.2)');
      R2(ctx, bx - 6, by - 8, 12, 2, '#E0662E'); R2(ctx, bx - 5, by - 6, 10, 6, '#C0392B'); R2(ctx, bx - 2, by - 5, 4, 3, '#FFD23F');
      R2(ctx, bx - 1, by - 22, 2, 14, '#6B3E1F'); R2(ctx, bx - 8, by - 17, 7, 1, '#6B3E1F'); R2(ctx, bx + 1, by - 21, 8, 1, '#6B3E1F'); R2(ctx, bx - 6, by - 25, 5, 1, '#6B3E1F'); R2(ctx, bx + 2, by - 14, 6, 1, '#6B3E1F');
      [[-8, -19], [-5, -18], [-3, -20], [-7, -26], [-4, -27], [0, -25], [2, -24], [5, -23], [8, -22], [4, -18], [7, -16], [3, -15], [-1, -17], [1, -20], [-2, -28]].forEach(function (q, i) { R2(ctx, bx + q[0], by + q[1], 2, 2, i % 4 === 3 ? '#FFB7C9' : '#FFD23F'); R2(ctx, bx + q[0], by + q[1], 1, 1, '#E08A00'); });
      R2(ctx, bx + 9, by - 26, 1, 4, '#FFD23F'); R2(ctx, bx + 7, by - 22, 5, 6, '#D7261E'); R2(ctx, bx + 8, by - 21, 3, 4, '#F0503E'); R2(ctx, bx + 9, by - 16, 1, 3, '#FFD23F');
      glowAt(bx + 9, by - 19, 6, '#FF6B4A');
    } });
    else if (fest === 'midautumn') L.push({ y: by, fd: function () {
      A.oval(ctx, bx, by - 1, 5, 2, 'rgba(0,0,0,.2)');
      R2(ctx, bx, by - 26, 1, 26, '#8C5A2B'); R2(ctx, bx, by - 26, 7, 1, '#8C5A2B'); R2(ctx, bx + 6, by - 25, 1, 3, '#E7DDB5');
      var sx = bx + 6, sy = by - 17, sw = calm ? 0 : Math.round(Math.sin(clock * 1.6));
      glowAt(sx + sw, sy, 9, '#FFB347');
      [[0, -5, 1, 3], [-1, -2, 3, 1], [-4, -2, 9, 2], [-3, 0, 7, 2], [-2, 2, 5, 1], [-3, 3, 2, 2], [2, 3, 2, 2]].forEach(function (q) { R2(ctx, sx + sw + q[0], sy + q[1], q[2], q[3], '#FFC23A'); });
      R2(ctx, sx + sw, sy - 1, 1, 2, '#FFF1B8'); R2(ctx, sx + sw, sy + 5, 1, 3, '#D7261E');
    } });
    else if (fest === 'halloween') [[H.x + 26, by - 4], [H.x + 60, by - 4], [bx + 2, by]].forEach(function (q, i) {
      L.push({ y: q[1], fd: function () {
        var x = q[0], y = q[1], on = lit > .1 ? '#FFE07A' : '#5A2A0A';
        A.oval(ctx, x, y - 1, 6, 2, 'rgba(0,0,0,.2)');
        R2(ctx, x - 4, y - 7, 8, 7, '#F57C1F'); R2(ctx, x - 5, y - 6, 10, 5, '#F57C1F'); R2(ctx, x - 1, y - 7, 1, 7, '#D9601A'); R2(ctx, x + 2, y - 6, 1, 5, '#D9601A');
        R2(ctx, x, y - 9, 1, 2, '#3FA34D'); R2(ctx, x + 1, y - 9, 2, 1, '#3FA34D');
        if (i < 2) { R2(ctx, x - 3, y - 5, 2, 1, on); R2(ctx, x + 1, y - 5, 2, 1, on); R2(ctx, x - 2, y - 3, 4, 1, on); glowAt(x, y - 4, 7, '#FFB347'); }
      } });
    });
    return L;
  }
  function festHat(px, py, f, dir) {   // the farmer dresses up for Christmas and Halloween
    if (fest !== 'christmas' && fest !== 'halloween') return;
    var hx = px - 8, hy = py - 16 - (f ? 1 : 0), flip = dir === 'left';
    function H2(x, y, w, h, c) { A.rect(ctx, flip ? hx + 16 - x - w : hx + x, hy + y, w, h, c); }
    if (fest === 'christmas') {
      H2(4, 0, 8, 2, '#D8343D'); H2(5, -1, 6, 1, '#D8343D'); H2(7, -2, 5, 1, '#D8343D'); H2(10, -1, 3, 1, '#D8343D'); H2(4, 0, 1, 2, '#B4232C');
      H2(12, -1, 2, 2, '#FFFFFF'); H2(3, 2, 10, 1, '#FFFFFF'); H2(2, 3, 12, 1, '#E9EEF2');
    } else {
      H2(8, -4, 2, 1, '#3B1F5C'); H2(7, -3, 2, 1, '#3B1F5C'); H2(6, -2, 3, 1, '#3B1F5C'); H2(6, -1, 4, 1, '#3B1F5C'); H2(5, 0, 6, 1, '#3B1F5C'); H2(4, 1, 8, 1, '#3B1F5C');
      H2(4, 2, 8, 1, '#F57C1F'); H2(1, 3, 14, 1, '#2A1840');
    }
  }
  function snapPx(v) { return Math.round(v * zoom) / zoom; }   // whole screen pixels, not whole map pixels: smooth walking
  function camOffset() {
    var z = zoom, sh = trauma * trauma;
    return {
      x: Math.round(canvas.width / 2 - cam.x * z + (sh ? Math.sin(clock * 47) * 6 * sh * dpr : 0)),
      y: Math.round(canvas.height / 2 - cam.y * z + (sh ? Math.sin(clock * 61) * 4 * sh * dpr : 0))
    };
  }
  /* sky colour over the map by game hour: [hour, r, g, b, alpha, how much the lights show] */
  var SKY = [[0, 12, 20, 62, .68, 1], [5, 12, 20, 62, .68, 1], [6, 255, 138, 150, .2, .4], [7, 255, 200, 160, 0, 0], [18, 255, 170, 80, 0, 0], [19, 255, 128, 48, .26, .35], [20, 12, 20, 62, .68, 1], [24, 12, 20, 62, .6, 1]];
  function skyAt(hr) {
    for (var i = 1; i < SKY.length; i++) if (hr <= SKY[i][0]) {
      var a = SKY[i - 1], b = SKY[i], u = (hr - a[0]) / ((b[0] - a[0]) || 1);
      var m = function (j) { return a[j] + (b[j] - a[j]) * u; };
      return { r: Math.round(m(1)), g: Math.round(m(2)), b: Math.round(m(3)), a: m(4), dark: m(5), hr: hr };
    }
    return { a: 0, dark: 0, hr: hr };
  }
  var lightCv = doc.createElement('canvas'), lctx = lightCv.getContext('2d'), FLIES = [], STARS = [];
  (function () {
    var r = 20261213; function rnd() { r = (r * 16807) % 2147483647; return r / 2147483647; }
    for (var i = 0; i < 120; i++) FLIES.push({ x: 60 + rnd() * (A.PW - 120), y: 60 + rnd() * (A.PH - 120), p: rnd() * 6.3, s: .5 + rnd() * .8 });
  })();
  function nightLights() {   // world points that glow at night: [x, y, radius]
    var L = [];
    A.props.forEach(function (pr) {
      if (pr.kind === 'lamp') L.push([pr.x, pr.y - 25, 54]);
      else if (pr.kind === 'house') L.push([pr.x - 21, pr.y - 24, 30], [pr.x + 21, pr.y - 24, 30], [pr.x, pr.y - 4, 30]);
      else if (pr.kind === 'restaurant') L.push([pr.x - 21, pr.y - 20, 34], [pr.x + 21, pr.y - 20, 34], [pr.x, pr.y - 4, 46]);
    });
    var cf = cur().farm;   // planted plots stay readable at night
    if (cf && cf.crops) SPOTS.forEach(function (s) { if (s.type === 'plot' && cf.crops[s.key]) L.push([s.p.x + s.p.w / 2, s.p.y + s.p.h / 2, 30]); });
    if (live()) L.push([player.x + 7, player.y - 9, 58 * (calm ? 1 : .93 + .07 * Math.sin(clock * 9) * Math.sin(clock * 5.3))]);   // the farmer's lantern
    return L;
  }
  function drawSky(sk, W, Hh, z, ox, oy) {
    if (lightCv.width !== W || lightCv.height !== Hh) { lightCv.width = W; lightCv.height = Hh; }
    lctx.globalCompositeOperation = 'source-over'; lctx.clearRect(0, 0, W, Hh);
    lctx.fillStyle = 'rgba(' + sk.r + ',' + sk.g + ',' + sk.b + ',' + sk.a.toFixed(3) + ')'; lctx.fillRect(0, 0, W, Hh);
    var ls = sk.dark > .05 ? nightLights() : [], vis = [];
    ls.forEach(function (l) { var x = ox + l[0] * z, y = oy + l[1] * z, r = l[2] * z; if (x + r > 0 && y + r > 0 && x - r < W && y - r < Hh) vis.push([x, y, r]); });
    lctx.globalCompositeOperation = 'destination-out';
    vis.forEach(function (l) {   // cut warm holes in the dark where the lights are
      var g = lctx.createRadialGradient(l[0], l[1], 0, l[0], l[1], l[2]);
      g.addColorStop(0, 'rgba(0,0,0,' + (.95 * sk.dark).toFixed(3) + ')'); g.addColorStop(.55, 'rgba(0,0,0,' + (.55 * sk.dark).toFixed(3) + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
      lctx.fillStyle = g; lctx.fillRect(l[0] - l[2], l[1] - l[2], l[2] * 2, l[2] * 2);
    });
    ctx.drawImage(lightCv, 0, 0);
    if (sk.dark < .05) return;
    ctx.globalCompositeOperation = 'lighter';
    vis.forEach(function (l) {
      var g = ctx.createRadialGradient(l[0], l[1], 0, l[0], l[1], l[2] * .8);
      g.addColorStop(0, 'rgba(255,196,96,' + (.22 * sk.dark).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,170,60,0)');
      ctx.fillStyle = g; ctx.fillRect(l[0] - l[2], l[1] - l[2], l[2] * 2, l[2] * 2);
    });
    // fireflies drifting over the grass
    var fz = Math.max(1.5 * dpr, z * .9);
    FLIES.forEach(function (f, i) {
      var x = ox + (f.x + Math.sin(clock * .5 * f.s + f.p) * 18) * z, y = oy + (f.y + Math.cos(clock * .37 * f.s + f.p * 2) * 12) * z;
      if (x < -10 || y < -10 || x > W + 10 || y > Hh + 10) return;
      var on = calm ? .6 : Math.max(0, Math.sin(clock * 1.7 * f.s + f.p * 3)); if (on < .05) return;
      var a = on * sk.dark, g = ctx.createRadialGradient(x, y, 0, x, y, fz * 3);
      g.addColorStop(0, 'rgba(230,255,120,' + (.9 * a).toFixed(3) + ')'); g.addColorStop(1, 'rgba(180,255,80,0)');
      ctx.fillStyle = g; ctx.fillRect(x - fz * 3, y - fz * 3, fz * 6, fz * 6);
    });
    // no sun, moon or stars on the map: they were drawn on the screen and seemed to follow the farmer (the top bar shows day or night)
    ctx.globalCompositeOperation = 'source-over';
  }
  function roundRect(x, y, w, hh, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + hh, r); ctx.arcTo(x + w, y + hh, x, y + hh, r); ctx.arcTo(x, y + hh, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function draw() {
    var W = canvas.width, Hh = canvas.height, z = zoom, o = camOffset(), ox = o.x, oy = o.y;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#2E8B3E'; ctx.fillRect(0, 0, W, Hh);
    ctx.setTransform(z, 0, 0, z, ox, oy);
    ctx.drawImage(A.world, 0, 0);
    festGround();
    var vx = -ox / z, vy = -oy / z, vw = W / z, vh = Hh / z, sk = live() ? skyAt(gameHour()) : null, lit = sk ? sk.dark : 0;
    A.drawSparkles(ctx, clock, vx, vy, vw, vh);
    drawGroundLife(vx, vy, vw, vh);
    var nowp = performance.now();
    // plots and crops
    SPOTS.forEach(function (s) {
      if (s.type !== 'plot') return;
      var p = s.p; if (p.x > vx + vw || p.x + p.w < vx || p.y > vy + vh || p.y + p.h < vy) return;
      var ps = plotState(s), pt = pops[s.key], sc = 1;
      if (pt && nowp - pt < 320 && !calm) { var u = (nowp - pt) / 320; sc = 1 + .22 * Math.sin(u * Math.PI) * (1 - u); }
      if (sc !== 1) { ctx.save(); ctx.translate(s.x, p.y + p.h / 2); ctx.scale(sc, sc); ctx.translate(-s.x, -(p.y + p.h / 2)); }
      A.drawPlot(ctx, p, ps.s === 'locked' ? 'locked' : ps.s === 'forsale' ? 'forsale' : ps.s === 'growing' || ps.s === 'ripe' ? 'wet' : 'soil');
      if (ps.crop) A.drawCrop(ctx, ps.crop.id, ps.stage, p.x, p.y, ps.s === 'dead' ? 'dead' : ps.s === 'wilted');
      if (ps.s === 'thirsty' || ((ps.s === 'wilted' || ps.s === 'dead') && zoom < 1.2 * dpr)) {   // a little bubble: a blue drop (thirsty) or a red "!" (wilted)
        var dbx = p.x + p.w - 6, dby = Math.round(p.y - 9 - (calm ? 0 : Math.abs(Math.sin(clock * 3 + s.i)) * 2));
        A.rect(ctx, dbx - 4, dby, 9, 9, '#FFFFFF'); A.rect(ctx, dbx - 1, dby + 9, 2, 2, '#FFFFFF');
        if (ps.s === 'thirsty') { A.rect(ctx, dbx, dby + 2, 1, 1, '#2F8CD8'); A.rect(ctx, dbx - 1, dby + 3, 3, 2, '#2F8CD8'); A.rect(ctx, dbx - 2, dby + 5, 5, 2, '#2F8CD8'); A.rect(ctx, dbx - 1, dby + 7, 3, 1, '#2F8CD8'); }
        else if (ps.s === 'dead') { [0, 1, 2, 3, 4].forEach(function (k) { A.rect(ctx, dbx - 2 + k, dby + 2 + k, 1, 1, '#5A3A22'); A.rect(ctx, dbx + 2 - k, dby + 2 + k, 1, 1, '#5A3A22'); }); }   // a brown cross: dead
        else { A.rect(ctx, dbx, dby + 2, 1, 4, '#D23B2A'); A.rect(ctx, dbx, dby + 7, 1, 1, '#D23B2A'); }
      }
      if (ps.s === 'ripe' && Math.floor(clock * 2 + s.i) % 3 === 0) { A.rect(ctx, p.x + p.w - 5, p.y + 2, 3, 1, '#FFF5B0'); A.rect(ctx, p.x + p.w - 4, p.y + 1, 1, 3, '#FFF5B0'); }
      if (sc !== 1) ctx.restore();
    });
    // corner brackets around what you can use
    if (near && live()) {
      var hx, hy, hw, hh;
      if (near.type === 'plot') { hx = near.p.x - 2; hy = near.p.y - 2; hw = near.p.w + 4; hh = near.p.h + 4; }
      else if (near.type === 'animal') { hx = near.a.x - 11; hy = near.a.y - 17; hw = 22; hh = 20; }
      else if (near.type === 'npc') { hx = near.n.x - 10; hy = near.n.y - 26; hw = 20; hh = 28; }
      else if (near.box) { hx = near.box.x - 2; hy = near.box.y - 2; hw = near.box.w + 4; hh = near.box.h + 4; }
      else { hx = near.x - 10; hy = near.y - 30; hw = 20; hh = 30; }
      var col = '#FFC531', L = 5;
      [[hx, hy, L, 2], [hx, hy, 2, L], [hx + hw - L, hy, L, 2], [hx + hw - 2, hy, 2, L], [hx, hy + hh - 2, L, 2], [hx, hy + hh - L, 2, L], [hx + hw - L, hy + hh - 2, L, 2], [hx + hw - 2, hy + hh - L, 2, L]].forEach(function (r) { A.rect(ctx, r[0], r[1], r[2], r[3], col); });
    }
    // everything that stands up, back to front
    var ents = [];
    A.props.forEach(function (pr) { if (pr.x + 60 > vx && pr.x - 60 < vx + vw && pr.y + 10 > vy && pr.y - 100 < vy + vh) ents.push({ y: pr.y, pr: pr }); });
    herd.forEach(function (a) { ents.push({ y: a.y, a: a }); });
    staff.forEach(function (n) { if (n.x + 20 > vx && n.x - 20 < vx + vw && n.y + 10 > vy && n.y - 40 < vy + vh) ents.push({ y: n.y, n: n }); });
    if (A.cafeSeats) A.cafeSeats.forEach(function (s, k) { var g = cafeGuests[k]; if (!(g && g.atCafe) && s.x + 10 > vx && s.x - 10 < vx + vw && s.y > vy && s.y - 20 < vy + vh) ents.push({ y: s.y, chair: s }); });
    shutList.forEach(function (r) { ents.push({ y: r.y + 10, gate: r }); });
    var tkOff = truckGo >= 0 && farm && farm.tk && farm.tk.done && !calm && clock - truckGo < 8 ? Math.pow(clock - truckGo, 2) * 14 : null;
    if (truckHere() || tkOff != null) ents.push({ y: TRUCK.y, truck: tkOff || 0 });
    saplings.forEach(function (q) { if (q.x + 20 > vx && q.x - 20 < vx + vw && q.y + 10 > vy && q.y - 40 < vy + vh) ents.push({ y: q.y, sap: q }); });
    if (live()) ents.push({ y: player.y, me: true });
    if (pet.on && mode === 'play') ents.push({ y: pet.y, pet: true });
    if (mode === 'visit' && visitView) ents.push({ y: A.spawn.y - 10, host: true });
    festDecor(lit).forEach(function (d) { ents.push(d); });
    lifeEnts(ents, vx, vy, vw, vh);
    if (fest === 'christmas') xmasEnts(ents, vx, vy, vw, vh);
    if (LIVE) LIVE.ents(ents, vx, vy, vw, vh);   // other players in this part of town
    ents.sort(function (a, b) { return a.y - b.y; });
    ents.forEach(function (e) {
      if (e.pr) {
        A.drawProp(ctx, e.pr, clock);
        if (lit > .15 && e.pr.kind === 'house') {   // warm light in the windows
          var hx0 = Math.round(e.pr.x - 42), hy0 = Math.round(e.pr.y - 76); ctx.globalAlpha = Math.min(1, lit * 1.2);
          [14, 56].forEach(function (wx) { A.rect(ctx, hx0 + wx, hy0 + 46, 14, 11, '#FFD77A'); A.rect(ctx, hx0 + wx + 6, hy0 + 46, 2, 11, '#7A4E2D'); A.rect(ctx, hx0 + wx, hy0 + 51, 14, 1, '#7A4E2D'); });
          ctx.globalAlpha = 1;
        }
      }
      else if (e.fd) e.fd();
      else if (e.chair) A.drawEmptyChair(ctx, e.chair.x, e.chair.y);
      else if (e.n && e.n.atCafe && e.n.seat != null && A.drawBackSitter) A.drawBackSitter(ctx, e.n.bart || (e.n.bart = A.makeBackSitter(e.n.d.look)), snapPx(e.n.x), snapPx(e.n.y), !calm && !e.n.say && !e.n.chat && (clock + e.n.i * 1.7) % 6 < .9);
      else if (e.n) { if (e.n.sit) A.drawSitter(ctx, e.n.art, snapPx(e.n.x), snapPx(e.n.y), e.n.dir, e.n.f); else A.drawPerson(ctx, e.n.art, snapPx(e.n.x), snapPx(e.n.y), e.n.dir, e.n.f); if (e.n.doing) drawTool(e.n); }
      else if (e.sap) drawSapling(e.sap);
      else if (e.gate) drawGate(e.gate);
      else if (e.truck != null) drawTruck(TRUCK.x + e.truck, TRUCK.y);
      else if (e.pet) A.drawPet(ctx, farm.pet, snapPx(pet.x), snapPx(pet.y), pet.dir, calm ? 0 : pet.f);
      else if (e.host) A.drawPenguin(ctx, A.spawn.x + 24, A.spawn.y - 10, 'down', calm ? 0 : Math.floor(clock * 1.5) % 2, skinOf(visitView.farm).id);   // the farm's owner waits by the door
      else if (e.a) {
        A.drawAnimal(ctx, e.a.k, snapPx(e.a.x), snapPx(e.a.y), e.a.dir, e.a.f, calm ? 0 : clock + e.a.x * .01);
        if (animalReady(e.a.rec)) {
          var bx = Math.round(e.a.x), by = Math.round(e.a.y - 24 - (calm ? 0 : Math.abs(Math.sin(clock * 3)) * 2));
          A.rect(ctx, bx - 5, by, 10, 9, '#FFFFFF'); A.rect(ctx, bx - 1, by + 9, 2, 2, '#FFFFFF');
          A.rect(ctx, bx - 3, by + 2, 6, 5, { chicken: '#F7EBD3', duck: '#CFE7D6', pig: '#7A5230', sheep: '#EDEAE2', cow: '#BFE3FF' }[e.a.k] || '#FFC531');
        }
      } else if (player.sitting && A.drawPenguinSit) {   // on a chess stool
        var at = A.drawPenguinSit(ctx, snapPx(player.x), snapPx(player.y), player.dir, skinOf(farm).id);
        if (skinOf(farm).id === 'farmer') festHat(at.x, at.y, 0, player.dir);
      } else {
        A.drawPenguin(ctx, snapPx(player.x), snapPx(player.y), player.dir, player.moving ? Math.floor(player.anim) % 2 : 0, skinOf(farm).id);
        if (skinOf(farm).id === 'farmer') festHat(snapPx(player.x), snapPx(player.y), player.moving ? Math.floor(player.anim) % 2 : 0, player.dir);
        if (lit > .2) {   // a small lantern in the farmer's flipper
          var lx = snapPx(player.x) + (player.dir === 'left' ? -10 : 5), ly = snapPx(player.y) - 12 + (player.moving && Math.floor(player.anim) % 2 ? 1 : 0);
          A.rect(ctx, lx + 1, ly - 2, 3, 1, '#3B3F46'); A.rect(ctx, lx, ly - 1, 5, 1, '#3B3F46'); A.rect(ctx, lx, ly, 5, 5, '#3B3F46'); A.rect(ctx, lx + 1, ly + 1, 3, 3, '#FFD86B'); A.rect(ctx, lx + 2, ly + 1, 1, 1, '#FFF7D6');
        }
      }
    });
    drawAirLife(vx, vy, vw, vh, lit);
    festFall(vx, vy, vw, vh, lit);
    // labels in screen space, so the text stays sharp
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (sk && sk.a > .002) drawSky(sk, W, Hh, z, ox, oy);
    if (fest === 'christmas') xmasGlow(lit, z, ox, oy, W, Hh);
    var fs = Math.round(12 * dpr);
    ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    function chip(x, y, text, bg, fg, border) {
      ctx.font = '700 ' + fs + 'px "Be Vietnam Pro", system-ui, sans-serif';
      var w = cWidth(ctx, text) + 14 * dpr, hgt = fs + 9 * dpr;
      ctx.fillStyle = bg; roundRect(x - w / 2, y - hgt / 2, w, hgt, 6 * dpr); ctx.fill();
      ctx.lineWidth = 1.5 * dpr; ctx.strokeStyle = border || '#8B5A3C'; ctx.stroke();
      ctx.fillStyle = fg; cText(ctx, text, x, y + .5 * dpr);
      return [w, hgt];
    }
    function sxy(x, y) { return [ox + x * z, oy + y * z]; }
    function areaTag(x, y, ai, lockd, dueN, c) {   // just the name on a wooden board; its level (B1...) and what it still needs are in the level panel
      var name = (lockd ? '{@lock} ' : ai === -2 ? '{@bookC} ' : ai < 0 ? '{@teddy} ' : '') + areaName(ai), F1 = '800 ' + fs + 'px "Be Vietnam Pro", system-ui, sans-serif';
      ctx.font = F1; var w = cWidth(ctx, name) + 16 * dpr, hgt = fs + 11 * dpr, x0 = x - w / 2, top = y - hgt / 2;
      ctx.fillStyle = lockd ? '#8E7E69' : '#9A5F30'; roundRect(x0, top, w, hgt, 5 * dpr); ctx.fill();
      ctx.lineWidth = 2 * dpr; ctx.strokeStyle = lockd ? '#5A4C3C' : '#5E3418'; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(x0 + 4 * dpr, top + 3 * dpr, w - 8 * dpr, 1.5 * dpr);
      var lc = A.levelCol && A.levelCol[String(ai)]; if (lc) { ctx.fillStyle = lc; ctx.fillRect(x0 + 3 * dpr, top + hgt - 5 * dpr, w - 6 * dpr, 3 * dpr); }
      ctx.fillStyle = '#FFF6E2'; cText(ctx, name, x, y + .5 * dpr);
      if (dueN) {   // words due for review here
        var dr = 8 * dpr, dx = x0 + 2 * dpr, dy = top + 1 * dpr;
        ctx.fillStyle = '#E2621B'; ctx.beginPath(); ctx.arc(dx, dy, dr, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 1.5 * dpr; ctx.strokeStyle = '#fff'; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '800 ' + Math.round(fs * .78) + 'px "Be Vietnam Pro", system-ui, sans-serif'; ctx.fillText(dueN > 99 ? '99' : String(dueN), dx, dy + .5 * dpr);
      }
      return [w, hgt];
    }
    function onScreen(n) { var fp = sxy(n.x, n.y), hp = sxy(n.x, n.y - 26); return fp[0] > 6 * dpr && fp[0] < W - 6 * dpr && fp[1] > 4 * dpr && hp[1] < Hh - 4 * dpr; }
    function bubble(x, y, say, who) {
      var narrow = W / dpr < 500, f1 = Math.round((narrow ? 11.5 : 13) * dpr), f2 = Math.round((narrow ? 10.5 : 11.5) * dpr), pad = (narrow ? 6 : 8) * dpr, maxW = Math.min(W - 16 * dpr, (narrow ? 210 : 260) * dpr);
      function wrap(text, font) {
        ctx.font = font; var words = text.split(' '), lines = [], ln = '';
        words.forEach(function (w) { var tr = ln ? ln + ' ' + w : w; if (ctx.measureText(tr).width > maxW - pad * 2 && ln) { lines.push(ln); ln = w; } else ln = tr; });
        if (ln) lines.push(ln); return lines;
      }
      var fWho = '800 ' + f2 + 'px "Be Vietnam Pro", system-ui, sans-serif', fEn = '700 ' + f1 + 'px "Be Vietnam Pro", system-ui, sans-serif', fVi = '500 ' + f2 + 'px "Be Vietnam Pro", system-ui, sans-serif';
      var en = wrap(say.en, fEn), vi = lang === 'en' ? [] : wrap(say.vi, fVi), w = 0;
      function one(lines, font) { if (lines.length < 2) return lines; ctx.font = font; var l0 = lines.join(' '); while (l0.length > 3 && ctx.measureText(l0 + '…').width > maxW - pad * 2) l0 = l0.slice(0, -1); return [l0 + '…']; }
      if (narrow) { if (vi.length) { en = one(en, fEn); vi = one(vi, fVi); } else if (en.length > 2) en = [en[0]].concat(one(en.slice(1), fEn)); who = ''; }   // two short lines at most
      ctx.font = fWho; w = Math.max(w, ctx.measureText(who).width);
      ctx.font = fEn; en.forEach(function (l) { w = Math.max(w, ctx.measureText(l).width); });
      ctx.font = fVi; vi.forEach(function (l) { w = Math.max(w, ctx.measureText(l).width); });
      w += pad * 2;
      var lh1 = f1 * 1.3, lh2 = f2 * 1.3, hgt = pad * 2 + (who ? lh2 : 0) + en.length * lh1 + vi.length * lh2;
      // above the speaker if there is room; else beside or under them. Never over the farmer, a door, a name tag or a sign: then it waits.
      var band1 = topBand() + 4 * dpr, cands = [[x - w / 2, y - hgt - 8 * dpr], [x - w - 10 * dpr, y - hgt + 6 * dpr], [x + 10 * dpr, y - hgt + 6 * dpr], [x - w / 2, y + 34 * z]], bx, by, ok = false;
      for (var ci = 0; ci < cands.length && !ok; ci++) {
        bx = Math.max(8 * dpr, Math.min(W - w - 8 * dpr, cands[ci][0])); by = Math.max(band1, Math.min(Hh - hgt - 8 * dpr, cands[ci][1]));
        ok = !tagBoxes.some(function (b) { return bx < b[2] && bx + w > b[0] && by < b[3] && by + hgt > b[1]; });
      }
      if (!ok) return false;
      tagBoxes.push([bx, by, bx + w, by + hgt]);
      var tx = Math.max(bx + 12 * dpr, Math.min(bx + w - 12 * dpr, x)), below = by > y;
      ctx.globalAlpha = Math.min(1, say.t * 2);
      ctx.fillStyle = '#FFFFFF'; roundRect(bx, by, w, hgt, 10 * dpr); ctx.fill();
      ctx.lineWidth = 2 * dpr; ctx.strokeStyle = '#8B5A3C'; ctx.stroke();
      ctx.beginPath();
      if (below) { ctx.moveTo(tx - 6 * dpr, by + 1); ctx.lineTo(tx, by - 8 * dpr); ctx.lineTo(tx + 6 * dpr, by + 1); }
      else { ctx.moveTo(tx - 6 * dpr, by + hgt - 1); ctx.lineTo(tx, by + hgt + 8 * dpr); ctx.lineTo(tx + 6 * dpr, by + hgt - 1); }
      ctx.closePath(); ctx.fill();
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      var ty = by + pad;
      if (who) { ctx.font = fWho; ctx.fillStyle = '#1A7D3D'; ctx.fillText(who, bx + pad, ty); ty += lh2; }
      ctx.font = fEn; ctx.fillStyle = '#1D2B22'; en.forEach(function (l) { ctx.fillText(l, bx + pad, ty); ty += lh1; });
      ctx.font = fVi; ctx.fillStyle = '#6B5440'; vi.forEach(function (l) { ctx.fillText(l, bx + pad, ty); ty += lh2; });
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = 1;
    }
    var c = cur(), fixedBoxes = [];
    A.fields.forEach(function (f) {
      var ai = f.area, lockd = !unlocked(ai, c.farm, c.prog), pos = sxy(f.sign.x, f.sign.y - 28), dueN = mode === 'play' && !lockd ? dueIn(ai).length : 0;
      var cw = areaTag(pos[0], pos[1], ai, lockd, dueN, c); fixedBoxes.push([pos[0] - cw[0] / 2, pos[1] - cw[1] / 2, pos[0] + cw[0] / 2, pos[1] + cw[1] / 2]);
      if (!lockd && z >= 1.6 * dpr) {   // what grows here: the crop pictures (greyed until the player's level allows them)
        var hc = cropsHere(ai), ic2 = 15 * dpr, gp = 2 * dpr, pd = 4 * dpr, sw3 = hc.length * (ic2 + gp) - gp + pd * 2, sh3 = ic2 + pd * 1.5, sx3 = pos[0] - sw3 / 2, sy3 = pos[1] + cw[1] / 2 + 2 * dpr;
        ctx.fillStyle = 'rgba(255,248,236,.95)'; roundRect(sx3, sy3, sw3, sh3, 4 * dpr); ctx.fill(); ctx.lineWidth = 1.5 * dpr; ctx.strokeStyle = '#8B5A3C'; ctx.stroke();
        ctx.imageSmoothingEnabled = true;
        hc.forEach(function (cc, k) { var im = A.icon(cc.id, 'crop'); if (!im) return; ctx.globalAlpha = mode === 'play' && !lvOpen(LV_CROP, cc.id) ? .3 : 1; ctx.drawImage(im, sx3 + pd + k * (ic2 + gp), sy3 + pd * .75, ic2, ic2); });
        ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false;
        fixedBoxes.push([sx3, sy3, sx3 + sw3, sy3 + sh3]);
      }
      if (ai === -2 && gramToday()) {   // today's grammar bonus is not earned yet
        var rx = pos[0] + cw[0] / 2 - 2 * dpr, ry = pos[1] - cw[1] / 2 + 1 * dpr, pr = (calm ? 7 : 7 + Math.sin(clock * 4)) * dpr;
        ctx.fillStyle = '#E0412F'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2 * dpr; ctx.beginPath(); ctx.arc(rx, ry, pr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    });
    if (truckHere()) { var tq = sxy(TRUCK.x, TRUCK.y - 34), tr = truckReady(); chip(tq[0], tq[1], '{@truck} ' + t('aTruck') + (tr ? '  ✓' : ''), 'rgba(255,250,238,.96)', tr ? '#1A7D3D' : '#3B2A1A', tr ? '#1A7D3D' : null); }
    var SP = A.spots;
    [[SP.shop.x + 34, SP.shop.y - 6, t('labelShop')], [SP.barn.x + 42, SP.barn.y - 6, t('labelBarn')], [SP.board.x + 18, SP.board.y - 6, t('labelBoard')],
      [SP.restaurant.x + 42, SP.restaurant.y - 6, t('labelRest')], [SP.stall.x + 22, SP.stall.y - 6, t('labelStall')]].concat(SP.costume ? [[SP.costume.x + 34, SP.costume.y - 6, t('labelCostume')]] : []).concat(SP.market ? [[SP.market.x + 38, SP.market.y - 6, t('labelMarket') + (mode === 'play' && mkNew ? '  {@bell} ' + mkNew : '')]] : []).concat(TOWN.filter(function (k) { return SP[k]; }).map(function (k) { return [SP[k].x + SP[k].w / 2, SP[k].y - 6, townLabel(k)]; })).concat([
      [SP.house.x + 42, SP.house.y - 6, mode === 'visit' && visitView ? visitView.name : t('labelHouse')], [SG.map.x, SG.map.y - 44, '{@map} ' + t('labelMap')]]).forEach(function (l) {
      if (z < 1.6 * dpr) return;   // too small to read on the whole-map view
      var p = sxy(l[0], l[1]); ctx.font = '700 ' + fs + 'px "Be Vietnam Pro", system-ui, sans-serif';
      var lw0 = cWidth(ctx, l[2]) + 14 * dpr, lh0 = fs + 9 * dpr, m0 = 4 * dpr;
      if (p[0] + lw0 / 2 < 0 || p[0] - lw0 / 2 > W || p[1] < -lh0 || p[1] > Hh + lh0) return;
      var px0 = Math.max(lw0 / 2 + m0, Math.min(W - lw0 / 2 - m0, p[0])), py0 = Math.max(lh0 / 2 + m0, p[1]);   // inside the screen: not cut at the edges
      var lbHud = lbHud || hudBoxes();
      if (lbHud.some(function (b) { return px0 - lw0 / 2 < b[2] && px0 + lw0 / 2 > b[0] && py0 - lh0 / 2 < b[3] && py0 + lh0 / 2 > b[1]; })) return;   // never half-hidden under the buttons
      function clash(yy) { return fixedBoxes.some(function (b) { return px0 - lw0 / 2 < b[2] && px0 + lw0 / 2 > b[0] && yy - lh0 / 2 < b[3] && yy + lh0 / 2 > b[1]; }); }
      if (clash(py0)) py0 -= lh0 + 2 * dpr;   // two names in the same place: lift one, or leave it out
      if (clash(py0)) return;
      var lw = chip(px0, py0, l[2], 'rgba(29,43,34,.82)', '#fff', 'rgba(29,43,34,.82)'); fixedBoxes.push([px0 - lw[0] / 2, py0 - lw[1] / 2, px0 + lw[0] / 2, py0 + lw[1] / 2]);
    });
    if (mode === 'play' && farm && !farm.animals.length && z >= 1.2 * dpr) { var pe = sxy(SP.barn.x + SP.barn.w / 2, SP.barn.y + SP.barn.h + 30); chip(pe[0], pe[1], t('penEmpty'), 'rgba(255,250,238,.96)', '#3B2A1A', '#8B5A3C'); }
    if (mode === 'play' && sk && isNight(sk.hr) && z >= 1.2 * dpr) { var sp2 = sxy(SP.shop.x + 34, SP.shop.y + 30); chip(sp2[0], sp2[1], t('signShut'), '#B3392F', '#FFFFFF', '#6E2A22'); }
    // a little sign under every planted plot: the crop's picture, and its English word only for a while after a right answer
    // (the word is the answer to the plot's questions); plots for sale show their price. Hidden while a question is open.
    var wiltd = [];
    if (z >= 1.6 * dpr && !dlg.open) {
      var cf = cur().farm, sfs = Math.round(10 * dpr), nowT = Date.now(), price = mode === 'play' && farm ? plotPrice(farm) : 0;
      ctx.font = '700 ' + sfs + 'px "Be Vietnam Pro", system-ui, sans-serif';
      SPOTS.forEach(function (s) {
        if (s.type !== 'plot') return;
        var pp = sxy(s.p.x + s.p.w / 2, s.p.y + s.p.h);
        if (pp[0] < -60 * dpr || pp[0] > W + 60 * dpr || pp[1] < -30 * dpr || pp[1] > Hh + 10 * dpr) return;
        var cr = cf && cf.crops && cf.crops[s.key];
        if (!cr) {
          if (price && plotState(s).s === 'forsale') { var cp = sxy(s.p.x + s.p.w / 2, s.p.y + s.p.h / 2), tx = t('plotSale', { n: fmtNum(price) }), cw = cWidth(ctx, tx) + 10 * dpr, chh = sfs + 7 * dpr;
            if (cw > s.p.w * z - 4 * dpr) { tx = '{@lock} ' + fmtNum(price); cw = cWidth(ctx, tx) + 10 * dpr; }   // narrow screens: just the number
            ctx.fillStyle = 'rgba(255,243,196,.95)'; roundRect(cp[0] - cw / 2, cp[1] - chh / 2, cw, chh, 4 * dpr); ctx.fill(); ctx.lineWidth = 1.5 * dpr; ctx.strokeStyle = '#B07A00'; ctx.stroke();
            ctx.fillStyle = '#5C3D00'; cText(ctx, tx, cp[0], cp[1] + .5 * dpr); }
          return;
        }
        var psO = plotState(s), pst = psO.s; if (pst === 'wilted' || pst === 'dead') wiltd.push(s);
        var wd = cr.w && WORD[cr.w], shown = wd && mode === 'play' && pst === 'growing' && revealAt[s.key] && nowT - revealAt[s.key] < REVEAL_MS;   // never while it can be asked
        var ic = A.icon(cr.c, 'crop'), is = 13 * dpr, sh = sfs + 6 * dpr;
        var txt = shown ? (wd.en.length > 14 ? wd.en.slice(0, 13) + '…' : wd.en) : pst === 'growing' && psO.left > 0 ? '{@clock} ' + secs(psO.left) : '', sw = (txt ? cWidth(ctx, txt) + 6 * dpr : 0) + is + 8 * dpr;
        ctx.fillStyle = '#E9C58E'; roundRect(pp[0] - sw / 2, pp[1] - sh / 2, sw, sh, 3 * dpr); ctx.fill();
        ctx.lineWidth = 1.5 * dpr; ctx.strokeStyle = '#6B4226'; ctx.stroke();
        if (ic) { ctx.imageSmoothingEnabled = true; ctx.drawImage(ic, pp[0] - sw / 2 + 4 * dpr, pp[1] - is / 2, is, is); ctx.imageSmoothingEnabled = false; }
        if (txt) { ctx.fillStyle = '#3A2210'; cText(ctx, txt, pp[0] + is / 2 + 2 * dpr, pp[1] + .5 * dpr); }
      });
    }
    // 8. a wilted crop glows red with a "!" so it is easy to find, day or night
    if (z >= 1.2 * dpr) {
      if (!wiltd.length) { var cf2 = cur().farm; SPOTS.forEach(function (s) { if (s.type === 'plot' && cf2 && cf2.crops && cf2.crops[s.key] && /^(wilted|dead)$/.test(plotState(s).s)) wiltd.push(s); }); }
      var pulse = calm ? 1 : .75 + .25 * Math.sin(performance.now() / 260);
      wiltd.forEach(function (s) {
        var c = sxy(s.p.x + s.p.w / 2, s.p.y + s.p.h / 2), r = s.p.w * .9 * z;
        var g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], r);
        g.addColorStop(0, 'rgba(255,60,40,' + (.38 * pulse).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,60,40,0)');
        ctx.fillStyle = g; ctx.fillRect(c[0] - r, c[1] - r, r * 2, r * 2);
        var bxy = sxy(s.p.x + s.p.w - 5, s.p.y - 4), br = 8 * dpr, by = bxy[1];
        var isDead = plotState(s).s === 'dead';   // dead: a dark brown badge with a cross; wilted: a red one with "!"
        ctx.beginPath(); ctx.arc(bxy[0], by, br, 0, Math.PI * 2); ctx.fillStyle = isDead ? '#5A3A22' : '#D62828'; ctx.fill(); ctx.lineWidth = 2 * dpr; ctx.strokeStyle = '#fff'; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '900 ' + Math.round(12 * dpr) + 'px "Be Vietnam Pro", system-ui, sans-serif'; ctx.fillText(isDead ? '✕' : '!', bxy[0], by + .5 * dpr);
      });
    }
    // a yellow arrow over where the quest hint points (phones walk there with the joystick)
    // every teacher and staff member wears a name tag with a role badge; what they are saying goes on top
    var tagBoxes = fixedBoxes, hudB = hudBoxes();
    function onHud(x0, y0, x1, y1) { return hudB.some(function (b) { return x0 < b[2] && x1 > b[0] && y0 < b[3] && y1 > b[1]; }); }
    // road signs, readable without tapping: every signpost board shows an icon and a short name; the blue street signs show their name in white.
    // Anything over the farmer is see-through; NPC name tags keep out of their way.
    guideHit = [];
    var pBox = null;
    if (live()) { var pa0 = sxy(player.x - 9, player.y - 28), pb0 = sxy(player.x + 9, player.y + 3); pBox = [pa0[0], pa0[1], pb0[0], pb0[1]]; }
    function overP(x0, y0, x1, y1) { return pBox && x0 < pBox[2] && x1 > pBox[0] && y0 < pBox[3] && y1 > pBox[1]; }
    if (z >= 1.2 * dpr && !dlg.open) {
      var band0 = topBand();
      SG.posts.forEach(function (pst, pi) {
        var base = sxy(pst.x, pst.y - 37);
        if (base[0] < -140 * dpr || base[0] > W + 140 * dpr || base[1] < -20 * dpr || base[1] > Hh + 150 * dpr) return;
        var bs = guideBoards(pi), f1 = Math.round(11.5 * dpr), F1 = '800 ' + f1 + 'px "Be Vietnam Pro", system-ui, sans-serif';
        var narrowS = W / dpr < 500; if (narrowS) { f1 = Math.round(10.5 * dpr); F1 = '800 ' + f1 + 'px "Be Vietnam Pro", system-ui, sans-serif'; }
        var pad = (narrowS ? 5 : 7) * dpr, tip = 8 * dpr, bh = f1 + (narrowS ? 8 : 10) * dpr, gap = 2 * dpr, tot = bs.length * (bh + gap) - gap, top0 = Math.min(Hh - tot - 4 * dpr, Math.max(band0 + 6 * dpr, base[1] - tot));
        ctx.font = F1;
        for (var k = 0; k < bs.length; k++) {
          var b = bs[k], lk = placeLocked(b.pl), up = b.dir === 'up' || b.dir === 'down', y = top0 + k * (bh + gap) + bh / 2;
          var l1 = (up || narrowS ? ARROW[b.dir] + ' ' : '') + (lk ? '{@lock}' : b.pl.ic) + ' ' + mainL(b.pl.sh), w = cWidth(ctx, l1) + pad * 2;
          if (narrowS && w > W * .42) { l1 = ARROW[b.dir] + ' ' + mainL(b.pl.sh); w = cWidth(ctx, l1) + pad * 2; }   // phones: drop the picture before cutting the name
          while (w > W - 16 * dpr - tip * 2 && l1.length > 4 && !/\{@\w*\}?$/.test(l1.slice(0, -2))) { l1 = l1.slice(0, -2) + '…'; w = cWidth(ctx, l1) + pad * 2; }   // never cuts into an icon
          var tl = b.dir === 'left' ? tip : 0, tr = b.dir === 'right' ? tip : 0, want = b.dir === 'left' ? base[0] + 8 * dpr - w : b.dir === 'right' ? base[0] - 8 * dpr : base[0] - w / 2;
          var x0 = Math.max(4 * dpr + tl, Math.min(W - 4 * dpr - tr - w, want));
          if (Math.abs(x0 - want) > 2 * dpr) { tl = tr = 0; x0 = Math.max(4 * dpr, Math.min(W - 4 * dpr - w, want)); if (l1.charAt(0) !== ARROW[b.dir]) { l1 = ARROW[b.dir] + ' ' + l1; w = cWidth(ctx, l1) + pad * 2; x0 = Math.max(4 * dpr, Math.min(W - 4 * dpr - w, want)); } }   // at the screen edge: a plain board with its arrow in the text
          var x1 = x0 + w, top = y - bh / 2;
          if (onHud(x0 - tl, top, x1 + tr, top + bh)) continue;   // never under the buttons or the joystick
          ctx.globalAlpha = overP(x0 - tl, top, x1 + tr, top + bh) ? .3 : 1;
          ctx.beginPath(); ctx.moveTo(x0, top); ctx.lineTo(x1, top); if (tr) ctx.lineTo(x1 + tr, y); ctx.lineTo(x1, top + bh); ctx.lineTo(x0, top + bh); if (tl) ctx.lineTo(x0 - tl, y); ctx.closePath();
          ctx.fillStyle = lk ? '#8E7E69' : '#9A5F30'; ctx.fill(); ctx.lineWidth = 2 * dpr; ctx.strokeStyle = lk ? '#5A4C3C' : '#5E3418'; ctx.stroke();
          ctx.fillStyle = '#FFF6E2'; cText(ctx, l1, (x0 + x1) / 2, y + .5 * dpr);
          ctx.globalAlpha = 1;
          tagBoxes.push([x0 - tl, top, x1 + tr, top + bh]); guideHit.push([x0 - tl, top, x1 + tr, top + bh, pi]);
        }
      });
      SG.streets.forEach(function (ss) {   // the name sits on the blue plate itself
        var p = sxy(ss.x, ss.y - 21); if (p[0] < -80 * dpr || p[0] > W + 80 * dpr || p[1] < band0 || p[1] > Hh) return;
        ctx.font = '700 ' + fs + 'px "Be Vietnam Pro", system-ui, sans-serif';
        var sw2 = (ctx.measureText(STREETS[ss.st].en).width + 14 * dpr) / 2, sh2 = (fs + 9 * dpr) / 2;
        if (p[0] + sw2 < 0 || p[0] - sw2 > W) return;
        p = [Math.max(sw2 + 4 * dpr, Math.min(W - sw2 - 4 * dpr, p[0])), p[1]];   // a street plate near the edge slides in so its name is never cut
        if (onHud(p[0] - sw2, p[1] - sh2, p[0] + sw2, p[1] + sh2) || tagBoxes.some(function (b) { return p[0] - sw2 < b[2] && p[0] + sw2 > b[0] && p[1] - sh2 < b[3] && p[1] + sh2 > b[1]; })) return;   // a signpost board or a name is there: leave the plate plain
        var on = overP(p[0] - sw2, p[1] - sh2, p[0] + sw2, p[1] + sh2); if (on) ctx.globalAlpha = .3;
        var cw = chip(p[0], p[1], STREETS[ss.st].en, '#2C6BC4', '#FFFFFF', '#FFFFFF'); ctx.globalAlpha = 1;
        tagBoxes.push([p[0] - cw[0] / 2, p[1] - cw[1] / 2, p[0] + cw[0] / 2, p[1] + cw[1] / 2]);
      });
    }
    function npcTag(x, y, name, bg) {   // just the name: green for teachers, brown for the other staff
      ctx.font = '700 ' + fs + 'px "Be Vietnam Pro", system-ui, sans-serif'; var nw = ctx.measureText(name).width;
      var w = nw + 14 * dpr, hgt = fs + 9 * dpr, m = 4 * dpr, up = 0;
      x = Math.max(w / 2 + m, Math.min(W - w / 2 - m, x));   // inside the screen
      function hit(yy) { return tagBoxes.some(function (b) { return x - w / 2 < b[2] && x + w / 2 > b[0] && yy - hgt / 2 - up < b[3] && yy + hgt / 2 > b[1]; }); }
      var tries = 0; while (hit(y) && tries < 2) { y -= hgt + up + 2 * dpr; tries++; }   // nudge up, or leave it out
      if (hit(y)) return;
      tagBoxes.push([x - w / 2, y - hgt / 2 - up, x + w / 2, y + hgt / 2]);
      ctx.fillStyle = bg; roundRect(x - w / 2, y - hgt / 2, w, hgt, 6 * dpr); ctx.fill();
      ctx.lineWidth = 1.5 * dpr; ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.fillText(name, x, y + .5 * dpr);
    }
    if (z >= 1.2 * dpr) {
      if (pBox) {   // keep clear: the farmer and the few steps in front of them, the building doors and the buttons
        tagBoxes.push(pBox);
        var fd = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[player.dir] || [0, 1], fa = sxy(player.x + fd[0] * 44 - 14, player.y + fd[1] * 44 - 24), fb2 = sxy(player.x + fd[0] * 44 + 14, player.y + fd[1] * 44 + 8);
        tagBoxes.push([Math.min(fa[0], pBox[0]), Math.min(fa[1], pBox[1]), Math.max(fb2[0], pBox[2]), Math.max(fb2[1], pBox[3])]);
      }
      hudB.forEach(function (b) { tagBoxes.push(b); });
      DOORS.forEach(function (d) { var a = sxy(d.x, d.y), b = sxy(d.x + d.w, d.y + d.h); tagBoxes.push([a[0], a[1], b[0], b[1]]); });
      var byNear = staff.slice().sort(function (a, b) { return Math.hypot(player.x - a.x, player.y - a.y) - Math.hypot(player.x - b.x, player.y - b.y); });
      // one speech bubble at a time: whoever is talking nearest the farmer
      var talker = byNear.filter(function (n) { return n.say && onScreen(n) && (!live() || Math.hypot(player.x - n.x, player.y - n.y) < 300); })[0];
      if (talker) { var tq0 = sxy(talker.x, talker.y - 27); if (bubble(tq0[0], tq0[1] - 4 * dpr, talker.say, staffName(talker)) === false) talker = null; }
      byNear.forEach(function (n) {
        if (n === talker) return;
        if (live() && Math.hypot(player.x - n.x, player.y - n.y) > 8 * A.T) return;   // more than 8 tiles away: no name
        if (!onScreen(n)) return;
        var p = sxy(n.x, n.y - 27);
        if (soundOn && live() && !staffBuf[staffVoice(n)] && Math.hypot(player.x - n.x, player.y - n.y) < 110) loadStaff(staffVoice(n));
        npcTag(p[0], p[1], staffName(n), n.d.kind === 'teacher' ? 'rgba(26,125,61,.92)' : n.d.kind === 'student' ? 'rgba(47,111,208,.92)' : 'rgba(139,90,60,.92)');
      });
      if (LIVE) LIVE.labels({ ctx: ctx, sxy: sxy, tagBoxes: tagBoxes, W: W, H: Hh, dpr: dpr, fs: fs, band: topBand() + 4 * dpr });   // other players' names and chat bubbles
    }
    ctx.font = '800 ' + Math.round(16 * dpr) + 'px "Be Vietnam Pro", system-ui, sans-serif';
    var band = floats.length ? topBand() + 14 * dpr : 0;
    floats.forEach(function (f) {
      var p = sxy(f.x, f.y), u = f.t / 1.3, yy = Math.max(band, p[1] - u * 28 * dpr);   // never on the top bar or a message
      ctx.globalAlpha = 1 - Math.max(0, u - .6) / .4;
      ctx.lineWidth = 4 * dpr; ctx.strokeStyle = 'rgba(40,25,10,.8)'; ctx.strokeText(f.text, p[0], yy);
      ctx.fillStyle = f.color; ctx.fillText(f.text, p[0], yy);
      ctx.globalAlpha = 1;
    });
    // the on-screen joystick (touch only)
    if (stick && stick.active && !stick.mouse) {
      var jdx = stick.x - stick.sx, jdy = stick.y - stick.sy, jm = Math.hypot(jdx, jdy), jk = jm > 44 ? 44 / jm : 1;
      ctx.globalAlpha = .5; ctx.fillStyle = '#FFF8EC'; ctx.beginPath(); ctx.arc(stick.sx * dpr, stick.sy * dpr, 44 * dpr, 0, 7); ctx.fill();
      ctx.globalAlpha = .9; ctx.fillStyle = '#8B5A3C'; ctx.beginPath(); ctx.arc((stick.sx + jdx * jk) * dpr, (stick.sy + jdy * jk) * dpr, 20 * dpr, 0, 7); ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  /* ---------- input ---------- */
  function screenToWorld(cx, cy) {
    var r = canvas.getBoundingClientRect(), o = camOffset();
    return { x: ((cx - r.left) * dpr - o.x) / zoom, y: ((cy - r.top) * dpr - o.y) / zoom };
  }
  function sameThing(a, b) { return a && b && a.type === b.type && (a.type === 'npc' ? a.n === b.n : a.type === 'animal' ? a.a === b.a : a.type === 'guide' || a.type === 'street' ? a === b : a.type === 'plot' || a.type === 'sign' ? a.key === b.key && a.area === b.area : true); }
  function tapAt(cx, cy, noWalk) {
    var w = screenToWorld(cx, cy);
    if (overview) { setOverview(false); if (!noWalk) walkTo(w.x, w.y); return; }
    if (LIVE && LIVE.tap(cx, cy)) return;   // another player's name: mute or report
    var target = null;
    SPOTS.forEach(function (s) {
      if (s.type === 'truck' && !truckHere()) return;
      if (s.type === 'plot') { var p = s.p; if (w.x >= p.x && w.x <= p.x + p.w && w.y >= p.y && w.y <= p.y + p.h) target = s; }
      else if (s.box) { var b = s.box; if (w.x >= b.x && w.x <= b.x + b.w && w.y >= b.y && w.y <= b.y + b.h) target = s; }
      else if (s.type === 'sign' && Math.abs(w.x - s.x) < 12 && w.y > s.y - 36 && w.y < s.y + 6) target = s;
    });
    herd.forEach(function (a) { if (Math.abs(w.x - a.x) < 11 && w.y > a.y - 18 && w.y < a.y + 3) target = { type: 'animal', a: a, x: a.x, y: a.y }; });
    staff.forEach(function (n) { if (Math.abs(w.x - n.x) < 10 && w.y > n.y - 26 && w.y < n.y + 3) target = { type: 'npc', n: n, x: n.x, y: n.y }; });
    var r0 = canvas.getBoundingClientRect(), px = (cx - r0.left) * dpr, py = (cy - r0.top) * dpr;
    guideHit.forEach(function (b) { if (px >= b[0] && px <= b[2] && py >= b[1] && py <= b[3]) target = SPOTS.filter(function (s) { return s.type === 'guide' && s.i === b[4]; })[0]; });
    if (target && (target.type === 'guide' || target.type === 'street' || target.type === 'mapb')) { act(target); return; }
    if (sameThing(near, target)) { tapUse(near, w); return; }   // already next to it: use it
    if (noWalk && !target) return;                         // phones: tap a plot or a building to walk there, the joystick for the rest
    if (!target) { walkTo(w.x, w.y); return; }
    goUse(target, 0, w);
  }
  /* walk to something and use it; animals can move, so follow them for a few tries */
  function tapUse(it, w) { if (w && it.type === 'chess' && it.box) chessTbl = w.x < it.box.x + it.box.w / 2 ? 1 : 2; try { act(it); } finally { chessTbl = 0; } }   // a tap on a chess table opens THAT table (E and the action button pass no number: both tables)
  function goUse(s, tries, w) {
    tries = tries || 0;
    var mob = s.type === 'animal' ? s.a : s.type === 'npc' ? s.n : null;
    var gx = mob ? mob.x : s.x, gy = mob ? mob.y + 8 : s.y;
    walkTo(gx, gy, function () {
      var n = nearest();
      if (sameThing(n, s)) tapUse(n, w);
      else if (mob && tries < 3) goUse(s, tries + 1, w);
    });
  }
  canvas.addEventListener('pointerdown', function (e) {
    if (!live() || busy()) return;
    try { canvas.setPointerCapture(e.pointerId); } catch (er) {}
    var r = canvas.getBoundingClientRect();
    stick = { id: e.pointerId, sx: e.clientX - r.left, sy: e.clientY - r.top, x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now(), active: false, cx: e.clientX, cy: e.clientY, mouse: e.pointerType === 'mouse', touch: e.pointerType !== 'mouse' && (joyOnly || e.pointerType === 'touch') };
    if (actx && actx.state === 'suspended') actx.resume();
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!stick || stick.id !== e.pointerId) return;
    var r = canvas.getBoundingClientRect(); stick.x = e.clientX - r.left; stick.y = e.clientY - r.top;
    if (!stick.active && !stick.touch && Math.hypot(stick.x - stick.sx, stick.y - stick.sy) > 12) { stick.active = true; player.path = null; player.then = null; if (overview) setOverview(false); }
  });
  canvas.addEventListener('pointerup', function (e) {
    if (!stick || stick.id !== e.pointerId) return;
    var s = stick; stick = null;
    if (!s.active && performance.now() - s.t < 600 && Math.hypot(s.x - s.sx, s.y - s.sy) < 12) tapAt(s.cx, s.cy, s.touch);
  });
  canvas.addEventListener('pointercancel', function () { stick = null; });
  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  game.addEventListener('pointerdown', function () {   // phones only allow sound after a tap
    if (!soundOn) return;
    try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) {}
  });
  /* Safari: pinching or double-tapping the game must not zoom the page (there would be no way back) */
  // anywhere on the page, not only on the map; when the page is already zoomed in, pinching is allowed so it can be zoomed out again
  function zoomedIn() { return !!(window.visualViewport && visualViewport.scale > 1.02); }
  ['gesturestart', 'gesturechange'].forEach(function (ev) { doc.addEventListener(ev, function (e) { if (!zoomedIn()) e.preventDefault(); }, { passive: false }); });
  doc.addEventListener('touchmove', function (e) { if (e.touches && e.touches.length > 1 && !zoomedIn()) e.preventDefault(); }, { passive: false });
  game.addEventListener('dblclick', function (e) { e.preventDefault(); });
  var vv = window.visualViewport, zoomBtn = null;
  function resetZoom() {   // change the page size rules twice so the browser works them out again at 100%; if it still will not, say how to pinch out
    var m = doc.querySelector('meta[name=viewport]'); if (!m) return;
    var base = 'width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover';
    if (doc.activeElement && doc.activeElement.blur) doc.activeElement.blur();   // a typing box keeps iPhone zoomed in
    m.setAttribute('content', 'width=device-width, initial-scale=1.01, minimum-scale=1, maximum-scale=1.01, viewport-fit=cover');
    setTimeout(function () { m.setAttribute('content', base.replace('maximum-scale=1', 'minimum-scale=1, maximum-scale=1')); try { window.scrollTo(0, 0); } catch (e) {} }, 60);
    setTimeout(function () {
      m.setAttribute('content', base); placeZoomBtn();
      if (zoomedIn() && zoomBtn) zoomBtn.querySelector('span').textContent = t('unzoomPinch');
    }, 700);
  }
  function placeZoomBtn() {
    if (!vv) return;
    var zoomed = vv.scale > 1.05;
    if (!zoomBtn) { if (!zoomed) return; zoomBtn = h('button', { type: 'button', 'class': 'unzoom', html: ICON.shrink + '<span>' + t('unzoom') + '</span>', onclick: resetZoom }); doc.body.appendChild(zoomBtn); }
    zoomBtn.hidden = !zoomed; if (!zoomed) return;
    var k = 1 / vv.scale, w = zoomBtn.offsetWidth * k;
    zoomBtn.style.transform = 'translate(' + (vv.offsetLeft + (vv.width - w) / 2) + 'px,' + (vv.offsetTop + 10 * k) + 'px) scale(' + k + ')';
  }
  if (vv) { vv.addEventListener('resize', placeZoomBtn); vv.addEventListener('scroll', placeZoomBtn); }
  window.addEventListener('keydown', function (e) {
    if (!live() || busy()) return;
    var tg = e.target || {}, tag = tg.tagName || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (tg.closest && tg.closest('.site-header')) return;
    var onMap = tg === canvas || tg === doc.body || tg === doc.documentElement;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].indexOf(e.code) >= 0) {
      if (!onMap && /^Arrow/.test(e.code)) return;
      keys[e.code] = true; e.preventDefault(); if (overview) setOverview(false); return;
    }
    if ((e.code === 'KeyE' || ((e.code === 'Space' || e.code === 'Enter') && onMap)) && (onMap || e.code === 'KeyE')) { e.preventDefault(); act(near); return; }
    if (e.code === 'KeyM') setOverview(!overview);
    var dg = /^(Digit|Numpad)([1-9])$/.exec(e.code);
    if (dg && dk() && mode === 'play' && hotSlots.length) { e.preventDefault(); var sl = hotSlots[+dg[2] - 1]; sl.classList.add('hit'); setTimeout(function () { sl.classList.remove('hit'); }, 160); sl.click(); }
  });
  window.addEventListener('keyup', function (e) { keys[e.code] = false; });
  window.addEventListener('blur', function () { resetInput(); });

  /* ---------- heads-up display ---------- */
  var overlay = h('div', { 'class': 'overlay', hidden: true });
  var menuBtn, menuEl, joyHintEl, bagBtn, bagBadge, fullBtn, hudCoinsEl, hudWordsEl, hudStreakEl, clockEl, langBtn, meBtn, mapBtn, reviewBtn, reviewBadge, actBtn, questBtn, visitBar, saveNoteEl, gbtnsEl, joyEl, joyKnob, hudEls = [];
  function setOverview(on) { overview = on; zoomTarget = on ? fitZoom() : baseZoom; if (mapBtn) mapBtn.setAttribute('aria-pressed', String(on)); }
  function gbtn(icon, label, onclick, aria) { return h('button', { type: 'button', 'class': 'gbtn', 'aria-label': aria || null, title: aria || label, onclick: onclick, html: icon + '<span>' + label + '</span>' }); }
  function buildHud() {
    lvStar = h('button', { type: 'button', 'class': 'lvstar', onclick: function () { if (mode === 'play') openLevel(); }, html: STAR_SVG + '<b>1</b>' });
    meBtn = h('button', { type: 'button', 'class': 'pinfo', onclick: function () { if (mode === 'play') openLevel(); } });
    perkBtn = h('button', { type: 'button', 'class': 'perk-b', onclick: function () { if (mode === 'play') openPerk(); } }); perkBtn.hidden = true;
    clockEl = h('span', { 'class': 'pill clock', role: 'img', html: ICON.sun }); lastSky = '';
    hudCoinsEl = h('span', { 'class': 'pill', 'data-tip': 'coins', html: ICON.coin + '<b>0</b><span class="visually-hidden"> ' + t('coins') + '</span>' });
    hudWordsEl = h('span', { 'class': 'pill words', 'data-tip': 'words', html: ICON.bookC + '<b>0</b><span class="visually-hidden"> ' + t('words') + '</span>' });
    hudStreakEl = h('span', { 'class': 'pill streak', 'data-tip': 'streak', html: ICON.flame + '<b>0</b><span class="visually-hidden"> ' + t('streak') + '</span>' });
    var setBtn = h('button', { type: 'button', 'class': 'pill set-b', 'aria-label': t('bSet'), 'data-tip': 'set', html: ICON.gear, onclick: function () { openSettings(); } });
    pmeEl = h('div', { 'class': 'pme', 'data-tip': 'lv' }, [lvStar, perkBtn, meBtn]); brkEl = h('i', { 'class': 'brk', 'aria-hidden': 'true' }); setBtnEl = setBtn; clockEl.setAttribute('data-tip', 'clock');
    var tl = h('div', { 'class': 'hud hud-tl' }, [pmeEl, clockEl, setBtn, brkEl, hudCoinsEl, hudWordsEl, hudStreakEl]);
    langBtn = h('button', { type: 'button', 'class': 'pill lang', 'aria-label': t('langAria'), onclick: function () { setLang(lang === 'en' ? 'vi' : 'en'); },
      html: '<span' + (lang === 'vi' ? ' class="on"' : '') + '>VN</span><span' + (lang === 'en' ? ' class="on"' : '') + '>EN</span>' });
    mapBtn = gbtn(ICON.map, t('bMap'), function () { setOverview(!overview); }); mapBtn.setAttribute('aria-pressed', 'false'); mapBtn.classList.add('map-b');
    fullBtn = gbtn(ICON.expand, t('bFull'), function () { setFull(!isFull()); }, t('bFullL')); fullBtn.setAttribute('aria-pressed', 'false'); fullBtn.classList.add('full-b');
    var gramBtn = gramBtnEl = gbtn(ICON.grammar, t('bGram'), function () { if (mode === 'play' && !hbGo('gram')) openGrammar(); }); gramBtn.classList.add('gram-b');
    var tr = h('div', { 'class': 'hud hud-tr' }, [langBtn, fullBtn, gramBtn, gbtn(ICON.report, t('bReport'), openReport, t('bReportL'))]);
    menuBtn = gbtn(ICON.menu, t('bMenu'), function () { toggleMenu(); }); menuBtn.classList.add('menu-b'); menuBtn.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-controls', 'hud-menu'); tr.appendChild(menuBtn);
    function mItem(icon, label, fn) { return h('button', { type: 'button', role: 'menuitem', html: icon + '<span>' + label + '</span>', onclick: function () { toggleMenu(false); fn(); } }); }
    menuEl = h('div', { 'class': 'hud-menu', id: 'hud-menu', role: 'menu', hidden: true }, [
      mItem(ICON.map, t('bMap'), function () { setOverview(!overview); }), mItem(ICON.expand, t('bFull'), function () { setFull(!isFull()); }),
      mItem(ICON.report, t('bReport'), openReport),
      mItem(ICON.menu, t('siteMenu'), function () { var tg = doc.querySelector('.site-header .menu-toggle'); if (tg) tg.click(); }),
      h('button', { type: 'button', role: 'menuitem', 'class': 'm-lang', 'aria-label': t('langAria'), html: '<span' + (lang === 'vi' ? ' class="on"' : '') + '>Tiếng Việt</span><span' + (lang === 'en' ? ' class="on"' : '') + '>English</span>', onclick: function () { setLang(lang === 'en' ? 'vi' : 'en'); } })]);
    joyHintEl = h('div', { 'class': 'joy-hint', role: 'note', hidden: true, text: t('joyHint'), onclick: function () { hideJoyHint(); } });
    reviewBtn = gbtn(ICON.can, t('bReview'), function () {
      if (mode === 'play' && hbGo('review')) return;
      if (!dailyDone()) return startDaily();
      var d = dueAll(); if (d.length) startReview(d.slice(0, 15), 'review'); else toast(t('dailyAgain'));
    }, t('bReviewL'));
    reviewBadge = h('b', { 'class': 'badge' }); reviewBtn.appendChild(reviewBadge);
    actBtn = h('button', { type: 'button', 'class': 'act idle', onclick: function () { act(near); } });
    gbtnsEl = h('div', { 'class': 'gbtns' }, [reviewBtn, bookBtnEl = gbtn(ICON.book, t('bBook'), function () { if (mode === 'play' && hbGo('book')) return; openBook(littleNow() ? -1 : currentArea()); }), boardBtnEl = gbtn(ICON.trophy, t('bBoard'), function () { if (mode === 'play' && hbGo('rank')) return; openBoard('rank'); }), bagBtn = gbtn(ICON.bag, t('bBag'), openBag)]);
    bagBadge = h('b', { 'class': 'badge bagn', hidden: true }); bagBtn.appendChild(bagBadge);
    // phones: "Thêm" opens a small panel with the rest of the buttons
    moreBtnEl = gbtn(ICON.menu, t('moreT'), function (e) { if (e) e.stopPropagation(); toggleMore(); }); moreBtnEl.classList.add('more-b');
    moreBtnEl.setAttribute('aria-expanded', 'false'); moreBtnEl.setAttribute('aria-controls', 'hud-more'); gbtnsEl.appendChild(moreBtnEl);
    moreEl = h('div', { 'class': 'more-pan', id: 'hud-more', role: 'menu', 'aria-label': t('moreT'), hidden: true });
    cmpBtnEl = h('button', { type: 'button', 'class': 'mob-b cmp-b', 'aria-label': t('dirShow'), title: t('dirShow'), html: ICON.compass, onclick: function () { reopenDir(); } });
    fsBtnEl = h('button', { type: 'button', 'class': 'mob-b fs-b', 'aria-label': t('bFullL'), title: t('bFull'), html: ICON.expand, onclick: function () { setFull(!isFull()); } });
    fsBtnEl.hidden = !fsOk || standalone;
    instBtnEl = h('button', { type: 'button', 'class': 'inst-b', hidden: true, 'aria-label': t('instL'), html: ICON.gift + '<span>' + t('instB') + '</span>', onclick: function () { doInstall(); } });
    var ml = h('div', { 'class': 'hud hud-ml' }, [cmpBtnEl, fsBtnEl]);
    var br = h('div', { 'class': 'hud hud-br' }, [gbtnsEl, actBtn]);
    joyKnob = h('i');
    joyEl = h('div', { 'class': 'joy', 'aria-hidden': 'true' }, [joyKnob]);
    joyEl.addEventListener('pointerdown', joyStart); joyEl.addEventListener('pointermove', joyMove);
    joyEl.addEventListener('pointerup', joyEnd); joyEl.addEventListener('pointercancel', joyEnd); joyEl.addEventListener('lostpointercapture', joyEnd);
    questBtn = h('button', { type: 'button', 'class': 'quest', hidden: true, onclick: goQuest });
    dirEn = h('b'); dirVi = h('i', { hidden: true });
    dirBtn = h('button', { type: 'button', 'class': 'dir-tr', hidden: true, text: t('dich'), 'aria-expanded': 'false', onclick: function (e) { e.stopPropagation(); dirShowVi = !dirShowVi; dirVi.hidden = !dirShowVi; dirBtn.textContent = t(dirShowVi ? 'dichHide' : 'dich'); dirBtn.setAttribute('aria-expanded', String(dirShowVi)); dirLeft = Math.max(dirLeft, 8000); canvas.focus({ preventScroll: true }); } });
    dirEl = h('div', { 'class': 'dirc', hidden: true, 'aria-label': t('dirAria'), onclick: function () {
      if (!dk() && !dirEl.classList.contains('open') && dirEn.scrollWidth > dirEn.clientWidth + 1) { dirEl.classList.add('open'); dirLeft = Math.max(dirLeft, 6000); return; }
      dirLeft = 0; slotTick(); canvas.focus({ preventScroll: true }); } }, [h('span', { 'class': 'dir-ic', 'aria-hidden': 'true', text: '{@compass}' }), h('p', { 'class': 'dir-tx' }, [dirEn, dirVi]), dirBtn,
      h('button', { type: 'button', 'class': 'dir-x', 'aria-label': t('dirClose'), html: ICON.close, onclick: function (e) { e.stopPropagation(); dirLeft = 0; slotTick(); canvas.focus({ preventScroll: true }); } })]);
    visitBar = h('div', { 'class': 'visit-bar', hidden: true });
    toastEl = h('div', { 'class': 'toast', role: 'status', 'aria-live': 'polite', hidden: true, onclick: function () { endToast(); } });
    saveNoteEl = h('p', { 'class': 'note-err', role: 'status', hidden: true, text: t('saveErr') });
    buildDesk();
    hudEls = [tl, tr, br, dTR, dBar, ml];
    topbarEl = h('div', { 'class': 'topbar', 'aria-hidden': 'true', hidden: true }); sideEl = h('div', { 'class': 'sidestrip', 'aria-hidden': 'true', hidden: true });
    if (window.ResizeObserver) { var ro1 = new ResizeObserver(layoutBars); ro1.observe(tl); ro1.observe(tr); ro1.observe(dTR); ro1.observe(dBar); }
    [topbarEl, sideEl, tl, tr, br, dTR, dBar, ml, joyEl, questBtn, dirEl, visitBar, toastEl, saveNoteEl, menuEl, moreEl, instBtnEl, joyHintEl, keyHintEl, tipEl, overlay].forEach(function (el) { game.appendChild(el); });
    placeHud(); dkMQ.addEventListener('change', function () { placeHud(); hideTip(); if (lastAct) setAct(lastAct); layoutBars(); });
    tipWire();
    game.addEventListener('pointerdown', function (e) { if (!menuEl.hidden && !menuEl.contains(e.target) && !menuBtn.contains(e.target)) toggleMenu(false); if (!moreEl.hidden && !moreEl.contains(e.target) && !moreBtnEl.contains(e.target)) toggleMore(false); });
    showHud(false);
  }

  /* ---------- computers (1024px and wider): the player card top left, the counters and the gear top right, one hotbar along the bottom ---------- */
  var dkMQ = window.matchMedia('(min-width: 1024px)'), dTR = null, dBar = null, hotSlots = [], keyHintEl = null, keyHintT = 0, tipEl = null, tipOn = null, pmeEl = null, brkEl = null, setBtnEl = null, lastAct = null;
  function dk() { return dkMQ.matches; }
  function pickL(vi, en) { return lang === 'en' ? en : vi; }
  var TIPS = {
    lv: function () { return [pickL('Cấp độ', 'Level'), pickL('Chơi và học để nhận điểm kinh nghiệm (XP). Đầy thanh là lên cấp và mở thêm cây trồng, thú nuôi, đồ mới.', 'Play and learn to earn XP. Fill the bar to level up and unlock new crops, animals and items.')]; },
    clock: function () { return isNight() ? [pickL('Ban đêm', 'Night'), pickL('Shop Hạt Giống đóng cửa đến sáng. Về nhà ngủ để sang ngày mới.', 'The Seed Shop is closed until morning. Sleep at home to start a new day.')] : [pickL('Ban ngày', 'Daytime'), pickL('Các cửa hàng đang mở cửa.', 'The shops are open.')]; },
    coins: function () { return [pickL('Xu', 'Coins'), pickL('Tiền trong nông trại. Bán nông sản, món ăn và làm nhiệm vụ để có xu; dùng xu mua hạt giống, thú nuôi, trang phục.', 'Farm money. Sell crops and dishes and finish quests to earn coins; spend them on seeds, animals and costumes.')]; },
    words: function () { return [pickL('Từ đã học', 'Words learnt'), pickL('Tổng số từ bạn đã học trong nông trại.', 'How many words you have learnt on the farm.')]; },
    streak: function () { return [pickL('Chuỗi ngày', 'Day streak'), pickL('Số ngày liên tiếp bạn làm xong bài Ôn tập hôm nay. Bỏ một ngày là chuỗi về 0.', 'Days in a row you finished Today\u2019s review. Miss a day and it goes back to 0.')]; },
    set: function () { return [pickL('Cài đặt', 'Settings'), pickL('Ngôn ngữ VN/EN, toàn màn hình, âm thanh, hướng dẫn điều khiển và báo cáo.', 'VN/EN language, full screen, sound, controls and the report.')]; },
    quest: function () { return [pickL('Nhiệm vụ', 'Quests'), pickL('Việc cần làm hôm nay. Làm xong để nhận xu.', 'Today\u2019s jobs. Finish them to earn coins.')]; },
    review: function () { return [pickL('Ôn tập', 'Review'), pickL('Ôn các từ đến hạn để nhớ lâu và giữ chuỗi ngày.', 'Practise the words that are due so you remember them and keep your streak.')]; },
    gram: function () { return [pickL('Ngữ pháp', 'Grammar'), pickL('Các bài ngữ pháp của khu bạn đang học.', 'The grammar topics for the area you are learning.')]; },
    book: function () { return [pickL('Sổ từ', 'Word book'), pickL('Xem các từ đã học và từ mới của từng khu.', 'See the words you have learnt and the new ones in each area.')]; },
    shop: function () { return [pickL('Shop Hạt Giống', 'Seed Shop'), pickL('Mua hạt giống bỏ vào túi. Muốn bán nông sản thì đi tới Shop.', 'Buy seeds for your bag. Walk to the shop to sell your crops.')]; },
    market: function () { return [pickL('Chợ Phiên', 'Market'), pickL('Mua và bán nông sản, món ăn với các bạn khác.', 'Buy and sell crops and dishes with other players.')]; },
    post: function () { return [pickL('Bưu điện', 'Post office'), pickL('Thư và quà gửi cho bạn.', 'Letters and gifts sent to you.')]; },
    rank: function () { return [pickL('Bảng xếp hạng', 'Ranking'), pickL('So sánh nông trại của bạn với các bạn khác.', 'Compare your farm with other players.')]; },
    perk: function () { return [pickL('Sức mạnh trang phục', 'Costume perk'), skinPerkText(skinOf(farm))]; },
    bag: function () { return [pickL('Túi đồ', 'Bag'), pickL('Hạt giống, nông sản và món ăn bạn đang có.', 'The seeds, crops and dishes you have.')]; }
  };
  function buildDesk() {
    dTR = h('div', { 'class': 'hud hud-dtr' });
    var SLOT = [
      ['quest', ICON.quest, pickL('Nhiệm vụ', 'Quests'), function () { openQuests(); }],
      ['review', ICON.can, t('bReview'), function () { reviewBtn.click(); }],
      ['gram', ICON.grammar, t('bGram'), function () { openGrammar(); }],
      ['book', ICON.book, t('bBook'), function () { openBook(littleNow() ? -1 : currentArea()); }],
      ['shop', ICON.sprout, 'Shop', function () { var n = nearest(); openShop(!!(n && n.type === 'shop')); }],
      ['market', ICON.basket, pickL('Chợ Phiên', 'Market'), function () { openMarket(); }],
      ['post', ICON.mail, pickL('Bưu điện', 'Post'), function () { openPost(); }],
      ['rank', ICON.trophy, pickL('Xếp hạng', 'Ranking'), function () { openBoard('rank'); }],
      ['bag', ICON.bag, t('bBag'), function () { openBag(); }]
    ];
    hotSlots = SLOT.map(function (s, i) {
      var b = h('button', { type: 'button', 'class': 'hb-slot hb-' + s[0], 'data-tip': s[0], 'data-key': String(i + 1), 'aria-keyshortcuts': String(i + 1), 'aria-label': TIPS[s[0]]()[0] + ' (' + t('tipKey', { n: i + 1 }) + ')',
        html: '<kbd class="hb-key" aria-hidden="true">' + (i + 1) + '</kbd>' + s[1] + '<span class="hb-l">' + s[2] + '</span>',
        onclick: function () { if (mode !== 'play' || busy()) return; hideTip(); if (s[0] !== 'review' && hbGo(s[0])) return; s[3](); } });
      b.appendChild(h('b', { 'class': 'badge', hidden: true }));
      return b;
    });
    dBar = h('div', { 'class': 'hud hud-dbar' }, [h('div', { 'class': 'hotbar', role: 'toolbar', 'aria-label': pickL('Nút nhanh', 'Quick buttons') }, hotSlots)]);
    function kb(k) { return '<kbd>' + k + '</kbd>'; }
    keyHintEl = h('div', { 'class': 'key-hint', role: 'note', hidden: true, onclick: function () { hideKeyHint(); },
      html: '<span>' + kb('\u2191') + kb('\u2193') + kb('\u2190') + kb('\u2192') + ' ' + t('keysOr') + ' ' + kb('W') + kb('A') + kb('S') + kb('D') + ' ' + t('keysWalk') + '</span><i aria-hidden="true">\u00b7</i><span>' + kb('E') + ' ' + t('keysAct') + '</span><i aria-hidden="true">\u00b7</i><span>' + kb('1') + '\u2013' + kb('9') + ' ' + t('keysSlots') + '</span><i aria-hidden="true">\u00b7</i><span>' + kb('M') + ' ' + t('keysMap') + '</span>' });
    tipEl = h('div', { 'class': 'px-tip', role: 'tooltip', id: 'px-tip', hidden: true });
    setInterval(syncBar, 1000);
  }
  function placeHud() {   // the same buttons move between the phone layout and the computer layout
    if (!dTR || !pmeEl) return;
    var tl = hudEls[0], br = hudEls[2];
    if (dk()) {
      [hudCoinsEl, hudWordsEl, hudStreakEl, setBtnEl].forEach(function (el) { dTR.appendChild(el); });
      dBar.appendChild(actBtn);
    } else {
      [pmeEl, hudCoinsEl, hudWordsEl, hudStreakEl, clockEl, setBtnEl].forEach(function (el) { tl.appendChild(el); });
      br.appendChild(actBtn);
      hideKeyHint(true);
    }
    if (LIVE && LIVE.pill && dk()) tl.appendChild(LIVE.pill);   // "12 online" (phones: beside the chat button)
  }
  /* bar buttons work only next to their building (the bag works anywhere); far away they say where to go */
  var bookBtnEl = null, boardBtnEl = null, gramBtnEl = null;
  var HB_AT = { quest: ['quest'], review: ['library'], gram: ['gsign'], book: ['library', 'sign'], shop: ['shop'], market: ['market'], post: ['post'], rank: ['board'] };
  function hbSpots(k) {
    return SPOTS.filter(function (s) { return (HB_AT[k] || []).some(function (w) { return w === 'gsign' ? s.type === 'sign' && s.area === -2 : w === 'sign' ? s.type === 'sign' && s.area !== -2 : s.type === w; }); });
  }
  function hbNear(k) {
    if (!HB_AT[k] || mode !== 'play') return true;
    return hbSpots(k).some(function (s) { return Math.hypot(player.x - s.x, player.y - s.y) < s.r + 24; });
  }
  function hbPlace(s) {
    if (s.type === 'sign') return s.area === -2 ? areaFull(-2) : t('hbSign');
    var L = { quest: 'labelQuest', library: 'labelLibrary', shop: 'labelShop', market: 'labelMarket', post: 'labelPost', board: 'labelBoard' }[s.type];
    return L ? t(L) : s.type;
  }
  function hbGo(k) {   // true when the player is too far away (and has been told where to go)
    if (hbNear(k)) return false;
    var best = null, bd = 1e9;
    hbSpots(k).forEach(function (s) { var d = Math.hypot(player.x - s.x, player.y - s.y); if (d < bd) { bd = d; best = s; } });
    if (!best) return false;
    var dl = null; try { dl = dirLine(best); } catch (e) {}
    sfx('talk'); toast('{@pin} ' + t('hbFar', { place: hbPlace(best) }) + (dl && !dl.here ? ' ' + (lang === 'en' ? dl.en : dl.vi) : ''));
    return true;
  }
  function syncFar() {   // grey out the buttons whose building is not here
    if (mode !== 'play' || !farm) return;
    hotSlots.forEach(function (b) { var k = b.getAttribute('data-tip'); b.classList.toggle('far', !hbNear(k)); });
    [[reviewBtn, 'review'], [bookBtnEl, 'book'], [boardBtnEl, 'rank'], [gramBtnEl, 'gram']].forEach(function (p) { if (p[0]) p[0].classList.toggle('far', !hbNear(p[1])); });
  }
  function syncBar() {
    if (!hotSlots.length || !farm || mode !== 'play') return;
    function badge(k, n, txt) { var b = hotSlots[k].querySelector('.badge'); b.hidden = !n; if (n) b.textContent = txt || (n > 99 ? '99+' : String(n)); }
    badge(1, !reviewBadge.hidden, reviewBadge.textContent);
    hotSlots[1].classList.toggle('dim', reviewBtn.classList.contains('dim'));
    badge(8, bagBadge && !bagBadge.hidden, bagBadge && bagBadge.textContent);
    badge(0, qReady()); badge(6, mailNew());
    if (moreBtnEl) moreBtnEl.classList.toggle('has-dot', !!(qReady() || mailNew()));
  }
  setInterval(syncFar, 300);
  function showKeyHint(force) {   // the first time on a computer: which keys to press (fades after 5 seconds)
    if (!keyHintEl || !dk() || mode !== 'play') return;
    if (!force) { try { if (localStorage.getItem('pollan-keyhint')) return; } catch (e) {} if (busy()) return; }
    try { localStorage.setItem('pollan-keyhint', '1'); } catch (e) {}
    clearTimeout(keyHintT); keyHintEl.classList.remove('out'); keyHintEl.hidden = false;
    keyHintT = setTimeout(function () { hideKeyHint(); }, 5000);
  }
  function hideKeyHint(now) {
    if (!keyHintEl || keyHintEl.hidden) return;
    clearTimeout(keyHintT);
    if (now) { keyHintEl.hidden = true; return; }
    keyHintEl.classList.add('out'); keyHintT = setTimeout(function () { keyHintEl.hidden = true; keyHintEl.classList.remove('out'); }, 650);
  }
  /* pixel tooltips on the computer HUD: what each icon and counter is */
  function tipWire() {
    function find(e) { var el = e.target && e.target.closest ? e.target.closest('[data-tip]') : null; return el && game.contains(el) && TIPS[el.getAttribute('data-tip')] ? el : null; }
    game.addEventListener('pointerover', function (e) { if (e.pointerType !== 'mouse' || !dk()) return; var el = find(e); if (el) showTip(el); else hideTip(); });
    game.addEventListener('pointerout', function (e) { var el = find(e); if (el && !el.contains(e.relatedTarget)) hideTip(); });
    game.addEventListener('focusin', function (e) { if (!dk()) return; var el = find(e); if (el && doc.body.classList.contains('kb')) showTip(el); });
    game.addEventListener('focusout', hideTip);
    game.addEventListener('pointerdown', hideTip);
  }
  function showTip(el) {
    if (!tipEl || busy() || el.offsetParent === null) return;
    var tx = TIPS[el.getAttribute('data-tip')](), key = el.getAttribute('data-key');
    tipEl.textContent = '';
    tipEl.appendChild(h('b', { text: tx[0] })); tipEl.appendChild(h('span', { text: tx[1] }));
    var hk = el.getAttribute('data-tip'), hs = HB_AT[hk] ? hbSpots(hk) : [];
    if (hs.length) tipEl.appendChild(h('span', { 'class': 'tip-at', text: '{@pin} ' + t('hbWhere', { place: hs.map(hbPlace).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(' / ') }) }));
    if (key) tipEl.appendChild(h('kbd', { text: t('tipKey', { n: key }) }));
    tipEl.hidden = false; tipOn = el; el.setAttribute('aria-describedby', 'px-tip');
    var g = game.getBoundingClientRect(), r = el.getBoundingClientRect(), w = tipEl.offsetWidth, ht = tipEl.offsetHeight;
    var x = Math.max(8, Math.min(g.width - w - 8, r.left - g.left + r.width / 2 - w / 2));
    var below = r.top + r.height / 2 < g.top + g.height / 2, y = below ? r.bottom - g.top + 12 : r.top - g.top - ht - 12;
    tipEl.style.left = Math.round(x) + 'px'; tipEl.style.top = Math.round(y) + 'px';
    tipEl.classList.toggle('up', !below);
  }
  function hideTip() { if (!tipEl || tipEl.hidden) return; tipEl.hidden = true; if (tipOn) tipOn.removeAttribute('aria-describedby'); tipOn = null; }
  function toggleMenu(on) {
    if (on == null) on = menuEl.hidden;
    menuEl.hidden = !on; menuBtn.setAttribute('aria-expanded', String(on));
    if (on) { var b = menuEl.querySelector('button:not([hidden])'); if (b) b.focus({ preventScroll: true }); }
  }
  /* the first time on a touch screen: how to move and use things */
  /* ---------- a short guide the first time a student plays (remembered in the farm, so once per student) ---------- */
  var tutOpen = false;
  function tutPics() {
    var pg = document.createElement('canvas'); pg.width = 24; pg.height = 24; A.drawPenguin(pg.getContext('2d'), 12, 20, 'down', 0);
    var c2 = (CROPS[2] || CROPS[0]).id, c4 = (CROPS[4] || CROPS[0]).id;
    return [pg, A.icon(CROPS[0].id, 'seedbag'), A.icon(c2, 'crop'), A.icon(c4, 'crop'), A.icon('chicken', 'animal')];
  }
  function openTutorial() {
    var pics = tutPics(), n = 0, N = 5;
    tutOpen = true;
    function step() {
      openPanel(t('tutT'), t('tutStep', { n: n + 1, t: N }), function (body) {
        var txt = t('tut' + (n + 1));
        body.appendChild(h('div', { 'class': 'tut' }, [
          iconImg(pics[n], 96),
          h('h3', { 'class': 'tut-t', text: t('tut' + (n + 1) + 'T') }),
          h('p', { 'class': 'tut-p', text: txt }),
          n === 0 ? h('p', { 'class': 'tut-p tut-how', text: t(joyOnly ? 'tut1Touch' : 'tut1Keys') }) : null,
          h('div', { 'class': 'tut-dots', 'aria-hidden': 'true' }, pics.map(function (x, i) { return h('i', { 'class': i === n ? 'on' : '' }); })),
          h('div', { 'class': 'tut-btns' }, [
            n > 0 ? h('button', { type: 'button', 'class': 'btn btn-ghost', text: t('tutBack'), onclick: function () { n--; step(); } })
              : h('button', { type: 'button', 'class': 'btn btn-ghost', text: t('tutSkip'), onclick: closePanel }),
            h('button', { type: 'button', 'class': 'btn btn-primary', text: n < N - 1 ? t('tutNext') : t('tutGo'), onclick: function () { if (n < N - 1) { n++; step(); } else closePanel(); } })
          ])
        ]));
        var nb = body.querySelector('.tut-btns .btn-primary'); if (nb) setTimeout(function () { nb.focus(); }, 30);
      });
    }
    step();
  }
  panel.addEventListener('close', function () {
    if (!tutOpen) return;
    tutOpen = false;
    if (farm && !farm.tut) { farm.tut = 1; queueFarm(); }
    showJoyHint();
  });
  function showJoyHint() {
    showKeyHint();
    if (!joyOnly) return;
    try { if (localStorage.getItem('pollan-joyhint')) return; } catch (e) {}
    joyHintEl.hidden = false; setTimeout(hideJoyHint, 9000);
  }
  function hideJoyHint() { if (!joyHintEl || joyHintEl.hidden) return; joyHintEl.hidden = true; try { localStorage.setItem('pollan-joyhint', '1'); } catch (e) {} }
  /* the joystick in the bottom-left corner (phones and tablets only) */
  var joy = null;
  function joyStart(e) {
    if (!live() || busy()) return;
    hideJoyHint();
    e.preventDefault();
    try { joyEl.setPointerCapture(e.pointerId); } catch (er) {}
    var r = joyEl.getBoundingClientRect();
    joy = { id: e.pointerId, cx: r.left + r.width / 2, cy: r.top + r.height / 2, x: 0, y: 0 };
    player.path = null; player.then = null; if (overview) setOverview(false);
    if (actx && actx.state === 'suspended') actx.resume();
    joyMove(e);
  }
  function joyMove(e) {
    if (!joy || e.pointerId !== joy.id) return;
    var R = 40, dx = e.clientX - joy.cx, dy = e.clientY - joy.cy, m = Math.hypot(dx, dy);
    if (m > R) { dx *= R / m; dy *= R / m; }
    joy.x = dx / R; joy.y = dy / R;
    joyKnob.style.transform = 'translate(' + Math.round(dx) + 'px,' + Math.round(dy) + 'px)';
  }
  function joyEnd(e) { if (!joy || (e && e.pointerId !== joy.id)) return; joy = null; joyKnob.style.transform = ''; }
  /* full screen: the browser's own full screen where it exists, and always hide the site header
     (iPhone Safari has no full screen for pages, so there the game just fills the window) */
  function fsEl() { return doc.fullscreenElement || doc.webkitFullscreenElement || null; }
  function isFull() { return doc.body.classList.contains('farm-full'); }
  function quiet(pr) { if (pr && pr.catch) pr.catch(function () {}); }
  /* iPhone Safari has no full screen for pages: only a Home Screen app fills the screen, so explain how once */
  var standalone = !!(navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches));
  var fsOk = !!(doc.fullscreenEnabled || doc.webkitFullscreenEnabled), fsTold = false;
  if (!fsOk) doc.body.classList.add('no-fs');
  /* some phone browsers (Chrome on iPhone) already keep the page clear of the notch but still report the notch gap: then do not add it twice */
  function insetCheck() {
    var long = Math.max(screen.width || 0, screen.height || 0), land = innerWidth > innerHeight;
    doc.body.classList.toggle('inset-off', !!(touchy && land && long && innerWidth < long - 30));
  }
  insetCheck(); window.addEventListener('resize', insetCheck); window.addEventListener('orientationchange', function () { setTimeout(insetCheck, 300); });
  function fsGuide() {
    openPanel(t('fsT'), null, function (body) {
      body.appendChild(h('p', { 'class': 'pn-note', text: t('fsD') }));
      body.appendChild(h('ol', { 'class': 'how' }, t('fsSteps').map(function (x) { return h('li', { text: x }); })));
      body.appendChild(h('p', { 'class': 'pn-note', style: 'margin-top:.8rem', text: t('fsNote') }));
      body.appendChild(h('button', { type: 'button', 'class': 'gbuy', style: 'width:100%;min-height:48px', text: t('fsOk'), onclick: closePanel }));
    });
  }
  function setFullQuiet() { doc.body.classList.add('farm-full'); showFull(); }
  function setFull(on) {
    doc.body.classList.toggle('farm-full', on);
    if (on && !fsOk && !standalone && touchy && !fsTold) { fsTold = true; setTimeout(fsGuide, 50); }
    var de = doc.documentElement;
    try {
      if (on && !fsEl()) { var rq = de.requestFullscreen || de.webkitRequestFullscreen; if (rq) quiet(rq.call(de)); }
      if (!on && fsEl()) { var ex = doc.exitFullscreen || doc.webkitExitFullscreen; if (ex) quiet(ex.call(doc)); }
    } catch (e) {}
    showFull();
  }
  function showFull() {
    var on = isFull();
    fullBtn.innerHTML = (on ? ICON.shrink : ICON.expand) + '<span>' + t(on ? 'bFullOff' : 'bFull') + '</span>';
    fullBtn.setAttribute('aria-label', t(on ? 'bFullOffL' : 'bFullL')); fullBtn.setAttribute('aria-pressed', String(on));
  }
  var wasFs = false;
  function fsChange() { var now = !!fsEl(); if (wasFs && !now && isFull()) { doc.body.classList.remove('farm-full'); showFull(); } wasFs = now; }
  doc.addEventListener('fullscreenchange', fsChange); doc.addEventListener('webkitfullscreenchange', fsChange);
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isFull() && !fsEl() && !busy()) setFull(false); });
  function resetInput() { keys = {}; stick = null; joyEnd(); }
  var topbarEl = null, sideEl = null;
  var dkTop = 0, dkBot = 0;   // computers: how much of the top and bottom of the map the floating panels cover (CSS pixels)
  function layoutBars() {   // how tall the top bar is, and how wide the side strip (computers and tablets), so the map starts below and beside them
    if (!hudEls || !hudEls[0] || !topbarEl) return;
    var on = !hudEls[0].hidden, bh = 0, sw = 0, bb = 0;
    dkTop = dkBot = 0;
    if (on && dk() && dTR) {   // computers: no strips, the map runs under the floating wooden panels
      var g0 = game.getBoundingClientRect(), hb = dBar.querySelector('.hotbar');
      dkTop = Math.max(0, Math.round(Math.max(hudEls[0].getBoundingClientRect().bottom, dTR.getBoundingClientRect().bottom) - g0.top + 8));
      dkBot = hb ? Math.max(0, Math.round(g0.bottom - Math.min(hb.getBoundingClientRect().top, actBtn.hidden ? 1e9 : actBtn.getBoundingClientRect().top) + 8)) : 0;
      game.style.setProperty('--dkbot', dkBot + 'px');
    } else if (on) {   // phones and tablets: the same, the map goes edge to edge
      var g1 = game.getBoundingClientRect(), gb = hudEls[2].querySelector('.gbtns'), land = g1.width > g1.height;
      dkTop = Math.max(0, Math.round(hudEls[0].getBoundingClientRect().bottom - g1.top + 6));
      dkBot = gb && !land ? Math.max(0, Math.round(g1.bottom - gb.getBoundingClientRect().top + 6)) : 0;
    }
    var ob = game.style.getPropertyValue('--barh'), os = game.style.getPropertyValue('--strip');
    if (ob !== bh + 'px') game.style.setProperty('--barh', bh + 'px');
    if (os !== Math.round(sw) + 'px') game.style.setProperty('--strip', Math.round(sw) + 'px');
    if (game.style.getPropertyValue('--botbar') !== bb + 'px') game.style.setProperty('--botbar', bb + 'px');
    topbarEl.hidden = !on; sideEl.hidden = !sw;
    if (typeof placeSlot === 'function') placeSlot();
  }
  function showHud(on) { doc.body.classList.toggle('farm-on', !!on); hudEls.forEach(function (el) { el.hidden = !on; }); setTimeout(layoutBars, 0); joyEl.hidden = !on || !joyOnly; if (!on) { questBtn.hidden = true; if (menuEl) toggleMenu(false); if (joyHintEl) joyHintEl.hidden = true; hideKeyHint(true); hideTip(); } else setTimeout(function () { showKeyHint(); }, 900); }   // joystick on phones and tablets only, never on a computer
  function setAct(d) {
    actBtn.textContent = '';
    if (!dk()) {
      actBtn.classList.add('sq');
      actBtn.insertAdjacentHTML('beforeend', ICON[actIcon(d)] || ICON.pin);
      actBtn.appendChild(h('span', { 'class': 'act-s', text: actShort(d) }));
      actBtn.setAttribute('aria-label', d.label + (d.sub ? ' · ' + String(d.sub).replace(/\{@[a-z]+\}\s*/g, '') : ''));
    } else {
      actBtn.classList.remove('sq'); actBtn.removeAttribute('aria-label');
      actBtn.appendChild(doc.createTextNode(d.label));
      if (d.sub) actBtn.appendChild(h('small', { text: d.sub }));
    }
    actBtn.classList.toggle('idle', !!d.idle);
    lastAct = d;
    actBtn.hidden = (!!d.idle && joyOnly && !hudEls[2].hidden) || (dk() && !!d.hint);   // the joystick already says how to move; on a computer the keys hint shows once instead
  }
  var actKey = '';
  var ACT_IC = { house: 'house', shop: 'sprout', barn: 'cow', board: 'trophy', restaurant: 'pot', stall: 'sandwich', costume: 'shirt', market: 'basket', pets: 'paw', school: 'school', library: 'library', post: 'mail', quest: 'quest', stage: 'music', photo: 'camera', chess: 'star', music: 'music', fish: 'fish', bros: 'coffee', bridge: 'barrier', npc: 'speak', guide: 'sign', street: 'sign', mapb: 'map', animal: 'paw', truck: 'truck', sign: 'book' };
  var ACT_SH = { house: 'bHomeS', board: 'bBoard' };
  function actIcon(d) {
    if (d.label === t('aWater')) return 'drop';
    if (d.label === t('aHarvest')) return 'wheat';
    if (d.label === t('aBuyPlot')) return 'tag';
    if (d.label === t('aSleep')) return 'moon';
    return ACT_IC[d.ty] || (d.ty === 'plot' || d.ty === 'gplot' ? 'sprout' : 'pin');
  }
  function actShort(d) { return ACT_SH[d.ty] && d.label !== t('aSleep') ? t(ACT_SH[d.ty]) : d.label; }
  /* phones: the "Thêm" panel. Grammar and the Market show a lock and why when they are still locked */
  var moreBtnEl = null, moreEl = null, cmpBtnEl = null, fsBtnEl = null, instBtnEl = null;
  function moreItems() {
    return [
      ['gram', ICON.grammar, t('bGram'), function () { if (!hbGo('gram')) openGrammar(); }, function () { return littleNow() ? t('gfLittle') : ''; }],
      ['report', ICON.report, t('bReport'), function () { openReport(); }],
      ['quest', ICON.quest, pickL('Nhiệm vụ', 'Quests'), function () { if (!hbGo('quest')) openQuests(); }, null, function () { return qReady(); }],
      ['shop', ICON.sprout, 'Shop', function () { if (hbGo('shop')) return; var n = nearest(); openShop(!!(n && n.type === 'shop')); }],
      ['market', ICON.basket, pickL('Chợ Phiên', 'Market'), function () { if (featLock('market')) return; if (!hbGo('market')) openMarket(); }, function () { return featOpen('market') ? '' : pickL('Mở ở cấp ', 'Opens at level ') + LV_FEAT.market; }],
      ['post', ICON.mail, pickL('Bưu điện', 'Post'), function () { if (!hbGo('post')) openPost(); }, null, function () { return mailNew(); }]
    ].concat(installEvt ? [['install', ICON.gift, t('instB'), function () { doInstall(); }]] : []);
  }
  function toggleMore(on) {
    if (!moreEl) return;
    if (on == null) on = moreEl.hidden;
    if (on && (mode !== 'play' || busy())) on = false;
    if (on) {
      moreEl.textContent = '';
      moreItems().forEach(function (m) {
        var lock = m[4] ? String(m[4]() || '').replace(/\{@lock\}\s*/g, '') : '', dot = m[5] ? m[5]() : 0;
        var b = h('button', { type: 'button', role: 'menuitem', 'class': 'more-i' + (lock ? ' locked' : '') + (dot ? ' has-dot' : ''), html: m[1], onclick: function () {
          toggleMore(false); if (mode !== 'play' || busy()) return;
          if (lock) { sfx('talk'); toast('{@lock} ' + lock); return; }
          m[3]();
        } });
        b.appendChild(h('span', { 'class': 'more-l' }, [m[2], lock ? h('small', { text: lock }) : null]));
        if (lock) b.insertAdjacentHTML('beforeend', '<i class="more-lk" aria-hidden="true">' + ICON.lock + '</i>');
        moreEl.appendChild(b);
      });
    }
    moreEl.hidden = !on; moreBtnEl.setAttribute('aria-expanded', String(on)); moreBtnEl.classList.toggle('on', on);
    hudCache = null;
  }
  /* the compass button: the way to the next job again, or the whole map when there is none */
  function reopenDir() {
    if (mode !== 'play' || busy()) return;
    if (overview) return setOverview(false);
    var d = questTarget ? dirLine(questTarget) : null;
    if (d && !d.here) { questLeft = 0; showDir(questTarget); slotTick(); return; }
    if (questText && questTarget) { questLeft = 6000; slotTick(); return; }
    setOverview(true);
  }
  /* install the game (Chrome on Android and computers) and the one-time Home Screen tip for iPhone */
  var installEvt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); installEvt = e;
    var seen = 0; try { seen = +localStorage.getItem('pollan-inst-seen') || 0; } catch (er) {}
    if (instBtnEl && !standalone && Date.now() - seen > 3 * 864e5) {
      try { localStorage.setItem('pollan-inst-seen', String(Date.now())); } catch (er) {}
      instBtnEl.hidden = false; setTimeout(function () { if (instBtnEl) instBtnEl.hidden = true; }, 15000);
    }
  });
  window.addEventListener('appinstalled', function () { installEvt = null; if (instBtnEl) instBtnEl.hidden = true; });
  function doInstall() {
    if (instBtnEl) instBtnEl.hidden = true;
    if (!installEvt) return;
    var ev = installEvt; installEvt = null;
    try { ev.prompt(); if (ev.userChoice) ev.userChoice.then(function () {}, function () {}); } catch (e) {}
  }
  function iosTipOnce() {
    if (fsOk || standalone || !touchy || dk()) return;
    try { if (localStorage.getItem('pollan-iostip')) return; localStorage.setItem('pollan-iostip', '1'); } catch (e) { return; }
    setTimeout(function () { if (mode === 'play') toast('{@pin} ' + t('iosTip')); }, 4000);
  }
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register('farm-sw.js', { scope: './garden' }).catch(function () {}); });
  }
  var perkBtn = null;
  function updPerk() {
    if (!perkBtn) return;
    var k = farm ? skinOf(farm) : SKINS[0];
    perkBtn.hidden = !k.perk || mode !== 'play';
    if (perkBtn.hidden) return;
    pxText(perkBtn, k.ic); perkBtn.setAttribute('aria-label', t('pkAria', { p: skinPerkText(k) })); perkBtn.removeAttribute('title'); perkBtn.setAttribute('data-tip', 'perk');
  }
  function openPerk() {
    var k = skinOf(farm);
    openPanel(t('pkT'), null, function (body) {
      body.appendChild(h('div', { 'class': 'sk-ask' }, [skinPreview(k), h('div', null, [h('p', { 'class': 'confirm-q', text: t('pkNow', { name: k.en, vi: k.vi }) }),
        h('p', { 'class': 'sk-perk big' }, [h('i', { 'aria-hidden': 'true', text: k.ic }), skinPerkText(k)]),
        k.perk === 'hint' ? h('p', { 'class': 'pn-note', text: t(farm.hd === today() ? 'pkHintUsed' : 'pkHintLeft') }) : null])]));
      body.appendChild(h('p', { 'class': 'pn-note', text: t('pkNote') }));
      body.appendChild(h('div', { 'class': 'confirm-btns' }, [h('button', { type: 'button', 'class': 'gbuy blue', text: '{@shirt} ' + t('skWardT'), onclick: openWardrobe }), h('button', { type: 'button', 'class': 'btn btn-ghost', text: t('close'), onclick: closePanel })]));
    });
  }
  /* costume previews walk round in a circle: down, right, up, left */
  var skinAnim = [];
  function drawSkinPrev(c, ts) {
    var g = c.getContext('2d'), d = calm ? 'down' : ['down', 'right', 'up', 'left'][Math.floor(ts / 1400) % 4];
    g.imageSmoothingEnabled = false; g.clearRect(0, 0, c.width, c.height);
    A.drawPenguin(g, 14, 33, d, calm ? 0 : Math.floor(ts / 260) % 2, c._sk);
  }
  function skinTick(ts) {
    skinAnim = skinAnim.filter(function (c) { return c.isConnected; });
    if (!skinAnim.length) return;
    skinAnim.forEach(function (c) { drawSkinPrev(c, ts); });
    requestAnimationFrame(skinTick);
  }
  function skinPreview(k) {
    var c = h('canvas', { 'class': 'sk-prev', width: '28', height: '36', 'aria-hidden': 'true' });
    c._sk = k.id; drawSkinPrev(c, 0);
    if (!calm) { skinAnim.push(c); if (skinAnim.length === 1) requestAnimationFrame(skinTick); }
    return c;
  }
  function skinCard(k, where) {
    var have = owns(k.id), worn = skinOf(farm).id === k.id, prev = SKINS[k.i - 1], lvLk = !have && mode === 'play' && !lvOpen(LV_SKIN, k.id), lockd = !have && (lvLk || (!!prev && !owns(prev.id))), btn;
    if (worn) btn = h('button', { type: 'button', 'class': 'gbuy sk-on', disabled: true, text: '✓ ' + t('skWearing') });
    else if (have) btn = h('button', { type: 'button', 'class': 'gbuy blue', text: t('skWear'), onclick: function () { wearSkin(k, where); } });
    else if (lvLk) btn = h('button', { type: 'button', 'class': 'gbuy sk-lock', disabled: true, text: t('lvLock', { n: LV_SKIN[k.id] }) });
    else if (lockd) btn = h('button', { type: 'button', 'class': 'gbuy sk-lock', disabled: true, text: '{@lock} ' + t('skFirst', { name: prev.en }) });
    else btn = h('button', { type: 'button', 'class': 'gbuy', text: t('skBuy') + ' · ' + t('xuN', { n: fmtNum(k.price) }), onclick: function () { askBuySkin(k); } });
    return h('li', { 'class': 'sk-card' + (worn ? ' on' : '') + (lockd ? ' locked' : '') }, [
      skinPreview(k),
      h('span', { 'class': 'sk-nm' }, [h('b', { lang: 'en', text: k.en }), speakBtn(k.say || k.en, 'speak sm')]),
      h('span', { 'class': 'sk-vi', text: k.vi }),
      h('span', { 'class': 'sk-perk' }, [h('i', { 'aria-hidden': 'true', text: k.ic || '–' }), skinPerkText(k)]),
      !have && (lockd || lvLk) ? h('span', { 'class': 'sk-price', text: '{@coin} ' + t('xuN', { n: fmtNum(k.price) }) }) : null,
      btn]);
  }
  function openCostume() {
    if (!farm || mode !== 'play') return;
    openPanel(t('labelCostume'), coinSub(), function (body) {
      body.appendChild(h('p', { 'class': 'pn-note', text: t('skNote') }));
      body.appendChild(h('ul', { 'class': 'sk-grid' }, SKINS.map(function (k) { return skinCard(k, 'shop'); })));
    });
  }
  function openWardrobe() {
    if (!farm || mode !== 'play') return;
    openPanel(t('skWardT'), null, function (body) {
      body.appendChild(h('p', { 'class': 'pn-note', text: t('skWardNote') }));
      body.appendChild(h('ul', { 'class': 'sk-grid' }, SKINS.filter(function (k) { return owns(k.id); }).map(function (k) { return skinCard(k, 'ward'); })));
      var sp = spotOf('costume');
      if (sp) body.appendChild(h('button', { type: 'button', 'class': 'gbuy', style: 'width:100%;margin-top:.8rem', text: '{@shirt} ' + t('skGoShop'), onclick: function () { closePanel(); if (overview) setOverview(false); goUse(sp); } }));
    });
  }
  function wearSkin(k, where) {
    if (!owns(k.id)) return;
    if (k.id === 'farmer') delete farm.skin; else farm.skin = k.id;
    queueFarm(); sfx('plant'); updPerk(); toast(t('skWorn', { name: k.en }));
    if (where === 'ward') openWardrobe(); else if (where === 'shop') openCostume(); else closePanel();
    dragonGift();
  }
  function askBuySkin(k) {   // ask first: nothing is paid until the question about the costume's English name is right
    var short = k.price - coins();
    openPanel(t('skBuyT'), coinSub(), function (body) {
      body.appendChild(h('div', { 'class': 'sk-ask' }, [skinPreview(k), h('p', { 'class': 'confirm-q', text: t('skBuyQ', { name: k.en, n: fmtNum(k.price) }) })]));
      if (short > 0) body.appendChild(h('p', { 'class': 'pn-note warn', text: t('skNeed', { n: fmtNum(short) }) }));
      body.appendChild(h('div', { 'class': 'confirm-btns' }, [
        h('button', { type: 'button', 'class': 'gbuy', disabled: short > 0, text: t('skBuy'), onclick: function () { skinQuiz(k); } }),
        h('button', { type: 'button', 'class': 'btn btn-ghost', text: t('cancel'), onclick: openCostume })]));
    });
  }
  function skinQuiz(k) {
    var opts = shuffle([k].concat(shuffle(SKINS.filter(function (x) { return x.id !== k.id; })).slice(0, 3)));
    openPanel(t('skQuizT'), null, function (body) {
      var fb = h('div', { 'aria-live': 'polite' });
      body.appendChild(h('div', { 'class': 'sk-ask' }, [skinPreview(k), h('p', { 'class': 'confirm-q' }, [t('skQuizQ', { name: k.en }), ' ', speakBtn(k.say || k.en)])]));
      var grid = h('div', { 'class': 'sk-opts' }, opts.map(function (o) {
        return h('button', { type: 'button', 'class': 'opt', text: o.vi, onclick: function () {
          var ok = o.id === k.id;
          this.classList.add(ok ? 'right' : 'wrong');
          [].forEach.call(grid.children, function (b) { b.disabled = true; });
          if (!ok) {
            sfx('wrong');
            fb.appendChild(h('p', { 'class': 'feedback no', text: t('skQuizNo', { name: k.en, vi: k.vi }) }));
            fb.appendChild(h('div', { 'class': 'confirm-btns' }, [h('button', { type: 'button', 'class': 'gbuy', text: t('tryAgain'), onclick: function () { skinQuiz(k); } }), h('button', { type: 'button', 'class': 'btn btn-ghost', text: t('cancel'), onclick: openCostume })]));
            return;
          }
          sfx('right'); setTimeout(function () { buySkin(k); }, 500);
        } });
      }));
      body.appendChild(grid); body.appendChild(fb);
    });
    speak(k.say || k.en);
  }
  function buySkin(k) {
    var prev = SKINS[k.i - 1];
    if (!farm || owns(k.id) || (prev && !owns(prev.id)) || !lvOpen(LV_SKIN, k.id)) return openCostume();
    if (coins() < k.price) { sfx('wrong'); toast(t('noCoins')); return openCostume(); }
    farm.skins = (farm.skins || []).concat([k.id]); farm.skin = k.id;
    addCoins(-k.price); queueFarm(); sfx('unlock'); updPerk();
    openPanel(t('skGotT'), coinSub(), function (body) {
      body.appendChild(h('div', { 'class': 'sk-ask' }, [skinPreview(k), h('div', null, [h('p', { 'class': 'confirm-q', text: t('skGot', { name: k.en, vi: k.vi }) }), h('p', { 'class': 'sk-perk big' }, [h('i', { 'aria-hidden': 'true', text: k.ic }), skinPerkText(k)])])]));
      body.appendChild(h('div', { 'class': 'confirm-btns' }, [h('button', { type: 'button', 'class': 'gbuy', text: t('skPlay'), onclick: closePanel }), h('button', { type: 'button', 'class': 'btn btn-ghost', text: t('skBackShop'), onclick: openCostume })]));
    });
    dragonGift();
  }
  function dragonGift() {   // the Golden Dragon's seed: once a day, while it is worn
    if (!farm || mode !== 'play' || !myPerk('xp') || farm.sg === today()) return;
    var ok = CROPS.filter(function (c) { return lvOpen(LV_CROP, c.id); }); if (!ok.length) return;
    var c = ok[Math.floor(Math.random() * ok.length)];
    farm.sg = today(); farm.bag[c.id] = (farm.bag[c.id] || 0) + 1; queueFarm();
    setTimeout(function () { toast(t('pkGift', { crop: cropName(c) })); sfx('coin'); bumpBag(); if (typeof updBag === 'function') updBag(); }, 1200);
  }
  /* ---------- the town's places (pet shop, school, library, post office, quest board, stage, photo spot, fishing, bridge) ---------- */
  function townLabel(k) {   // the name over the building, with a count when something waits there
    var n = mode !== 'play' || !farm ? 0 : k === 'post' ? mailNew() : k === 'quest' ? qReady() : k === 'library' ? dueAll().length : 0;
    return t(TOWN_L[k]) + (n ? '  {@bell} ' + n : '');
  }
  function townAction(k) {
    var a = { pets: 'aPets', school: 'aSchool', library: 'aLibrary', post: 'aPost', quest: 'aQuest', stage: 'aStage', photo: 'aPhoto', chess: 'aChess', music: 'aMusic', fish: 'aFish', bros: 'aBros', bridge: 'aBridge' }[k];
    var sub = { pets: t('subPets'), school: t('subSchool'), stage: t('subStage'), photo: t('subPhoto'), chess: t('subChess'), music: t('subMusic'), fish: featOpen('fish') ? t('subFish') : t('lvLock', { n: LV_FEAT.fish }), bros: '{@lock} ' + t('subBros'), bridge: '{@barrier}' }[k] || '';
    if (k === 'library') { var d = dueAll().length; sub = d ? t('subLibDue', { n: d }) : t('subLibrary'); }
    if (k === 'post') { var m = mailNew(); sub = m ? '{@bell} ' + t('subPostNew', { n: m }) : t('subPost'); }
    if (k === 'quest') { var q = qReady(); sub = q ? '{@bell} ' + t('subQuestDone', { n: q }) : t('subQuest'); }
    return { label: t(a), sub: sub, idle: k === 'bridge' };
  }
  function brosNo() {   // the door stays shut for everyone else; one of the bois tells you in English and Vietnamese
    sfx('talk'); toast(t('brosNo'));
    var ss = cafeSitters().filter(function (m) { return !m.chat; }); if (!ss.length) return;
    var n = ss[Math.floor(Math.random() * ss.length)], l = pickFrom(BROS_NO, n, function (q) { return q[0]; });
    n.say = { en: l[0], vi: l[1], t: 3.2 }; n.greetCd = 30;
  }
  var chessTbl = 0;   // 1 or 2 only while a tap on that table is being used
  function townAct(k) {
    if (k === 'pets') return openPets();
    if (k === 'school') return openSchool();
    if (k === 'library') return openLibrary();
    if (k === 'post') return openPost();
    if (k === 'quest') return openQuests();
    if (k === 'stage') return openStage();
    if (k === 'photo') return openPhoto();
    if (k === 'chess') return CHESS ? CHESS.open(chessTbl) : toast(t('chessSoon'));
    if (k === 'music') return MUSIC ? MUSIC.open() : toast(t('musicSoon'));
    if (k === 'fish') return featLock('fish') || openFishing();
    if (k === 'bridge') { sfx('talk'); return toast('{@barrier} ' + t('bridgeSoon')); }
    if (k === 'bros') return brosNo();
  }

  /* pets: bought once, one walks behind you */
  var pet = { x: 0, y: 0, dir: 'down', f: 0, anim: 0, on: false };
  function petIcon(id, size) { try { return A.petIcon ? A.petIcon(id, size || 48) : null; } catch (e) { return null; } }
  function petPic(id, size) { var c = petIcon(id, size); return c ? iconImg(c, size || 48) : h('span', { 'class': 'pet-emo', 'aria-hidden': 'true', text: '{@paw}' }); }
  function petTick(dt) {   // the pet walks a little behind you and catches up when you run off
    var id = mode === 'play' && farm && farm.pet;
    if (!id || !A.drawPet) { pet.on = false; return; }
    var bx = { down: 0, up: 0, left: 14, right: -14 }[player.dir] || 0, by = { down: -12, up: 14, left: 2, right: 2 }[player.dir] || 0;
    var tx = player.x + bx, ty = player.y + by;
    if (!pet.on || Math.hypot(tx - pet.x, ty - pet.y) > 140) { pet.x = tx; pet.y = ty; pet.on = true; }
    var dx = tx - pet.x, dy = ty - pet.y, d = Math.hypot(dx, dy);
    if (d > 6) {
      var sp = Math.min(d, (d > 40 ? 120 : 70) * dt);
      pet.x += dx / d * sp; pet.y += dy / d * sp;
      pet.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
      pet.anim += dt * 8; pet.f = Math.floor(pet.anim) % 2;
    } else pet.f = 0;
  }
  function openPets() {
    openPanel(t('petT'), coinSub(), function (body) {
      body.appendChild(h('p', { 'class': 'pn-note', text: t('petNote') + ' ' + t('petPerkNote') }));
      var owned = farm.pets || [];
      body.appendChild(h('ul', { 'class': 'sk-grid' }, PETS.map(function (p) {
        var have = owned.indexOf(p.id) >= 0, on = farm.pet === p.id, btn;
        if (on) btn = h('button', { type: 'button', 'class': 'gbuy sk-on', text: t('petHome'), onclick: function () { delete farm.pet; queueFarm(); openPets(); } });
        else if (have) btn = h('button', { type: 'button', 'class': 'gbuy blue', text: t('petWalk'), onclick: function () { farm.pet = p.id; pet.on = false; queueFarm(); sfx('unlock'); openPets(); } });
        else if (!lvOpen(LV_PET, p.id)) btn = h('button', { type: 'button', 'class': 'gbuy sk-lock', disabled: true, text: t('lvLock', { n: LV_PET[p.id] }) });
        else btn = h('button', { type: 'button', 'class': 'gbuy', text: t('petBuy', { n: fmtNum(p.price) }), onclick: function () { askBuyPet(p); } });
        return h('li', { 'class': 'sk-card' + (on ? ' on' : '') + (!have && !lvOpen(LV_PET, p.id) ? ' locked' : '') }, [h('span', { 'class': 'sk-prev pet-prev' }, [petPic(p.id, 56)]),
          h('span', { 'class': 'mk-nm', style: 'justify-content:center' }, [h('b', { 'class': 'sk-nm', lang: 'en', text: p.en }), speakBtn(p.en, 'speak sm')]),
          h('span', { 'class': 'sk-vi', text: p.vi }), h('span', { 'class': 'sk-perk' }, [h('i', { 'aria-hidden': 'true', text: p.ic }), t('pp_' + p.perk)]),
          on ? h('span', { 'class': 'sk-perk', text: '✓ ' + t('petWalking') }) : null, btn]);
      })));
    });
  }
  function askBuyPet(p) {
    var short = p.price - coins();
    openPanel(t('petT'), coinSub(), function (body) {
      body.appendChild(h('div', { 'class': 'sk-ask' }, [petPic(p.id, 56), h('div', null, [h('p', { 'class': 'confirm-q', text: t('petBuyQ', { name: p.en, n: fmtNum(p.price) }) }), h('p', { 'class': 'sk-perk' }, [h('i', { 'aria-hidden': 'true', text: p.ic }), t('pp_' + p.perk)])])]));
      if (short > 0) body.appendChild(h('p', { 'class': 'pn-note warn', text: t('petNeed', { n: fmtNum(short) }) }));
      body.appendChild(h('div', { 'class': 'confirm-btns' }, [h('button', { type: 'button', 'class': 'gbuy', disabled: short > 0, text: t('mkBuy'), onclick: function () { petQuiz(p); } }),
        h('button', { type: 'button', 'class': 'btn btn-ghost', text: t('cancel'), onclick: openPets })]));
    });
  }
  function petQuiz(p) {   // what is the pet called in English? A wrong answer shows the meaning and lets you try again; you pay only after a right one
    var opts = shuffle([p].concat(shuffle(PETS.filter(function (x) { return x !== p; })).slice(0, 3)));
    openPanel(t('mkQuizT'), null, function (body) {
      var fb = h('div', { 'aria-live': 'polite' });
      body.appendChild(h('div', { 'class': 'sk-ask' }, [petPic(p.id, 56), h('p', { 'class': 'confirm-q' }, [t('petQuizQ', { name: p.en }), ' ', speakBtn(p.en)])]));
      var grid = h('div', { 'class': 'sk-opts' }, opts.map(function (o) {
        return h('button', { type: 'button', 'class': 'opt', text: o.vi, onclick: function () {
          if (o !== p) { sfx('wrong'); this.classList.add('wrong'); this.disabled = true; fb.textContent = ''; fb.appendChild(h('p', { 'class': 'feedback no', text: t('mkQuizNo', { name: p.en, vi: p.vi }) })); return; }
          if (!lvOpen(LV_PET, p.id)) return openPets();
          if (coins() < p.price) return askBuyPet(p);
          sfx('right'); addCoins(-p.price); farm.pets = (farm.pets || []).concat([p.id]); farm.pet = p.id; pet.on = false; queueFarm(); refreshHud();
          toast('{@paw} ' + t('petGot', { name: p.en })); addXP(5); closePanel();
        } });
      }));
      body.appendChild(grid); body.appendChild(fb);
    });
    speak(p.en);
  }

  /* library: the word book and today's review in one place */
  function openLibrary() {
    var due = dueAll(), n = ALL.filter(function (w) { return !!st(w); }).length;
    openPanel(t('libT'), null, function (body) {
      body.appendChild(h('p', { 'class': 'pn-note', text: t('libNote') }));
      body.appendChild(h('div', { 'class': 'lib-stats' }, [h('span', null, [h('b', { text: String(n) }), t('libLearned')]), h('span', { 'class': due.length ? 'due' : '' }, [h('b', { text: String(due.length) }), t('libDue')])]));
      body.appendChild(h('button', { type: 'button', 'class': 'gbuy', style: 'width:100%;min-height:50px', disabled: !due.length, text: due.length ? '{@repeat} ' + t('libReview', { n: Math.min(15, due.length) }) : t('libNoDue'),
        onclick: function () { closePanel(); if (!dailyDone()) startDaily(); else startReview(due.slice(0, 15), 'review'); } }));
      body.appendChild(h('button', { type: 'button', 'class': 'gbuy blue', style: 'width:100%;min-height:46px;margin-top:.5rem', text: t('libBook'), onclick: function () { closePanel(); openBook(currentArea()); } }));
      if (spotOf('school')) body.appendChild(h('button', { type: 'button', 'class': 'btn btn-ghost', style: 'width:100%;min-height:44px;margin-top:.5rem', text: t('libGram'), onclick: function () { closePanel(); goUse(spotOf('school')); } }));
    });
  }

  /* post office: market news, quest rewards and teachers' notes */
  function mailNew() { return farm && farm.mail ? farm.mail.filter(function (m) { return m.d > (farm.mailSeen || 0); }).length : 0; }
  function addMail(m) { m.d = m.d || Date.now(); farm.mail = [m].concat(farm.mail || []).slice(0, 30); queueFarm(); }
  function mailTake() {
    if (!sb || !me || !farm || mode !== 'play') return;
    sb.rpc('farm_mail_take', { pid: me.id }).then(function (r) {
      if (r.error || !(r.data || []).length) return;
      r.data.forEach(function (x) { addMail({ vi: x.body, en: x.body, from: x.from_name, k: 'teacher', d: new Date(x.created_at).getTime() || Date.now() }); });
      sfx('unlock'); toast(t('postNewMail')); refreshSoon();
    }, function () {});
  }
  function openPost() {
    var seen = farm.mailSeen || 0, list = farm.mail || [];
    farm.mailSeen = Date.now(); queueFarm();
    openPanel(t('postT'), null, function (body) {
      body.appendChild(h('p', { 'class': 'pn-note', text: t('postNote') }));
      if (!list.length) return body.appendChild(h('p', { 'class': 'pn-note', text: t('postEmpty') }));
      body.appendChild(h('ul', { 'class': 'rows post-list' }, list.map(function (m) {
        var who = m.k === 'teacher' ? t('postFrom', { name: m.from || '' }) : m.k === 'quest' ? t('postQuest') : t('postMarket');
        return h('li', { 'class': 'row post-row' + (m.d > seen ? ' new' : '') + (m.k === 'teacher' ? ' teacher' : '') }, [
          h('span', { 'class': 'mk-mail-ic', 'aria-hidden': 'true', text: m.k === 'teacher' ? '{@mail}' : m.k === 'quest' ? '{@quest}' : '{@basket}' }),
          h('span', { 'class': 'grow' }, [h('b', { 'class': 'post-who', text: who }), h('span', { 'class': 't', text: mainL(m) }),
            h('small', { 'class': 'post-when', text: new Date(m.d).toLocaleDateString(lang === 'en' ? 'en-GB' : 'vi-VN') })])]);
      })));
    });
  }
  function askMail(r) {   // teachers: a short note to one player
    openPanel(t('mailT', { name: r.name }), null, function (body) {
      var ta = h('textarea', { 'class': 'mail-ta', maxlength: '200', rows: '4', placeholder: t('mailPh'), 'aria-label': t('mailPh') });
      var send = h('button', { type: 'button', 'class': 'gbuy', text: t('mailGo'), onclick: function () {
        var v = ta.value.trim(); if (!v) return ta.focus();
        send.disabled = true;
        sb.rpc('farm_mail_send', { pid: r.id, msg: v }).then(function (res) {
          send.disabled = false;
          if (res.error) return toast(t('mailErr'));
          toast(t('mailSent', { name: r.name })); openBoard('rank');
        }, function () { send.disabled = false; toast(t('mailErr')); });
      } });
      body.appendChild(h('div', { 'class': 'ban-ask' }, [rkAvatar(r.name, r.skin), ta]));
      body.appendChild(h('div', { 'class': 'confirm-btns' }, [send, h('button', { type: 'button', 'class': 'btn btn-ghost', text: t('cancel'), onclick: function () { openBoard('rank'); } })]));
      setTimeout(function () { ta.focus(); }, 50);
    });
  }

  /* quests: three small jobs a day, asked by the town's people in English */
  var QPOOL = [
    { k: 'harvest', n: 4, c: 40, en: 'Please harvest {n} crops for the kitchen.', vi: 'Thu hoạch {n} cây cho nhà bếp nhé.' },
    { k: 'water', n: 3, c: 30, en: 'Can you water {n} thirsty plants?', vi: 'Bạn tưới {n} cây đang khát nước nhé?' },
    { k: 'plant', n: 3, c: 30, en: 'Plant {n} seeds today.', vi: 'Hôm nay gieo {n} hạt giống nhé.' },
    { k: 'learn', n: 2, c: 50, en: 'Learn {n} new words.', vi: 'Học {n} từ mới.' },
    { k: 'review', n: 8, c: 50, en: 'Answer {n} review questions correctly.', vi: 'Trả lời đúng {n} câu ôn tập.' },
    { k: 'sell', n: 5, c: 40, en: 'Sell {n} things at a shop.', vi: 'Bán {n} món ở cửa hàng.' },
    { k: 'cook', n: 1, c: 40, en: 'Cook {n} dish in the kitchen.', vi: 'Nấu {n} món ở nhà bếp.', need: function () { return lvOpen(LV_FEAT, 'kitchen'); } },
    { k: 'collect', n: 2, c: 35, en: 'Collect {n} things from your animals.', vi: 'Thu {n} sản phẩm từ các con vật.', need: function () { return farm.animals && farm.animals.length; } },
    { k: 'fish', n: 2, c: 45, en: 'Catch {n} fish at the pond.', vi: 'Câu {n} con cá ở hồ.', need: function () { return !!spotOf('fish') && lvOpen(LV_FEAT, 'fish'); } }];
  var QGIVERS = [['Thầy Duy', 'Mr Duy'], ['Cô Ngà', 'Ms Ngà'], ['Thầy Danh', 'Mr Danh'], ['Cô Duyên', 'Ms Duyên'], ['Thầy Minh', 'Mr Minh']];
  function qToday() {
    var d = today();
    if (!farm.qd || farm.qd.d !== d) {
      var seed = hash(d + (me ? me.id : '')), pool = QPOOL.filter(function (q) { return !q.need || q.need(); }), pick = [];
      while (pick.length < 3 && pool.length) { var i = seed % pool.length; pick.push(pool.splice(i, 1)[0].k); seed = Math.floor(seed / 7) + 13; }
      farm.qd = { d: d, q: pick, c: {}, got: [] };
    }
    return farm.qd;
  }
  function qDef(k) { return QPOOL.filter(function (q) { return q.k === k; })[0]; }
  function qReady() { if (!farm || mode !== 'play') return 0; var qd = qToday(); return qd.q.filter(function (k) { return (qd.c[k] || 0) >= qDef(k).n && qd.got.indexOf(k) < 0; }).length; }
  function qBump(k, n) {
    if (!farm || mode !== 'play') return;
    var qd = qToday(); if (qd.q.indexOf(k) < 0 || qd.got.indexOf(k) >= 0) return;
    var before = qd.c[k] || 0, goal = qDef(k).n; qd.c[k] = Math.min(goal, before + (n || 1)); queueFarm();
    if (before < goal && qd.c[k] >= goal) setTimeout(function () { sfx('unlock'); toast('{@quest} ' + t('qDoneToast')); }, 900);
  }
  function openQuests() {
    var qd = qToday();
    openPanel(t('qT'), coinSub(), function (body) {
      body.appendChild(h('p', { 'class': 'pn-note', text: t('qNote') }));
      body.appendChild(h('ul', { 'class': 'rows q-list' }, qd.q.map(function (k, i) {
        var q = qDef(k), have = qd.c[k] || 0, done = have >= q.n, got = qd.got.indexOf(k) >= 0, en = q.en.split('{n}').join(q.n), vi = q.vi.split('{n}').join(q.n);
        var viEl = h('span', { 'class': 'q-vi', hidden: true, text: vi });
        var tr = h('button', { type: 'button', 'class': 'linkish', text: t('qTrans'), onclick: function () { viEl.hidden = !viEl.hidden; tr.textContent = t(viEl.hidden ? 'qTrans' : 'qHide'); } });
        var btn = got ? h('span', { 'class': 'chipl g', text: t('qGot') }) : h('button', { type: 'button', 'class': 'gbuy', disabled: !done, text: t('qClaim', { c: q.c }), onclick: function () {
          if (qd.got.indexOf(k) >= 0) return;
          qd.got.push(k); addCoins(q.c); addXP(10); sfx('coin');
          addMail({ vi: t('qMail', { q: vi, c: q.c }).replace('coins', 'xu'), en: 'Quest “' + en + '”: +' + q.c + ' coins', k: 'quest' });
          if (lang === 'vi') farm.mail[0].vi = 'Nhiệm vụ “' + vi + '”: +' + q.c + ' xu';
          queueFarm(); refreshHud(); openQuests();
        } });
        return h('li', { 'class': 'row q-row' + (got ? ' dim' : '') }, [
          h('span', { 'class': 'q-who', text: QGIVERS[(hash(qd.d) + i) % QGIVERS.length][lang === 'en' ? 1 : 0] }),
          h('span', { 'class': 'q-en' }, [h('b', { lang: 'en', text: en }), speakBtn(en, 'speak sm')]), viEl, tr,
          h('span', { 'class': 'q-bar' }, [h('i', { style: 'width:' + Math.round(100 * have / q.n) + '%' }), h('span', { text: have + '/' + q.n })]),
          h('span', { 'class': 'q-foot' }, [h('span', { 'class': 's', text: t('qReward', { c: q.c, x: 10 }) }), btn])]);
      })));
      body.appendChild(h('p', { 'class': 'pn-note', text: t('qNew') }));
    });
  }

  /* the stage: the whole school's words this week, and the season's event */
  var WEEK_GOAL = 100;
  function weekStart() { var d = new Date(), wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return dayStr(d); }
  function openStage() {
    var since = weekStart(), mine = Object.keys(prog).filter(function (k) { return prog[k] && prog[k].learned_on >= since; }).length;
    openPanel(t('stT'), null, function (body) {
      var box = h('div', { 'class': 'st-box' }, [h('b', { text: t('stWeek') }), h('p', { text: t('stGoal', { g: WEEK_GOAL }) })]);
      var bar = h('span', { 'class': 'q-bar big' }, [h('i', { style: 'width:0%' }), h('span', { text: t('stLoading') })]);
      box.appendChild(bar); box.appendChild(h('p', { 'class': 'pn-note', text: t('stMine', { n: mine }) }));
      body.appendChild(box);
      var ev = { christmas: 'evXmas', tet: 'evTet', midautumn: 'evMid', halloween: 'evHallo' }[fest] || 'evNone';
      body.appendChild(h('div', { 'class': 'st-box ev' }, [h('b', { text: '{@party} ' + t('stEvent') }), h('p', { text: t(ev) })]));
      if (sb) sb.rpc('farm_week_words').then(function (r) {
        if (r.error || !r.data) { bar.lastChild.textContent = '–'; return; }
        var w = r.data.words || 0; bar.firstChild.style.width = Math.min(100, Math.round(100 * w / WEEK_GOAL)) + '%';
        bar.lastChild.textContent = t('stNow', { w: w, g: WEEK_GOAL, p: r.data.players || 0 });
        if (w >= WEEK_GOAL) box.appendChild(h('p', { 'class': 'feedback ok', text: t('stDone') }));
      }, function () { bar.lastChild.textContent = '–'; });
    });
  }

  /* the photo spot: a picture of you in front of the arch, saved to the device */
  function openPhoto() {
    openPanel(t('phT'), null, function (body) {
      body.appendChild(h('p', { 'class': 'pn-note', text: t('phNote') }));
      body.appendChild(h('button', { type: 'button', 'class': 'gbuy', style: 'width:100%;min-height:52px;font-size:1.05rem', text: t('phShot'), onclick: function () { closePanel(); setTimeout(takePhoto, 350); } }));
    });
  }
  function takePhoto() {
    try {
      var sp = spotOf('photo'), cx = sp ? sp.x : player.x, cy = sp ? sp.y - 34 : player.y - 30, co = camOffset(), p = [co.x + cx * zoom, co.y + cy * zoom], zw = 150 * zoom / dpr, zh = 120 * zoom / dpr;
      var sx = Math.max(0, p[0] - zw / 2 * dpr), sy = Math.max(0, p[1] - zh / 2 * dpr), sw = Math.min(canvas.width - sx, zw * dpr), sh = Math.min(canvas.height - sy, zh * dpr);
      var out = document.createElement('canvas'); out.width = 600; out.height = 560; var g = out.getContext('2d');
      g.fillStyle = '#FFF8EC'; g.fillRect(0, 0, 600, 560); g.fillStyle = '#8B5A3C'; g.fillRect(14, 14, 572, 452);
      g.imageSmoothingEnabled = false; g.drawImage(canvas, sx, sy, sw, sh, 20, 20, 560, 440);
      g.fillStyle = '#3B2A1A'; g.font = '800 30px "Bricolage Grotesque", system-ui, sans-serif'; g.textAlign = 'center';
      g.fillText('Pollan Academy · ' + (me ? me.name : ''), 300, 506);
      g.font = '600 20px "Be Vietnam Pro", system-ui, sans-serif'; g.fillStyle = '#6E452A';
      g.fillText(new Date().toLocaleDateString(lang === 'en' ? 'en-GB' : 'vi-VN') + '  ·  ' + t('labelPhoto'), 300, 538);
      sfx('unlock'); flashScreen();
      out.toBlob(function (blob) {
        if (!blob) return toast(t('phErr'));
        var file = null; try { file = new File([blob], 'pollan-farm.png', { type: 'image/png' }); } catch (e) {}
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: 'Pollan Academy' }).then(function () { toast(t('phSaved')); }, function () {}); return; }
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'pollan-farm-' + today() + '.png'; document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000); toast(t('phSaved'));
      }, 'image/png');
    } catch (e) { toast(t('phErr')); }
  }
  function flashScreen() { if (calm) return; var f = h('div', { 'class': 'photo-flash' }); game.appendChild(f); setTimeout(function () { f.remove(); }, 450); }

  /* fishing: a listening or spelling question, one fish for a right answer */
  var FISH_DAY = 10, FISH_GAP = 20000, fishLast = 0;
  function fishPool() { return ALL.filter(function (w) { return !!st(w) && !w.little && /^[a-z][a-z ]{1,14}$/i.test(w.en); }); }
  function openFishing() {
    var pool = fishPool(); if (pool.length < 4) return toast(t('fiNeed'));
    var fd = farm.fd && farm.fd.d === today() ? farm.fd : (farm.fd = { d: today(), n: 0 });
    if (fd.n >= fishDay()) return toast(t('fiFull', { n: fishDay() }));
    var wait = FISH_GAP - (Date.now() - fishLast); if (wait > 0) return toast(t('fiWait', { t: secs(wait) }));
    var w = pool[Math.floor(Math.random() * pool.length)], listen = Math.random() < .5;
    var opts = listen ? shuffle([w.en].concat(shuffle(pool.filter(function (x) { return x !== w && x.en.toLowerCase() !== w.en.toLowerCase(); })).slice(0, 3).map(function (x) { return x.en; })))
      : shuffle([w.en].concat(misspell(w.en)));
    openPanel(t('fiT'), t('fiLeft', { n: fishDay() - fd.n }), function (body) {
      body.appendChild(h('p', { 'class': 'pn-note', text: t('fiNote', { n: fishDay() }) }));
      body.appendChild(h('p', { 'class': 'confirm-q fi-q' }, listen ? [t('fiListen') + ' ', speakBtn(w.en)] : [t('fiSpell', { vi: w.vi })]));
      var fb = h('div', { 'aria-live': 'polite' });
      var grid = h('div', { 'class': 'sk-opts' }, opts.map(function (o) {
        return h('button', { type: 'button', 'class': 'opt', lang: 'en', text: o, onclick: function () {
          var ok = o === w.en; fishLast = Date.now(); fd.n++;
          [].forEach.call(grid.children, function (b) { b.disabled = true; if (b.textContent === w.en) b.classList.add('right'); });
          if (!ok) this.classList.add('wrong');
          if (ok) {
            var tot = FISH.reduce(function (a, f) { return a + f.w; }, 0), r = Math.random() * tot, fish = FISH[0];
            for (var i = 0; i < FISH.length; i++) { r -= FISH[i].w; if (r < 0) { fish = FISH[i]; break; } }
            farm.goods = farm.goods || {}; farm.goods[fish.id] = (farm.goods[fish.id] || 0) + 1; queueFarm(); bumpBag(); qBump('fish'); addXP(2);
            sfx('harvest'); fb.appendChild(h('div', { 'class': 'sk-ask' }, [iconImg(gIcon(fish.id), 48), h('p', { 'class': 'feedback ok', text: t('fiCaught', { fish: lang === 'en' ? fish.en : fish.vi + ' (' + fish.en + ')' }) })]));
          } else { sfx('wrong'); fb.appendChild(h('p', { 'class': 'feedback no', text: t('fiMiss', { w: w.en }) })); }
          speak(w.en);
          fb.appendChild(h('div', { 'class': 'confirm-btns' }, [fd.n < fishDay() ? h('button', { type: 'button', 'class': 'gbuy', text: t('fiAgain'), onclick: function () { fishLast = 0; openFishing(); } }) : null,
            h('button', { type: 'button', 'class': 'btn btn-ghost', text: t('lvOk'), onclick: closePanel })]));
        } });
      }));
      body.appendChild(grid); body.appendChild(fb);
      if (listen) setTimeout(function () { speak(w.en); }, 300);
    });
  }
  function misspell(word) {   // three wrong spellings that look close to the word
    var out = [], tries = 0, v = 'aeiou';
    while (out.length < 3 && tries++ < 60) {
      var a = word.split(''), i = 1 + Math.floor(Math.random() * Math.max(1, a.length - 1)), m = tries % 3;
      if (m === 0 && a[i] && a[i] !== ' ') a[i] = v.indexOf(a[i]) >= 0 ? v[(v.indexOf(a[i]) + 1 + Math.floor(Math.random() * 4)) % 5] : a[i] + a[i];
      else if (m === 1 && a.length > 3 && a[i] !== ' ') a.splice(i, 1);
      else if (a[i - 1] && a[i] && a[i] !== ' ' && a[i - 1] !== ' ') { var x = a[i]; a[i] = a[i - 1]; a[i - 1] = x; }
      var s2 = a.join('');
      if (s2 !== word && out.indexOf(s2) < 0) out.push(s2);
    }
    while (out.length < 3) out.push(word + 'e'.repeat(out.length + 1));
    return out;
  }

  /* ---------- the Market (Chợ Phiên): one shared shelf on the server; each player lists up to 2 items ---------- */
  var mkBusy = false, mkShelf = null, mkCat = 'all', mkNew = 0, mkTimer = null;
  var MK_UNCOUNT = { wheat: 1, wool: 1, milk: 1, bread: 1, corn: 1, 'sweet corn': 1, chips: 1, 'sunflower seed cookies': 1 };
  function mkDef(k, id) { return k === 'crop' ? cropDef(id) : k === 'dish' ? dishDef(id) : goodDef(id); }
  function mkBase(k, d) { return k === 'crop' ? Math.ceil(d.sell / YIELD) : k === 'dish' ? d.price : d.val; }
  function mkIcon(k, id) { return k === 'good' ? gIcon(id) : A.icon(id, k); }
  function mkBox(k) { if (k === 'good') farm.goods = farm.goods || {}; return k === 'crop' ? farm.basket : k === 'dish' ? farm.dishes : farm.goods; }
  function mkAdd(k, id, n) { var b = mkBox(k); b[id] = Math.max(0, (b[id] || 0) + n); if (!b[id]) delete b[id]; }
  function enPl(en, n) {   // "3 carrots", "2 potatoes", "3 wheat"
    if (n < 2 || MK_UNCOUNT[en] || /s$/.test(en)) return en;
    if (/(x|ch|sh)$/.test(en) || /[^aeiou]o$/.test(en)) return en + 'es';
    if (/[^aeiou]y$/.test(en)) return en.slice(0, -1) + 'ies';
    return en + 's';
  }
  function saveNow() {   // wait until everything on this device is saved, so the server sees the same bag and coins
    return new Promise(function (res) {
      var n = 0;
      (function go() {
        if (!saving && !farmDirty && !statsDirty && !Object.keys(dirty).length) return res(true);
        if (!saving) flush();
        if (++n > 120) return res(false);
        setTimeout(go, 100);
      })();
    });
  }
  function mkCall(fn, args) {   // save first, then ask the server with saving paused, so nothing overwrites its change
    return saveNow().then(function (ok) {
      if (!ok) return { error: { message: 'save' } };
      mkBusy = true;
      return sb.rpc(fn, args).then(function (r) { mkBusy = false; return r; }, function (e) { mkBusy = false; return { error: e || { message: 'net' } }; });
    });
  }
  function mkErrText(e) { var m = (e && e.message) || ''; return /gone/.test(m) ? t('mkGone') : /own/.test(m) ? t('mkOwn') : /coins/.test(m) ? t('noCoins') : /full/.test(m) ? t('mkFull') : /not enough/.test(m) ? t('mkNotEnough') : /price/.test(m) ? t('mkBadPrice') : t('mkErr'); }
  function mkLoad() {
    return sb.rpc('market_shelf').then(function (r) { if (!r.error) mkShelf = (r.data || []).filter(function (l) { return l.mine || !isTestName(l.seller_name); }); return !r.error; }, function () { return false; });
  }
  function mkPoll() {   // the seller's news and the count of new items, while playing
    if (!sb || !me || !farm || mode !== 'play') return;
    mkCollect(); if (A.spots.post) mailTake();
    sb.rpc('market_new_count', { since: farm.mkSeen || null }).then(function (r) { if (!r.error) { mkNew = r.data || 0; refreshSoon(); } }, function () {});
  }
  function mkCollect() {
    if (!sb || !me || !farm || mode !== 'play' || mkBusy) return Promise.resolve();
    return mkCall('market_collect', { pid: me.id }).then(function (r) {
      if (r.error || !(r.data || []).length) return;
      var coinsIn = 0, news = [];
      r.data.forEach(function (x) {
        var d = mkDef(x.kind, x.item), v = { n: x.qty, item: enPl(d.en, x.qty) }, m;
        if (x.status === 'sold') { coinsIn += x.qty * x.price; v.who = x.buyer_name || '?'; v.c = x.qty * x.price; m = both('mkSoldMsg', v); }
        else { mkAdd(x.kind, x.item, x.qty); m = both(x.status === 'expired' ? 'mkExpMsg' : 'mkRemMsg', v); }
        m.d = Date.now(); news.push(m);
      });
      if (coinsIn) { me.pearls = (me.pearls || 0) + coinsIn; statsDirty = true; hudCoins(true); sfx('coin'); }
      news.forEach(function (m) { m.k = 'market'; }); farm.mail = news.slice().reverse().concat(farm.mail || []).slice(0, 30);
      queueFarm(); updBag();
      if (busy()) { news.forEach(function (m) { toast('{@mail} ' + mainL(m)); }); return; }
      openPanel(t('mkMailT'), coinSub(), function (body) {
        body.appendChild(h('ul', { 'class': 'rows' }, news.map(function (m) { return h('li', { 'class': 'row mk-mail' }, [h('span', { 'class': 'mk-mail-ic', 'aria-hidden': 'true', text: '{@mail}' }), h('span', { 'class': 'grow t', text: mainL(m) })]); })));
        body.appendChild(h('div', { 'class': 'confirm-btns' }, [h('button', { type: 'button', 'class': 'gbuy', text: t('lvOk'), onclick: closePanel }), spotOf('market') ? h('button', { type: 'button', 'class': 'btn btn-ghost', text: t('labelMarket'), onclick: function () { closePanel(); goUse(spotOf('market')); } }) : null]));
      });
    });
  }
  function mkLeftText(l) { var ms = new Date(l.expires_at).getTime() - Date.now(); return t('mkLeft', { t: ms >= 3600000 ? t('hr', { n: Math.ceil(ms / 3600000) }) : t('min', { n: Math.max(1, Math.ceil(ms / 60000)) }) }); }
  function openMarket() {
    if (!farm || mode !== 'play') return;
    if (!sb) return toast(t('mkOffline'));
    openPanel(t('labelMarket'), coinSub(), function (body) {
      var top = h('div', { 'class': 'mk-top' }), tabs = h('div', { 'class': 'tabs rk-filters', role: 'tablist' }), list = h('ul', { 'class': 'rows mk-list' });
      body.appendChild(h('p', { 'class': 'pn-note', text: t('mkNote') })); body.appendChild(top); body.appendChild(tabs); body.appendChild(list);
      function draw() {
        var shelf = mkShelf || [], mine = shelf.filter(function (l) { return l.mine; }).length, staffNow = isStaffMe();
        top.textContent = '';
        top.appendChild(h('b', { 'class': 'mk-count', text: t('mkMine', { n: mine }) }));
        top.appendChild(h('button', { type: 'button', 'class': 'gbuy', disabled: mine >= 2 || !mkShelf, text: '{@basket} ' + t('mkSell'), onclick: openMkSell }));
        if (mine >= 2) top.appendChild(h('p', { 'class': 'pn-note mk-full', text: t('mkFull') }));
        tabs.textContent = '';
        [['all', 'mkAll'], ['crop', 'mkCrops'], ['dish', 'mkDishes'], ['good', 'mkGoodsS']].forEach(function (x) {
          tabs.appendChild(h('button', { type: 'button', 'class': 'tab', role: 'tab', 'aria-selected': String(mkCat === x[0]), text: t(x[1]), onclick: function () { mkCat = x[0]; draw(); } }));
        });
        list.textContent = '';
        if (!mkShelf) return list.appendChild(h('li', { 'class': 'pn-note', text: t('mkLoading') }));
        var rows = shelf.filter(function (l) { return mkCat === 'all' || l.kind === mkCat; });
        if (!rows.length) return list.appendChild(h('li', { 'class': 'pn-note', text: t(shelf.length ? 'mkEmptyCat' : 'mkEmpty') }));
        rows.forEach(function (l) {
          var d = mkDef(l.kind, l.item), total = l.qty * l.price, btns = [];
          if (l.mine) btns.push(h('button', { type: 'button', 'class': 'gbuy blue', text: t('mkTake'), onclick: function () { var b = this; sure(b, function () { mkCancel(l, b); }); } }));
          else {
            btns.push(h('button', { type: 'button', 'class': 'gbuy', text: t('mkBuy'), onclick: function () { askMkBuy(l); } }));
            if (staffNow) btns.push(h('button', { type: 'button', 'class': 'gbuy ban sm', text: t('mkStaffTake'), onclick: function () { var b = this; sure(b, function () { mkCancel(l, b); }); } }));
          }
          var seller = l.mine ? h('span', { 'class': 'mk-who me' }, [rkAvatar(l.seller_name, l.seller_skin), h('span', { text: t('mkMineTag') })])
            : h('button', { type: 'button', 'class': 'mk-who', 'aria-label': t('visit') + ': ' + l.seller_name, onclick: function () { visit({ id: l.seller, name: l.seller_name }); } }, [rkAvatar(l.seller_name, l.seller_skin), h('span', { text: l.seller_name })]);
          list.appendChild(h('li', { 'class': 'row mk-row' + (l.mine ? ' me-row' : '') }, [
            h('span', { 'class': 'mk-ic' }, [iconImg(mkIcon(l.kind, l.item), 44), h('b', { 'class': 'mk-qty', text: '×' + l.qty })]),
            h('span', { 'class': 'grow' }, [
              h('span', { 'class': 'mk-nm' }, [h('b', { lang: 'en', text: d.en }), speakBtn(d.en, 'speak sm')]),
              h('span', { 'class': 's', text: d.vi + ' · ' + mkLeftText(l) }),
              seller]),
            h('span', { 'class': 'mk-side' }, [h('span', { 'class': 'mk-price' }, [h('span', { 'class': 'coinic', html: ICON.coin }), fmtNum(total)])].concat(btns))]));
        });
      }
      draw();
      mkCollect().then(mkLoad).then(function (ok) {
        if (!ok) { list.textContent = ''; list.appendChild(h('li', { 'class': 'pn-note', text: t('mkErr') })); return; }
        farm.mkSeen = new Date().toISOString(); mkNew = 0; queueFarm();
        if (list.isConnected) draw();
      });
    });
  }
  function mkCancel(l, btn) {
    btn.disabled = true;
    mkCall('market_cancel', { lid: l.id }).then(function (r) {
      if (r.error) { btn.disabled = false; toast(mkErrText(r.error)); return mkLoad().then(openMarket); }
      if (r.data && r.data.back) { mkAdd(l.kind, l.item, l.qty); queueFarm(); toast(t('mkBack', { n: l.qty, item: enPl(mkDef(l.kind, l.item).en, l.qty) })); }
      else toast(t('mkStaffDone'));
      sfx('plant'); mkShelf = (mkShelf || []).filter(function (x) { return x.id !== l.id; }); openMarket();
    });
  }
  function askMkBuy(l) {
    var d = mkDef(l.kind, l.item), total = l.qty * l.price, short = total - coins();
    openPanel(t('mkBuyT'), coinSub(), function (body) {
      body.appendChild(h('div', { 'class': 'sk-ask' }, [iconImg(mkIcon(l.kind, l.item), 56), h('p', { 'class': 'confirm-q', text: t('mkBuyQ', { n: l.qty, item: enPl(d.en, l.qty), who: l.seller_name, c: fmtNum(total) }) })]));
      if (short > 0) body.appendChild(h('p', { 'class': 'pn-note warn', text: t('mkNeed', { n: fmtNum(short) }) }));
      body.appendChild(h('div', { 'class': 'confirm-btns' }, [
        h('button', { type: 'button', 'class': 'gbuy', disabled: short > 0, text: t('mkBuy'), onclick: function () { if (farm.mq && farm.mq[l.kind + ':' + l.item]) doMkBuy(l); else mkQuiz(l, 0); } }),
        h('button', { type: 'button', 'class': 'btn btn-ghost', text: t('cancel'), onclick: openMarket })]));
    });
  }
  function mkQuiz(l, tries) {   // the first time a kind of item is bought: what is it in English? (a second miss still buys)
    var d = mkDef(l.kind, l.item), pool = l.kind === 'crop' ? CROPS : l.kind === 'dish' ? DISHES : GOODS;
    var opts = shuffle([d].concat(shuffle(pool.filter(function (x) { return x.id !== d.id; })).slice(0, 3)));
    openPanel(t('mkQuizT'), null, function (body) {
      var fb = h('div', { 'aria-live': 'polite' });
      body.appendChild(h('div', { 'class': 'sk-ask' }, [iconImg(mkIcon(l.kind, l.item), 56), h('p', { 'class': 'confirm-q' }, [t('mkQuizQ', { name: d.en }), ' ', speakBtn(d.en)])]));
      var grid = h('div', { 'class': 'sk-opts' }, opts.map(function (o) {
        return h('button', { type: 'button', 'class': 'opt', text: o.vi, onclick: function () {
          var ok = o.id === d.id;
          this.classList.add(ok ? 'right' : 'wrong');
          [].forEach.call(grid.children, function (b) { b.disabled = true; if (b.textContent === d.vi) b.classList.add('right'); });
          if (ok) { sfx('right'); farm.mq = farm.mq || {}; farm.mq[l.kind + ':' + l.item] = 1; setTimeout(function () { doMkBuy(l); }, 500); return; }
          sfx('wrong');
          fb.appendChild(h('p', { 'class': 'feedback no', text: t('mkQuizNo', { name: d.en, vi: d.vi }) }));
          fb.appendChild(h('div', { 'class': 'confirm-btns' }, tries ? [h('button', { type: 'button', 'class': 'gbuy', text: t('mkQuizGo'), onclick: function () { farm.mq = farm.mq || {}; farm.mq[l.kind + ':' + l.item] = 1; doMkBuy(l); } })]
            : [h('button', { type: 'button', 'class': 'gbuy', text: t('mkQuizAgain'), onclick: function () { mkQuiz(l, 1); } }), h('button', { type: 'button', 'class': 'btn btn-ghost', text: t('cancel'), onclick: openMarket })]));
        } });
      }));
      body.appendChild(grid); body.appendChild(fb);
    });
    speak(d.en);
  }
  function doMkBuy(l) {
    var d = mkDef(l.kind, l.item);
    mkCall('market_buy', { lid: l.id, pid: me.id }).then(function (r) {
      if (r.error) { sfx('wrong'); toast(mkErrText(r.error)); return mkLoad().then(openMarket); }
      me.pearls = r.data.pearls; statsDirty = true; mkAdd(l.kind, l.item, l.qty); queueFarm(); hudCoins(true); bumpBag(); sfx('buy');
      toast(t('mkBought', { n: l.qty, item: enPl(d.en, l.qty), c: fmtNum(r.data.total) }));
      mkShelf = (mkShelf || []).filter(function (x) { return x.id !== l.id; }); openMarket();
    });
  }
  function openMkSell() {
    var have = [];
    CROPS.forEach(function (c) { if (farm.basket[c.id] > 0) have.push(['crop', c]); });
    DISHES.forEach(function (c) { if (farm.dishes[c.id] > 0) have.push(['dish', c]); });
    GOODS.forEach(function (c) { if (farm.goods && farm.goods[c.id] > 0) have.push(['good', c]); });
    openPanel(t('mkSellT'), null, function (body) {
      if (!have.length) { body.appendChild(h('p', { 'class': 'pn-note', text: t('mkNothing') })); body.appendChild(h('button', { type: 'button', 'class': 'btn btn-ghost', style: 'width:100%', text: t('mkBackB'), onclick: openMarket })); return; }
      body.appendChild(h('p', { 'class': 'pn-note', text: t('mkPick') }));
      body.appendChild(h('ul', { 'class': 'bag-grid mk-pick' }, have.map(function (x) {
        return h('li', null, [h('button', { type: 'button', 'class': 'bag-it', onclick: function () { mkSellForm(x[0], x[1]); } }, [iconImg(mkIcon(x[0], x[1].id), 44), h('b', { text: '× ' + mkBox(x[0])[x[1].id] }), h('span', { text: x[1].en })])]);
      })));
      body.appendChild(h('button', { type: 'button', 'class': 'btn btn-ghost', style: 'width:100%;margin-top:.6rem', text: t('mkBackB'), onclick: openMarket }));
    });
  }
  function mkSellForm(k, d) {
    var base = mkBase(k, d), max = base * 3, sug = Math.round(base * 1.5), haveN = mkBox(k)[d.id] || 0, qty = Math.min(1, haveN), unit = sug;
    openPanel(t('mkSellT'), null, function (body) {
      body.appendChild(h('div', { 'class': 'sk-ask' }, [iconImg(mkIcon(k, d.id), 56), h('div', null, [h('span', { 'class': 'mk-nm' }, [h('b', { lang: 'en', text: d.en }), speakBtn(d.en, 'speak sm')]), h('span', { 'class': 's', text: d.vi + ' · ' + t('mkHave', { n: haveN }) })])]));
      var qOut = h('b', { 'class': 'mk-val' }), pOut = h('b', { 'class': 'mk-val' }), tot = h('p', { 'class': 'mk-total' });
      var range = h('input', { type: 'range', min: String(base), max: String(max), step: '1', 'aria-label': t('mkPrice') });
      function upd() { qOut.textContent = String(qty); pOut.textContent = t('xuN', { n: unit }); range.value = String(unit); tot.textContent = t('mkTotal', { c: fmtNum(qty * unit) }); }
      function step(label, fn) { return h('button', { type: 'button', 'class': 'mk-step', 'aria-label': label, text: label.charAt(0) === '−' ? '−' : '+', onclick: function () { fn(); upd(); } }); }
      range.addEventListener('input', function () { unit = Math.max(base, Math.min(max, +range.value || base)); upd(); });
      var bump = Math.max(1, Math.round(base / 10));
      body.appendChild(h('div', { 'class': 'mk-field' }, [h('span', { text: t('mkQty') }), h('span', { 'class': 'mk-stepper' }, [step('− ' + t('mkQty'), function () { qty = Math.max(1, qty - 1); }), qOut, step('+ ' + t('mkQty'), function () { qty = Math.min(Math.min(10, haveN), qty + 1); })])]));
      body.appendChild(h('div', { 'class': 'mk-field' }, [h('span', { text: t('mkPrice') }), h('span', { 'class': 'mk-stepper' }, [step('− ' + t('mkPrice'), function () { unit = Math.max(base, unit - bump); }), pOut, step('+ ' + t('mkPrice'), function () { unit = Math.min(max, unit + bump); })])]));
      body.appendChild(range);
      body.appendChild(h('p', { 'class': 'pn-note' }, [t('mkRange', { a: base, b: max }) + ' · ' + t('mkSuggest', { n: sug }) + ' ', h('button', { type: 'button', 'class': 'linkish', text: t('mkUseSug'), onclick: function () { unit = sug; upd(); } })]));
      body.appendChild(tot);
      var post = h('button', { type: 'button', 'class': 'gbuy', text: '{@basket} ' + t('mkPost'), onclick: function () {
        post.disabled = true;
        mkCall('market_list', { pid: me.id, k: k, it: d.id, n: qty, unit: unit }).then(function (r) {
          if (r.error) { post.disabled = false; sfx('wrong'); return toast(mkErrText(r.error)); }
          mkAdd(k, d.id, -qty); queueFarm(); sfx('buy'); toast(t('mkListed', { n: qty, item: enPl(d.en, qty) }));
          mkShelf = null; mkLoad().then(openMarket);
        });
      } });
      body.appendChild(h('div', { 'class': 'confirm-btns' }, [post, h('button', { type: 'button', 'class': 'btn btn-ghost', text: t('cancel'), onclick: openMkSell })]));
      upd();
    });
  }
  function avatar(name) {
    var cols = ['#1A7D3D', '#1F6FB2', '#B4530A', '#8B3FD1', '#C21F5B', '#0E7C7B'];
    return h('span', { 'class': 'av', style: 'background:' + cols[hash(String(name)) % cols.length], text: (String(name).trim()[0] || '?').toUpperCase() });
  }
  function hudCoins(bump) {
    if (!hudCoinsEl) return;
    hudCoinsEl.querySelector('b').textContent = fmtNum(coins());
    if (bump && !calm) { hudCoinsEl.classList.remove('pop'); void hudCoinsEl.offsetWidth; hudCoinsEl.classList.add('pop'); }
  }
  var lastClock = '';
  var lastSky = '';
  var narrow = window.matchMedia('(max-width: 499px)');
  function hudClock() {
    if (!clockEl) return;   // only the sun or the moon: no time or day shown
    var hr = gameHour(), sky = hr >= 19 || hr < 6 ? 'moon' : 'sun';
    if (sky + lang !== lastSky) {
      lastSky = sky + lang; var ic = clockEl.querySelector('svg'); if (ic) ic.outerHTML = ICON[sky]; clockEl.classList.toggle('night', sky === 'moon');
      clockEl.setAttribute('aria-label', lang === 'en' ? (sky === 'moon' ? 'Night' : 'Daytime') : (sky === 'moon' ? 'Ban đêm' : 'Ban ngày'));
    }
  }
  function liveStreak() { if (!me || !me.last_play) return 0; return me.last_play >= addDays(-1) ? (me.streak || 0) : 0; }
  function currentArea() { var a = 0, i; for (i = 0; i < AREAS.length; i++) if (unlocked(i)) a = i; for (i = 0; i <= a; i++) if (learnedIn(i) < AREAS[i].words.length) return i; return a; }
  function refreshHud() {
    updPerk();
    if (!me || mode !== 'play') return;
    meBtn.textContent = ''; meBtn.appendChild(h('span', { 'class': 'nm', text: me.name })); var xb = xpBar(lvInfo(farm ? farm.xp : 0)); xpFill = xb.firstChild; xpText = xb.lastChild; meBtn.appendChild(xb); meBtn.setAttribute('aria-label', me.name); lvEl = lvStar.querySelector('b'); hudLevel(); setTimeout(placeQuest, 0);
    hudCoins(false); hudClock();
    hudWordsEl.querySelector('b').textContent = fmtNum(totalLearned());
    hudStreakEl.querySelector('b').textContent = String(liveStreak());
    var d = dueAll().length, todo = totalLearned() > 0 && !dailyDone();
    reviewBadge.textContent = d > 99 ? '99+' : d ? String(d) : '!'; reviewBadge.hidden = !d && !todo; reviewBtn.classList.toggle('dim', !totalLearned()); reviewBtn.setAttribute('aria-disabled', String(!totalLearned()));
    updBag(); syncBar();
    refreshQuest();
  }

  /* the next thing to do, with a tap to walk there */
  var questTarget = null, questAction = null;
  function refreshQuest() {
    if (mode !== 'play' || !farm) { questBtn.hidden = true; return; }
    var q, tgt = null, actn = null, cropKeys = Object.keys(farm.crops), pst = {};
    cropKeys.forEach(function (k) { var sp = plotOf(k); pst[k] = sp ? plotState(sp) : { s: 'none' }; });
    function firstIn(state) { return cropKeys.filter(function (k) { return pst[k].s === state && !pst[k].lock; })[0]; }
    var dead = firstIn('dead'), wilt = firstIn('wilted'), ripe = firstIn('ripe'), thirsty = firstIn('thirsty'), learned = totalLearned(), testZ = -1, gateZ = -1, quizZ = -1, gq = null;
    var emptyPlot = farm.owned.filter(function (k) { return !farm.crops[k] && unlocked(keyArea(k)) && keyArea(k) !== -2 && (keyArea(k) === -1) === littleNow(); })[0];
    var emptyG = gfOpen() && grCurrent() ? farm.owned.filter(function (k) { return !farm.crops[k] && keyArea(k) === -2; })[0] : null;
    var hasSeeds = Object.keys(farm.bag).length > 0;
    for (var zi = 1; zi < AREAS.length; zi++) if (!unlocked(zi)) { if (canTest(zi)) testZ = zi; else if (canQuiz(zi - 1)) quizZ = zi; else if (learnedIn(zi - 1) >= need(zi - 1) && !gateDone(zi - 1)) gateZ = zi; break; }
    if (!learned && emptyPlot && hasSeeds) { q = t('qFirst'); tgt = plotOf(emptyPlot); }
    else if (wilt) { q = t('qWilt'); tgt = plotOf(wilt); }
    else if (dead) { q = t('qDead'); tgt = plotOf(dead); }
    else if (ripe) { q = t('qHarvest'); tgt = plotOf(ripe); }
    else if (learned && !dailyDone()) { q = t('qDaily', { n: dailyWords().length }); tgt = spotOf('library'); if (!tgt) actn = startDaily; }
    else if (thirsty) { q = t('qWater'); tgt = plotOf(thirsty); }
    else if (learned && emptyG && hasSeeds && gramToday()) { q = t('qGramFarm'); tgt = plotOf(emptyG); }
    else if (gateZ > 0 && emptyG && hasSeeds) { var gz = gateTopics(gateZ - 1); q = t('qGate', { n: zoneCode(gateZ), d: gz.filter(grDone).length, t: gz.length }); tgt = plotOf(emptyG); }
    else if (quizZ > 0) { q = t('qQuiz', { n: zoneCode(quizZ - 1) }); tgt = signOf(quizZ - 1); }
    else if (testZ > 0) { q = t('qTest', { n: zoneCode(testZ) }); tgt = spotOf('school'); }
    else if (farm.animals.some(animalReady)) { q = t('qCollect'); var ra = herd.filter(function (x) { return animalReady(x.rec); })[0]; tgt = ra ? { type: 'animal', a: ra, x: ra.x, y: ra.y + 6 } : spotOf('barn'); }
    else if (dishCount()) { q = t('qStall'); tgt = spotOf('stall'); }
    else if (DISHES.some(canCook)) { q = t('qCook'); tgt = spotOf('restaurant'); }
    else if (truckReady()) { q = t('qTruck', { c: farm.tk.c }); tgt = spotOf('truck'); }
    else if (!isNight() && Object.keys(farm.basket).some(function (k) { return farm.basket[k] > 0; })) { q = t('qSell'); tgt = spotOf('shop'); }
    else if (emptyPlot && hasSeeds) { q = t('qPlant'); tgt = plotOf(emptyPlot); }
    else if (emptyPlot && isNight()) { q = t('qShopNight'); tgt = spotOf('house'); }
    else if (emptyPlot) { q = t('qShop'); tgt = spotOf('shop'); }
    else if (isNight() && (dailyDone() || !learned)) { q = t('qSleep'); tgt = spotOf('house'); }
    else {
      var ca = littleNow() ? -1 : currentArea(), sale = SPOTS.filter(function (s) { return s.type === 'plot' && s.area === ca && farm.owned.indexOf(s.key) < 0; })[0];
      if (sale && coins() >= plotPrice(farm) + 20) { q = t('qBuyPlot'); tgt = sale; }
      else if (!farm.animals.length && coins() >= ANIMALS[0].price) { q = t('qAnimal'); tgt = spotOf('barn'); }
      else q = t('qWait');
    }
    questTarget = tgt || null; questAction = actn;
    var qt = q + (tgt ? ' ' + t('qGo') : actn ? ' ' + t('qStart') : '');
    if (qt !== questText) { questText = qt; questBtn.textContent = qt; questLeft = 6000; if (tgt) showDir(tgt); else { dirTg = null; dirLeft = 0; } }
    if (dirTg && tgt && sameThing(dirTg, tgt)) dirTg = tgt;
    slotTick();
  }
  /* the top bar wraps to two rows on a narrow phone: keep the hint just under it */
  function placeQuest() { placeSlot(); }
  window.addEventListener('resize', function () { if (questBtn && !questBtn.hidden) placeQuest(); });
  function goQuest() {
    questLeft = 0; slotTick();
    if (questAction) return questAction();
    if (!questTarget) return;
    var s = questTarget; if (overview) setOverview(false);
    goUse(s);
    canvas.focus({ preventScroll: true });
  }

  /* ---------- road signs: a signpost at each crossroads, a name on every street, the map board by the house, and directions in English ---------- */
  /* where the buttons, the joystick and the message are, in canvas pixels (labels keep out of them) */
  var hudCache = null, hudAt = 0;
  function hudBoxes() {
    var now = performance.now(); if (hudCache && now - hudAt < 400) return hudCache;
    var cr = canvas.getBoundingClientRect(), out = [];
    [hudEls && hudEls[2], joyEl, questBtn, dirEl, toastEl, LIVE && LIVE.box].concat(dk() && hudEls ? [hudEls[0], dTR, dBar] : hudEls ? [hudEls[0], hudEls[5], moreEl, instBtnEl] : []).forEach(function (el) {
      if (!el || el.hidden || !el.offsetParent) return;
      var kids = el === hudEls[2] ? [].slice.call(el.querySelectorAll('button')) : el === hudEls[0] || el === dTR || el === dBar || el === hudEls[5] ? [].slice.call(el.children) : [el];
      kids.forEach(function (k) { if (!k.offsetParent || k.hidden) return; var r = k.getBoundingClientRect(); if (r.width) out.push([(r.left - cr.left - 4) * dpr, (r.top - cr.top - 4) * dpr, (r.right - cr.left + 4) * dpr, (r.bottom - cr.top + 4) * dpr]); });
    });
    hudCache = out; hudAt = now; return out;
  }
  var DOORS = ['house', 'shop', 'barn', 'restaurant', 'stall'].concat(A.spots.costume ? ['costume'] : []).concat(A.spots.market ? ['market'] : []).concat(['pets', 'school', 'library', 'post'].filter(function (k) { return A.spots[k]; })).map(function (k) { var b = A.spots[k]; return { x: b.x + b.w / 2 - 13, y: b.y + b.h - 26, w: 26, h: 32 }; });
  var SG = A.signs, guideHit = [], guideCache = [], PLACES = null, mapBase = null;
  var STREETS = { farm: { en: 'Farm Road', vi: 'đường Nông Trại' }, barn: { en: 'Barn Way', vi: 'đường Chuồng Trại' }, market: { en: 'Market Street', vi: 'đường Chợ' }, school: { en: 'School Road', vi: 'đường Trường Học' }, river: { en: 'River Lane', vi: 'đường Bờ Sông' }, square: { en: 'Town Square', vi: 'Quảng trường' }, park: { en: 'Park Lane', vi: 'đường Công Viên' } };
  var ARROW = { up: '↑', down: '↓', left: '←', right: '→' }, DIRK = { up: 'dUp', down: 'dDown', left: 'dLeft', right: 'dRight' }, CW = ['up', 'right', 'down', 'left'];
  function both(k, v) { function f(T) { var x = T[k] != null ? T[k] : k; if (v) Object.keys(v).forEach(function (n) { x = String(x).split('{' + n + '}').join(v[n]); }); return x; } return { vi: f(VI), en: f(EN) }; }
  function mainL(o) { return lang === 'en' ? o.en : o.vi; }     // the sign's big line: Vietnamese first in VN, English first in EN
  function otherL(o) { return lang === 'en' ? o.vi : o.en; }
  function areaBoth(ai) { return ai === -2 ? both('gfT') : ai < 0 ? both('littleT') : both('zone', { n: zoneCode(ai) }); }
  function places() {
    if (PLACES) return PLACES;
    var SH = { house: ['Nhà', 'Home'], shop: ['Shop', 'Shop'], board: ['Bảng tin', 'Board'], barn: ['Chuồng', 'Barn'], restaurant: ['Bếp', 'Kitchen'], stall: ['Quầy ăn', 'Food stall'], costume: ['Trang phục', 'Costumes'], market: ['Chợ Phiên', 'Market'], pets: ['Thú cưng', 'Pets'], school: ['Trường', 'School'], library: ['Thư viện', 'Library'], post: ['Bưu điện', 'Post'], quest: ['Nhiệm vụ', 'Quests'], stage: ['Sân khấu', 'Stage'], photo: ['Chụp ảnh', 'Photo'], chess: ['Cờ vua', 'Chess'], music: ['Âm nhạc', 'Music'], fish: ['Câu cá', 'Fishing'], bros: ['Bois Café', 'Bois Café'] };   // short names for the boards
    PLACES = [['house', '{@house}', 'labelHouse'], ['shop', '{@sprout}', 'labelShop'], ['board', '{@report}', 'labelBoard'], ['barn', '{@cow}', 'labelBarn'], ['restaurant', '{@pot}', 'labelRest'], ['stall', '{@sandwich}', 'labelStall']].concat(A.spots.costume ? [['costume', '{@shirt}', 'labelCostume']] : []).concat(A.spots.market ? [['market', '{@basket}', 'labelMarket']] : []).concat(TOWN.filter(function (k) { return A.spots[k] && k !== 'bridge'; }).map(function (k) { return [k, TOWN_IC[k], TOWN_L[k]]; })).map(function (p) { return { id: p[0], ic: p[1], nm: both(p[2]), sh: { vi: SH[p[0]][0], en: SH[p[0]][1] }, s: spotOf(p[0]) }; });
    A.fields.forEach(function (f) { var a = f.area; PLACES.push({ id: 'f' + a, ic: a === -2 ? '{@bookC}' : a === -1 ? '{@teddy}' : '{@wheat}', area: a, nm: areaBoth(a), sh: a === -2 ? { vi: 'Ngữ pháp', en: 'Grammar' } : a === -1 ? { vi: 'Trại bé', en: 'Little Farm' } : areaBoth(a), s: signOf(a), f: f }); });
    return PLACES;
  }
  function placeLocked(pl) { if (pl.area == null) return false; var c = cur(); return !unlocked(pl.area, c.farm, c.prog); }
  function headOf(dx, dy) { return Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); }
  /* every place, as seen from one signpost: which road to take out of the crossroads, and how many steps (one step = one tile) */
  function guideRoutes(pi) {
    if (guideCache[pi]) return guideCache[pi];
    var pst = SG.posts[pi], from = { x: pst.cx, y: pst.cy }, out = [];
    places().forEach(function (pl) {
      var pts = findPath(pl.s.x, pl.s.y, from); if (!pts || !pts.length) return;
      var len = 0, a = from, dir = null;
      pts.forEach(function (p) { len += Math.hypot(p.x - a.x, p.y - a.y); a = p; if (!dir && Math.hypot(p.x - from.x, p.y - from.y) >= 26) dir = headOf(p.x - from.x, p.y - from.y); });
      out.push({ pl: pl, dir: dir || headOf(pl.s.x - from.x, pl.s.y - from.y), steps: Math.max(1, Math.round(len / A.T)) });
    });
    return (guideCache[pi] = out);
  }
  function guideBoards(pi) {   // up to four boards: the nearest place down each road
    var best = {};
    guideRoutes(pi).forEach(function (r) { if (!best[r.dir] || r.steps < best[r.dir].steps) best[r.dir] = r; });
    return ['up', 'left', 'right', 'down'].filter(function (d) { return best[d]; }).map(function (d) { return best[d]; });
  }
  function guideRow(r, d) {
    var lk = placeLocked(r.pl), nm = mainL(r.pl.nm) + (r.pl.area != null && r.pl.area < 0 ? ' · ' + AR(r.pl.area).cefr : '');
    return h('li', { 'class': 'gd-row' + (lk ? ' locked' : '') }, [
      h('span', { 'class': 'gd-board ' + d }, [h('span', { 'class': 'gd-dir', 'aria-label': mainL(both(DIRK[d])), text: ARROW[d] }), h('span', { 'class': 'gd-ic', 'aria-hidden': 'true', text: lk ? '{@lock}' : r.pl.ic }), h('span', { 'class': 'gd-nm' }, [h('b', { text: nm }), h('small', { text: otherL(r.pl.nm) })]),
        h('span', { 'class': 'gd-st', text: t('steps', { n: r.steps }) })]),
      h('button', { type: 'button', 'class': 'gd-go', text: t('goBtn'), 'aria-label': t('goBtn') + ': ' + mainL(r.pl.nm), onclick: function () { closePanel(); if (overview) setOverview(false); walkTo(r.pl.s.x, r.pl.s.y); } })]);
  }
  function openGuide(pi, all) {   // the 4 nearest places first; "see all" lists every place by direction
    var pst = SG.posts[pi], rs = guideRoutes(pi).slice().sort(function (a, b) { return a.steps - b.steps; });
    openPanel(t('guideT'), pst.st.map(function (k) { return STREETS[k].en; }).join(' · '), function (body) {
      body.appendChild(h('p', { 'class': 'pn-note', text: t('guideLead') }));
      if (!all) {
        body.appendChild(h('ul', { 'class': 'gd-list' }, rs.slice(0, 4).map(function (r) { return guideRow(r, r.dir); })));
        if (rs.length > 4) body.appendChild(h('button', { type: 'button', 'class': 'btn btn-ghost gd-all', text: t('seeAll', { n: rs.length }), onclick: function () { openGuide(pi, true); } }));
        return;
      }
      ['up', 'left', 'right', 'down'].forEach(function (d) {
        var list = rs.filter(function (r) { return r.dir === d; }); if (!list.length) return;
        var dw = both(DIRK[d]);
        body.appendChild(h('h4', { 'class': 'pn-h4 gd-h' }, [h('span', { 'class': 'gd-big', 'aria-hidden': 'true', text: ARROW[d] }), mainL(dw) + ' · ', h('span', { 'class': 'gd-o', text: otherL(dw) })]));
        body.appendChild(h('ul', { 'class': 'gd-list' }, list.map(function (r) { return guideRow(r, d); })));
      });
    });
  }
  function readStreet(k) { var st = STREETS[k]; if (soundOn) speak(st.en); toast('{@sign} ' + st.en + ' – ' + st.vi); }
  /* the town map: the whole farm drawn once (ground, plots, everything standing), then names, a red "you are here" dot and the next job */
  function mapImage() {
    if (mapBase) return mapBase;
    var c = document.createElement('canvas'); c.width = A.PW; c.height = A.PH; var g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    g.drawImage(A.world, 0, 0);
    SPOTS.forEach(function (sp) { if (sp.type === 'plot') A.drawPlot(g, sp.p, 'soil'); });
    A.props.slice().sort(function (a, b) { return a.y - b.y; }).forEach(function (pr) { A.drawProp(g, pr, 0); });
    return (mapBase = c);
  }
  function openMap() {
    var cssW = Math.round(Math.max(560, Math.min(720, Math.min(760, window.innerWidth - 16) - 34))), k = cssW / A.PW, cssH = Math.round(A.PH * k), r = Math.min(2, window.devicePixelRatio || 1);
    var wrap = h('div', { 'class': 'map-wrap' }), cvs = document.createElement('canvas'), spots = [];
    cvs.className = 'map-cv'; cvs.width = Math.round(cssW * r); cvs.height = Math.round(cssH * r); cvs.style.width = cssW + 'px'; cvs.style.height = cssH + 'px';
    cvs.setAttribute('role', 'img'); cvs.setAttribute('aria-label', t('mapT'));
    var g = cvs.getContext('2d'), m = k * r, boxes = [];
    g.imageSmoothingEnabled = true; g.drawImage(mapImage(), 0, 0, cvs.width, cvs.height);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    function rr(x, y, w, hh, rad) { g.beginPath(); g.moveTo(x + rad, y); g.arcTo(x + w, y, x + w, y + hh, rad); g.arcTo(x + w, y + hh, x, y + hh, rad); g.arcTo(x, y + hh, x, y, rad); g.arcTo(x, y, x + w, y, rad); g.closePath(); }
    function label(wx, wy, l1, l2, bg, fg, fg2, at) {   // at: 'dry' only keeps the room; {x, y}: draw there
      var f1 = Math.round(12 * r), f2 = Math.round(10 * r), F1 = '800 ' + f1 + 'px "Be Vietnam Pro", system-ui, sans-serif', F2 = '600 ' + f2 + 'px "Be Vietnam Pro", system-ui, sans-serif';
      g.font = F1; var w = cWidth(g, l1); if (l2) { g.font = F2; w = Math.max(w, g.measureText(l2).width); } w += 12 * r;
      var hh = f1 + (l2 ? f2 + 2 * r : 0) + 8 * r, x = Math.max(2 * r, Math.min(cvs.width - w - 2 * r, wx * m - w / 2)), y = wy * m - hh / 2;
      if (at && at.x != null) { x = at.x; y = at.y; }
      else {
        for (var tries = 0; tries < 5 && boxes.some(function (b) { return x < b[2] && x + w > b[0] && y < b[3] && y + hh > b[1]; }); tries++) y += hh / 2 + 2 * r;   // keep names apart
        boxes.push([x, y, x + w, y + hh]);
        if (at === 'dry') return { x: x, y: y };
      }
      g.fillStyle = bg; rr(x, y, w, hh, 6 * r); g.fill(); g.lineWidth = 1.5 * r; g.strokeStyle = 'rgba(255,255,255,.85)'; g.stroke();
      g.fillStyle = fg; g.font = F1; cText(g, l1, x + w / 2, y + 4 * r + f1 / 2 + .5 * r);
      if (l2) { g.fillStyle = fg2 || fg; g.font = F2; g.fillText(l2, x + w / 2, y + hh - 4 * r - f2 / 2); }
    }
    var px = player.x * m, py = (player.y - 6) * m, dr = 7 * r, meAt = null;   // you are here: its room is kept first, it is drawn last
    if (live()) { boxes.push([px - dr * 2, py - dr * 2, px + dr * 2, py + dr * 2]); meAt = label(player.x, player.y + 16 / k, '{@pin} ' + t('youHere'), null, '#E02828', '#FFFFFF', null, 'dry'); }
    [['farm', 240, 256], ['farm', 760, 256], ['square', 200, 496], ['market', 640, 496], ['park', 200, 624], ['school', 760, 624], ['river', 464, 790]].forEach(function (q) { label(q[1], q[2], STREETS[q[0]].en, null, '#2C6BC4', '#FFFFFF'); });
    places().forEach(function (pl) {
      var lk = placeLocked(pl), x, y;
      if (pl.f) { x = pl.f.x + pl.f.w / 2; y = pl.f.y + pl.f.h / 2; } else { var b = pl.s.box; x = b.x + b.w / 2; y = b.y + b.h / 2; }
      spots.push({ pl: pl, x: x, y: y });
      label(x, y, (lk ? '{@lock} ' : pl.ic + ' ') + mainL(pl.nm) + (pl.f && pl.area < 0 ? ' · ' + AR(pl.area).cefr : ''), otherL(pl.nm), lk ? 'rgba(90,76,60,.9)' : 'rgba(29,43,34,.86)', '#FFFFFF', '#D7EEDD');
    });
    if (questTarget && mode === 'play') {   // the next job: a yellow star
      var qa = questTarget.a || questTarget, sx = qa.x * m, sy = (questTarget.p ? questTarget.p.y + questTarget.p.h / 2 : qa.y - 10) * m;
      var st = window.PX_ICON_CANVAS ? window.PX_ICON_CANVAS('star') : null, ss = Math.max(16, Math.round(20 * r / 8) * 8);   // the pixel star, in whole steps of 8 px
      if (st) { g.imageSmoothingEnabled = false; g.drawImage(st, Math.round(sx - ss / 2), Math.round(sy - ss / 2), ss, ss); g.imageSmoothingEnabled = true; }
      label(qa.x, (sy / m) - 18, t('nextJob'), null, '#FFD23F', '#4A3300');
    }
    if (live()) {
      g.fillStyle = 'rgba(224,40,40,.28)'; g.beginPath(); g.arc(px, py, dr * 2.2, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#E02828'; g.beginPath(); g.arc(px, py, dr, 0, Math.PI * 2); g.fill(); g.lineWidth = 2.5 * r; g.strokeStyle = '#FFFFFF'; g.stroke();
      label(player.x, 0, '{@pin} ' + t('youHere'), null, '#E02828', '#FFFFFF', null, meAt);
    }
    cvs.addEventListener('click', function (e) {   // tap a place to walk there
      var rc = cvs.getBoundingClientRect(), wx = (e.clientX - rc.left) / k, wy = (e.clientY - rc.top) / k, best = null, bd = 60;
      spots.forEach(function (q) { var d = Math.hypot(q.x - wx, q.y - wy); if (d < bd) { bd = d; best = q; } });
      if (!best || !live()) return;
      closePanel(); if (overview) setOverview(false); walkTo(best.pl.s.x, best.pl.s.y);
    });
    wrap.appendChild(cvs);
    openPanel(t('mapT'), '', function (body) { body.appendChild(h('p', { 'class': 'pn-note', text: t('mapLead') })); body.appendChild(wrap); });
    panel.classList.add('map-open');
    setTimeout(function () { wrap.scrollLeft = Math.max(0, px / r - wrap.clientWidth / 2); wrap.scrollTop = Math.max(0, py / r - wrap.clientHeight / 2); }, 30);
  }
  /* directions in simple English, worked out from the real walk: "Go right, then turn left. The seed shop is opposite the notice board." */
  function whereLine(tg) {
    var B = function (k) { return both(k); }, id = tg.type === 'plot' || tg.type === 'sign' ? 'f' + tg.area : tg.type;
    if (id === 'animal') return { en: 'The animals are behind the fence, next to the barn.', vi: 'Các con vật ở sau hàng rào, cạnh ' + B('labelBarn').vi + '.' };
    var W = {
      house: ['Your home is next to the notice board.', 'Nhà của bạn ở cạnh ' + B('labelBoard').vi + '.'],
      board: ['The notice board is next to your home.', B('labelBoard').vi + ' ở cạnh nhà của bạn.'],
      shop: ['The seed shop is opposite the notice board.', B('labelShop').vi + ' ở đối diện ' + B('labelBoard').vi + '.'],
      barn: ['The barn is next to the seed shop.', B('labelBarn').vi + ' ở cạnh ' + B('labelShop').vi + '.'],
      restaurant: ['The kitchen is next to the food stall.', B('labelRest').vi + ' ở cạnh ' + B('labelStall').vi + '.'],
      stall: ['The food stall is next to the kitchen.', B('labelStall').vi + ' ở cạnh ' + B('labelRest').vi + '.'],
      costume: ['The costume shop is by the pond, next to Market Street.', B('labelCostume').vi + ' ở cạnh hồ nước, gần đường Market Street.'],
      market: ['The Market is next to the costume shop, on Market Street.', B('labelMarket').vi + ' ở cạnh Tiệm Trang Phục, trên đường Market Street.'],
      truck: ['The truck is in front of the seed shop.', 'Xe tải ở phía trước ' + B('labelShop').vi + '.'],
      post: ['The post office is next to the notice board.', B('labelPost').vi + ' ở cạnh ' + B('labelBoard').vi + '.'],
      quest: ['The quest board is just above the post office.', B('labelQuest').vi + ' ở ngay phía trên ' + B('labelPost').vi + '.'],
      library: ['The library is below your home, on the next road down.', B('labelLibrary').vi + ' ở phía dưới nhà của bạn, trên con đường kế tiếp.'],
      school: ['The school is next to the Grammar Farm.', B('labelSchool').vi + ' ở cạnh Nông trại Ngữ pháp.'],
      bros: ['Bois Café is on Farm Road, next to Phúc and Phong’s table.', 'Bois Café ở trên đường Farm Road, cạnh bàn của Phúc và Phong.']
    };
    if (W[id]) return { en: W[id][0], vi: W[id][1] };
    var ai = tg.area, an = areaBoth(ai), en = (ai < 0 ? 'The ' : '') + an.en, vi = an.vi;
    var F = { 0: ['is at the end of Farm Road.', 'ở cuối đường Farm Road.'], 1: ['is opposite your home.', 'ở đối diện nhà của bạn.'], 2: ['is opposite the barn.', 'ở đối diện ' + B('labelBarn').vi + '.'],
      3: ['is at the end of Barn Way.', 'ở cuối đường Barn Way.'], 4: ['is at the end of Market Street.', 'ở cuối đường Market Street.'], '-1': ['is at the end of School Road.', 'ở cuối đường School Road.'],
      '-2': ['is between River Lane and the Little Farm.', 'ở giữa đường River Lane và ' + B('littleT').vi + '.'] }[ai] || ['is near here.', 'ở gần đây.'];
    return { en: en + ' ' + F[0], vi: vi + ' ' + F[1] };
  }
  var GO_EN = { up: 'Go up', down: 'Go down', left: 'Go left', right: 'Go right', straight: 'Go straight' }, GO_VI = { up: 'Đi lên', down: 'Đi xuống', left: 'Đi sang trái', right: 'Đi sang phải', straight: 'Đi thẳng' };
  function dirLine(tg) {
    if (!tg) return null;
    var gx = tg.a ? tg.a.x : tg.x, gy = tg.a ? tg.a.y + 6 : tg.y, pts = findPath(gx, gy), w = whereLine(tg);
    if (!pts) return null;
    var legs = [], a = { x: player.x, y: player.y }, len = 0;
    pts.forEach(function (p) {
      var dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy); len += d; a = p; if (d < 1) return;
      var hd = headOf(dx, dy); if (legs.length && legs[legs.length - 1].h === hd) legs[legs.length - 1].d += d; else legs.push({ h: hd, d: d });
    });
    legs = legs.filter(function (l) { return l.d >= 26; }).reduce(function (o, l) { if (o.length && o[o.length - 1].h === l.h) o[o.length - 1].d += l.d; else o.push({ h: l.h, d: l.d }); return o; }, []);
    if (len < 40 || !legs.length) return { en: 'It is right here! ' + w.en, vi: 'Ở ngay đây! ' + w.vi, here: true };
    var en = [legs[0].h === player.dir ? GO_EN.straight : GO_EN[legs[0].h]], vi = [legs[0].h === player.dir ? GO_VI.straight : GO_VI[legs[0].h]];
    for (var i = 1; i < legs.length && en.length < 3; i++) {
      var tn = (CW.indexOf(legs[i].h) - CW.indexOf(legs[i - 1].h) + 4) % 4;
      if (tn === 1) { en.push('turn right'); vi.push('rẽ phải'); } else if (tn === 3) { en.push('turn left'); vi.push('rẽ trái'); }
    }
    function join(p, then) { return p.length === 1 ? p[0] + '.' : p.slice(0, -1).join(', ') + ', ' + then + ' ' + p[p.length - 1] + '.'; }
    return { en: join(en, 'then') + ' ' + w.en, vi: join(vi, 'rồi') + ' ' + w.vi };
  }
  var dirEl = null, dirEn = null, dirVi = null, dirBtn = null, dirTg = null, dirShowVi = false, dirAt = { x: -999, y: -999 };
  /* ONE message slot under the top bar, one thing at a time: a message (4 s each, the rest wait), then the job hint (4 s),
     then the way there in English (8 s, or until tapped). Time only counts while it is on screen; then the way shrinks to the yellow arrow. */
  var questLeft = 0, dirLeft = 0, slotNow = '', slotLast = 0, stillAt = 0, stillPos = { x: 0, y: 0 };
  function showDir(tg) { dirTg = tg; dirLeft = dk() ? 8000 : 6000; if (dirEl) dirEl.classList.remove('open'); dirShowVi = false; dirAt = { x: -999, y: -999 }; if (dirVi) { dirVi.hidden = true; dirBtn.textContent = t('dich'); dirBtn.setAttribute('aria-expanded', 'false'); } }
  function slotTick() {
    if (!questBtn || !dirEl) return;
    var now = Date.now(), dt = slotLast ? Math.min(1000, now - slotLast) : 0; slotLast = now;
    var paused = busy() || (loaderEl && !loaderEl.hidden) || doc.hidden || mode !== 'play';
    if (!paused) { if (slotNow === 'quest') questLeft -= dt; else if (slotNow === 'dir') dirLeft -= dt; }
    // standing still for 25 s with nothing on screen: show the next job again (once, until the child moves)
    if (Math.hypot(player.x - stillPos.x, player.y - stillPos.y) > 4) { stillPos = { x: player.x, y: player.y }; stillAt = now; }
    else if (!paused && !toastOn && !slotNow && questText && questTarget && now - stillAt > 25000) { questLeft = 6000; stillAt = now + 1e9; }
    var want = toastOn ? 'toast' : paused ? '' : questLeft > 0 ? 'quest' : dirTg && dirLeft > 0 && sameThing(dirTg, questTarget) ? 'dir' : '';
    if (want === 'dir' && (slotNow !== 'dir' || Math.hypot(player.x - dirAt.x, player.y - dirAt.y) >= 40)) {
      var d = dirLine(dirTg); dirAt = { x: player.x, y: player.y };
      if (!d) { dirLeft = 0; want = ''; }
      else { if (d.here) dirLeft = Math.min(dirLeft, 3000); dirEn.textContent = lang === 'en' ? d.en : d.vi; dirVi.textContent = ''; }
    }
    slotNow = want;
    questBtn.hidden = want !== 'quest'; dirEl.hidden = want !== 'dir';
    if (want) placeSlot();
  }
  function placeSlot() {
    var bh = parseFloat(game.style.getPropertyValue('--barh')) || 0, top = bh ? (bh + 6) + 'px' : '', left = '', mw = '';
    if (dk() && dTR && hudEls && !hudEls[0].hidden) {
      var g = game.getBoundingClientRect(), a = hudEls[0].getBoundingClientRect().right - g.left + 14, b = dTR.getBoundingClientRect().left - g.left - 14;
      if (b - a >= 340) { top = '10px'; left = Math.round((a + b) / 2) + 'px'; mw = Math.round(Math.min(b - a, 512)) + 'px'; }
      else top = (dkTop + 4) + 'px';
    } else if (!dk() && hudEls && hudEls[0] && !hudEls[0].hidden && dkTop) top = (dkTop + 2) + 'px';
    [questBtn, toastEl, dirEl].forEach(function (el) { if (el) { el.style.top = top; el.style.left = left; el.style.maxWidth = mw; } });
  }
  function placeDir() { placeSlot(); }
  setInterval(slotTick, 250);

  /* ---------- menus ---------- */
  function openPanel(title, sub, fill) {
    panel.textContent = '';
    var body = h('div', { 'class': 'pn-body' });
    panel.appendChild(h('div', { 'class': 'pn' }, [
      h('div', { 'class': 'pn-head' }, [h('h3', { id: 'pn-title' }, [title, sub ? h('span', { 'class': 'sub', text: '  ' + sub }) : null]), h('button', { type: 'button', 'class': 'icon-btn', 'aria-label': t('close'), html: ICON.close, onclick: closePanel })]),
      body
    ]));
    fill(body);
    if (typeof panel.showModal === 'function') { if (!panel.open) panel.showModal(); } else panel.setAttribute('open', '');
    resetInput();
  }
  function closePanel() { if (typeof panel.close === 'function' && panel.open) panel.close(); else panel.removeAttribute('open'); }
  panel.addEventListener('close', function () { panel.classList.remove('map-open'); refreshHud(); canvas.focus({ preventScroll: true }); });
  panel.addEventListener('click', function (e) { if (e.target === panel) closePanel(); });
  function coinSub() { return '· ' + fmtNum(coins()) + ' ' + t('coins'); }
  function setCoinSub() { var s = panel.querySelector('.pn-head .sub'); if (s) s.textContent = '  ' + coinSub(); }
  function sectionTitle(text) { return h('h4', { 'class': 'pn-h4', text: text }); }

  function cropsBox(ai) {   // the crops this area can grow; ones that need a higher player level are greyed with their level
    return h('div', { 'class': 'crops-here' }, [h('p', { 'class': 'ch-t', text: t('cropsHere') }), h('div', { 'class': 'ch-list' }, cropsHere(ai).map(function (c) {
      var lv = LV_CROP[c.id] || 1, ok = mode !== 'play' || lvOpen(LV_CROP, c.id);
      return h('span', { 'class': 'ch' + (ok ? '' : ' off') }, [iconImg(A.icon(c.id, 'crop'), 22), h('span', { text: cropName(c) }), ok ? null : h('b', { text: t('lvShort', { n: lv }) })]);
    })), CROPS.length > cropsHere(ai).length ? h('p', { 'class': 'ch-more', text: t('cropsHigher', { list: CROPS.filter(function (c) { return !canHere(c, ai); }).map(function (c) { return cropName(c) + ': ' + t('zoneUp', { n: zoneCode(c.area) }); }).join('; ') }) }) : null]);
  }
  function openBook(ai) {
    var area = AR(ai), open = ai < 0 || unlocked(ai), have = learnedIn(ai), lt = true;
    openPanel(ai < 0 ? t('littleT') + ' · ' + area.cefr : t('bookT', { n: zoneCode(ai), cefr: area.cefr }), t('learned', { n: have, t: area.words.length }), function (body) {
      body.appendChild(h('div', { 'class': 'tabs', role: 'tablist' }, (lt ? [h('button', { type: 'button', 'class': 'tab', role: 'tab', 'aria-selected': String(ai < 0), onclick: function () { openBook(-1); }, text: t('littleT') })] : []).concat(AREAS.map(function (a, i) {
        return h('button', { type: 'button', 'class': 'tab', role: 'tab', 'aria-selected': String(i === ai), onclick: function () { openBook(i); }, text: (unlocked(i) ? '' : '{@lock} ') + t('zone', { n: zoneCode(i) }) });
      }))));
      if (!open) {
        var nd = need(ai - 1), hv = learnedIn(ai - 1);
        body.appendChild(h('p', { 'class': 'pn-note' }, [h('strong', { text: t('lockT', { n: zoneCode(ai) }) }), h('br'), t('lockD', { need: nd, prev: zoneCode(ai - 1), have: hv })]));
        body.appendChild(h('div', { 'class': 'bar-track' }, [h('i', { style: 'width:' + Math.min(100, Math.round(100 * hv / nd)) + '%' })]));
        if (mode === 'play' && canTest(ai)) body.appendChild(h('p', { 'class': 'pn-note', text: '{@school} ' + t('testReady', { prev: zoneCode(ai - 1), n: zoneCode(ai) }) }));
        return;
      }
      if (mode === 'play' && ai >= 0 && ai < AREAS.length - 1 && !unlocked(ai + 1)) body.appendChild(quizBox(ai));
      var due = dueIn(ai);
      body.appendChild(h('button', { type: 'button', 'class': 'gbuy blue', style: 'width:100%;margin:0 0 .7rem;min-height:48px', disabled: !due.length, text: due.length ? t('reviewDue', { n: due.length }) : t('noDue'), onclick: function () { closePanel(); startReview(due.slice(0, 15), 'review'); } }));
      if (have < area.words.length) body.appendChild(h('p', { 'class': 'pn-note', text: '{@sprout} ' + t('sowToLearn') }));
      body.appendChild(cropsBox(ai));
      body.appendChild(h('ul', { 'class': 'rows' }, area.topics.map(function (tp) {
        var known = tp.words.filter(function (w) { return !!st(w); }), dueT = tp.words.filter(function (w) { return isDue(st(w)); }).length;
        var list = h('ul', { 'class': 'words-mini', hidden: true }, tp.words.map(function (w) {
          var p = st(w), tag = !p ? ['', t('tagNew')] : isDue(p) ? ['due', t('tagDue')] : p.box >= 6 ? ['done', t('tagDone')] : ['grow', t('tagGrow')];
          return h('li', null, [speakBtn(w.en, 'say'), w.pic ? picEl(w, 'mini') : null, h('span', { 'class': 'wm-txt' }, [h('span', { 'class': 'wm-top' }, [h('span', { 'class': 'en', text: w.en }), ipaEl(w, 'ipa sm'), w.little ? null : cefrEl(w)]), h('span', { 'class': 'vi', text: w.vi })]), h('span', { 'class': 'tag ' + tag[0], text: tag[1] })]);
        }));
        var toggle = h('button', { type: 'button', 'class': 'linkish', text: t('showWords'), 'aria-expanded': 'false', onclick: function () { list.hidden = !list.hidden; toggle.textContent = list.hidden ? t('showWords') : t('hideWords'); toggle.setAttribute('aria-expanded', String(!list.hidden)); } });
        return h('li', { 'class': 'row', style: 'flex-wrap:wrap' }, [
          h('span', { 'class': 'grow' }, [h('span', { 'class': 't', text: topicName(tp) }), h('span', { 'class': 's' }, [lang === 'en' ? '' : tp.en + ' · ', t('learned', { n: known.length, t: tp.words.length })]), dueT ? h('span', { 'class': 'chipl', style: 'border-color:#E2621B;color:#9A3E0B', text: t('due', { n: dueT }) }) : null, ' ', toggle]),
          known.length >= 4 ? h('button', { type: 'button', 'class': 'gbuy', text: t('practise'), onclick: function () { closePanel(); startReview(shuffle(known), 'practice', tp); } }) : null,
          h('div', { style: 'flex-basis:100%' }, [list])
        ]);
      })));
    });
  }
  function openBed() {
    var ok = dailyDone() || !totalLearned();
    openPanel(t('aHouse'), clockText(), function (body) {
      body.appendChild(h('p', { 'class': 'pn-note', text: ok ? t('sleepNote') : t('sleepNo') }));
      body.appendChild(h('button', { type: 'button', 'class': 'gbuy', style: 'width:100%;min-height:52px;font-size:1.05rem', text: ok ? '{@moon} ' + t('sleepBtn') : t('reviewNow'),
        onclick: function () { closePanel(); if (ok) goToSleep(); else startDaily(); } }));
      body.appendChild(h('button', { type: 'button', 'class': 'btn btn-ghost', style: 'width:100%;min-height:46px;margin-top:.6rem', text: '{@shirt} ' + t('skWardT'), onclick: function () { closePanel(); openWardrobe(); } }));
    });
  }
  function openHome() {   // phones: the house button goes into the house; the wardrobe is in there
    openPanel(t('aHouse'), clockText(), function (body) {
      body.appendChild(h('p', { 'class': 'pn-note', text: t('homeDay') }));
      body.appendChild(h('button', { type: 'button', 'class': 'gbuy blue', style: 'width:100%;min-height:52px;font-size:1.05rem', text: '{@shirt} ' + t('skWardT'), onclick: function () { closePanel(); openWardrobe(); } }));
    });
  }
  var sleepEl = null;
  function goToSleep() {
    if (!sleepEl) { sleepEl = h('div', { 'class': 'sleepfx', 'aria-live': 'polite' }); game.appendChild(sleepEl); }
    sleepEl.textContent = 'Zzz… ' + t('zzz'); sleepEl.classList.add('on');
    setTimeout(function () {
      skipToMorning(); refreshHud(); hudClock();
      setTimeout(function () { sleepEl.classList.remove('on'); sfx('unlock'); toast(t('morningT', { c: clockText() })); }, 700);
    }, 1300);
  }
  var shopAt = true;   // false when the shop list was opened from a plot: then it sells nothing
  /* ---------- the market truck: once a day it asks for a few things and pays more than the shop ---------- */
  var truckGo = -1;   // the clock time it drove off
  function truckItems() { return (farm && farm.tk && farm.tk.it) || []; }
  function itemDef(it) { return it[0] === 'd' ? dishDef(it[1]) : cropDef(it[1]); }
  function itemName(it) { return it[0] === 'd' ? dishName(itemDef(it)) : cropName(itemDef(it)); }
  function itemHave(it) { return (it[0] === 'd' ? farm.dishes[it[1]] : farm.basket[it[1]]) || 0; }
  function itemShop(it) { return it[0] === 'd' ? itemDef(it).price : sellPrice(itemDef(it)); }
  function truckHere() { return mode === 'play' && !!farm && !!farm.tk && !farm.tk.done; }
  function truckReady() { return truckHere() && truckItems().every(function (it) { return itemHave(it) >= it[2]; }); }
  function newTruck() {
    var lv = level(), pool = CROPS.filter(function (c) { return lvOpen(LV_CROP, c.id) && isOpen(c); }).map(function (c) { return ['c', c.id]; });
    if (lvOpen(LV_FEAT, 'kitchen')) DISHES.forEach(function (d) { if (isOpen(d) && lvOpen(LV_DISH, d.id) && Object.keys(d.need).every(function (k) { return lvOpen(LV_CROP, k); })) pool.push(['d', d.id]); });
    var want = Math.min(pool.length, lv < 3 ? 2 : 3), it = [];
    while (it.length < want) {
      var p = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
      if (p[0] === 'd') pool = pool.filter(function (q) { return q[0] !== 'd'; });   // at most one dish per order
      it.push([p[0], p[1], p[0] === 'd' ? 1 : 2 * (1 + Math.floor(Math.random() * (lv < 4 ? 2 : 3)))]);
    }
    var val = it.reduce(function (sum, x) { return sum + itemShop(x) * x[2]; }, 0);
    return { d: today(), it: it, c: Math.round(val * 1.6 / 5) * 5 + 5, x: 4 + 3 * it.length, done: 0 };
  }
  function ensureTruck() { if (farm.tk && farm.tk.d === today()) return false; farm.tk = newTruck(); return true; }
  function openTruck() {
    if (!truckHere()) return;
    openPanel(t('truckT'), coinSub(), function (body) {
      body.appendChild(h('p', { 'class': 'pn-note', text: t('truckNote') }));
      body.appendChild(h('ul', { 'class': 'rows' }, truckItems().map(function (it) {
        var hv = itemHave(it), ok = hv >= it[2];
        return h('li', { 'class': 'row' }, [iconImg(A.icon(it[1], it[0] === 'd' ? 'dish' : 'crop')),
          h('span', { 'class': 'grow' }, [h('span', { 'class': 't', text: itemName(it) + '  × ' + it[2] }), h('span', { 'class': 's', text: t('truckShop', { n: itemShop(it) * it[2] }) })]),
          h('span', { 'class': 'score' + (ok ? ' ok' : ''), text: (ok ? '✓ ' : '') + Math.min(hv, it[2]) + '/' + it[2] })]);
      })));
      var ready = truckReady();
      if (!ready) body.appendChild(h('p', { 'class': 'pn-note warn', text: t('truckMiss') }));
      body.appendChild(h('button', { type: 'button', 'class': 'gbuy', style: 'width:100%;margin-top:.8rem', disabled: !ready, text: t('truckGive', { c: farm.tk.c, x: farm.tk.x }), onclick: deliverTruck }));
    });
  }
  function deliverTruck() {
    if (!truckReady()) return;
    truckItems().forEach(function (it) { var o = it[0] === 'd' ? farm.dishes : farm.basket; o[it[1]] -= it[2]; if (o[it[1]] <= 0) delete o[it[1]]; });
    var tk = farm.tk; tk.done = 1; truckGo = clock;
    closePanel(); addCoins(tk.c); sfx('coin'); floatAt(TRUCK.x, TRUCK.y - 34, '+' + tk.c, '#FFE08A'); addXP(tk.x, TRUCK.x, TRUCK.y - 48);
    toast(t('truckPaid', { c: tk.c })); queueFarm(); updBag();
  }
  function drawTruck(cx, by) {   // a small green pickup, facing right
    var R = function (a, b, c, d, e) { A.rect(ctx, Math.round(a), Math.round(b), c, d, e); };
    A.oval(ctx, Math.round(cx), Math.round(by), 26, 3, 'rgba(0,0,0,.18)');
    R(cx - 25, by - 17, 30, 11, '#2F8F4E'); R(cx - 25, by - 18, 30, 2, '#1E6B38'); R(cx - 25, by - 12, 30, 1, '#277A43');
    R(cx - 21, by - 24, 9, 7, '#C98A3F'); R(cx - 21, by - 24, 9, 1, '#E2A85A'); R(cx - 11, by - 23, 9, 6, '#E2A85A'); R(cx - 11, by - 23, 9, 1, '#F3CE8A');
    R(cx - 19, by - 26, 2, 2, '#E0412F'); R(cx - 16, by - 27, 2, 3, '#F28C28'); R(cx - 8, by - 25, 3, 2, '#5DB54A'); R(cx - 4, by - 26, 2, 3, '#FFC531');
    R(cx + 5, by - 25, 14, 19, '#3FA35F'); R(cx + 5, by - 26, 12, 2, '#2F8F4E'); R(cx + 9, by - 23, 9, 7, '#BFE3F2'); R(cx + 9, by - 23, 9, 1, '#E6F4FA');
    R(cx + 18, by - 15, 7, 9, '#3FA35F'); R(cx + 23, by - 13, 2, 2, '#FFE07A'); R(cx + 7, by - 13, 3, 1, '#1E6B38');
    R(cx - 26, by - 7, 52, 2, '#5A5F66');
    [cx - 15, cx + 15].forEach(function (wx) { A.oval(ctx, Math.round(wx), Math.round(by - 4), 4, 4, '#2B2B2B'); R(wx - 1, by - 5, 2, 2, '#A9AFB8'); });
  }
  function needSeeds() {
    var sp = spotOf('shop'), d = dirLine(sp), shut = mode === 'play' && isNight();
    openPanel(t('noSeedsT'), '', function (body) {
      body.appendChild(h('p', { 'class': 'confirm-q', text: shut ? t('shopShut') : t('noSeeds') }));
      if (d && !d.here && !shut) body.appendChild(h('p', { 'class': 'pn-note seed-way' }, ['{@compass} ', h('b', { text: d.en }), lang === 'en' ? null : h('span', { text: d.vi })]));
      body.appendChild(h('div', { 'class': 'confirm-btns' }, [
        shut ? null : h('button', { type: 'button', 'class': 'gbuy', text: t('goShop'), onclick: function () { closePanel(); if (overview) setOverview(false); goUse(sp); } }),
        h('button', { type: 'button', 'class': 'btn btn-ghost', text: t('close'), onclick: closePanel })]));
    });
  }
  /* buttons that spend coins or sell everything: the first tap asks ("Bấm lần nữa: Mua · 10"), the second one does it */
  function sure(btn, run) {
    if (btn.dataset.sure) { clearTimeout(btn._st); unsure(btn); run(); return; }
    btn._lbl = btn.textContent; btn.dataset.sure = '1'; btn.classList.add('sure'); btn.textContent = t('sureQ', { what: btn._lbl });
    btn._st = setTimeout(function () { unsure(btn); }, 3500);
  }
  function unsure(btn) { if (!btn.dataset.sure) return; delete btn.dataset.sure; btn.classList.remove('sure'); btn.textContent = btn._lbl; }
  function openShop(here) {
    if (here !== undefined) shopAt = !!here;
    if (mode === 'play' && isNight()) { sfx('wrong'); return toast(t('shopShut')); }
    openPanel(t('shopT'), coinSub(), function (body) {
      body.appendChild(h('p', { 'class': 'pn-note', text: t(shopAt ? 'shopNote' : 'shopNoteAway') }));
      var bk = CROPS.filter(function (c) { return farm.basket[c.id] > 0; }), gk = GOODS.filter(function (g) { return farm.goods && farm.goods[g.id] > 0; });
      if (mode === 'play' && (bk.length || gk.length) && !shopAt) body.appendChild(h('p', { 'class': 'pn-note gr-today' }, [t('sellAway') + ' ', h('button', { type: 'button', 'class': 'linkish', text: t('goShop'), onclick: function () { closePanel(); goUse(spotOf('shop')); } })]));
      if (mode === 'play' && (bk.length || gk.length) && shopAt) {
        if (bk.length) body.appendChild(sectionTitle(t('sellT')));
        body.appendChild(h('ul', { 'class': 'rows' }, bk.map(function (c) {
          var n = farm.basket[c.id], pr = sellPrice(c);
          return h('li', { 'class': 'row sell-row' }, [iconImg(A.icon(c.id, 'crop')),
            h('span', { 'class': 'grow' }, [h('span', { 'class': 't', text: cropName(c) + '  × ' + n }), h('span', { 'class': 's', text: t('each', { n: pr }) })]),
            h('span', { 'class': 'sell-btns' }, [h('button', { type: 'button', 'class': 'gbuy blue', text: t('sell1', { n: pr }), onclick: function () { sellCrop(c, 1); openShop(); } }),
              n > 1 ? h('button', { type: 'button', 'class': 'gbuy', text: t('sellAll', { n: pr * n }), onclick: function () { sure(this, function () { sellCrop(c, n); openShop(); }); } }) : null])]);
        })));
        if (gk.length) { body.appendChild(sectionTitle(t('sellGoodsT'))); body.appendChild(h('ul', { 'class': 'rows' }, gk.map(function (g) {
          var n = farm.goods[g.id], pr = g.val;
          return h('li', { 'class': 'row sell-row' }, [iconImg(gIcon(g.id)),
            h('span', { 'class': 'grow' }, [h('span', { 'class': 't', text: goodName(g) + '  × ' + n }), h('span', { 'class': 's', text: t('each', { n: pr }) })]),
            h('span', { 'class': 'sell-btns' }, [h('button', { type: 'button', 'class': 'gbuy blue', text: t('sell1', { n: pr }), onclick: function () { sellGood(g, 1); openShop(); } }),
              n > 1 ? h('button', { type: 'button', 'class': 'gbuy', text: t('sellAll', { n: pr * n }), onclick: function () { sure(this, function () { sellGood(g, n); openShop(); }); } }) : null])]);
        }))); }
        body.appendChild(sectionTitle(t('buySeedsT')));
      }
      var upds = [];
      body.appendChild(h('ul', { 'class': 'cards' }, CROPS.map(function (c) {
        var head = [iconImg(A.icon(c.id, 'seedbag'), 56), h('span', { 'class': 't', text: cropName(c) }),
          facts([[t('sdTime'), fmtDur(growMs(c))], [t('sdCost'), t('xuN', { n: seedCost(c) })], [t('sdSell'), t('xuN', { n: c.sell })], [t('sdProfit'), '+' + t('xuN', { n: c.sell - seedCost(c) }), 'g']], 'mid')];
        if (!isOpen(c)) return h('li', { 'class': 'scard locked' }, head.concat([h('span', { 'class': 'lockb' }, [h('span', { 'class': 'lk', 'aria-hidden': 'true', text: '{@lock}' }), h('b', { text: t('lockedCrop', { n: zoneCode(c.area) }) })])]));
        if (!lvOpen(LV_CROP, c.id)) return h('li', { 'class': 'scard locked' }, head.concat([h('span', { 'class': 'lockb' }, [h('span', { 'class': 'lk', 'aria-hidden': 'true', text: '{@lock}' }), h('b', { text: t('lvT', { n: LV_CROP[c.id] }) })])]));
        var n = 1, out = h('output', { text: '1' }), haveEl = h('span', { 'class': 'have' }), buyB;
        function upd() { clearTimeout(buyB._st); delete buyB.dataset.sure; buyB.classList.remove('sure'); out.textContent = String(n); buyB.textContent = t('buy') + ' · ' + (seedCost(c) * n); buyB.classList.toggle('dim', coins() < c.cost * n); haveEl.textContent = t('have', { n: farm.bag[c.id] || 0 }); haveEl.hidden = !farm.bag[c.id]; }
        buyB = h('button', { type: 'button', 'class': 'gbuy', onclick: function () { if (coins() < seedCost(c) * n) { sfx('wrong'); return toast(t('noCoins')); } sure(buyB, function () { if (buySeeds(c, n)) { setCoinSub(); upds.forEach(function (f) { f(); }); } }); } });
        upds.push(upd);
        var card = h('li', { 'class': 'scard' }, head.concat([haveEl,
          h('span', { 'class': 'qty' }, [h('button', { type: 'button', 'aria-label': '−1', text: '−', onclick: function () { n = Math.max(1, n - 1); upd(); } }), out, h('button', { type: 'button', 'aria-label': '+1', text: '+', onclick: function () { n = Math.min(20, n + 1); upd(); } })]),
          buyB]));
        upd();
        return card;
      })));
    });
  }
  function openBarn() {
    openPanel(t('barnT'), '· ' + t('owned', { n: farm.animals.length }), function (body) {
      body.appendChild(h('p', { 'class': 'pn-note', text: t('barnNote') }));
      body.appendChild(h('ul', { 'class': 'rows' }, ANIMALS.map(function (a) {
        var mine = farm.animals.filter(function (x) { return x.k === a.id; }).length;
        return h('li', { 'class': 'row', style: 'flex-wrap:wrap' }, [iconImg(A.icon(a.id, 'animal')),
          h('span', { 'class': 'grow' }, [h('span', { 'class': 't', text: (lang === 'en' ? a.en : a.vi + ' (' + a.en + ')') + (mine ? '  × ' + mine : '') }), h('span', { 'class': 'chipl', text: t('every', { t: fmtDur(a.min * 60000) }) }), h('span', { 'class': 'chipl g', text: t('gives', { p: productName(a), n: a.val }) })]),
          lvOpen(LV_ANIMAL, a.id) ? h('button', { type: 'button', 'class': 'gbuy', disabled: coins() < a.price || farm.animals.length >= MAX_ANIMALS, text: t('buy') + ' ' + a.price, onclick: function () { sure(this, function () { buyAnimal(a); openBarn(); }); } }) : h('span', { 'class': 'lockb' }, [h('span', { 'class': 'lk', 'aria-hidden': 'true', text: '{@lock}' }), h('b', { text: t('lvT', { n: LV_ANIMAL[a.id] }) })])]);
      })));
    });
  }
  function stockRows(obj, def, kind, name) {
    var keys = Object.keys(obj).filter(function (k) { return obj[k] > 0; });
    if (!keys.length) return h('p', { 'class': 'pn-note', text: t('bagEmpty') });
    return h('ul', { 'class': 'rows' }, keys.map(function (k) {
      var d = def(k);
      return h('li', { 'class': 'row' }, [iconImg(A.icon(d.id, kind)), h('span', { 'class': 'grow' }, [h('span', { 'class': 't', text: name(d) })]), h('span', { 'class': 'score', text: '× ' + obj[k] })]);
    }));
  }
  function bagGrid(obj, def, kind, name) {
    var keys = Object.keys(obj).filter(function (k) { return obj[k] > 0; });
    if (!keys.length) return h('p', { 'class': 'pn-note', text: t('bagEmpty') });
    return h('ul', { 'class': 'bag-grid' }, keys.map(function (k) {
      var d = def(k);
      return h('li', { 'class': 'bag-it' }, [iconImg(kind === 'good' ? gIcon(d.id) : A.icon(d.id, kind), 44), h('b', { text: '× ' + obj[k] }), h('span', { text: name(d) })]);
    }));
  }
  function bagCount() { var n = 0; [farm.bag, farm.basket, farm.dishes, farm.goods || {}].forEach(function (o) { Object.keys(o).forEach(function (k) { n += o[k] > 0 ? o[k] : 0; }); }); return n; }
  function updBag() { if (!bagBadge || !farm || mode !== 'play') return; var n = bagCount(); bagBadge.textContent = n > 99 ? '99+' : String(n); bagBadge.hidden = !n; }
  function bumpBag() { if (!bagBtn || calm) return; bagBtn.classList.remove('bump'); void bagBtn.offsetWidth; bagBtn.classList.add('bump'); }
  function dishDef(id) { return DISHES.filter(function (d) { return d.id === id; })[0] || DISHES[0]; }
  function openBag() {
    openPanel(t('bagT'), null, function (body) {
      body.appendChild(sectionTitle(t('bagSeeds'))); body.appendChild(bagGrid(farm.bag, cropDef, 'seedbag', cropName));
      body.appendChild(sectionTitle(t('bagCrops'))); body.appendChild(bagGrid(farm.basket, cropDef, 'crop', cropName));
      if (Object.keys(farm.basket).length) body.appendChild(h('p', { 'class': 'pn-note', text: t('bagSell') }));
      body.appendChild(sectionTitle(t('bagDishes'))); body.appendChild(bagGrid(farm.dishes, dishDef, 'dish', dishName));
      body.appendChild(sectionTitle(t('bagGoods'))); body.appendChild(bagGrid(farm.goods || {}, goodDef, 'good', goodName));
      body.appendChild(h('div', { 'class': 'two-btns' }, [
        h('button', { type: 'button', 'class': 'gbuy', text: t('goShop'), onclick: function () { closePanel(); goUse(spotOf('shop')); } }),
        h('button', { type: 'button', 'class': 'gbuy blue', text: t('goRest'), onclick: function () { closePanel(); goUse(spotOf('restaurant')); } }),
        !dishCount() ? null : h('button', { type: 'button', 'class': 'gbuy', text: t('goStall'), onclick: function () { closePanel(); goUse(spotOf('stall')); } })]));
    });
  }
  function openRestaurant() {
    openPanel(t('restT'), coinSub(), function (body) {
      body.appendChild(h('p', { 'class': 'pn-note', text: t('restNote') }));
      body.appendChild(sectionTitle(t('basketT')));
      var bk = Object.keys(farm.basket).filter(function (k) { return farm.basket[k] > 0; });
      body.appendChild(bk.length ? h('div', { 'class': 'basket' }, bk.map(function (k) { return h('span', { 'class': 'stock' }, [iconImg(A.icon(k, 'crop'), 28), '× ' + farm.basket[k]]); }))
        : h('p', { 'class': 'pn-note', text: t('basketEmpty') }));
      var nd = dishCount();
      if (nd) body.appendChild(h('div', { 'class': 'go-note' }, [h('span', { text: t('cookedGo', { n: nd }) }),
        h('button', { type: 'button', 'class': 'gbuy', text: t('goStall'), onclick: function () { closePanel(); goUse(spotOf('stall')); } })]));
      body.appendChild(sectionTitle(t('menuT')));
      body.appendChild(h('ul', { 'class': 'rows' }, DISHES.filter(function (d) { return !d.fish || A.spots.fish; }).map(function (d) {
        var open = isOpen(d);
        var ing = h('span', { 'class': 'ing' }, Object.keys(d.need).map(function (k) {
          var have = farm.basket[k] || 0;
          return h('span', { 'class': 'stock' + (have >= d.need[k] ? ' ok' : '') }, [iconImg(A.icon(k, 'crop'), 22), have + '/' + d.need[k]]);
        }).concat(d.fish ? [h('span', { 'class': 'stock' + (fishCount() >= d.fish ? ' ok' : '') }, [iconImg(gIcon('carp'), 22), t('fishCook') + ' ' + fishCount() + '/' + d.fish])] : []));
        var lvOk = mode !== 'play' || lvOpen(LV_DISH, d.id);
        return h('li', { 'class': 'row' + (open && lvOk ? '' : ' dim'), style: 'flex-wrap:wrap' }, [iconImg(A.icon(d.id, 'dish')),
          h('span', { 'class': 'grow' }, [h('span', { 'class': 't', text: dishName(d) }), ing, h('span', { 'class': 'chipl g', text: '+' + dishPrice(d) + ' ' + t('coins') })]),
          open && lvOk ? h('button', { type: 'button', 'class': 'gbuy', disabled: !canCook(d), text: t('cook'), onclick: function () { cookAsk(d); } })
            : h('span', { 'class': 'lockb' }, [h('span', { 'class': 'lk', 'aria-hidden': 'true', text: '{@lock}' }), h('b', { text: !lvOk ? t('lvT', { n: LV_DISH[d.id] }) : t('dishLocked', { n: zoneCode(d.area) }) })])]);
      })));
    });
  }
  /* the food stall next to the kitchen: cooked dishes are sold here */
  function openStall() {
    openPanel(t('stallT'), coinSub(), function (body) {
      body.appendChild(h('p', { 'class': 'pn-note', text: t('stallNote') }));
      var ready = DISHES.filter(function (d) { return farm.dishes[d.id] > 0; });
      if (!ready.length) {
        body.appendChild(h('p', { 'class': 'pn-note warn', text: t('stallEmpty') }));
        body.appendChild(h('button', { type: 'button', 'class': 'gbuy blue', style: 'width:100%', text: t('goKitchen'), onclick: function () { closePanel(); goUse(spotOf('restaurant')); } }));
        return;
      }
      body.appendChild(h('ul', { 'class': 'rows' }, ready.map(function (d) {
        var n = farm.dishes[d.id];
        return h('li', { 'class': 'row sell-row' }, [iconImg(A.icon(d.id, 'dish')),
          h('span', { 'class': 'grow' }, [h('span', { 'class': 't', text: dishName(d) + '  × ' + n }), h('span', { 'class': 's', text: t('each', { n: dishPrice(d) }) })]),
          h('span', { 'class': 'sell-btns' }, [
            h('button', { type: 'button', 'class': 'gbuy blue', text: t('sell1', { n: dishPrice(d) }), onclick: function () { sellDish(d, true); openStall(); } }),
            n > 1 ? h('button', { type: 'button', 'class': 'gbuy', text: t('sellAll', { n: n * dishPrice(d) }), onclick: function () { sure(this, function () { sellDish(d); openStall(); }); } }) : null])]);
      })));
    });
  }
  /* the notice board: the ranking and how to play */
  var rankCache = null, rankTab = 'level';
  function isTestName(n) { return /(^|[^a-z0-9\u00C0-\u1EF9])test([^a-z0-9\u00C0-\u1EF9]|$)/i.test(String(n || '')); }
  /* English level shown on the ranking: the highest level with at least 10 learned words (else the highest with any) — same rule as the server */
  var CEFR_OF = { little: ['Pre-A1', 0], starters: ['A1', 1], movers: ['A1', 1], flyers: ['A2', 2], ket: ['A2', 2], pet: ['B1', 3], b2: ['B2', 4], c1: ['C1', 5], c2: ['C2', 6] };
  var CEFR_CHIP = { 'Pre-A1': '#D9548F', A1: '#2E9E44', A2: '#1E9C8A', B1: '#2F6FD0', B2: '#7B4FD6', C1: '#E2781B', C2: '#D23A3A' };
  function myCefr() {
    var n = {}, rk = {};
    Object.keys(prog || {}).forEach(function (id) { var c = CEFR_OF[String(id).split(':')[0]]; if (c) { n[c[0]] = (n[c[0]] || 0) + 1; rk[c[0]] = c[1]; } });
    var ks = Object.keys(n).sort(function (a, b) { return ((n[b] >= 10) - (n[a] >= 10)) || (rk[b] - rk[a]); });
    return ks[0] || null;
  }
  function rankVal(r, k) { if (k === 'elo') return r.elo || 100; return k === 'level' ? (r.xp || 0) * 1e6 + Math.min(999999, r.coins || 0) : (r[k] || 0); }   // level: by XP, then coins
  /* the ranking row: a round letter badge in the player's colour, with their costume in the corner */
  var AV_COLS = ['#1A7D3D', '#1F6FB2', '#B4530A', '#8B3FD1', '#C21F5B', '#0E7C7B'], skinUrl = {};
  function firstCh(name) { var a = Array.from(String(name || '').trim()); return (a[0] || '?').toUpperCase(); }
  function skinSrc(sk) {
    sk = sk || 'farmer';
    if (!A.skinIcon) return '';
    if (!skinUrl[sk]) { try { skinUrl[sk] = A.skinIcon(sk, 64).toDataURL(); } catch (e) { skinUrl[sk] = ''; } }
    return skinUrl[sk];
  }
  function chessNm(el, r) {   // in the chess tab, tapping the name opens that player's chess profile
    if (rankTab !== 'elo' || !CHESS || !CHESS.profile) return el;
    el.setAttribute('role', 'button'); el.tabIndex = 0; el.style.cursor = 'pointer'; el.style.textDecoration = 'underline';
    el.onclick = function () { CHESS.profile(r.id); };
    el.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); CHESS.profile(r.id); } };
    return el;
  }
  function chessRankTag(elo) { if (!CHESS || !CHESS.rank) return h('span'); return h('b', { 'class': 'cefr-chip', style: 'background:#6B4A2B;display:inline-flex;align-items:center;gap:.25rem' }, [CHESS.icon(elo), h('span', { text: CHESS.rank(elo).name })]); }
  function rkAvatar(name, skin) {
    var col = AV_COLS[hash(String(name)) % AV_COLS.length], src = skinSrc(skin || 'farmer');
    if (!src) return h('span', { 'class': 'rk-av', 'aria-hidden': 'true', style: 'background:' + col }, [h('b', { text: firstCh(name) })]);
    var im = new Image(); im.src = src; im.alt = ''; im.className = 'rk-pen';
    return h('span', { 'class': 'rk-av pen', 'aria-hidden': 'true', style: 'border-color:' + col }, [im]);
  }
  function rkStar(n) { return h('b', { 'class': 'lv-star', title: t('lvShort', { n: n }), 'aria-label': t('lvShort', { n: n }) }, [h('i', { 'aria-hidden': 'true', text: '{@star}' }), h('span', { 'aria-hidden': 'true', text: String(n) })]); }
  function cefrBadge(cf) { return h('b', { 'class': 'cefr-chip', style: 'background:' + (CEFR_CHIP[cf] || '#9A8A78'), text: (cf ? t('cefrT', { c: String(cf).replace(/-/g, '\u2011') }) : t('cefrNoneT')).replace(/: (\S+) (\S+)$/, ': $1\u00a0$2') }); }   // it may wrap, but only between the words, never inside "Pre-A1" or "chưa có"
  function rkValue(r, k) { if (k === 'elo') return h('span', { 'class': 'rk-val' }, [h('small', { text: 'Elo' }), h('b', { text: fmtNum(r.elo || 100) })]); var n = k === 'level' ? (r.xp || 0) : (r[k] || 0); return h('span', { 'class': 'rk-val' }, [h('b', { text: fmtNum(n) }), h('small', { text: t('rkU_' + k) })]); }
  var rkMenu = null;
  function closeRkMenu() { if (rkMenu) { if (rkMenu._btn) rkMenu._btn.setAttribute('aria-expanded', 'false'); rkMenu.remove(); rkMenu = null; } }
  function rowMenu(btn, r) {
    var same = rkMenu && rkMenu._btn === btn; closeRkMenu(); if (same) return;
    rkMenu = h('div', { 'class': 'rk-menu', role: 'menu' }, [A.spots.post ? h('button', { type: 'button', role: 'menuitem', 'class': 'rk-mi', onclick: function () { closeRkMenu(); askMail(r); } }, [h('span', { 'aria-hidden': 'true', text: '{@mail}' }), t('mailSend')]) : null,
      h('button', { type: 'button', role: 'menuitem', 'class': 'rk-mi', onclick: function () { closeRkMenu(); askBan(r); } }, [h('span', { 'aria-hidden': 'true', text: '{@ban}' }), t('banMenu')])]);
    rkMenu._btn = btn; btn.setAttribute('aria-expanded', 'true');
    btn.parentNode.appendChild(rkMenu);
    rkMenu.querySelector('button').focus({ preventScroll: true });
  }
  panel.addEventListener('pointerdown', function (e) { if (rkMenu && !rkMenu.contains(e.target) && e.target !== rkMenu._btn) closeRkMenu(); }, true);
  function askBan(r) {   // a clear question before anyone is banned
    openPanel(t('banMenu'), null, function (body) {
      body.appendChild(h('div', { 'class': 'ban-ask' }, [rkAvatar(r.name, r.skin), h('p', { 'class': 'confirm-q', text: t('banAskQ', { name: r.name }) })]));
      var ok = h('button', { type: 'button', 'class': 'gbuy ban', text: t('banBtn'), onclick: function () { banPlayer(r, ok); } });
      body.appendChild(h('div', { 'class': 'confirm-btns' }, [ok, h('button', { type: 'button', 'class': 'btn btn-ghost', text: t('cancel'), onclick: function () { openBoard('rank'); } })]));
    });
  }
  function openBoard(tab) {
    openPanel(t('boardT'), null, function (body) {
      body.appendChild(h('div', { 'class': 'tabs big', role: 'tablist' }, [['rank', t('tabRank')], ['how', t('tabHow')]].concat(isStaffMe() && sb ? [['bans', t('tabBans')]] : []).map(function (x) {
        return h('button', { type: 'button', 'class': 'tab', role: 'tab', 'aria-selected': String(tab === x[0]), text: x[1], onclick: function () { openBoard(x[0]); } });
      })));
      if (tab === 'how') {
        body.appendChild(h('ol', { 'class': 'how' }, t('how').map(function (x) { return h('li', { text: x }); })));
        return;
      }
      if (tab === 'bans') { drawBans(body); return; }
      if (isStaffMe() && sb) body.appendChild(h('p', { 'class': 'pn-note', text: t('banNote') }));
      var tabs = h('div', { 'class': 'tabs rk-filters', role: 'tablist' }), desc = h('p', { 'class': 'rk-desc' }), list = h('ul', { 'class': 'rows rk-list' });
      var pin = h('button', { type: 'button', 'class': 'rk-pin' }), io = null;
      body.appendChild(tabs); body.appendChild(desc); body.appendChild(list); body.appendChild(pin); pin.hidden = true;
      function note(text) { list.textContent = ''; pin.hidden = true; list.appendChild(h('li', { 'class': 'pn-note', text: text })); }
      function drawRank() {
        tabs.textContent = ''; closeRkMenu();
        [['level', t('tLevel')], ['coins', t('tCoins')], ['words', t('tWords')], ['streak', t('tStreak')], ['worth', t('tWorth')], ['elo', t('tChess')]].forEach(function (tb) {
          var b = h('button', { type: 'button', 'class': 'tab', role: 'tab', 'aria-selected': String(rankTab === tb[0]), text: tb[1], onclick: function () { rankTab = tb[0]; drawRank(); } });
          tabs.appendChild(b);
          if (rankTab === tb[0]) setTimeout(function () { if (b.scrollIntoView && tabs.scrollWidth > tabs.clientWidth) tabs.scrollLeft = Math.max(0, b.offsetLeft - tabs.offsetLeft - 8); }, 0);
        });
        pxText(desc, t('rkD_' + rankTab));
        if (io) { io.disconnect(); io = null; }
        if (!rankCache) return note(t('loading'));
        if (!rankCache.length) return note(t('rankEmpty'));
        list.textContent = '';
        var staffNow = isStaffMe() && sb, all = rankCache.slice().sort(function (a, b) { return rankVal(b, rankTab) - rankVal(a, rankTab); });
        var shown = all.slice(0, staffNow ? 300 : 50), myRow = null, myI = -1;
        all.forEach(function (r, i) { if (me && r.id === me.id) myI = i; });
        shown.forEach(function (r, i) {
          var lvN = lvInfo(r.xp || 0).l, mineRow = me && r.id === me.id;
          var visitB = mineRow || !sb ? null : h('button', { type: 'button', 'class': 'gbuy', text: t('visit'), 'aria-label': t('visit') + ': ' + r.name, onclick: function () { visit(r); } });
          var moreB = staffNow && !mineRow && !r.staff ? h('button', { type: 'button', 'class': 'rk-more', 'aria-label': t('moreT') + ': ' + r.name, 'aria-haspopup': 'menu', 'aria-expanded': 'false', text: '⋯', onclick: function () { rowMenu(this, r); } }) : null;
          var li = h('li', { 'class': 'row rk-row' + (mineRow ? ' me-row' : '') }, [
            h('span', { 'class': 'rank' + (i < 3 ? ' r' + (i + 1) : ''), text: String(i + 1) }), rkAvatar(r.name, r.skin),
            h('span', { 'class': 'grow' }, [
              h('span', { 'class': 'rk-l1' }, [chessNm(h('span', { 'class': 'rk-nm', text: r.name + (mineRow ? ' (' + t('you') + ')' : '') }), r), rkStar(lvN)]),
              h('span', { 'class': 'rk-l2' }, [cefrBadge(r.cefr || null)].concat(rankTab === 'elo' ? [chessRankTag(r.elo || 100)] : []))]),
            rkValue(r, rankTab), visitB, moreB]);
          if (mineRow) myRow = li;
          list.appendChild(li);
        });
        // my own row stays in sight at the bottom while it is scrolled away (or not in the top list at all)
        pin.textContent = '';
        if (myI < 0 || !me) { pin.hidden = true; return; }
        var mr = all[myI];
        pin.appendChild(h('b', { 'class': 'rk-pk', text: t('youRank', { n: myI + 1 }) }));
        pin.appendChild(rkAvatar(mr.name, mr.skin));
        pin.appendChild(h('span', { 'class': 'rk-nm', text: mr.name }));
        pin.appendChild(rkStar(lvInfo(mr.xp || 0).l));
        pin.appendChild(rkValue(mr, rankTab));
        pin.onclick = function () { if (myRow) myRow.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); };
        if (!myRow) { pin.hidden = false; return; }
        pin.hidden = true;
        if (window.IntersectionObserver) {
          io = new IntersectionObserver(function (es) { es.forEach(function (e) { pin.hidden = e.isIntersecting; }); }, { root: body, threshold: .6 });
          io.observe(myRow);
        }
      }
      drawRank();
      if (!sb) return;
      flush();
      sb.rpc('farm_leaderboard').then(function (res) {
        if (res.error) return note(t('rankErr'));
        rankCache = (res.data || []).filter(function (r) { return (me && r.id === me.id) || !isTestName(r.name); }).map(function (r) {
          // show my own row with what is on screen now, even before the last save lands
          if (me && r.id === me.id && farm) return { id: r.id, name: me.name, worth: worthOf(farm, coins()), plots: farm.owned.length, words: totalLearned(), rest: farm.rest || 0, streak: liveStreak(), mine: true, xp: farm.xp || 0, coins: coins(), cefr: myCefr(), staff: !!r.staff, skin: farm.skin || 'farmer', elo: r.elo || 100 };
          return r;
        });
        drawRank();
      }, function () { note(t('rankErr')); });
    });
  }
  function banPlayer(r, btn) {
    btn.disabled = true;
    sb.rpc('farm_ban', { pid: r.id, why: t('banReason') }).then(function (res) {
      if (res.error) { btn.disabled = false; return toast(/admin|yourself|staff/.test(res.error.message || '') ? t('banStaff') : t('banErr')); }
      rankCache = (rankCache || []).filter(function (x) { return x.id !== r.id; });
      sfx('buy'); toast(t('banDone', { name: r.name })); openBoard('rank');
    }, function () { btn.disabled = false; toast(t('banErr')); });
  }
  function drawBans(body) {
    var list = h('ul', { 'class': 'rows' });
    body.appendChild(h('p', { 'class': 'pn-note', text: t('bansNote') })); body.appendChild(list);
    list.appendChild(h('li', { 'class': 'pn-note', text: t('loading') }));
    sb.rpc('farm_bans_list').then(function (res) {
      list.textContent = '';
      if (res.error) return list.appendChild(h('li', { 'class': 'pn-note', text: t('rankErr') }));
      if (!(res.data || []).length) return list.appendChild(h('li', { 'class': 'pn-note', text: t('bansEmpty') }));
      res.data.forEach(function (b) {
        var d = b.banned_at ? new Date(b.banned_at).toLocaleDateString(lang === 'en' ? 'en-GB' : 'vi-VN') : '';
        list.appendChild(h('li', { 'class': 'row rk-row' }, [rkAvatar(b.name || '?'),
          h('span', { 'class': 'grow' }, [h('span', { 'class': 't', text: b.name || '?' }), h('span', { 'class': 's', text: (b.reason ? b.reason + ' · ' : '') + t('banBy', { who: b.banned_by || '?', d: d }) })]),
          h('button', { type: 'button', 'class': 'gbuy blue', text: t('unbanBtn'), onclick: function () {
            var btn = this; sure(btn, function () {
              btn.disabled = true;
              sb.rpc('farm_unban', { uid: b.user_id }).then(function (r2) {
                if (r2.error) { btn.disabled = false; return toast(t('rankErr')); }
                rankCache = null; toast(t('unbanDone')); openBoard('bans');
              }, function () { btn.disabled = false; toast(t('rankErr')); });
            });
          } })]));
      });
    }, function () { list.textContent = ''; list.appendChild(h('li', { 'class': 'pn-note', text: t('rankErr') })); });
  }
  function visit(r) {
    sb.rpc('farm_visit', { pid: r.id }).then(function (res) {
      if (res.error || !res.data) { toast(t('rankErr')); return; }
      var pg = {}; (res.data.prog || []).forEach(function (x) { pg[x[0]] = { box: x[1], due_on: '2999-01-01' }; });
      visitView = { name: res.data.name || r.name, farm: cleanFarm(res.data.farm) || cleanFarm(newFarm()), prog: pg };
      mode = 'visit'; closePanel(); syncHerd();
      player.x = A.spawn.x; player.y = A.spawn.y; player.path = null; player.then = null; player.sitting = false;
      visitBar.textContent = '';
      visitBar.appendChild(h('span', { text: t('visiting', { name: visitView.name }) }));
      visitBar.appendChild(h('button', { type: 'button', text: t('goHome'), onclick: goHome }));
      visitBar.hidden = false; questBtn.hidden = true; gbtnsEl.hidden = true; hudEls[0].hidden = true;
    }, function () { toast(t('rankErr')); });
  }
  function goHome() {
    visitView = null; mode = 'play'; visitBar.hidden = true; gbtnsEl.hidden = false; hudEls[0].hidden = false;
    syncHerd(); player.x = A.spawn.x; player.y = A.spawn.y; player.path = null; player.sitting = false; refreshHud();
    canvas.focus({ preventScroll: true });
  }
  function openSettings() {
    openPanel(t('setT'), me ? '· ' + me.name : null, function (body) {
      function toggleRow(label, val, on) {
        var cb = h('input', { type: 'checkbox' }); cb.checked = val; cb.addEventListener('change', function () { on(cb.checked); });
        return h('label', { 'class': 'toggle-row' }, [h('span', { text: label }), cb]);
      }
      if (farm && mode === 'play') {
        var li = lvInfo(farm.xp), nx = li.l < MAX_LV ? lvUnlocks(li.l + 1) : [];
        body.appendChild(h('div', { 'class': 'lvbox' }, [
          h('div', { 'class': 'lvtop' }, [h('b', { text: t('lvT', { n: li.l }) }), h('span', { text: li.l < MAX_LV ? t('lvXP', { x: li.x, need: li.need }) : t('lvMax') })]),
          h('div', { 'class': 'lvbar' }, [h('i', { style: 'width:' + Math.round(100 * li.x / li.need) + '%' })]),
          nx.length ? h('p', { 'class': 'pn-note', text: t('lvNext', { n: li.l + 1, w: nx.join(', ') }) }) : null,
          h('p', { 'class': 'pn-note', text: t('lvHow') })]));
      }
      // what the phone's Menu used to hold: language, map, full screen, report, the website's menu
      body.appendChild(h('div', { 'class': 'set-lang' }, [h('span', { text: t('setLangL') }), h('div', { 'class': 'set-seg', role: 'group', 'aria-label': t('langAria') }, [['vi', 'Tiếng Việt'], ['en', 'English']].map(function (x) {
        return h('button', { type: 'button', 'class': lang === x[0] ? 'on' : '', 'aria-pressed': String(lang === x[0]), text: x[1], onclick: function () { if (lang !== x[0]) { setLang(x[0]); openSettings(); } } });
      }))]));
      function quick(icon, label, fn) { return h('button', { type: 'button', 'class': 'set-q', html: icon + '<span>' + label + '</span>', onclick: function () { closePanel(); fn(); } }); }
      body.appendChild(h('div', { 'class': 'set-quick' }, [
        mode === 'play' || mode === 'visit' ? quick(ICON.map, t('bMap'), function () { setOverview(!overview); }) : null,
        dk() || (fsOk && !standalone) ? quick(isFull() ? ICON.shrink : ICON.expand, isFull() ? t('setFullOff') : t('bFull'), function () { setFull(!isFull()); }) : null,
        !dk() && installEvt ? quick(ICON.gift, t('instB'), function () { doInstall(); }) : null,
        !dk() && !fsOk && !standalone && touchy ? quick(ICON.pin, t('fsT'), function () { fsGuide(); }) : null,
        mode === 'play' ? quick(ICON.grammar, t('bGram'), function () { if (!hbGo('gram')) openGrammar(); }) : null,
        quick(ICON.report, t('bReport'), openReport),
        dk() && mode === 'play' ? quick(ICON.compass, t('keysT'), function () { showKeyHint(true); }) : null,
        dk() ? quick(ICON.menu, t('siteMenu'), function () { if (isFull()) setFull(false); var tg = doc.querySelector('.site-header .menu-toggle'); if (tg) setTimeout(function () { tg.click(); }, 60); }) : null,
        dk() ? null : quick(ICON.shield, t('setAcct'), function () { location.href = 'portal.html?lang=' + lang; }),
        dk() ? null : quick(ICON.house, t('setHomePage'), function () { location.href = './'; })]));
      if (farm && mode === 'play') body.appendChild(h('button', { type: 'button', 'class': 'gbuy blue', style: 'width:100%;margin:0 0 .8rem', text: '{@shirt} ' + t('skWardT'), onclick: openWardrobe }));
      // the voice's volume, with a button to hear it
      var vNum = h('b', { 'class': 'vol-n', text: voiceVol ? voiceVol + '%' : t('voiceOff') });
      var vIn = h('input', { type: 'range', min: '0', max: '100', step: '5', value: String(voiceVol), 'aria-label': t('voiceVol'), id: 'voice-vol' });
      var tryT = 0;
      vIn.addEventListener('input', function () {
        voiceVol = parseInt(vIn.value, 10) || 0; vNum.textContent = voiceVol ? voiceVol + '%' : t('voiceOff');
        try { localStorage.setItem('pollan-farm-voice', String(voiceVol)); } catch (e) {}
        if (voiceGain) voiceGain.gain.value = voiceLevel();
        clearTimeout(tryT); tryT = setTimeout(function () { speak('apple'); }, 350);
      });
      body.appendChild(h('div', { 'class': 'vol-row' }, [h('label', { 'for': 'voice-vol' }, [h('span', { 'aria-hidden': 'true', html: ICON.speak }), t('voiceVol')]), vNum,
        h('div', { 'class': 'vol-ctl' }, [vIn, h('button', { type: 'button', 'class': 'gbuy blue vol-try', text: t('voiceTry'), onclick: function () { speak('apple'); } })])]));
      if (MUSIC) body.appendChild(h('button', { type: 'button', 'class': 'gbuy', style: 'width:100%;min-height:48px;margin:.2rem 0 .6rem', text: '{@music} ' + t('musicL'), onclick: function () { try { MUSIC.open(); } catch (e) { if (window.console) console.error(e); } } }));
      body.appendChild(toggleRow(t('sound'), soundOn, function (v) { soundOn = v; setPref('sound', v); if (v) sfx('coin'); }));
      body.appendChild(toggleRow(t('motion'), calm, function (v) { calm = v; setPref('calm', v); }));
      if (LIVE && me && mode === 'play') LIVE.settings(body, toggleRow);   // other players and the chat
      body.appendChild(h('button', { type: 'button', 'class': 'gbuy', style: 'width:100%;margin:1rem 0 .6rem', text: t('tabHow'), onclick: function () { openBoard('how'); } }));
      body.appendChild(h('button', { type: 'button', 'class': 'gbuy', style: 'width:100%;margin:0 0 .6rem', text: t('tutAgain'), onclick: openTutorial }));
      if (mode === 'play') {
        var nameIn = h('input', { type: 'text', maxlength: '30', id: 'rename-in', autocomplete: 'off' }), nErr = h('p', { 'class': 'err', role: 'alert', hidden: true });
        nameIn.value = me.name;
        var saveB = h('button', { type: 'submit', 'class': 'gbuy blue', text: t('rename') });
        body.appendChild(h('form', { 'class': 'rename', onsubmit: function (e) {
          e.preventDefault();
          var name = nameIn.value.trim();
          if (!name || name.length > 30) { nErr.textContent = t('nameBad'); nErr.hidden = false; return; }
          if (name === me.name) return;
          saveB.disabled = true; nErr.hidden = true;
          sb.from('word_players').update({ name: name }).eq('id', me.id).then(function (r) {
            saveB.disabled = false;
            if (r.error) { nErr.textContent = t('saveErr'); nErr.hidden = false; return; }
            me.name = name; rankCache = null; refreshHud(); toast(t('renamed', { name: name })); sfx('coin');
            var sub = panel.querySelector('.pn-head .sub'); if (sub) sub.textContent = '  · ' + name;
          }, function () { saveB.disabled = false; nErr.textContent = t('saveErr'); nErr.hidden = false; });
        } }, [h('label', { 'for': 'rename-in', text: t('nameL') }), h('div', { 'class': 'add-row' }, [nameIn, saveB]), nErr]));
        if (players.length > 1) body.appendChild(h('button', { type: 'button', 'class': 'gbuy', style: 'width:100%;margin-top:1rem', text: t('switchC'), onclick: function () { closePanel(); flush(); showWho(); } }));
      }
    });
  }

  /* ---------- overlays: log in, waiting, errors, who is playing ---------- */
  function showOverlay(nodes) { overlay.textContent = ''; nodes.forEach(function (n) { overlay.appendChild(n); }); overlay.hidden = false; showHud(false); visitBar.hidden = true; }
  function toDemo() { mode = 'demo'; visitView = null; syncHerd(); }
  function showGate() {
    toDemo(); setLoad(100);
    var lb = doc.querySelector('.site-header .login-btn'); if (lb) lb.setAttribute('href', 'portal.html?from=farm&lang=' + lang);
    showOverlay([h('section', { 'class': 'card' }, [h('h2', { text: t('gateT') }), h('p', { text: t('gateD') }), h('p', { 'class': 'muted', text: t('gateNote') }), lang === 'en' ? h('p', { 'class': 'muted vi-note', lang: 'vi', text: VI.gateNote }) : null, h('a', { 'class': 'btn btn-primary', href: 'portal.html?from=farm&lang=' + lang, text: t('gateBtn') })])]);
  }
  function showMessage(title, text, retry) {
    toDemo(); if (title !== t('loading')) setLoad(100);
    showOverlay([h('section', { 'class': 'card' }, [h('h2', { text: title }), text ? h('p', { text: text }) : null, retry ? h('button', { 'class': 'btn btn-primary', type: 'button', text: t('retry'), onclick: function () { location.reload(); } }) : null])]);
  }
  /* one character per account (older accounts may still have 2 to pick from) */
  var MAX_CHARS = 1;
  function showWho() {
    if (LIVE) LIVE.stop();
    if (CHESS) { try { CHESS.stop(); } catch (e) { console.error(e); } }
    toDemo(); setLoad(100);
    var err = h('p', { 'class': 'err', role: 'alert', hidden: true });
    var input = h('input', { type: 'text', maxlength: '30', placeholder: t('namePh'), 'aria-label': t('namePh'), autocomplete: 'off' });
    var addBtn = h('button', { 'class': 'btn btn-primary', type: 'submit', text: players.length ? t('addC') : t('add') });
    var litCb = h('input', { type: 'checkbox' });
    var form = h('form', { 'class': 'add-row', onsubmit: function (e) {
      e.preventDefault();
      var name = input.value.trim(); if (!name) { input.focus(); return; }
      addBtn.disabled = true; err.hidden = true; wantLittle = litCb.checked;
      sb.from('word_players').insert({ name: name }).select('*').single().then(function (r) {
        addBtn.disabled = false;
        if (r.error || !r.data) {
          if (!/too many/.test((r.error && r.error.message) || '')) { err.textContent = t('saveErr'); err.hidden = false; return; }
          // already has one (made on another device): reload the list
          return sb.from('word_players').select('id,name,pearls,streak,last_play,created_at,farm').order('created_at').then(function (pr) {
            if (pr.data) players = pr.data; showWho();
          });
        }
        players.push(r.data); choose(r.data);
      }, function () { addBtn.disabled = false; err.textContent = t('saveErr'); err.hidden = false; });
    } }, [input, addBtn]);
    var list = h('ul', { 'class': 'chips' }, players.map(function (p) {
      return h('li', null, [h('button', { type: 'button', 'class': 'chip', onclick: function () { choose(p); } }, [avatar(p.name), p.name])]);
    }));
    var kids = [h('h2', { text: players.length ? t('pickT') : t('whoT') }), h('p', { text: players.length ? t('whoD') : t('whoFirst') })];
    if (players.length) kids.push(list);
    if (players.length < MAX_CHARS) { if (players.length) kids.push(h('p', { 'class': 'muted', text: t('addNote') })); kids.push(form); }
    kids.push(err);
    showOverlay([h('section', { 'class': 'card' }, kids)]);
    if (!players.length) input.focus();
  }
  function choose(p) {
    me = p; farm = null; prog = {};
    try { localStorage.setItem('pollan-farm-player', p.id); } catch (e) {}
    showMessage(t('loading'), '');
    loadProgress().then(function () {
      farm = cleanFarm(me.farm);
      var fresh = !farm;
      if (fresh) { farm = newFarm(); me.pearls = START_COINS; if (wantLittle) farm.little = true; }
      else if (farm.upgraded) { me.pearls = Math.max((me.pearls || 0) + farm.upgraded - 1, 1500); delete farm.upgraded; fresh = true; }
      mode = 'play'; visitView = null; syncHerd(); wantLittle = false;
      if (LIVE) LIVE.start();
      if (CHESS) { try { CHESS.start(); } catch (e) { console.error(e); } }
      iosTipOnce();
      if (upgradeLearning()) fresh = true;
      if (farm.xp == null) { farm.xp = startXP(); fresh = true; }
      truckGo = -1; if (ensureTruck()) fresh = true;
      if (fresh) { statsDirty = true; queueFarm(); }
      player.x = A.spawn.x; player.y = A.spawn.y; player.dir = 'down'; player.path = null; player.then = null; player.sitting = false;
      cam.x = player.x; cam.y = player.y;
      overlay.hidden = true; showHud(true); gbtnsEl.hidden = false; lastAct = ''; refreshHud(); dragonGift();
      clearInterval(mkTimer); setTimeout(mkPoll, 2500); mkTimer = setInterval(function () { if (!busy()) mkPoll(); }, 90000);
      if (!farm.tut && totalLearned() === 0) openTutorial(); else showJoyHint();   // a new student gets the short guide first
      if (standalone && !isFull()) setFullQuiet();   // opened from the Home Screen: fill the screen
      if (!fresh && farm.seen && Date.now() - farm.seen > 10 * 60000) {
        var gone = dayAt(cycSec(farm)) - dayAt(cycSec(farm, farm.seen));
        setTimeout(function () { toast(gone > 0 ? t('awayT', { n: gone }) : t('awayT0')); }, 1500);
      }
      farm.seen = Date.now();
      canvas.focus({ preventScroll: true }); setLoad(100);
    }, function () { showMessage(t('errT'), t('errD'), true); });
  }
  /* farms saved before learning became required: keep the areas already open, give each crop a word and water it */
  function upgradeLearning() {
    var changed = false, now = Date.now();
    if (!farm.zt) { farm.zt = {}; for (var zi = 1; zi < AREAS.length && oldUnlocked(zi); zi++) farm.zt[zi] = 1; changed = true; }
    Object.keys(farm.crops).forEach(function (k) {
      var cr = farm.crops[k], def = cropDef(cr.c);
      if (cr.s == null) {
        var fr = Math.max(0, (now - (cr.t || now)) / (def.min * 60000)), part = fr * STAGES;
        cr.s = fr >= 1 ? STAGES : Math.floor(part); cr.ws = fr >= 1 ? 0 : now - (part - Math.floor(part)) * stageLen(def); cr.dry = 0; changed = true;
      }
      if (!cr.g && (!cr.w || !WORD[cr.w])) { var pw = pickWord(keyArea(k)); if (pw) { cr.w = pw.id; changed = true; } }
    });
    return changed;
  }
  function loadProgress() {
    function page(from) {
      return sb.from('word_progress').select('word_id,box,due_on,learned_on,wrong').eq('player_id', me.id).range(from, from + 999).then(function (r) {
        if (r.error) throw r.error;
        r.data.forEach(function (row) { prog[row.word_id] = row; });
        if (r.data.length === 1000) return page(from + 1000);
      });
    }
    return page(0);
  }

  /* ---------- the new-word card, reviews and practice ---------- */
  var Q = null;
  function others(w, n, key) {
    var pool = ALL.filter(function (x) { return x !== w && x.area === w.area && !x.little === !w.little && x[key].toLowerCase() !== w[key].toLowerCase(); });
    var nearW = shuffle(pool.filter(function (x) { return x.topic === w.topic; })), far = shuffle(pool.filter(function (x) { return x.topic !== w.topic; }));
    var out = [], seen = {}; seen[w[key].toLowerCase()] = 1;
    nearW.slice(0, 2).concat(far).forEach(function (x) { var k = x[key].toLowerCase(); if (out.length < n && !seen[k]) { seen[k] = 1; out.push(x); } });
    return out;
  }
  function openDlg() { resetInput(); if (typeof dlg.showModal === 'function') { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute('open', ''); }
  function closeDlg() { if (typeof dlg.close === 'function' && dlg.open) dlg.close(); else dlg.removeAttribute('open'); }
  function exampleNode(w) {
    var ex = w.ex, i = ex.toLowerCase().indexOf(w.en.toLowerCase());
    if (i < 0) return h('p', { 'class': 'ex-en', text: ex });
    return h('p', { 'class': 'ex-en' }, [ex.slice(0, i), h('b', { text: ex.slice(i, i + w.en.length) }), ex.slice(i + w.en.length)]);
  }
  /* "+1 Từ mới": shown when a seed is sown; the crop goes in when the player taps "Trồng cây" */
  function wordCard(w, onPlant) {
    Q = null; dlg.textContent = '';
    warm([w]);
    var plantB = h('button', { type: 'button', 'class': 'btn btn-primary plant-btn', html: ICON.sprout + '<span>' + t('plantNow') + '</span>', onclick: function () { onPlant(); } });
    dlg.appendChild(h('div', { 'class': 'play newword' }, [
      h('div', { 'class': 'play-top' }, [h('span', { 'class': 'newbadge', text: t('newWordT') }), h('span', { style: 'flex:1' }),
        h('button', { type: 'button', 'class': 'icon-btn', 'aria-label': t('close'), html: ICON.close, onclick: quit })]),
      h('div', { 'class': 'flash' }, [
        w.pic ? picEl(w, 'big') : null,
        h('p', { 'class': 'word' }, [w.en, ' ', speakBtn(w.en)]),
        w.ipa ? h('p', { 'class': 'ipa-line' }, [ipaEl(w)]) : null,
        h('p', { 'class': 'meta' }, [w.pos ? h('span', { 'class': 'pos', text: posLabel(w.pos) }) : null, cefrEl(w)]),
        h('p', { 'class': 'meaning', text: w.vi }),
        w.ex ? h('div', { 'class': 'example' }, [exampleNode(w), w.exVi ? h('p', { 'class': 'ex-vi', text: w.exVi }) : null]) : null,
        plantB
      ])
    ]));
    openDlg(); speak(w.en);
    plantB.focus();
  }
  /* one question in the dialog for a farm action (sowing check, watering, harvest, animals) */
  function later(fn, ms) { setTimeout(fn, ms || 1000); }
  function backToFarm() { Q = null; closeDlg(); refreshHud(); canvas.focus({ preventScroll: true }); }
  function focusBtn(fb) { var b = fb.querySelector('.btn'); if (b) b.focus({ preventScroll: true }); }
  function oneFrame(title, kids) {
    Q = null; dlg.textContent = '';
    dlg.appendChild(h('div', { 'class': 'play one' }, [
      h('div', { 'class': 'play-top' }, [h('span', { 'class': 'newbadge', text: title }), h('span', { style: 'flex:1' }),
        h('button', { type: 'button', 'class': 'icon-btn', 'aria-label': t('close'), html: ICON.close, onclick: quit })])
    ].concat(kids)));
    openDlg();
  }
  function oneChoice(title, w, ask, prompt, key, done) {
    var options = shuffle([w].concat(others(w, 3, key))), fb = h('div', { 'aria-live': 'polite' });
    var opts = h('div', { 'class': 'opts' }, options.map(function (o, k) {
      return h('button', { type: 'button', 'class': 'opt', text: (k + 1) + '. ' + o[key], onclick: function () {
        opts.querySelectorAll('.opt').forEach(function (b) { b.disabled = true; });
        var ok = o === w; this.classList.add(ok ? 'right' : 'wrong');
        if (!ok) opts.querySelectorAll('.opt').forEach(function (b, kk) { if (options[kk] === w) b.classList.add('right'); });
        done(ok, fb);
      } });
    }));
    oneFrame(title, [h('div', { 'class': 'q' }, [h('p', { 'class': 'ask', text: ask })].concat(prompt)), opts, fb]);
    var f = opts.querySelector('.opt'); if (f) f.focus({ preventScroll: true });
  }
  /* Little Farm pictures: an emoji, a colour (#hex), a count (3*🍎) or a shape (shape:circle) */
  var SHAPES = { circle: '<circle cx="24" cy="24" r="18"/>', square: '<rect x="7" y="7" width="34" height="34" rx="3"/>', rectangle: '<rect x="2" y="12" width="44" height="24" rx="3"/>',
    triangle: '<path d="M24 5 44 41H4z"/>', star: '<path d="M24 3l6.2 13.5 14.8 1.7-11 10 3 14.6L24 35.4 11 42.8l3-14.6-11-10 14.8-1.7z"/>',
    heart: '<path d="M24 42S5 30 5 17a9.5 9.5 0 0 1 19-3 9.5 9.5 0 0 1 19 3c0 13-19 25-19 25z"/>' };
  function picEl(w, cls) {
    var p = w.pic || '', c = 'pic' + (cls ? ' ' + cls : ''), m;
    if (/^#[0-9a-f]{3,6}$/i.test(p)) return h('span', { 'class': c, 'aria-hidden': 'true' }, [h('i', { 'class': 'blob', style: 'background:' + p })]);
    if ((m = /^shape:(\w+)$/.exec(p)) && SHAPES[m[1]]) return h('span', { 'class': c, 'aria-hidden': 'true', html: '<svg viewBox="0 0 48 48" class="shape">' + SHAPES[m[1]] + '</svg>' });
    if ((m = /^(\d+)\*(.+)$/.exec(p))) { var n = Math.min(10, +m[1]), k = []; if (cls === 'mini') return h('span', { 'class': c + ' num', 'aria-hidden': 'true', text: String(n) }); for (var i = 0; i < n; i++) k.push(h('i', { text: m[2] })); return h('span', { 'class': c + ' count n' + n, 'aria-hidden': 'true' }, k); }
    return h('span', { 'class': c + ' emo', 'aria-hidden': 'true', text: p });
  }
  function picOthers(w, n) {
    var pool = LITTLE.words.filter(function (x) { return x !== w && x.pic && x.pic !== w.pic && x.en.toLowerCase() !== w.en.toLowerCase(); });
    var near = shuffle(pool.filter(function (x) { return x.topic === w.topic; })), far = shuffle(pool.filter(function (x) { return x.topic !== w.topic; }));
    return near.slice(0, Math.ceil(n / 2)).concat(far).slice(0, n);
  }
  function picChoices(w, n, onPick) {
    var options = shuffle([w].concat(picOthers(w, n - 1)));
    var box = h('div', { 'class': 'pic-opts' + (options.length > 3 ? ' four' : '') }, options.map(function (o, k) {
      return h('button', { type: 'button', 'class': 'opt pic-opt', 'aria-label': t('picN', { n: k + 1 }), onclick: function () {
        box.querySelectorAll('.opt').forEach(function (b) { b.disabled = true; });
        var ok = o === w; this.classList.add(ok ? 'right' : 'wrong');
        if (!ok) box.querySelectorAll('.opt').forEach(function (b, kk) { if (options[kk] === w) b.classList.add('right'); });
        onPick(ok);
      } }, [picEl(o)]);
    }));
    return box;
  }
  function hearBtn(w) { return canSpeak ? h('button', { type: 'button', 'class': 'speak big', 'aria-label': t('playAgain'), html: ICON.speak, onclick: function () { speak(w.en); } }) : h('p', { 'class': 'prompt', text: w.en }); }
  function onePic(title, w, n, done) {
    var fb = h('div', { 'aria-live': 'polite' }), opts = picChoices(w, n, function (ok) { done(ok, fb); });
    oneFrame(title, [h('div', { 'class': 'q' }, [h('p', { 'class': 'ask', text: t('askPic') }), hearBtn(w)]), opts, fb]);
    warm([w]); speak(w.en);
  }
  function askOne(title, w, ask, prompt, key, done) { if (w.pic) return onePic(title, w, 3, done); oneChoice(title, w, ask, prompt, key, done); }
  function normWord(x) { return String(x).toLowerCase().replace(/[‘’`]/g, "'").replace(/[-\s]+/g, ' ').replace(/[^a-z' ]/g, '').trim(); }
  function oneTyped(title, w, ask, prompt, done) {
    var fb = h('div', { 'aria-live': 'polite' }), over = false;
    var inp = h('input', { type: 'text', 'class': 'type-in', autocomplete: 'off', autocapitalize: 'none', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done', 'aria-label': ask, placeholder: t('typePh') });
    var btn = h('button', { type: 'submit', 'class': 'btn btn-primary', text: t('checkBtn') });
    var hint = w.en.split('').map(function (c) { return /[a-z]/i.test(c) ? '_' : c === ' ' ? '\u2003' : c; }).join(' ');
    var form = h('form', { 'class': 'type-row', onsubmit: function (e) {
      e.preventDefault();
      if (over) return;
      if (!inp.value.trim()) { inp.focus(); return; }
      over = true; inp.readOnly = true; btn.disabled = true;
      var ok = normWord(inp.value) === normWord(w.en);
      inp.classList.add(ok ? 'right' : 'wrong');
      done(ok, fb);
    } }, [inp, btn]);
    var hintP = h('p', { 'class': 'type-hint', text: t('pattern', { p: hint }) }), hintB = null;
    if (mode === 'play' && myPerk('hint') && farm.hd !== today()) hintB = h('button', { type: 'button', 'class': 'hint-b', text: '{@wand} ' + t('pkHintB'), onclick: function () {
      if (over) return;
      farm.hd = today(); queueFarm();
      var first = true;
      hintP.textContent = t('pattern', { p: w.en.split('').map(function (c) { if (/[a-z]/i.test(c)) { if (first) { first = false; return c.toLowerCase(); } return '_'; } return c === ' ' ? '\u2003' : c; }).join(' ') });
      hintB.remove(); try { inp.focus({ preventScroll: true }); } catch (e) {}
    } });
    oneFrame(title, [h('div', { 'class': 'q' }, [h('p', { 'class': 'ask', text: ask })].concat(prompt)), form, hintP, hintB, fb]);
    setTimeout(function () { try { inp.focus({ preventScroll: true }); } catch (e) {} }, 60);
  }
  function wrongBox(fb, w, retry) {
    sfx('wrong');
    fb.appendChild(h('p', { 'class': 'feedback no' }, [t('wrong'), h('small', { text: t('answer', { en: w.en, vi: w.vi }) })])); fb.appendChild(vocabWhy(w));
    fb.appendChild(h('div', { 'class': 'next-row two' }, [h('button', { type: 'button', 'class': 'btn btn-primary', text: t('tryAgain'), onclick: retry }), h('button', { type: 'button', 'class': 'btn btn-ghost', text: t('back'), onclick: backToFarm })]));
    speak(w.en); focusBtn(fb);
  }
  /* every answer counts towards the accuracy on the report; a missed word is counted on that word */
  function countAnswer(ok) { if (!farm) return; farm.acc = farm.acc || { r: 0, n: 0 }; farm.acc.n++; if (ok) farm.acc.r++; queueFarm(); }
  function noteAnswer(w, ok) {
    countAnswer(ok);
    if (isDue(st(w))) record(w, ok);   // a due word answered on the farm counts as its review
    else if (!ok && prog[w.id]) { prog[w.id].wrong = (prog[w.id].wrong || 0) + 1; queueSave(w.id); }
  }
  /* "Ôn tập hôm nay": the due words (or, on a day with none due, 5 learnt words); finishing it keeps the streak */
  function dailyDone() { return !!farm && farm.dr === today(); }
  function dailyWords() { var d = dueAll(); return d.length ? d.slice(0, 15) : shuffle(learnedWords()).slice(0, 5); }
  function startDaily() { var ws = dailyWords(); if (!ws.length) return toast(t('needWords')); startReview(ws, 'review', null, true); }
  /* the School test covers much of the area: 20 learnt words spread over its topics, and one question on every tense it needs (at least 3); 80% to pass */
  var TEST_WORDS = 20, TEST_PASS = .8;
  function testWords(ai) {
    var by = AR(ai).topics.map(function (tp) { return shuffle(tp.words.filter(function (w) { return !!st(w); })); }).filter(function (l) { return l.length; }), out = [];
    by = shuffle(by);
    while (out.length < TEST_WORDS && by.some(function (l) { return l.length; })) by.forEach(function (l) { if (l.length && out.length < TEST_WORDS) out.push(l.shift()); });   // one word from each topic in turn
    return shuffle(out);
  }
  function testSize(ai) { var g = gateTopics(ai).length, ng = g ? Math.min(15, Math.max(3, g)) : 0, w = Math.min(TEST_WORDS, learnedIn(ai)), n = w + ng; return { w: w, g: ng, n: n, pass: Math.ceil(n * TEST_PASS) }; }
  /* the School: what the next area still needs (words, tenses) and its test */
  function openSchool() {
    if (mode !== 'play' || !farm) return;
    var zi = -1; for (var i = 1; i < AREAS.length; i++) if (!unlocked(i)) { zi = i; break; }
    var lessons = function (ai) { return h('button', { type: 'button', 'class': 'btn btn-ghost', style: 'width:100%;min-height:44px;margin-top:.5rem', text: t('schLessons'), onclick: function () { openGrammar(ai); } }); };
    if (zi < 0) return openPanel(t('aSchool'), '', function (body) { body.appendChild(h('p', { 'class': 'pn-note', text: t('schAll') })); body.appendChild(lessons()); });
    var p = zi - 1, nd = need(p), hv = Math.min(nd, learnedIn(p)), gt = gateTopics(p), gd = gt.filter(grDone).length, ready = canTest(zi);
    openPanel(t('aSchool'), t('schFor', { n: zoneCode(zi) }), function (body) {
      function step(ok, text, extra) { return h('li', { 'class': ok ? 'ok' : '' }, [h('span', { 'class': 'sch-ck', 'aria-hidden': 'true', text: ok ? '✓' : '' }), h('span', null, [text].concat(extra || []))]); }
      var left = gt.filter(function (g) { return !grDone(g); }), shown = left.slice(0, 5);
      var tops = h('ul', { 'class': 'sch-tops' }, shown.map(function (g) { var n = Math.min(GR_NEED, farm.gram[g.id] || 0); return h('li', { text: n + '/' + GR_NEED + ' · ' + g.name }); })
        .concat(left.length > shown.length ? [h('li', { text: t('schMore', { n: left.length - shown.length }) })] : []));
      body.appendChild(h('p', { 'class': 'pn-note', text: t('schNeed', { n: zoneCode(zi) }) }));
      body.appendChild(h('ol', { 'class': 'sch-steps' }, [step(hv >= nd, t('schWords', { need: nd, prev: zoneCode(p), have: hv })), gt.length ? step(gd >= gt.length, t('schGram', { d: gd, t: gt.length }), [tops]) : null, step(quizDone(p), t('schQuiz', { prev: zoneCode(p) })), step(false, t('schTest', { n: testSize(p).n, p: testSize(p).pass }))]));
      body.appendChild(h('button', { type: 'button', 'class': 'gbuy', style: 'width:100%;min-height:48px', disabled: !ready, text: ready ? t('schGo') : t('schNotYet'), onclick: function () { closePanel(); startTest(zi); } }));
      body.appendChild(lessons(p));
    });
  }
  /* the 10-word test that opens area ai: words learnt in the area before it, no second tries, 8 to pass */
  function startTest(ai) {
    if (!canTest(ai)) return;
    var gt = shuffle(gateTopics(ai - 1)), ng = testSize(ai - 1).g;
    var pool = testWords(ai - 1);
    if (!pool.length) return;
    var queue = pool.map(function (w) {   // harder kinds as the level goes up: A1 meaning / English word / listening; A2 adds spelling; from B1 mostly the English word, listening and spelling
      var ty = w.cefr === 'A1' ? ['meaning', 'word', 'listen'] : w.cefr === 'A2' ? ['meaning', 'word', 'listen', 'spell'] : ['word', 'word', 'listen', 'spell', 'meaning'];
      ty = ty.filter(function (k) { return (k !== 'listen' || canSpeak) && (k !== 'spell' || spellable(w)); });
      return { w: w, type: ty[Math.floor(Math.random() * ty.length)] };
    });
    for (var gi = 0; gi < ng; gi++) { var gg = gt[gi % gt.length]; queue.push({ type: 'gram', g: gg, q: gg.qs[Math.floor(Math.random() * gg.qs.length)] }); }
    queue = shuffle(queue);
    warm(pool);
    Q = { mode: 'test', zone: ai, title: t('testT', { n: zoneCode(ai) }), words: pool, queue: queue, done: 0, total: queue.length, right: 0, coins: 0, answered: 0, boost: 0 };
    openDlg(); nextStep();
  }
  function startQuiz(ai) {
    if (!canQuiz(ai)) return;
    var pool = testWords(ai).slice(0, QUIZ_N); if (!pool.length) return;
    var queue = pool.map(function (w) {   // the same kinds of question as the School test for this level
      var ty = w.cefr === 'A1' ? ['meaning', 'word', 'listen'] : w.cefr === 'A2' ? ['meaning', 'word', 'listen', 'spell'] : ['word', 'word', 'listen', 'spell', 'meaning'];
      ty = ty.filter(function (k) { return (k !== 'listen' || canSpeak) && (k !== 'spell' || spellable(w)); });
      return { w: w, type: ty[Math.floor(Math.random() * ty.length)] };
    });
    warm(pool);
    Q = { mode: 'quiz', zone: ai, title: t('quizT', { n: zoneCode(ai) }), words: pool, queue: queue, done: 0, total: queue.length, right: 0, coins: 0, answered: 0, boost: 0 };
    openDlg(); nextStep();
  }
  function quizBox(ai) {   // on the area's sign: what is left before the next area, and the quiz
    var nd = need(ai), hv = Math.min(nd, learnedIn(ai)), gt = gateTopics(ai), gd = gt.filter(grDone).length, done = quizDone(ai), ok = canQuiz(ai);
    function step(on, text) { return h('li', { 'class': on ? 'ok' : '' }, [h('span', { 'class': 'sch-ck', 'aria-hidden': 'true', text: on ? '✓' : '' }), h('span', { text: text })]); }
    return h('div', { 'class': 'quiz-box' }, [h('strong', { text: '{@star} ' + t('quizH', { n: zoneCode(ai + 1) }) }),
      h('ol', { 'class': 'sch-steps' }, [step(hv >= nd, t('schWords', { need: nd, prev: zoneCode(ai), have: hv })), gt.length ? step(gd >= gt.length, t('schGram', { d: gd, t: gt.length })) : null, step(done, t('quizStep', { n: QUIZ_N, p: QUIZ_PASS }))]),
      done ? h('p', { 'class': 'pn-note', text: '{@school} ' + t('quizDoneN', { n: zoneCode(ai + 1) }) })
        : h('button', { type: 'button', 'class': 'gbuy', style: 'width:100%;min-height:48px', disabled: !ok, text: ok ? t('quizGo') : t('quizNotYet'), onclick: function () { closePanel(); startQuiz(ai); } })]);
  }
  /* "Báo cáo": a card to screenshot and send to the teacher */
  function grReport() {   // topics done, the topic now, accuracy per topic and the 5 most-missed topics
    var rows = [], r = 0, n = 0, cur = grCurrent(), open = GRAMMAR.filter(function (g) { return unlocked(g.area); });
    GRAMMAR.forEach(function (g) { var v = farm.ga && farm.ga[g.id]; if (v && v[1]) { rows.push({ g: g, r: v[0], n: v[1] }); r += v[0]; n += v[1]; } });
    function pc(x) { return Math.round(100 * x.r / x.n) + '%'; }
    var kids = [h('h4', { text: t('rGramT') }),
      h('p', { 'class': 'rp-meta' }, [t('rGramDone', { d: grDoneCount(), t: open.length }), h('br'), cur ? t('rGramNow', { t: cur.name, d: Math.min(GR_NEED, farm.gram[cur.id] || 0), n: GR_NEED }) : t('rGramAllDone'),
        n ? h('br') : null, n ? t('rGramAcc', { p: Math.round(100 * r / n), r: r, n: n }) : null])];
    if (!n) { kids.push(h('p', { 'class': 'rp-none', text: t('rGramNone') })); return kids; }
    kids.push(h('p', { 'class': 'rp-sub', text: t('rGramTopic') }), h('ul', { 'class': 'rp-miss rp-acc' }, rows.map(function (x) {
      return h('li', null, [h('span', { 'class': 'wd', text: x.g.name }), h('span', { 'class': 'n ' + (x.r === x.n ? 'ok' : ''), text: pc(x) + ' · ' + x.r + '/' + x.n })]);
    })));
    var weak = rows.filter(function (x) { return x.n > x.r; }).sort(function (a, b) { return (b.n - b.r) - (a.n - a.r) || a.r / a.n - b.r / b.n; }).slice(0, 5);
    if (weak.length) kids.push(h('p', { 'class': 'rp-sub', text: t('rWeakT') }), h('ol', { 'class': 'rp-miss' }, weak.map(function (x) {
      return h('li', null, [h('span', { 'class': 'wd', text: x.g.name }), h('span', { 'class': 'n', text: t('rTimes', { n: x.n - x.r }) })]);
    })));
    return kids;
  }
  function openReport() {
    if (!me || !farm) return;
    Q = null; dlg.textContent = '';
    var acc = farm.acc || { r: 0, n: 0 }, pct = acc.n ? Math.round(100 * acc.r / acc.n) : null;
    var ids = Object.keys(prog), sure = ids.filter(function (id) { return prog[id].box >= 6; }).length;
    var missed = ids.map(function (id) { return { w: WORD[id], n: prog[id].wrong || 0 }; }).filter(function (x) { return x.w && x.n > 0; })
      .sort(function (a, b) { return b.n - a.n || (a.w.en < b.w.en ? -1 : 1); }).slice(0, 10);
    var d = new Date(), date = pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(), ca = currentArea();
    function stat(v, label, sub) { return h('div', { 'class': 'rp-stat' }, [h('b', { text: String(v) }), h('span', { text: label }), sub ? h('small', { text: sub }) : null]); }
    var card = h('div', { 'class': 'report' }, [
      h('div', { 'class': 'rp-head' }, [h('img', { src: 'img/logo-mark-128.png', alt: '', width: '48', height: '48' }), h('div', null, [h('p', { 'class': 'rp-k', text: t('reportSub') }), h('h3', { text: t('reportT') })])]),
      h('div', { 'class': 'rp-who' }, [
        h('p', { 'class': 'rp-name' }, [h('span', { text: t('rName') + ': ' }), h('b', { text: me.name })]),
        h('p', { 'class': 'rp-meta', text: t('rDate') + ' ' + date + ' · ' + t('rZone') + ': ' + (littleNow() ? t('littleT') + ' · ' + LITTLE.cefr : t('zone', { n: zoneCode(ca) })) }),
      ]),
      h('div', { 'class': 'rp-stats' }, [
        stat(fmtNum(totalLearned()), t('rWords'), t('rSure') + ': ' + sure),
        stat(pct == null ? '–' : pct + '%', t('rAcc'), pct == null ? t('rNoAcc') : t('rAnswers', { r: fmtNum(acc.r), n: fmtNum(acc.n) })),
        stat(liveStreak(), t('rStreak'), '{@flame}')
      ]),
      h('h4', { text: t('rMissed') }),
      missed.length ? h('ol', { 'class': 'rp-miss' }, missed.map(function (x) {
        return h('li', null, [h('span', { 'class': 'wd' }, [h('b', { text: x.w.en }), ' ', h('span', { 'class': 'vi', text: x.w.vi })]), h('span', { 'class': 'n', text: t('rTimes', { n: x.n }) })]);
      })) : h('p', { 'class': 'rp-none', text: t('rNoMiss') }),
      GRAMMAR.length && !littleNow() ? h('div', { 'class': 'rp-gr' }, grReport()) : null
    ]);
    dlg.appendChild(h('div', { 'class': 'play rp-wrap' }, [
      h('div', { 'class': 'play-top' }, [h('span', { style: 'flex:1' }), h('button', { type: 'button', 'class': 'icon-btn', 'aria-label': t('close'), html: ICON.close, onclick: quit })]),
      card, h('p', { 'class': 'rp-shot', text: t('rShot') }),
      h('div', { 'class': 'next-row' }, [h('button', { type: 'button', 'class': 'btn btn-primary', text: t('back'), onclick: backToFarm })])
    ]));
    openDlg();
  }
  /* ---------- speaking: say the word into the microphone; the browser's own (free) speech recognition gives a 1–10 score ----------
     It tells whether the computer understood the word, not a full pronunciation grade. Opera and Firefox have no working
     recognition, so there the speaking step is simply left out. */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var canSay = !!SR && !/OPR\/|Opera|OPT\/|Firefox|FxiOS/.test(navigator.userAgent), sayOff = false, sayRec = null, SAY_PASS = 8, SAY_COINS = 5;
  var NUMW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  function hush() {   // stop the word audio so the microphone does not hear the game
    recSeq++; if (recSrc) { try { recSrc.stop(); } catch (e) {} recSrc = null; }
    if (elA) { try { elA.pause(); } catch (e) {} }
    if (canTTS) { try { speechSynthesis.cancel(); } catch (e) {} }
  }
  function sayNorm(x) {
    return String(x || '').toLowerCase().replace(/[’‘`]/g, "'").replace(/\b(\d{1,2})\b/g, function (m, d) { return NUMW[+d] || m; })
      .replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function editDist(a, b) {
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) d[i] = [i];
    for (j = 1; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }
  /* the computer's best guess is the word: 7 + up to 3 for how sure it was; the word only among its other guesses: 7;
     something else: by how close the spelling of what it heard is */
  function sayScore(target, alts) {
    var tg = sayNorm(target), best = 1;
    alts.forEach(function (a, i) {
      var tx = sayNorm(a.text), c = a.conf > 0 && a.conf <= 1 ? a.conf : .8, sc;
      var exact = tx === tg || ((' ' + tx + ' ').indexOf(' ' + tg + ' ') >= 0 && tx.split(' ').length <= tg.split(' ').length + 2);
      if (exact) sc = i === 0 ? 7 + 3 * c : 7;
      else sc = (1 - editDist(tx, tg) / Math.max(tx.length, tg.length, 1)) * (i === 0 ? 8 : 7);
      if (sc > best) best = sc;
    });
    return { n: Math.max(1, Math.min(10, Math.round(best))), heard: alts.length ? String(alts[0].text).trim() : '' };
  }
  function listenOnce(done) {   // one try: done({ alts: [{ text, conf }] }) or done({ err })
    var r, fin = false, tm;
    try { r = new SR(); } catch (e) { done({ err: 'not-allowed' }); return; }
    function end(x) { if (fin) return; fin = true; clearTimeout(tm); sayRec = null; try { r.abort(); } catch (e) {} done(x); }
    r.lang = 'en-US'; r.interimResults = false; r.maxAlternatives = 5; r.continuous = false;
    r.onresult = function (e) { var res = e.results[0], alts = []; for (var i = 0; i < res.length; i++) alts.push({ text: res[i].transcript, conf: res[i].confidence }); end({ alts: alts }); };
    r.onerror = function (e) { end({ err: e.error || 'error' }); };
    r.onend = function () { end({ err: 'no-speech' }); };
    tm = setTimeout(function () { end({ err: 'no-speech' }); }, 9000);
    sayRec = r;
    try { r.start(); } catch (e) { end({ err: 'error' }); }
  }
  function sayable(w) { return /^[A-Za-z' -]{2,22}$/.test(w.en) && w.en.split(/[ -]+/).length <= 3; }
  function askSay(item) {
    var w = item.w, myQ = Q, fb = h('div', { 'aria-live': 'polite' }), over = false, on = false;
    var micTx = h('span', { 'class': 'mic-tx', text: t('sayGo') }), score = h('div', { 'class': 'say-score', hidden: true });
    var skipBtn = h('button', { type: 'button', 'class': 'btn btn-ghost', text: t('saySkip'), onclick: function () {
      if (over) return; over = true; if (sayRec) { try { sayRec.abort(); } catch (e) {} }
      Q.done = Math.min(Q.total, Q.done + 1); nextStep();
    } });
    var micBtn = h('button', { type: 'button', 'class': 'mic-btn', 'aria-label': t('sayGo') + ': ' + w.en, html: ICON.mic, onclick: function () {
      if (on || over) return; on = true; hush();
      micBtn.classList.add('on'); micTx.textContent = t('sayListening'); fb.textContent = '';
      listenOnce(function (res) {
        on = false; micBtn.classList.remove('on'); micTx.textContent = t('sayGo');
        if (Q !== myQ || over) return;
        if (res.err) {
          var hard = { 'not-allowed': 'sayNoMic', 'service-not-allowed': 'sayNoMic', 'audio-capture': 'sayNoMic', network: 'sayNoNet', 'language-not-supported': 'sayNoMic' }[res.err];
          if (hard) { sayOff = true; micBtn.disabled = true; skipBtn.className = 'btn btn-primary'; fb.appendChild(h('p', { 'class': 'feedback no', text: t(hard) })); skipBtn.focus({ preventScroll: true }); }
          else if (res.err !== 'aborted') fb.appendChild(h('p', { 'class': 'feedback no', text: t('sayNone') }));
          return;
        }
        var sc = sayScore(w.en, res.alts), ok = sc.n >= SAY_PASS;
        score.hidden = false; score.className = 'say-score ' + (ok ? 'ok' : 'no'); score.textContent = t('sayScore', { n: sc.n });
        fb.appendChild(h('p', { 'class': 'feedback ' + (ok ? 'ok' : 'no') }, [ok ? t('sayPass', { c: SAY_COINS }) : t('sayAgain'), sc.heard ? h('small', { text: t('sayHeard', { w: sc.heard }) }) : null]));
        if (ok) {
          over = true; sfx('right'); micBtn.disabled = true; skipBtn.hidden = true;
          Q.done = Math.min(Q.total, Q.done + 1); Q.coins += SAY_COINS; me.pearls = (me.pearls || 0) + SAY_COINS; statsDirty = true; addXP(2);
          var bar = dlg.querySelector('.progress i'); if (bar) bar.style.width = Math.round(100 * Q.done / Q.total) + '%';
          setTimeout(function () { if (Q === myQ) nextStep(); }, 1500);
        } else { sfx('wrong'); setTimeout(function () { if (Q === myQ && !on) speak(w.en); }, 500); }
      });
    } });
    qframe([h('div', { 'class': 'q' }, [h('p', { 'class': 'ask', text: t('askSay') }), h('p', { 'class': 'prompt' }, [w.en, ' ', speakBtn(w.en)]), h('p', { 'class': 'say-vi', text: w.vi })]),
      h('div', { 'class': 'say-box' }, [micBtn, micTx, score]), fb, h('div', { 'class': 'next-row' }, [skipBtn])]);
    speak(w.en);
  }
  function startReview(words, kind, tp, daily) {
    if (!words.length) return;
    var queue = words.map(function (w) {
      if (w.pic) return { w: w, type: 'pic' };
      if (kind === 'review') return { w: w, type: 'meaning' };   // "Nghe rồi chọn nghĩa đúng"
      var types = ['meaning', 'word']; if (canSpeak) types.push('listen'); if (spellable(w)) types.push('spell');
      return { w: w, type: types[Math.floor(Math.random() * types.length)] };
    });
    if (canSay && !sayOff) {   // one or two "say it out loud" steps, never the first question
      shuffle(words.filter(sayable)).slice(0, kind === 'review' ? 2 : 1).forEach(function (w) {
        queue.splice(1 + Math.floor(Math.random() * queue.length), 0, { w: w, type: 'say' });
      });
    }
    warm(words);
    Q = { mode: kind, daily: !!daily, title: daily ? t('dailyT') : kind === 'review' ? t('reviewTitle') : t('practiceTitle', { topic: tp ? topicName(tp) : '' }), words: words, queue: queue, done: 0, total: queue.length, right: 0, coins: 0, answered: 0, boost: 0 };
    openDlg(); nextStep();
  }
  function qframe(kids) {
    dlg.textContent = '';
    var pct = Q.total ? Math.round(100 * Q.done / Q.total) : 0;
    dlg.appendChild(h('div', { 'class': 'play' }, [
      h('div', { 'class': 'play-top' }, [
        h('button', { type: 'button', 'class': 'icon-btn', 'aria-label': t('close'), html: ICON.close, onclick: askQuit }),
        h('div', { 'class': 'progress', role: 'progressbar', 'aria-label': Q.title, 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(pct) }, [h('i', { style: 'width:' + pct + '%' })])
      ]),
      h('p', { 'class': 'play-title' }, [Q.title, h('span', { 'class': 'play-count', text: t('answeredN', { n: Q.answered, t: Q.mode === 'test' || Q.mode === 'quiz' ? Q.total : Q.words.length }) })])
    ].concat(kids)));
  }
  function quit() {
    if (sayRec) { try { sayRec.abort(); } catch (e) {} }
    Q = null; closeDlg(); flush(); refreshHud(); canvas.focus({ preventScroll: true });
  }
  function askQuit() {   // half-way through: ask before closing (answers so far are already saved)
    if (!Q || !Q.answered || !Q.queue || !Q.queue.length) return quit();
    var top = dlg.querySelector('.play-top'); if (!top || dlg.querySelector('.quit-ask')) return;
    var box = h('div', { 'class': 'quit-ask', role: 'alertdialog', 'aria-label': t('quitQ') }, [h('p', { text: t('quitQ') }),
      h('div', { 'class': 'next-row two' }, [h('button', { type: 'button', 'class': 'btn btn-primary', text: t('quitGo'), onclick: function () { box.remove(); } }),
        h('button', { type: 'button', 'class': 'btn btn-ghost', text: t('quitStop'), onclick: quit })])]);
    top.parentNode.insertBefore(box, top.nextSibling); box.querySelector('button').focus({ preventScroll: true });
  }
  dlg.addEventListener('cancel', function (e) { e.preventDefault(); if (Q) askQuit(); else quit(); });
  function nextStep() {
    if (!Q) return;
    if (!Q.queue.length) return finish();
    var item = Q.queue.shift();
    if (item.type === 'say' && sayOff) { Q.done = Math.min(Q.total, Q.done + 1); return nextStep(); }   // the microphone did not work earlier: leave the rest out
    ({ say: askSay, meaning: askMeaning, word: askWord, listen: askListen, spell: askSpell, pic: askPic, gram: askGramT })[item.type](item);
  }
  function choiceQuestion(item, ask, prompt, options, correct, label) {
    var fb = h('div', { 'aria-live': 'polite' });
    var opts = h('div', { 'class': 'opts' }, options.map(function (o, k) {
      return h('button', { type: 'button', 'class': 'opt', text: (k + 1) + '. ' + label(o), onclick: function () {
        opts.querySelectorAll('.opt').forEach(function (b) { b.disabled = true; });
        var ok = o === correct;
        this.classList.add(ok ? 'right' : 'wrong');
        if (!ok) opts.querySelectorAll('.opt').forEach(function (b, kk) { if (options[kk] === correct) b.classList.add('right'); });
        answered(item, ok, fb);
      } });
    }));
    qframe([h('div', { 'class': 'q' }, [h('p', { 'class': 'ask', text: ask })].concat(prompt)), opts, fb]);
    var f = opts.querySelector('.opt'); if (f) f.focus({ preventScroll: true });
  }
  function askGramT(item) {   // a School test question on a tense: fill the gap
    var q = item.q, right = q[1], opts = shuffle(q.slice(1)), fb = h('div', { 'aria-live': 'polite' });
    var box = h('div', { 'class': 'opts' }, opts.map(function (o, k) {
      return h('button', { type: 'button', 'class': 'opt', text: (k + 1) + '. ' + o, onclick: function () {
        box.querySelectorAll('.opt').forEach(function (b) { b.disabled = true; });
        var ok = o === right; this.classList.add(ok ? 'right' : 'wrong');
        if (!ok) box.querySelectorAll('.opt').forEach(function (b, kk) { if (opts[kk] === right) b.classList.add('right'); });
        Q.answered++; countAnswer(ok); Q.done = Math.min(Q.total, Q.done + 1); if (ok) { Q.right++; addXP(1); }
        var cnt = dlg.querySelector('.play-count'); if (cnt) cnt.textContent = t('answeredN', { n: Q.answered, t: Q.total });
        var bar = dlg.querySelector('.progress i'); if (bar) bar.style.width = Math.round(100 * Q.done / Q.total) + '%';
        sfx(ok ? 'right' : 'wrong'); fb.textContent = '';
        fb.appendChild(h('p', { 'class': 'feedback ' + (ok ? 'ok' : 'no') }, [t(ok ? 'right' : 'wrong'), h('small', { text: String(q[0]).replace(/_{3,}/, right) })]));
        if (ok) { var myQ = Q; setTimeout(function () { if (Q === myQ) nextStep(); }, 1000); }
        else { fb.appendChild(h('div', { 'class': 'next-row' }, [h('button', { type: 'button', 'class': 'btn btn-primary', text: t('next'), onclick: nextStep })])); var nb = fb.querySelector('.btn'); if (nb) nb.focus({ preventScroll: true }); }
      } });
    }));
    qframe([h('div', { 'class': 'q' }, [h('p', { 'class': 'ask', text: t('askGramT', { t: item.g.name }) }), h('p', { 'class': 'prompt gr-q', text: q[0] })]), box, fb]);
    var f = box.querySelector('.opt'); if (f) f.focus({ preventScroll: true });
  }
  function askMeaning(item) {
    var w = item.w, opts = shuffle([w].concat(others(w, 3, 'vi')));
    choiceQuestion(item, t('askMeaning'), [h('p', { 'class': 'prompt' }, [w.en, ' ', speakBtn(w.en)])], opts, w, function (x) { return x.vi; });
    speak(w.en);
  }
  function askWord(item) {
    var w = item.w, opts = shuffle([w].concat(others(w, 3, 'en')));
    choiceQuestion(item, t('askWord'), [h('p', { 'class': 'prompt', text: '“' + w.vi + '”' })], opts, w, function (x) { return x.en; });
  }
  function askListen(item) {
    var w = item.w, opts = shuffle([w].concat(others(w, 3, 'en')));
    choiceQuestion(item, t('askListen'), [h('button', { type: 'button', 'class': 'speak big', 'aria-label': t('playAgain'), html: ICON.speak, onclick: function () { speak(w.en); } })], opts, w, function (x) { return x.en; });
    speak(w.en);
  }
  function askPic(item) {
    var w = item.w, fb = h('div', { 'aria-live': 'polite' }), opts = picChoices(w, 3, function (ok) { answered(item, ok, fb); });
    qframe([h('div', { 'class': 'q' }, [h('p', { 'class': 'ask', text: t('askPic') }), hearBtn(w)]), opts, fb]);
    speak(w.en);
  }
  function askSpell(item) {
    var w = item.w, letters = shuffle(w.en.split('').map(function (c, i) { return { c: c, i: i }; }));
    if (letters.map(function (l) { return l.c; }).join('') === w.en && w.en.length > 2) letters.push(letters.shift());
    var placed = [], fb = h('div', { 'aria-live': 'polite' }), out = h('div', { 'class': 'spell-out', 'aria-label': t('askSpell') }), pool = h('div', { 'class': 'spell-in' }), over = false;
    function drawS() {
      out.textContent = ''; pool.textContent = '';
      placed.forEach(function (l, k) { out.appendChild(h('button', { type: 'button', 'class': 'tile', text: l.c, disabled: over, onclick: function () { placed.splice(k, 1); drawS(); } })); });
      letters.forEach(function (l) {
        if (placed.indexOf(l) >= 0) return;
        pool.appendChild(h('button', { type: 'button', 'class': 'tile', text: l.c, disabled: over, onclick: function () {
          placed.push(l); drawS();
          if (placed.length === letters.length) { over = true; drawS(); answered(item, placed.map(function (x) { return x.c; }).join('') === w.en, fb); }
        } }));
      });
    }
    qframe([h('div', { 'class': 'q' }, [h('p', { 'class': 'ask', text: t('askSpell') }), h('p', { 'class': 'prompt' }, ['“' + w.vi + '” ', speakBtn(w.en)])]),
      out, pool, h('div', { 'class': 'spell-tools' }, [h('button', { type: 'button', 'class': 'btn btn-ghost', text: t('clearSpell'), onclick: function () { if (!over) { placed = []; drawS(); } } })]), fb]);
    drawS();
  }
  /* a correct answer makes every growing crop BOOST game minutes older */
  function growBoost() {
    var n = 0;
    Object.keys(farm.crops).forEach(function (k) {
      var c = farm.crops[k], total = cropDef(c.c).min * 60000;
      if (c.s == null) { if (Date.now() - c.t < total) { c.t -= BOOST * 1000; n++; } return; }
      settleCrop(c); if (c.ws) { c.ws -= BOOST * 1000; n++; }   // only watered crops grow faster
    });
    if (n) farmDirty = true;
    return n;
  }
  function answered(item, ok, fb) {
    var w = item.w, first = !item.retry, gain = 0, grew = 0;
    if (first) { Q.answered++; countAnswer(ok); if (Q.mode !== 'review' && !ok && prog[w.id]) { prog[w.id].wrong = (prog[w.id].wrong || 0) + 1; queueSave(w.id); } }
    if (ok) Q.done = Math.min(Q.total, Q.done + 1);
    if (ok && first) {
      Q.right++; addXP(1); gain = Q.mode === 'review' ? 5 : 1; Q.coins += gain; me.pearls = (me.pearls || 0) + gain; statsDirty = true;
      grew = growBoost(); if (grew) Q.boost += BOOST;
    }
    if (Q.mode === 'review') { if (first) record(w, ok); if (!ok) { Q.queue.push({ w: w, type: w.pic ? 'pic' : 'meaning', retry: true }); Q.total++; } }
    else if (!ok && first && Q.mode !== 'test' && Q.mode !== 'quiz') { Q.queue.push({ w: w, type: item.type, retry: true }); Q.total++; }
    fb.textContent = '';
    var cnt = dlg.querySelector('.play-count'); if (cnt) cnt.textContent = t('answeredN', { n: Q.answered, t: Q.mode === 'test' || Q.mode === 'quiz' ? Q.total : Q.words.length });
    if (ok) {
      sfx('right');
      fb.appendChild(h('p', { 'class': 'feedback ok' }, [gain ? t('rightCoins', { n: gain }) : t('right'), grew ? h('small', { text: '{@sprout} ' + t('growFaster', { m: BOOST }) }) : null]));
      if (item.type !== 'listen') speak(w.en);
      var myQ = Q; setTimeout(function () { if (Q === myQ) nextStep(); }, 1000);
    } else {
      sfx('wrong');
      fb.appendChild(h('p', { 'class': 'feedback no' }, [t('wrong'), h('small', { text: t('answer', { en: w.en, vi: w.vi }) })])); fb.appendChild(vocabWhy(w));
      fb.appendChild(h('div', { 'class': 'next-row' }, [h('button', { type: 'button', 'class': 'btn btn-primary', text: t('next'), onclick: nextStep })]));
      speak(w.en);
      var nb = fb.querySelector('.btn'); if (nb) nb.focus({ preventScroll: true });
    }
    var bar = dlg.querySelector('.progress i'); if (bar) bar.style.width = Math.round(100 * Q.done / Q.total) + '%';
  }
  function record(w, ok) {
    var p = st(w) || { box: 1, learned_on: today(), wrong: 0 };
    var box = ok ? Math.min(8, p.box + 1) : Math.max(1, p.box - 2);
    prog[w.id] = { word_id: w.id, box: box, due_on: addDays(ok ? INTERVAL[box] : 1), learned_on: p.learned_on || today(), wrong: (p.wrong || 0) + (ok ? 0 : 1) };
    queueSave(w.id); if (ok) qBump('review');
  }
  function touchStreak() {
    var d = today(); if (me.last_play === d) return;
    me.streak = me.last_play === addDays(-1) ? (me.streak || 0) + 1 : 1; me.last_play = d; statsDirty = true;
  }
  function finish() {
    var title, text;
    if (Q.daily) { farm.dr = today(); touchStreak(); addXP(10); title = t('dailyDoneT'); text = t('dailyDoneD', { r: Q.right, n: Q.words.length, s: liveStreak() }); sfx('unlock'); }
    else if (Q.mode === 'test') {
      var passed = Q.right >= Math.ceil(Q.total * TEST_PASS);
      if (passed) { farm.zt = farm.zt || {}; farm.zt[Q.zone] = 1; sfx('unlock'); shake(.3); addXP(10); }
      title = t(passed ? 'testPassT' : 'testFailT', { r: Q.right, t: Q.total, n: zoneCode(Q.zone) }); text = t(passed ? 'testPassD' : 'testFailD', { p: Math.ceil(Q.total * TEST_PASS) });
    }
    else if (Q.mode === 'quiz') {
      var qp = Math.min(QUIZ_PASS, Math.ceil(Q.total * .8)), qok = Q.right >= qp;
      if (qok) { farm.zq = farm.zq || {}; farm.zq[Q.zone] = 1; sfx('unlock'); addXP(5); }
      title = t(qok ? 'quizPassT' : 'quizFailT', { r: Q.right, t: Q.total }); text = t(qok ? 'quizPassD' : 'quizFailD', { p: qp, n: zoneCode(Q.zone + 1) });
    }
    else if (Q.mode === 'review') { title = t('doneReviewT', { n: Q.words.length }); text = t('doneReviewD', { r: Q.right, n: Q.words.length }); }
    else { title = t('donePracticeT'); text = t('donePracticeD', { r: Q.right, n: Q.words.length }); }
    statsDirty = true; queueFarm(); flush();
    var art = A.icon(CROPS[Math.floor(Math.random() * 6)].id, 'crop');
    var won = Q.coins, boost = Q.boost;
    qframe([h('div', { 'class': 'done' }, [
      h('div', { 'class': 'done-art' }, [art]), h('h3', { text: title }), h('p', { text: text }),
      won ? h('p', { 'class': 'won', text: t('coinsWon', { n: won }) }) : null,
      boost ? h('p', { text: '{@sprout} ' + t('grewT', { t: fmtDur(boost * 1000) }) }) : null,
      h('button', { type: 'button', 'class': 'btn btn-primary', text: t('back'), onclick: function () {
        Q = null; closeDlg(); refreshHud();
        if (won) { floatAt(player.x, player.y - 20, '+' + won, '#FFE08A'); sfx('coin'); hudCoins(true); }
        canvas.focus({ preventScroll: true });
      } })
    ])]);
    var pb = dlg.querySelector('.progress i'); if (pb) pb.style.width = '100%';
    var bk = dlg.querySelector('.done .btn'); if (bk) bk.focus();
  }

  /* ---------- saving (batched; retried if the connection drops) ---------- */
  function queueSave(id) { dirty[id] = true; clearTimeout(saveTimer); saveTimer = setTimeout(flush, 1500); }
  function queueFarm() { if (mode !== 'play') return; farmDirty = true; updBag(); clearTimeout(saveTimer); saveTimer = setTimeout(flush, 1500); refreshSoon(); }
  var rTimer = null; function refreshSoon() { clearTimeout(rTimer); rTimer = setTimeout(refreshHud, 50); }
  var staleDone = false;
  function staleReload() {   // this tab is out of date: load the newer saved farm instead of overwriting it
    if (staleDone) return; staleDone = true;
    try { var last = +sessionStorage.getItem('pollan-stale-at') || 0; if (Date.now() - last < 120000) return; sessionStorage.setItem('pollan-stale-at', String(Date.now())); } catch (e) { return; }   // at most once in 2 minutes, never a reload loop
    try { toast(t('staleNote')); } catch (e) {}
    setTimeout(function () { location.reload(); }, 1800);
  }
  function flush() {
    clearTimeout(saveTimer);
    if (saving || mkBusy || !me || !sb || !farm) return;
    var ids = Object.keys(dirty), pid = me.id;
    if (!ids.length && !statsDirty && !farmDirty) return;
    saving = true; dirty = {};
    var rows = ids.map(function (id) { var p = prog[id]; return { player_id: pid, word_id: id, box: p.box, due_on: p.due_on, learned_on: p.learned_on, wrong: p.wrong || 0, updated_at: new Date().toISOString() }; });
    var jobs = [], didStats = statsDirty || farmDirty;
    if (rows.length) jobs.push(sb.from('word_progress').upsert(rows, { onConflict: 'player_id,word_id' }));
    if (didStats) {
      statsDirty = false; farmDirty = false;
      farm.worth = worthOf(farm, me.pearls || 0); farm.seen = Date.now();
      me.farm = farm;
      /* a teacher may have changed this player on the server (farm.adminAt): a tab opened before that must not
         save its old coins and XP over it, so the save only goes through when adminAt still matches */
      var upd = sb.from('word_players').update({ pearls: me.pearls || 0, streak: me.streak || 0, last_play: me.last_play || null, farm: farm }).eq('id', pid);
      upd = farm.adminAt ? upd.eq('farm->>adminAt', String(farm.adminAt)) : upd.is('farm->adminAt', null);
      jobs.push(upd.select('id').then(function (r) { if (!r.error && r.data && !r.data.length) staleReload(); return r; }));
    }
    Promise.all(jobs).then(function (rs) {
      saving = false;
      if (rs.some(function (r) { return r && r.error; })) return fail();
      saveNoteEl.hidden = true;
      if (Object.keys(dirty).length || statsDirty || farmDirty) flush();
    }, fail);
    function fail() {
      saving = false; ids.forEach(function (id) { dirty[id] = true; }); if (didStats) { statsDirty = true; farmDirty = true; }
      saveNoteEl.hidden = false; clearTimeout(saveTimer); saveTimer = setTimeout(flush, 15000);
    }
  }
  window.addEventListener('pagehide', flush);
  doc.addEventListener('visibilitychange', function () { if (doc.visibilityState === 'hidden') flush(); });
  setInterval(function () { if (mode === 'play' && !busy()) refreshHud(); }, 5000);
  setInterval(function () { if (mode === 'play' && farm && !doc.hidden) { farmDirty = true; flush(); } }, 180000);   // remember when the student was last here

  /* ---------- the loading screen ---------- */
  var loaderEl = $('loader'), loadShown = 0, loadTarget = 0;
  function setLoad(p) { loadTarget = Math.max(loadTarget, p); }
  var loadLast = 0;
  function stepLoader() {   // real time, not the capped frame time, so a slow phone does not wait longer
    if (!loaderEl || loaderEl.hidden) return;
    var now = performance.now(), dt = loadLast ? Math.min(.5, (now - loadLast) / 1000) : 0; loadLast = now;
    loadShown += (loadTarget - loadShown) * (1 - Math.exp(-5 * dt)); if (loadTarget - loadShown < .6) loadShown = loadTarget;
    var n = Math.floor(loadShown);
    loaderEl.querySelector('.ld-bar i').style.width = n + '%';
    loaderEl.querySelector('.ld-text').textContent = t('loadingP', { n: n });
    if (n >= 100 && !loaderEl.classList.contains('out')) { loaderEl.classList.add('out'); setTimeout(function () { loaderEl.hidden = true; }, 420); }
  }
  if (loaderEl && lang === 'en') { loaderEl.querySelector('.ld-title').textContent = 'Word Farm'; loaderEl.querySelector('.ld-text').textContent = t('loadingP', { n: 0 }); }

  /* ---------- start ---------- */
  buildHud(); setLoad(30);
  try {
    var modApi = { A: A, h: h, game: game, canvas: canvas, player: player, ctx: function () { return ctx; }, sb: function () { return sb; }, me: function () { return me; }, farm: function () { return farm; },
      mode: function () { return mode; }, lang: function () { return lang; }, dpr: function () { return dpr; }, zoom: function () { return zoom; }, calm: function () { return calm; },
      hudTL: function () { return hudEls[0]; }, toast: toast, sfx: sfx, addCoins: addCoins, openPanel: openPanel, closePanel: closePanel, lvInfo: lvInfo, skinId: function (f) { return skinOf(f).id; }, pref: pref, setPref: setPref,
      chessInvite: function (id) { if (CHESS) CHESS.invite(id); },
      chessElo: function () { return CHESS && CHESS.elo ? CHESS.elo() : null; }, chessImg: function (e) { return CHESS && CHESS.img ? CHESS.img(e) : null; },
      chessNear: function (x, y) { var s = spotOf('chess'); return !!s && Math.hypot(x - s.x, y - s.y) <= 5 * A.T; } };
    LIVE = window.PollanLive ? window.PollanLive(modApi) : null;
  } catch (e) { LIVE = null; if (window.console) console.error(e); }
  try {   // the Chess Corner (farm-chess.js): the same helpers, plus the texts and the live module
    CHESS = window.PollanChess && modApi ? window.PollanChess(Object.assign({}, modApi, { live: function () { return LIVE; }, t: t, onSeat: chessSeat })) : null;
  } catch (e) { CHESS = null; if (window.console) console.error(e); }
  try {   // the Music Corner (farm-music.js): all background music
    MUSIC = window.PollanMusic ? window.PollanMusic({ h: h, lang: function () { return lang; }, toast: toast, openPanel: openPanel, isNight: function () { return isNight(); }, farm: function () { return farm; }, queueFarm: queueFarm,
      audioCtx: function () { try { return canWA ? audio() : null; } catch (e) { return null; } }, mode: function () { return mode; }, pref: pref, coins: coins, addCoins: addCoins, sfx: sfx, t: t }) : null;
  } catch (e) { MUSIC = null; if (window.console) console.error(e); }
  placeHud();
  requestAnimationFrame(function (n) { last = n; requestAnimationFrame(frame); });
  if (!ALL.length || !A) { showMessage(t('errT'), t('errD'), true); return; }
  if (!savedLogin()) { showGate(); return; }
  showMessage(t('loading'), '');
  import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm').then(function (mod) {
    sb = mod.createClient(SB_URL, SB_KEY); setLoad(55);
    return sb.auth.getSession();
  }).then(function (s) {
    setLoad(70);
    var session = s && s.data && s.data.session;
    if (!session) { accountButton(null, true); showGate(); return; }
    return sb.from('profiles').select('role,full_name').eq('id', session.user.id).maybeSingle().then(function (r) {
      setLoad(80);
      var role = r && r.data && r.data.role;
      if (r && r.data && r.data.full_name) accountButton(r.data.full_name);
      if (role !== 'parent' && role !== 'teacher' && role !== 'admin') { showMessage(t('waitT'), t('waitD')); return; }
      myRole = role;
      return sb.from('farm_bans').select('name').eq('user_id', session.user.id).maybeSingle().then(function (bn) {
        if (bn && bn.data) { mode = 'banned'; showMessage(t('banT'), t('banD', { name: bn.data.name || '' })); return 'banned'; }
      }, function () {}).then(function (b) {
      if (b === 'banned') return;
      return sb.from('word_players').select('id,name,pearls,streak,last_play,created_at,farm').order('created_at').then(function (pr) {
        if (pr.error) throw pr.error;
        setLoad(90);
        players = pr.data || [];
        var want = null; try { want = localStorage.getItem('pollan-farm-player') || localStorage.getItem('pollan-garden-player'); } catch (e) {}
        var p = players.filter(function (x) { return x.id === want; })[0] || (players.length === 1 ? players[0] : null);
        if (p) choose(p); else showWho();
      });
      });
    });
  }).catch(function () { showMessage(t('errT'), t('errD'), true); });
})();
