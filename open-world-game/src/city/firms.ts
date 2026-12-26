/** The small businesses of the city's row houses: what they sell, their boards, what their room looks like and what stands at the door. */
import type { Trade } from '../core/town.ts';
import type { Look } from '../town/signs.ts';
import type { Ware } from './wares.ts';

export type Goods = 'cart' | 'cups' | 'crates' | 'fruit' | 'buckets' | 'clothes' | 'tyres' | 'books' | 'pots' | 'boxes' | 'bench';
export interface Firm { id: string; room: Trade; goods: Goods; /** glass doors instead of an open front */ glass: boolean; names: [string, string]; sub: string; look: Look; /** boards of their own for the first and the second name */ own?: [Look?, Look?] }
const F = (id: string, room: Trade, goods: Goods, glass: 0 | 1, a: string, b: string, sub: string, bg: string, band: string, ink: string, sub2: string, mark = false): Firm => ({ id, room, goods, glass: !!glass, names: [a, b], sub, look: { bg, ink, sub: sub2, band, mark } });
/** No name here may be one of `SHOPS` or `UPPER` in towers.ts. */
export const FIRMS: Firm[] = [
  F('tạp hóa', 'minimart', 'crates', 0, 'TẠP HÓA CÔ SÁU', 'TẠP HÓA ÁNH DƯƠNG', 'Gạo · Trứng · Bánh kẹo · Nước ngọt', '#c8242c', '#f2c022', '#fff04a', '#7a1218'),
  { ...F('phở', 'noodles', 'cart', 0, "PHỞ 24", "PHỞ HÒA PASTEUR", 'Phở bò · Phở gà · Rau giá đủ loại', '#f4c21b', '#b3211f', '#b3211f', '#ffffff'), own: [{ bg: '#1a7a3a', ink: '#ffffff', band: '#f3c22a', sub: '#1a4a24' }, { bg: '#f4c21b', ink: '#b3211f', band: '#b3211f', sub: '#ffffff' }] },
  { ...F('nhà thuốc', 'minimart', 'bench', 1, "PHARMACITY", "AN KHANG", 'NHÀ THUỐC · Tận tâm vì sức khỏe', '#f7faf6', '#0d8a4e', '#0d8a4e', '#ffffff', true), own: [{ bg: '#ffffff', ink: '#0f8a3c', band: '#1b74d1', sub: '#ffffff' }, { bg: '#0a7d3b', ink: '#ffffff', band: '#ffd400', sub: '#0a5a2a' }] },
  { ...F('trà sữa', 'icecream', 'cups', 1, "TOCOTOCO", "DING TEA", 'Trà sữa · Trà trái cây · Kem', '#f7c9d6', '#7a4a3a', '#7a2f4a', '#ffffff'), own: [{ bg: '#f7b500', ink: '#3a2412', band: '#3a2412', sub: '#ffffff' }, { bg: '#1d1d1f', ink: '#ffffff', band: '#e4002b', sub: '#ffffff' }] },
  { ...F('sửa xe', 'bikes', 'tyres', 0, "HONDA HEAD", "YAMAHA TOWN", 'Vá vỏ · Thay nhớt · Rửa xe', '#1d5fae', '#e0a51c', '#ffe14a', '#1a2a44'), own: [{ bg: '#ffffff', ink: '#d8101a', band: '#d8101a', sub: '#ffffff' }, { bg: '#1a2f8f', ink: '#ffffff', band: '#e4002b', sub: '#ffffff' }] },
  F('áo dài', 'clothes', 'clothes', 1, 'ÁO DÀI THANH TÂM', 'ÁO DÀI NGỌC BÍCH', 'May đo lấy liền · Cho thuê áo dài', '#8a3f9a', '#f3b9d6', '#ffffff', '#5a1f66'),
  F('cơm tấm', 'noodles', 'cart', 0, 'CƠM TẤM BẾP NHÀ', 'CƠM TẤM CHÚ TÁM', 'Sườn bì chả · Cơm gà · Canh chua', '#12713f', '#f2c022', '#ffffff', '#12402a'),
  { ...F('điện thoại', 'books', 'boxes', 1, "CELLPHONES", "VIETTEL STORE", 'Sửa điện thoại · Ốp lưng · Tai nghe', '#14305c', '#17b0c4', '#ffffff', '#062630'), own: [{ bg: '#d70018', ink: '#ffffff', band: '#a80012', sub: '#ffffff' }, { bg: '#ee0033', ink: '#ffffff', band: '#ffffff', sub: '#ee0033' }] },
  F('bông tươi', 'flowers', 'buckets', 0, 'BÔNG TƯƠI NẮNG MAI', 'TIỆM BÔNG LÁ NON', 'Bông bó · Bông cưới · Giao tận nơi', '#e86a92', '#3f8a5a', '#ffffff', '#ffffff'),
  { ...F('tiện lợi', 'minimart', 'bench', 1, "GS25", "FAMILYMART", 'Mở cửa 24 giờ · Nước · Đồ ăn nóng', '#ffffff', '#e2562a', '#c23c14', '#ffffff'), own: [{ bg: '#ffffff', ink: '#0a6cd6', band: '#00a7e1', sub: '#ffffff' }, { bg: '#ffffff', ink: '#0067b1', band: '#00a040', sub: '#ffffff' }] },
  F('hủ tiếu', 'noodles', 'cart', 0, 'HỦ TIẾU DÌ MƯỜI', 'HỦ TIẾU BẾN XƯA', 'Hủ tiếu khô · Hủ tiếu nước · Hoành thánh', '#a8261c', '#ffd35a', '#fff1c4', '#6a1210'),
  { ...F('sách', 'books', 'books', 0, "PHƯƠNG NAM BOOK", "NHÃ NAM", 'Tập vở · Sách · Đồ dùng học sinh', '#e8542a', '#fbe3a0', '#ffffff', '#7a2a10'), own: [{ bg: '#0a6a3a', ink: '#ffffff', band: '#f3c22a', sub: '#20402a' }, { bg: '#8c1d22', ink: '#fff3dc', band: '#f3e6c8', sub: '#6a1418' }] },
  { ...F('cà phê', 'cafe', 'cups', 0, "TRUNG NGUYÊN", "CỘNG CÀ PHÊ", 'Cà phê sữa đá · Bạc xỉu · Trà tắc', '#4a2c1a', '#e2b260', '#ffe9c4', '#3a2416'), own: [{ bg: '#3b2016', ink: '#ffffff', band: '#c8202c', sub: '#ffffff' }, { bg: '#3f4a2c', ink: '#f3e7c4', band: '#2c3420', sub: '#ffffff' }] },
  F('giặt ủi', 'clothes', 'boxes', 1, 'GIẶT ỦI THƠM', 'GIẶT ỦI BỌT BIỂN', 'Giặt sấy lấy liền · Giao nhận tận nhà', '#e6f3fa', '#1d7fc0', '#14609a', '#ffffff'),
  { ...F('bánh mì', 'bakery', 'cart', 0, "BÁNH MÌ MÁ HẢI", "BÁNH MÌ PHƯỢNG", 'Bánh mì thịt · Ốp la · Xíu mại', '#d9481f', '#ffd84a', '#fff3c0', '#7a2408'), own: [{ bg: '#ffcb1f', ink: '#c1121c', band: '#c1121c', sub: '#ffffff' }, { bg: '#c62a1d', ink: '#ffe35a', band: '#ffe35a', sub: '#7a1a10' }] },
  F('tiệm tóc', 'tailor', 'bench', 1, 'TÓC ĐẸP NGỌC LAN', 'TÓC XINH', 'Cắt · Uốn · Nhuộm · Gội đầu', '#2b3a55', '#e9a8b8', '#ffffff', '#2b3a55'),
  F('trái cây', 'minimart', 'fruit', 0, 'TRÁI CÂY MIỆT VƯỜN', 'TRÁI CÂY SÁU NGỌT', 'Xoài · Sầu riêng · Măng cụt · Chôm chôm', '#2f9a4a', '#f6e04a', '#ffffff', '#1d5a2c'),
  F('điện nước', 'minimart', 'boxes', 0, 'ĐIỆN NƯỚC HAI TÀI', 'ĐIỆN NƯỚC TÂN PHÁT', 'Ống nước · Đèn LED · Quạt · Ổ cắm', '#f2f2ee', '#1f4f9f', '#c8242c', '#ffffff'),
  F('chè', 'icecream', 'cups', 0, 'CHÈ DÌ BA', 'CHÈ MÁT LÒNG', 'Chè ba màu · Chè thưng · Kem dừa', '#19a0b0', '#fff0a8', '#ffffff', '#0d5a66'),
  { ...F('thời trang', 'clothes', 'clothes', 1, "CANIFA", "YODY", 'Quần áo trẻ em · Áo thun · Đồ bộ', '#f6b33a', '#2a6f8a', '#5a2410', '#ffffff'), own: [{ bg: '#ffffff', ink: '#e2231a', band: '#e2231a', sub: '#ffffff' }, { bg: '#ffb700', ink: '#1f2a5a', band: '#1f2a5a', sub: '#ffffff' }] },
  F('cây kiểng', 'flowers', 'pots', 0, 'CÂY KIỂNG VƯỜN NHỎ', 'KIỂNG LÁ BỐN MÙA', 'Sen đá · Mai · Chậu · Đất trồng', '#3f6b3a', '#dfe8a8', '#f6f7e2', '#24401f'),
  { ...F('giày dép', 'books', 'boxes', 1, "JUNO", "VASCARA", 'Giày thể thao · Dép · Ba lô', '#1c1d22', '#f0c419', '#ffffff', '#1c1d22'), own: [{ bg: '#1c1d22', ink: '#ffffff', band: '#d8a0a8', sub: '#1c1d22' }, { bg: '#ffffff', ink: '#1c1d22', band: '#1c1d22', sub: '#ffffff' }] },
  F('bánh xèo', 'noodles', 'cart', 0, 'BÁNH XÈO DÌ CHÍN', 'BÁNH XÈO LỬA HỒNG', 'Bánh xèo · Gỏi cuốn · Bún thịt nướng', '#f0c62a', '#2f7a3a', '#7a2a10', '#ffffff'),
  F('in ấn', 'books', 'boxes', 1, 'PHOTO GIẤY TRẮNG', 'IN ẤN TÂN TIẾN', 'Photocopy · In màu · Đóng cuốn', '#20409a', '#f4f4f4', '#ffe14a', '#20409a'),
  { ...F('bánh kem', 'bakery', 'bench', 1, "ABC BAKERY", "GIVRAL", 'Bánh sinh nhật · Bông lan · Su kem', '#fbe7ee', '#c23a68', '#a8234f', '#ffffff'), own: [{ bg: '#ffffff', ink: '#d8232a', band: '#f3b61f', sub: '#5a2410' }, { bg: '#0f4a3a', ink: '#f3d79a', band: '#f3d79a', sub: '#0f4a3a' }] },
  { ...F('mắt kính', 'tailor', 'bench', 1, "MẮT KÍNH SÀI GÒN", "KÍNH MẮT ANNA", 'Đo mắt · Gọng kính · Kính mát', '#eef2f5', '#23323f', '#23323f', '#ffffff'), own: [{ bg: '#ffffff', ink: '#c8202c', band: '#1f3f8f', sub: '#ffffff' }, { bg: '#f3e9da', ink: '#23323f', band: '#23323f', sub: '#ffffff' }] },
  F('quà tặng', 'pottery', 'pots', 0, 'GỐM ĐẤT LÀNH', 'QUÀ TẶNG BIỂN XANH', 'Gốm Lái Thiêu · Chén dĩa · Quà lưu niệm', '#6a3a26', '#e6c48a', '#fbeed2', '#4a2616'),
  { ...F('đồ chơi', 'minimart', 'boxes', 1, "TINI STORE", "BIBOMART", 'Xếp hình · Gấu bông · Diều · Bóng', '#5b2fa0', '#ffd23f', '#ffffff', '#3a1c6a'), own: [{ bg: '#ff8a00', ink: '#ffffff', band: '#ffe14a', sub: '#7a3a00' }, { bg: '#ff6fa5', ink: '#ffffff', band: '#ffffff', sub: '#c02a6a' }] },
  { ...F('gạo', 'minimart', 'crates', 0, "GẠO ÔNG CUA ST25", "GẠO BẢY HIỀN", 'Gạo thơm · Nếp · Đậu · Giao tận nhà', '#f3e6c0', '#8a5a1f', '#6a3c12', '#ffffff'), own: [{ bg: '#f3e6c0', ink: '#1a6a34', band: '#1a6a34', sub: '#ffffff' }, undefined] },
  { ...F('thú cưng', 'minimart', 'bench', 1, "PET MART", "PETCITY", 'Tắm · Cắt tỉa · Thức ăn chó mèo', '#ffcf4a', '#3b2a20', '#3b2a20', '#ffffff'), own: [{ bg: '#ffd21f', ink: '#1f3f8f', band: '#1f3f8f', sub: '#ffffff' }, { bg: '#16a0a8', ink: '#ffffff', band: '#ffe14a', sub: '#0a5a60' }] },
  F('rèm', 'tailor', 'bench', 1, 'RÈM MÀN KIM NGÂN', 'NỆM ÊM', 'Rèm cửa · Drap · Gối · Mền', '#3a4a6a', '#d9c7a0', '#f4ead0', '#26324a'),
  F('xe đạp', 'bikes', 'tyres', 0, 'XE ĐẠP VÒNG QUAY', 'XE ĐẠP TUỔI XANH', 'Xe đạp học sinh · Xe đạp điện · Sửa xe', '#0f7f6a', '#ffe14a', '#ffffff', '#0a4a3e'),
];
/** What is on their shelves; the others sell none. */
export const WARES: Record<string, Ware> = { 'tạp hóa': 'groceries', 'nhà thuốc': 'medicine', 'điện thoại': 'phones', 'tiện lợi': 'groceries', 'sách': 'books', 'áo dài': 'clothes', 'giặt ủi': 'clothes', 'bánh mì': 'bread', 'trái cây': 'groceries', 'điện nước': 'tools', 'thời trang': 'clothes', 'giày dép': 'shoes', 'in ấn': 'paper', 'bánh kem': 'cakes', 'quà tặng': 'pots', 'đồ chơi': 'toys', 'gạo': 'groceries', 'thú cưng': 'pets', 'bông tươi': 'pots', 'cây kiểng': 'pots', 'điện máy': 'tools', 'máy tính': 'phones' };
/** What the folding board at the door says. */
export const TODAY: Record<Goods, string> = { cart: 'Món ngon\nMỗi ngày', cups: 'Mang đi\nĐá riêng', crates: 'Giao hàng\nTận nhà', fruit: 'Trái cây\nMới về', buckets: 'Bông tươi\nMỗi sáng', clothes: 'Hàng mới\nVề nhiều', tyres: 'Bơm vá\nLấy liền', books: 'Tập vở\nGiảm giá', pots: 'Sen đá\nCây để bàn', boxes: 'Giảm giá\nHôm nay', bench: 'Mời vào\nCó máy lạnh' };
