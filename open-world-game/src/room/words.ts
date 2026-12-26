/** Everything playing together says, in both languages, and the ready-made phrases: there are no others. */
import type { Lang } from '../ui/strings.ts';
import { PHRASES } from './proto.ts';
import type { Way, Why } from './room.ts';

const vi = {
  title: 'Chơi với bạn bè', app: 'Bạn bè', inRoom: (n: number) => `Đang chơi với ${n} bạn`, alone: 'Đang đợi bạn bè vào', close: 'Đóng',
  start: 'Bạn bè vào chung thế giới với bạn. Việc làm, tiền và nhà của ai vẫn là của người đó.', open: 'Rủ bạn bè vào', opening: 'Đang mở', code: 'Mã bạn đưa', codeBad: 'Mã có 6 chữ và số, ví dụ 2K7QMD.', join: 'Vào chơi', joining: 'Đang vào',
  foot: 'Tối đa 6 người chơi chung. Ai có tài khoản của trường và biết mã thì vào được, nên chỉ đưa mã cho bạn mình quen.', near: 'Máy của mọi người trong phòng kết nối thẳng với nhau.',
  login: 'Đăng nhập', needLogin: 'Đăng nhập tài khoản của trường để chơi với bạn bè.', needName: 'Đặt tên nhân vật trước, để bạn bè nhận ra mình.', name: 'Đặt tên',
  read: (m: number) => `Đưa mã này cho bạn. Mã còn dùng được ${m} phút.`, old: 'Mã đã hết hạn. Lấy mã mới để rủ thêm bạn.', shut: 'Phòng đang khoá, không ai vào thêm được.', guest: (n: string) => `Muốn rủ thêm bạn thì hỏi mã của ${n}.`,
  play: 'Vào chơi', go: 'Chơi tiếp', share: 'Gửi mã', copied: 'Đã chép', invite: (c: string) => `Vô Pollan World chơi với mình nha! Mã phòng: ${c}.`, lock: 'Khoá phòng', unlock: 'Mở khoá', recode: 'Lấy mã mới', leave: 'Thôi chơi chung', you: 'bạn', host: 'chủ phòng', wait: 'Chưa có ai vào. Cứ chơi tiếp, bạn bè vào lúc nào cũng được.',
  way: 'Chỉ đường', noWay: 'Bỏ chỉ đường', mute: 'Tắt lời nhắn', unmute: 'Bật lời nhắn', out: 'Mời ra', outSure: (n: string) => `Mời ${n} ra thật?`, cutOff: 'đã ngắt vì gửi quá nhiều',
  state: { direct: 'đang chơi', weak: 'kết nối yếu', coming: 'đang kết nối', away: 'đang vắng mặt', other: 'cần tải lại trang' } as Record<Way, string>, indoor: 'đang ở trong nhà', arriving: 'đang vào', elsewhere: { town: 'đang ở thị trấn', island: 'đang ở đảo' },
  weak: 'Kết nối yếu', dry: 'Bạn bè tạm thời không thấy bạn di chuyển', rest: { day: 'Hôm nay cả trường đã hết lượt chơi chung. Mai chơi chung tiếp nha, bây giờ bạn vẫn chơi một mình được.', month: 'Tháng này cả trường đã hết lượt chơi chung. Đầu tháng sau chơi chung tiếp nha, bây giờ bạn vẫn chơi một mình được.' }, resting: 'đang nghỉ', lost: 'Đang kết nối lại với bạn bè', came: (n: string) => `${n} đã vào chơi`, went: (n: string) => `${n} đã ra khỏi phòng`, bought: (n: string, w: string) => `${n} vừa mua ${w}`,
  say: 'Nói với bạn', pages: ['Rủ nhau', 'Cùng chơi', 'Trả lời'], ride: (n: string) => `Lên xe với ${n}`, off: 'Xuống xe',
  why: { login: 'Đăng nhập lại để chơi với bạn bè.', waiting: 'Tài khoản đang chờ trường duyệt.', closed: 'Trường đang tạm đóng chơi với bạn bè.', name: 'Đặt tên nhân vật trước đã.', often: 'Bạn thử nhiều lần quá. Nghỉ ít phút rồi thử lại.', busy: 'Đang có nhiều người chơi quá. Lát nữa thử lại.', code: 'Không có phòng nào với mã này. Hỏi lại bạn xem mã còn mới không.',
    version: 'Trò chơi vừa có bản mới. Tải lại trang rồi vào chơi.', world: 'Bạn bè đang ở một thế giới khác.', locked: 'Phòng đang khoá. Nhờ chủ phòng mở khoá.', full: 'Phòng đã đủ 6 người.', offline: 'Không có mạng. Kiểm tra rồi thử lại.', removed: 'Chủ phòng đã mời bạn ra khỏi phòng.', else: 'Bạn đang chơi với bạn bè trên một máy khác.', none: 'Phòng đã đóng.', broken: 'Có gì đó chưa đúng. Tải lại trang rồi thử lại.', host: 'Chỉ chủ phòng làm được việc này.', seat: 'Bạn ấy không còn trong phòng.' } as Record<Why, string>,
  versionOther: 'Bạn mở phòng cần tải lại trang, rồi đưa mã mới.', reload: 'Tải lại trang', cross: { town: 'Qua thị trấn', island: 'Qua đảo' },
  phrases: ['Chào bạn!', 'Đợi mình chút nha.', 'Đi theo mình nè!', 'Bạn đang ở đâu?', 'Mình tới liền.', 'Lên xe đi!', 'Cho mình xuống đây nha.', 'Gặp nhau ở quảng trường nha.',
    'Đi biển hông?', 'Đi câu cá hông?', 'Đua xe hông?', 'Đi ăn kem hông?', 'Giao hàng chung nha!', 'Đi tìm sao biển vàng đi!', 'Qua nhà mình chơi nha!', 'Đứng lại chụp hình nè!',
    'Được luôn!', 'Thôi, để bữa khác nha.', 'Giỏi quá trời!', 'Cảm ơn bạn nha!', 'Xin lỗi nha!', 'Xe đẹp ghê!', 'Vui quá!', 'Mình phải về rồi, bữa sau chơi tiếp nha!'],
};
export type Words = typeof vi;
const en: Words = {
  title: 'Play with friends', app: 'Friends', inRoom: n => (n === 1 ? 'Playing with 1 friend' : `Playing with ${n} friends`), alone: 'Waiting for friends to join', close: 'Close',
  start: 'Friends join you in the same world. Everybody keeps their own jobs, money and homes.', open: 'Invite friends', opening: 'Opening', code: "A friend's code", codeBad: 'A code has 6 letters and digits, like 2K7QMD.', join: 'Join', joining: 'Joining',
  foot: 'Up to 6 players together. Anyone with a school account and the code can come in, so give the code only to friends you know.', near: 'The devices in a room connect directly to each other.',
  login: 'Log in', needLogin: 'Log in with your school account to play with friends.', needName: 'Name your character first, so that friends know who you are.', name: 'Choose a name',
  read: m => (m === 1 ? 'Give this code to your friends. It works for 1 more minute.' : `Give this code to your friends. It works for ${m} more minutes.`), old: 'The code has expired. Get a new one to invite more friends.', shut: 'The room is locked. Nobody else can come in.', guest: n => `To invite more friends, ask ${n} for the code.`,
  play: 'Start playing', go: 'Keep playing', share: 'Share', copied: 'Copied', invite: c => `Come and play Pollan World with me! Room code: ${c}.`, lock: 'Lock the room', unlock: 'Unlock', recode: 'Get a new code', leave: 'Stop playing together', you: 'you', host: 'host', wait: 'Nobody is here yet. Keep playing, friends can join at any time.',
  way: 'Show the way', noWay: 'Stop showing', mute: 'Mute', unmute: 'Unmute', out: 'Remove', outSure: n => `Really remove ${n}?`, cutOff: 'cut off for sending too much',
  state: { direct: 'playing', weak: 'weak connection', coming: 'connecting', away: 'away', other: 'needs to reload the page' }, indoor: 'indoors', arriving: 'on the way in', elsewhere: { town: 'in the town', island: 'on the island' },
  weak: 'Weak connection', dry: 'Friends cannot see you move for now', rest: { day: 'The school has used up its time together for today. Friends can meet again tomorrow. You can keep playing on your own.', month: 'The school has used up its time together for this month. Friends can meet again next month. You can keep playing on your own.' }, resting: 'resting', lost: 'Reconnecting to your friends', came: n => `${n} joined`, went: n => `${n} left the room`, bought: (n, w) => `${n} just bought ${w}`,
  say: 'Talk to friends', pages: ['Meet up', 'Play together', 'Answers'], ride: n => `Ride with ${n}`, off: 'Get off',
  why: { login: 'Log in again to play with friends.', waiting: 'The school still has to approve this account.', closed: 'The school has paused playing with friends.', name: 'Name your character first.', often: 'That was a lot of tries. Wait a few minutes, then try again.', busy: 'Too many people are playing right now. Try again later.', code: 'No room has this code. Ask your friend whether it is still fresh.',
    version: 'There is a new version of the game. Reload the page, then join.', world: 'Your friends are in a different world.', locked: 'The room is locked. Ask the host to unlock it.', full: 'The room already has 6 players.', offline: 'No connection. Check it and try again.', removed: 'The host removed you from the room.', else: 'You are playing with friends on another device.', none: 'The room is closed.', broken: 'Something is not right. Reload the page and try again.', host: 'Only the host can do this.', seat: 'That player is no longer in the room.' },
  versionOther: 'The host needs to reload the page and give you a new code.', reload: 'Reload the page', cross: { town: 'Go to the town', island: 'Go to the island' },
  phrases: ['Hi there!', 'Wait for me.', 'Follow me!', 'Where are you?', 'On my way.', 'Hop on!', 'Let me off here, please.', 'Meet me at the plaza.',
    'Shall we go to the beach?', 'Want to go fishing?', 'Want to race?', 'Want some ice cream?', "Let's deliver parcels together!", "Let's look for golden starfish!", 'Come over to my place!', 'Hold still, picture time!',
    'Sure!', 'Maybe another day.', 'Well done!', 'Thank you!', 'Sorry!', 'Nice ride!', 'This is fun!', 'I have to go. See you next time!'],
};
export const WORDS: Record<Lang, Words> = { vi, en };
if (vi.phrases.length !== PHRASES || en.phrases.length !== PHRASES) throw new Error('phrases');
