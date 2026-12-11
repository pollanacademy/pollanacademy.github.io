// Pollan Academy portal: parents see their child's attendance, teachers take
// attendance, the admin manages accounts, classes and students.
// Data lives in Supabase. Row Level Security on the database decides who can
// see or change what; this page only shows what the database allows.
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://tdnhmpcyfnhgbnfgengk.supabase.co';
// Publishable key: meant to be public. It can only do what the security rules allow.
const SUPABASE_KEY = 'sb_publishable__AwIQp-2I9ihm8pLJ3Lakg_e8Yplq0x';
const EMAIL_DOMAIN = 'phone.pollan.invalid'; // logins are phone numbers; never emailed

const sb = createClient(SUPABASE_URL, SUPABASE_KEY);
const app = document.getElementById('app');
const logoutBtn = document.getElementById('logout');

/* ------------------------------------------------------------------
   Text (Vietnamese first, English second)
   ------------------------------------------------------------------ */
const TEXT = {
  vi: {
    'portal.sub': 'Cổng thông tin', logout: 'Đăng xuất', loading: 'Đang tải…',
    gardenLink: 'Nông trại từ vựng', aquaLink: 'Bể cá',
    backHome: '← Về trang chủ Pollan Academy', help: 'Cần giúp đỡ? Gọi hoặc nhắn Zalo',
    'auth.title': 'Cổng phụ huynh và giáo viên',
    'auth.lead': 'Phụ huynh xem điểm danh của con. Giáo viên điểm danh lớp mình dạy.',
    'auth.login': 'Đăng nhập', 'auth.signup': 'Tạo tài khoản',
    'auth.eyebrow': 'Cổng phụ huynh và giáo viên',
    'auth.heroTitle': 'Theo dõi việc học của con sau mỗi buổi học.',
    'auth.p1': 'Xem con có mặt, đi muộn hay vắng ở từng buổi',
    'auth.p2': 'Giáo viên điểm danh nhanh ngay trên điện thoại',
    'auth.p3': 'Chỉ người được trung tâm duyệt mới xem được',
    'auth.welcome': 'Chào mừng bạn trở lại', 'auth.welcomeSub': 'Đăng nhập bằng số điện thoại bạn đã đăng ký.',
    'auth.newTitle': 'Tạo tài khoản mới', 'auth.newSub': 'Dành cho phụ huynh và giáo viên của Pollan. Trung tâm sẽ duyệt tài khoản trước khi bạn xem được thông tin.',
    'auth.trust': 'Thông tin của học viên chỉ hiển thị với phụ huynh và giáo viên của lớp đó.',
    'auth.zalo': 'Cần giúp đỡ? Nhắn Zalo cho trung tâm', 'pw.show': 'Hiện mật khẩu', 'pw.hide': 'Ẩn mật khẩu',
    phone: 'Số điện thoại', password: 'Mật khẩu', fullName: 'Tên hiển thị',
    'pw.hint': 'Ít nhất 8 ký tự', 'name.hint': 'Chỉ tên của bạn, ví dụ: Lan, Phương. Muốn đổi sau này, hãy nhắn trung tâm.',
    'name.edit': 'Đổi tên hiển thị', 'name.saved': 'Đã đổi tên thành {name}.',
    'acc.rename': 'Đổi tên', 'acc.renameTitle': 'Đổi tên hiển thị của {name}',
    'acc.renameHint': 'Chỉ tên, không cần danh xưng. Ví dụ: Lan, Phương',
    'acc.role': 'Đổi vai trò', 'acc.roleTitle': 'Vai trò của {name}', 'acc.roleLabel': 'Vai trò',
    'acc.makeAdminTitle': 'Cho {name} làm quản trị?', 'acc.makeAdminOk': 'Cho làm quản trị',
    'acc.adminWarn': 'Quản trị xem và sửa được mọi thứ: lớp, học viên, số điện thoại, điểm danh và tất cả tài khoản, kể cả cho người khác làm quản trị. Chỉ chọn người bạn tin tưởng.',
    'acc.selfDemoteTitle': 'Bỏ quyền quản trị của bạn?', 'acc.selfDemoteQ': 'Bạn sẽ mất quyền quản trị ngay lập tức và không tự lấy lại được. Một quản trị khác sẽ phải cấp lại cho bạn.', 'acc.selfDemoteOk': 'Bỏ quyền của tôi',
    'acc.lastAdmin': 'Không thể bỏ quyền hoặc xoá: đây là quản trị duy nhất. Hãy cho một người khác làm quản trị trước.',
    'title.label': 'Danh xưng', 'title.err': 'Chọn danh xưng.', 'title.none': 'Chưa chọn',
    'title.anh': 'Anh', 'title.chi': 'Chị', 'title.co': 'Cô', 'title.thay': 'Thầy', 'title.ong': 'Ông', 'title.ba': 'Bà',
    'rel.label': 'Quan hệ với học viên', 'rel.err': 'Chọn quan hệ.', 'rel.unknown': 'Chưa rõ',
    'rel.bo': 'Bố', 'rel.me': 'Mẹ', 'rel.ong': 'Ông', 'rel.ba': 'Bà', 'rel.giam_ho': 'Người giám hộ',
    'rel.editTitle': 'Quan hệ của {parent} với {student}', 'rel.saved': 'Đã lưu quan hệ.', 'rel.change': 'Đổi quan hệ: {name}',
    'login.btn': 'Đăng nhập', 'signup.btn': 'Tạo tài khoản',
    'login.bad': 'Sai số điện thoại hoặc mật khẩu.',
    'login.forgot': 'Quên mật khẩu? Nhắn Zalo cho trung tâm theo số 0975 795 446 để được đặt lại.',
    'consent': 'Tôi đồng ý để Pollan Academy lưu họ tên, số điện thoại của tôi và thông tin điểm danh của con tôi, chỉ để quản lý việc học tại trung tâm. Tôi có thể yêu cầu xoá bất cứ lúc nào.',
    'err.phone': 'Nhập số điện thoại 10 số, ví dụ 0912 345 678.',
    'err.password': 'Mật khẩu cần ít nhất 8 ký tự.',
    'err.name': 'Nhập họ và tên.',
    'err.consent': 'Vui lòng đánh dấu đồng ý để tạo tài khoản.',
    'err.exists': 'Số điện thoại này đã có tài khoản. Hãy đăng nhập.',
    'err.network': 'Không kết nối được. Kiểm tra mạng và thử lại.',
    'err.generic': 'Đã có lỗi. Thử lại hoặc nhắn Zalo cho trung tâm.',
    'err.stuck': 'Chưa tải được thông tin', 'err.stuckText': 'Bấm “Thử lại”. Nếu vẫn không được, chụp màn hình này và nhắn Zalo cho trung tâm.', retry: 'Thử lại',
    working: 'Đang xử lý…',
    'signup.done': 'Đã gửi đăng ký! Trung tâm sẽ kiểm tra và duyệt tài khoản của bạn. Sau khi được duyệt, bạn đăng nhập tại đây.',
    'who.useStaff': 'Đây là tài khoản nhân viên. Giáo viên và quản trị đăng nhập ở mục "Nhân viên": hãy nhập lại mật khẩu bên dưới.',
    'who.useParent': 'Đây là tài khoản phụ huynh. Phụ huynh đăng nhập ở mục "Phụ huynh": hãy nhập lại mật khẩu bên dưới.',
    'wait.login': 'Tài khoản của bạn đang chờ trung tâm duyệt. Bạn sẽ đăng nhập được sau khi được duyệt. Cần nhanh hơn? Nhắn Zalo 0975 795 446.',
    'pending.rejected': 'Tài khoản này chưa được kích hoạt. Vui lòng liên hệ trung tâm qua Zalo 0975 795 446.',
    hello: 'Xin chào, {name}',
    'parent.lead': 'Thông tin lớp học và điểm danh của con.',
    'parent.none': 'Trung tâm chưa liên kết tài khoản của bạn với học viên nào. Vui lòng nhắn Zalo cho trung tâm.',
    'parent.noneTitle': 'Chưa có học viên',
    'parent.month': 'Tháng này', 'parent.history': 'Các buổi gần đây', 'parent.noLessons': 'Chưa có buổi học nào được điểm danh.',
    teacherLabel: 'Giáo viên', schedule: 'Lịch học', noClass: 'Chưa xếp lớp',
    present: 'Có mặt', late: 'Đi muộn', absent: 'Vắng',
    'teacher.lead': 'Chọn lớp và ngày, đánh dấu từng học viên rồi bấm Lưu.',
    'teacher.none': 'Bạn chưa được xếp lớp nào. Vui lòng liên hệ trung tâm.', 'teacher.noneTitle': 'Chưa có lớp',
    'att.class': 'Lớp', 'att.date': 'Ngày học', 'att.allPresent': 'Còn lại: có mặt', 'att.save': 'Lưu điểm danh',
    'att.today': 'Hôm nay', 'att.prev': 'Ngày trước', 'att.next': 'Ngày sau', 'att.unmarked': 'Chưa đánh dấu',
    'att.savedShort': 'Đã lưu', 'att.savedAt': 'Đã lưu {n} học viên lúc {time}.', 'att.savedBefore': 'Điểm danh ngày này đã được lưu.',
    'att.progress': 'Đã đánh dấu {n}/{total}', 'att.discard': 'Bạn chưa lưu điểm danh. Bỏ các thay đổi?',
    'att.saved': 'Đã lưu điểm danh cho {n} học viên.', 'att.pick': 'Chưa đánh dấu học viên nào.',
    'att.noStudents': 'Lớp này chưa có học viên.', 'att.recent': 'Các buổi đã điểm danh',
    'reg.daily': 'Từng buổi', 'reg.book': 'Sổ điểm danh', 'reg.modes': 'Cách xem',
    'reg.classLine': 'Lớp: {cls}', 'reg.fromLine': 'DS ĐIỂM DANH KHÓA TỪ {date}',
    'reg.start': 'Khóa học bắt đầu từ', 'reg.startHint': 'Các buổi được đánh số từ ngày này theo lịch học của lớp.',
    'reg.range': 'Buổi {a}–{b}', 'reg.prev': 'Xem buổi trước', 'reg.next': 'Xem buổi sau',
    'reg.no': 'SỐ BUỔI', 'reg.date': 'NGÀY', 'reg.nick': 'Nickname', 'reg.total': 'Có mặt',
    'reg.legend': '✓ có mặt · T đi trễ · V vắng · ô trống: chưa điểm danh. Bấm số buổi để mở buổi đó, bấm tên để sửa nickname.',
    'reg.openDay': 'Buổi {n}, {date}: mở để điểm danh', 'reg.noDays': 'Lớp chưa có ngày học trong tuần, nên sổ chỉ hiện các buổi đã điểm danh.',
    'reg.nickTitle': 'Nickname của {name}', 'reg.nickLabel': 'Nickname (tên tiếng Anh)', 'reg.nickSaved': 'Đã lưu nickname', 'reg.addNick': '+ nickname',
    'reg.startSaved': 'Đã lưu ngày bắt đầu khóa', 'reg.excel': 'Tải file Excel', 'reg.excelBusy': 'Đang tạo file…',
    'reg.excelDone': 'Đã tải {file}', 'reg.excelFail': 'Không tạo được file Excel. Vui lòng thử lại.',
    'reg.sheet': 'Buổi {a}-{b}', 'reg.mk.present': '✓', 'reg.mk.late': 'T', 'reg.mk.absent': 'V',
    'reg.xLegend': '✓ = có mặt    T = đi trễ    V = vắng', 'reg.file': 'Diem-danh',
    'class.courseStart': 'Ngày bắt đầu khóa (không bắt buộc)', 'class.courseStartHint': 'Sổ điểm danh đánh số buổi 1, 2, 3… từ ngày này.', 'att.unsaved': 'Chưa lưu',
    'admin.title': 'Quản lý trung tâm',
    'tab.pending': 'Chờ duyệt', 'tab.classes': 'Lớp học', 'tab.students': 'Học viên', 'tab.accounts': 'Tài khoản', 'tab.attendance': 'Điểm danh',
    'pending.none': 'Không có tài khoản nào đang chờ duyệt.',
    'approve.parent': 'Duyệt: phụ huynh', 'approve.teacher': 'Duyệt: giáo viên', reject: 'Từ chối',
    signedUp: 'Đăng ký {date}',
    'class.add': 'Thêm lớp', 'class.name': 'Tên lớp', 'class.schedule': 'Lịch học (không bắt buộc)',
    'class.namePh': 'Kids Movers A2', 'class.schedulePh': 'Thứ Ba và Thứ Năm, 17:30 – 18:45',
    'class.none': 'Chưa có lớp nào. Thêm lớp đầu tiên ở trên.',
    'class.teachers': 'Giáo viên', 'class.students': 'Học viên', 'class.delete': 'Xoá lớp',
    'class.edit': 'Đổi tên / lịch học', 'class.newName': 'Tên lớp mới:', 'class.newSchedule': 'Lịch học (để trống nếu không cần):',
    'student.edit': 'Sửa tên', 'student.newName': 'Họ tên mới của học viên:',
    'class.deleteQ': 'Xoá lớp "{name}"? Toàn bộ điểm danh của lớp này cũng sẽ bị xoá.',
    addTeacher: 'Thêm giáo viên…', addStudent: 'Thêm học viên…', addParent: 'Thêm phụ huynh…', add: 'Thêm',
    remove: 'Bỏ {name}', none: 'Chưa có',
    'student.add': 'Thêm học viên', 'student.name': 'Họ tên học viên', 'student.class': 'Lớp (không bắt buộc)',
    'student.none': 'Chưa có học viên nào.', 'student.parents': 'Phụ huynh', 'student.classes': 'Lớp',
    'student.delete': 'Xoá học viên', 'student.deleteQ': 'Xoá học viên "{name}"? Toàn bộ điểm danh của học viên này cũng sẽ bị xoá.',
    'role.parent': 'Phụ huynh', 'role.teacher': 'Giáo viên', 'role.admin': 'Quản trị', 'role.rejected': 'Đã từ chối', 'role.pending': 'Chờ duyệt',
    'acc.reset': 'Đặt lại mật khẩu', 'acc.delete': 'Xoá tài khoản', 'acc.you': '(bạn)',
    'acc.resetQ': 'Mật khẩu mới cho {name} (ít nhất 8 ký tự):', 'acc.resetDone': 'Đã đặt lại mật khẩu cho {name}. Hãy báo mật khẩu mới cho họ.',
    'acc.deleteQ': 'Xoá vĩnh viễn tài khoản của {name}? Không thể hoàn tác.',
    'acc.makeParent': 'Đổi thành phụ huynh', 'acc.makeTeacher': 'Đổi thành giáo viên',
    'acc.none': 'Chưa có tài khoản nào được duyệt.',
    choose: 'Chọn…',
    cancel: 'Huỷ', save: 'Lưu', dismiss: 'Đóng', edit: 'Sửa', del: 'Xoá',
    'ov.classes': 'Lớp học', 'ov.students': 'Học viên', 'ov.teachers': 'Giáo viên', 'ov.parents': 'Phụ huynh',
    'pending.emptyTitle': 'Không có ai đang chờ duyệt',
    'approved': 'Đã duyệt {name}.', 'reject.q': 'Từ chối tài khoản của {name}? Người này sẽ không đăng nhập được. Bạn có thể đổi lại sau trong mục Tài khoản.', 'rejectedMsg': 'Đã từ chối {name}.',
    'class.empty': 'Chưa có lớp nào', 'class.emptyText': 'Tạo lớp, rồi thêm giáo viên và học viên vào lớp.', 'class.addFirst': 'Thêm lớp đầu tiên',
    'class.editTitle': 'Sửa lớp', 'class.added': 'Đã thêm lớp {name}.', 'class.saved': 'Đã lưu thay đổi.', 'class.deleted': 'Đã xoá lớp {name}.',
    'class.noSchedule': 'Chưa có lịch học', 'class.nameErr': 'Nhập tên lớp.',
    'pick.teacher': 'Thêm giáo viên vào lớp {name}', 'pick.student': 'Thêm học viên vào lớp {name}', 'pick.parent': 'Thêm phụ huynh cho {name}',
    'pick.teacherLabel': 'Giáo viên', 'pick.studentLabel': 'Học viên', 'pick.parentLabel': 'Phụ huynh',
    'pick.noTeacher': 'Chưa có giáo viên nào khác. Hãy duyệt tài khoản giáo viên trước.', 'pick.noStudent': 'Tất cả học viên đã ở trong lớp này, hoặc chưa có học viên nào.',
    'pick.noParent': 'Chưa có tài khoản phụ huynh nào khác. Hãy duyệt tài khoản phụ huynh trước.', 'pick.required': 'Vui lòng chọn một mục.',
    'added': 'Đã thêm.', 'removed': 'Đã bỏ {name}.',
    'student.search': 'Tìm học viên theo tên', 'student.noResults': 'Không tìm thấy học viên nào khớp với "{q}". Thử gõ một phần của tên, không cần dấu.',
    'student.empty': 'Chưa có học viên nào', 'student.emptyText': 'Thêm học viên, xếp lớp và liên kết với tài khoản phụ huynh.', 'student.addFirst': 'Thêm học viên đầu tiên',
    'student.editTitle': 'Sửa tên học viên', 'student.added': 'Đã thêm {name}.', 'student.deleted': 'Đã xoá {name}.', 'student.renamed': 'Đã đổi tên.',
    'acc.resetTitle': 'Đặt lại mật khẩu cho {name}', 'acc.newPw': 'Mật khẩu mới', 'acc.deleted': 'Đã xoá tài khoản {name}.', 'acc.roleChanged': 'Đã đổi vai trò của {name}.',
    'att.discardTitle': 'Chưa lưu điểm danh', 'att.discardOk': 'Bỏ thay đổi',
    'class.summary': '{t} giáo viên · {s} học viên', 'class.tools': 'Sửa hoặc xoá lớp',
    'tab.pay': 'Ca & lương', 'tview.label': 'Mục', 'tview.att': 'Điểm danh', 'tview.shifts': 'Ca dạy',
    'teacher.leadShifts': 'Chọn ngày, rồi bấm vào lớp bạn đã dạy. Mỗi lần bấm là 1 ca.',
    'sh.addTitle': 'Ghi ca dạy', 'sh.classes': 'Lớp đã dạy ngày này', 'sh.tapHint': 'Bấm vào lớp để thêm 1 ca. Bấm lại để bỏ.',
    'sh.other': 'Ca khác', 'sh.otherTitle': 'Thêm ca khác', 'sh.otherLabel': 'Ghi chú cho ca này', 'sh.otherPh': 'Ví dụ: Thế chị Nhi', 'sh.otherErr': 'Nhập ghi chú cho ca này.',
    'sh.dayCount': 'Ngày này: {n} ca', 'sh.dayNone': 'Ngày này chưa có ca nào.',
    'sh.added': 'Đã thêm 1 ca: {name}.', 'sh.removed': 'Đã bỏ 1 ca: {name}.',
    'sh.month': 'Tháng {m}', 'sh.prevMonth': 'Tháng trước', 'sh.nextMonth': 'Tháng sau', 'sh.thisMonth': 'Tháng này',
    'sh.total': 'Tổng cộng', 'sh.n': '{n} ca', 'sh.rate': 'Lương mỗi ca', 'sh.perCa': '{money}/ca', 'sh.payout': 'Tổng lương',
    'sh.noRate': 'Chưa đặt lương', 'sh.breakdown': '{d} ngày {k} ca', 'sh.noShifts': 'Tháng này chưa có ca nào.',
    'sh.weeks': 'Chi tiết theo tuần', 'sh.weeksHint': 'Bấm vào một tuần để xem từng ngày.', 'sh.week': '{a} – {b}',
    'sh.colDate': 'Ngày', 'sh.colDay': 'Thứ', 'sh.colCa': 'Ca', 'sh.colClass': 'Lớp', 'sh.off': 'Nghỉ', 'sh.edit': 'Sửa ngày {date}',
    'sh.paid': 'Đã thanh toán ngày {date}', 'sh.open': 'Chưa chốt',
    'sh.locked': 'Tháng này đã được chốt và thanh toán nên không sửa được nữa. Cần sửa, hãy nhắn trung tâm.',
    'pay.allTotal': 'Tổng chi tháng {m}', 'pay.allSub': '{t} giáo viên · {n} ca · đã trả {p}/{t}',
    'pay.setRate': 'Đặt lương', 'pay.changeRate': 'Đổi lương', 'pay.rateTitle': 'Lương mỗi ca của {name}',
    'pay.rateLabel': 'Lương mỗi ca (đồng)', 'pay.rateHint': 'Ví dụ: 150000 hoặc 150.000', 'pay.rateErr': 'Nhập số tiền, ví dụ 150000.', 'pay.rateSaved': 'Đã lưu lương mỗi ca cho {name}.',
    'pay.close': 'Chốt & đánh dấu đã trả', 'pay.closeTitle': 'Chốt tháng {m} cho {name}?',
    'pay.closeQ': '{n} ca × {rate} = {amount}. Sau khi chốt, giáo viên không thêm hoặc bỏ ca của tháng này được nữa.', 'pay.closeOk': 'Chốt tháng', 'pay.closed': 'Đã chốt tháng {m} cho {name}.',
    'pay.reopen': 'Mở lại tháng', 'pay.reopenTitle': 'Mở lại tháng {m} cho {name}?',
    'pay.reopenQ': 'Giáo viên sẽ sửa được ca của tháng này. Ghi nhận đã trả {amount} sẽ bị xoá.', 'pay.reopened': 'Đã mở lại tháng {m} cho {name}.',
    'pay.needRate': 'Hãy đặt lương mỗi ca trước khi chốt tháng.', 'pay.noneTitle': 'Chưa có giáo viên nào', 'pay.noneText': 'Duyệt tài khoản giáo viên để họ bắt đầu ghi ca dạy.',
    'pay.paidChip': 'Đã trả', 'pay.unpaidChip': 'Chưa trả', 'pay.paidNote': 'Đã trả {amount} ngày {date} ({n} ca × {rate}).',
    'st.notSent': 'Chưa gửi duyệt', 'st.submitted': 'Chờ duyệt', 'st.returned': 'Bị trả lại', 'st.approved': 'Đã duyệt', 'st.paid': 'Đã trả',
    'sh.send': 'Gửi duyệt tháng {m}', 'sh.sendHint': 'Khi đã ghi đủ ca của tháng, bấm để gửi cho trung tâm duyệt.',
    'sh.sendTitle': 'Gửi tháng {m} cho trung tâm duyệt?', 'sh.sendOk': 'Gửi duyệt',
    'sh.sendQ': '{n} ca. Sau khi gửi, bạn không thêm hoặc bỏ ca của tháng này được nữa, trừ khi bạn rút lại hoặc trung tâm trả lại.',
    'sh.sent': 'Đã gửi tháng {m} cho trung tâm duyệt.', 'sh.sentNote': 'Đã gửi ngày {date}, đang chờ trung tâm duyệt.',
    'sh.withdraw': 'Rút lại để sửa', 'sh.withdrawn': 'Đã rút lại. Bạn có thể sửa ca rồi gửi lại.',
    'sh.resend': 'Gửi lại tháng {m}', 'sh.returnedNote': 'Trung tâm trả lại: “{note}”. Hãy sửa rồi bấm Gửi lại.',
    'sh.approvedNote': 'Trung tâm đã duyệt ngày {date}. Tiền sẽ được thanh toán theo tháng.',
    'sh.lockSent': 'Bạn đã gửi tháng này cho trung tâm duyệt nên tạm thời không sửa được. Muốn sửa, bấm “Rút lại để sửa” ở phần tháng bên dưới.',
    'sh.lockApproved': 'Trung tâm đã duyệt tháng này nên không sửa được nữa. Cần sửa, hãy nhắn trung tâm.',
    'sh.nothing': 'Tháng này chưa có ca nào để gửi.',
    'pay.approve': 'Duyệt', 'pay.approved': 'Đã duyệt tháng {m} của {name}.',
    'pay.return': 'Trả lại', 'pay.returnTitle': 'Trả lại tháng {m} cho {name}', 'pay.returnLabel': 'Lý do (giáo viên sẽ thấy)',
    'pay.returnPh': 'Ví dụ: Thiếu ca ngày 22', 'pay.returnErr': 'Ghi lý do để giáo viên biết cần sửa gì.', 'pay.returned': 'Đã trả lại tháng {m} cho {name}.',
    'pay.notSent': 'Giáo viên chưa gửi tháng này để duyệt.', 'pay.returnedNote': 'Đã trả lại: “{note}”. Đang chờ giáo viên sửa và gửi lại.',
    'pay.waitingNote': 'Giáo viên đã gửi ngày {date}. Kiểm tra từng tuần rồi bấm Duyệt hoặc Trả lại.',
    'pay.approvedNote': 'Đã duyệt. Bấm Chốt khi bạn đã trả tiền.',
    'pay.allSub2': '{t} giáo viên · {n} ca · chờ duyệt {w} · đã trả {p}/{t}',
    'sh.tickTitle': 'Chấm ca từng ngày', 'sh.tickHint': 'Chỉ hiện những ngày bạn có lớp. Bấm vào lớp đã dạy để tích (mỗi dấu tích là 1 ca), bấm lại để bỏ. Dạy bù hoặc dạy thế thì bấm “Thêm ca” ở trên.',
    'sh.toToday': 'Đến hôm nay', 'sh.addOtherOn': 'Thêm ca khác ngày {date}', 'sh.monthPick': 'Chọn tháng', 'sh.tickOn': '{cls}, ngày {date}',
    'sh.noClassesTick': 'Bạn chưa được xếp lớp nào. Bạn vẫn có thể bấm + để thêm ca.',
    'class.viewTeacher': 'Theo giáo viên', 'class.viewType': 'Theo loại lớp', 'class.viewLabel': 'Cách xếp lớp',
    'class.noTeacherGroup': 'Chưa có giáo viên', 'class.groupSum': '{c} lớp · {s} học viên', 'class.typeSum': '{c} lớp · {t} giáo viên · {s} học viên',
    'class.category': 'Loại lớp (không bắt buộc)', 'class.categoryHint': 'Để trống thì tự lấy từ tên lớp. Ví dụ: Flyers 1.0 → Flyers', 'class.typeLabel': 'Loại: {c}',
    'class.start': 'Giờ bắt đầu', 'class.end': 'Giờ kết thúc', 'class.timeHint': 'Ví dụ: 18:00 đến 19:30. Thời lượng sẽ tự tính.',
    'class.timeErr': 'Nhập cả giờ bắt đầu và giờ kết thúc, giờ kết thúc phải sau giờ bắt đầu.', 'class.time': '{a} – {b}', 'class.noTime': 'Chưa có giờ học',
    'class.hoursAuto': 'Chỉ cần nhập nếu lớp chưa có giờ học cố định. Có giờ học thì tự tính.',
    'tab.ann': 'Thông báo', 'tview.ann': 'Thông báo',
    'fest.title': 'Giao diện lễ hội', 'fest.hint': 'Đổi giao diện cho cả trang web: trang chủ, bể cá và cổng thông tin. Mọi người sẽ thấy khi mở trang. Chỉ quản trị đổi được.',
    'fest.none': 'Bình thường', 'fest.christmas': 'Giáng sinh', 'fest.tet': 'Tết Nguyên Đán', 'fest.midautumn': 'Trung thu', 'fest.halloween': 'Halloween',
    'fest.saved': 'Đã đổi giao diện: {name}', 'fest.denied': 'Chỉ quản trị mới đổi được giao diện.', 'fest.label': 'Chọn giao diện lễ hội',
    'ann.kind.event': 'Sự kiện', 'ann.kind.notice': 'Thông báo', 'ann.kind.exam': 'Lịch thi', 'ann.kind.holiday': 'Nghỉ học',
    'ann.aud.public': 'Mọi người (hiện trên trang chủ)', 'ann.aud.members': 'Tất cả phụ huynh và giáo viên', 'ann.aud.class': 'Chỉ một lớp',
    'ann.audShort.public': 'Trang chủ', 'ann.audShort.members': 'Phụ huynh & giáo viên', 'ann.audShort.class': 'Lớp {name}',
    'ann.add': 'Đăng thông báo', 'ann.newTitle': 'Đăng thông báo mới', 'ann.editTitle': 'Sửa thông báo', 'ann.edit': 'Sửa',
    'ann.kind': 'Loại', 'ann.title': 'Tiêu đề', 'ann.titlePh': 'Ví dụ: Lịch thi cuối khoá lớp Flyers 1.0', 'ann.titleErr': 'Nhập tiêu đề.',
    'ann.date': 'Ngày', 'ann.dateErr': 'Chọn ngày.', 'ann.time': 'Giờ (không bắt buộc)',
    'ann.end': 'Đến ngày (không bắt buộc)', 'ann.endHint': 'Dùng cho sự kiện nhiều ngày, ví dụ nghỉ Tết.', 'ann.endErr': 'Ngày kết thúc phải từ ngày bắt đầu trở đi.',
    'ann.location': 'Địa điểm (không bắt buộc)', 'ann.locationPh': 'Ví dụ: Tại trung tâm',
    'ann.body': 'Nội dung', 'ann.bodyPh': 'Thông tin chi tiết cho phụ huynh và học viên…',
    'ann.audience': 'Ai được xem', 'ann.class': 'Lớp', 'ann.classErr': 'Chọn lớp.',
    'ann.saved': 'Đã đăng thông báo.', 'ann.updated': 'Đã lưu thay đổi.', 'ann.deleted': 'Đã xoá thông báo.',
    'ann.deleteTitle': 'Xoá thông báo?', 'ann.deleteQ': 'Xoá “{t}”? Mọi người sẽ không thấy thông báo này nữa.',
    'ann.upcoming': 'Đang và sắp diễn ra', 'ann.past': 'Đã qua', 'ann.noneTitle': 'Chưa có thông báo nào',
    'ann.noneText': 'Bấm “Đăng thông báo” để báo sự kiện, lịch thi hoặc ngày nghỉ.', 'ann.noneMember': 'Hiện chưa có thông báo nào.',
    'ann.teacherHint': 'Thông báo bạn đăng chỉ hiện với phụ huynh và giáo viên của lớp bạn chọn, ví dụ lịch thi của lớp.',
    'ann.adminHint': 'Chọn “Mọi người” để hiện trên trang chủ, hoặc gửi riêng cho phụ huynh và giáo viên, hoặc một lớp.',
    'ann.forYou': 'Thông báo mới', 'ann.today': 'Hôm nay', 'ann.ongoing': 'Đang diễn ra', 'ann.inDays': 'Còn {n} ngày', 'ann.tomorrow': 'Ngày mai',
    'ann.until': 'đến {date}', 'ann.by': 'Đăng bởi {name}', 'ann.noClasses': 'Bạn chưa được xếp lớp nào nên chưa đăng thông báo được.',    'student.no': 'Số {n}', 'student.groupSum': '{n} học viên', 'student.noClassGroup': 'Chưa xếp lớp', 'student.found': 'Tìm thấy {n} học viên', 'student.searchHint': 'Gõ tên học viên hoặc tên phụ huynh, không cần dấu.',
    'stu.inClass': 'Lớp: {name}', 'stu.noClass': 'Chưa xếp lớp', 'stu.remove': 'Xoá khỏi lớp', 'stu.assign': 'Xếp vào lớp',
    'stu.removeTitle': 'Xoá {name} khỏi lớp {cls}?', 'stu.removeQ': 'Điểm danh cũ của học viên vẫn được giữ. Sau đó bạn có thể xếp học viên vào lớp khác.', 'stu.removed': 'Đã xoá {name} khỏi lớp {cls}.',
    'stu.assignTitle': 'Xếp {name} vào lớp', 'stu.assigned': 'Đã xếp {name} vào lớp {cls}.', 'stu.alreadyIn': 'Học viên này đã có lớp. Hãy xoá khỏi lớp cũ trước rồi mới xếp vào lớp mới.',
    'pick.noStudentFree': 'Không còn học viên nào chưa có lớp. Muốn chuyển học viên từ lớp khác, hãy vào tab Học viên và bấm “Xoá khỏi lớp” ở lớp cũ trước.',
    'pick.studentHint': 'Chỉ hiện học viên chưa có lớp. Mỗi học viên chỉ học một lớp.',
    'sh.whatLabel': 'Ca của lớp nào', 'sh.otherOpt': 'Ca khác (ví dụ dạy thế)', 'sh.addAnyDay': 'Thêm ca', 'sh.addShift': 'Thêm ca',
    'sh.dayInMonth': 'Chọn một ngày trong tháng đang xem.', 'sh.noClassDays': 'Tháng này không có ngày nào có lớp của bạn.',
    'les.title': 'Ghi chú buổi học', 'les.content': 'Nội dung bài học', 'les.contentPh': 'Ví dụ: Unit 5 – Food. Từ vựng về đồ ăn, mẫu câu "I like…"',
    'les.homework': 'Bài tập về nhà', 'les.homeworkPh': 'Ví dụ: Workbook trang 20, học thuộc 10 từ mới',
    'les.teachers': 'Giáo viên phụ trách', 'les.teachersHint': 'Mặc định là giáo viên chính của lớp. Nếu hôm đó có giáo viên khác dạy thay, bấm “Thêm giáo viên”.',
    'les.main': 'GV chính', 'les.addTeacher': 'Thêm giáo viên', 'les.pickTitle': 'Thêm giáo viên dạy buổi này', 'les.pickLabel': 'Giáo viên',
    'les.noOther': 'Không còn giáo viên nào khác để thêm.', 'les.parentTitle': 'Bài học và bài tập về nhà', 'les.taughtBy': 'Giáo viên: {names}',
    'les.noNotes': 'Chưa có ghi chú bài học nào.', 'les.savedAt': 'Đã lưu ghi chú buổi học lúc {time}.', 'att.pickOrNote': 'Hãy điểm danh học viên hoặc ghi nội dung bài học trước khi lưu.',
    'att.futureNote': 'Ngày này chưa tới. Bạn có thể ghi trước nội dung bài học; điểm danh nên làm vào đúng ngày học.',
    'att.classDay': 'ngày có lớp', 'att.legendLesson': 'Ngày học của {cls}: {days}',
    'att.noDays': 'Trung tâm chưa đặt ngày học cố định cho lớp này, bạn vẫn chọn được bất kỳ ngày nào.',
    'att.noDaysAdmin': 'Lớp này chưa có ngày học cố định. Vào Lớp học → Đổi tên / lịch học để chọn ngày học.',
    'class.days': 'Ngày học trong tuần', 'class.daysHint': 'Các ngày này sẽ được đánh dấu trên lịch điểm danh của giáo viên.',
    'att.week': 'Tuần {a} – {b}', 'att.prevWeek': 'Tuần trước', 'att.nextWeek': 'Tuần sau', 'att.otherDate': 'Chọn ngày khác',
    'att.pickDay': 'Chọn ngày học', 'att.dayDone': 'đã điểm danh', 'att.dayFuture': 'chưa tới', 'att.legend': 'Chấm xanh: ngày đã điểm danh.',
    'who.label': 'Bạn là', 'who.parent': 'Phụ huynh', 'who.staff': 'Nhân viên',
    'auth.staffWelcomeSub': 'Đăng nhập bằng tên đăng nhập (hoặc số điện thoại nếu bạn chưa có tên đăng nhập).',
    'auth.staffNewSub': 'Dành cho giáo viên và nhân viên của Pollan. Trung tâm sẽ duyệt tài khoản trước khi bạn dùng được.',
    'auth.staffHeroTitle': 'Điểm danh và ghi ca dạy ngay trên điện thoại.',
    'auth.sp1': 'Điểm danh lớp mình dạy trong vài giây', 'auth.sp2': 'Ghi ca dạy và gửi trung tâm duyệt cuối tháng', 'auth.sp3': 'Xem lương từng tháng và tải file Word',
    'login.id': 'Tên đăng nhập hoặc số điện thoại', 'err.loginId': 'Nhập tên đăng nhập hoặc số điện thoại.',
    'username': 'Tên đăng nhập', 'username.hint': '3–30 ký tự: chữ không dấu, số, dấu chấm hoặc gạch dưới. Ví dụ: lan.nguyen',
    'err.username': 'Tên đăng nhập cần 3–30 ký tự: chữ không dấu, số, dấu chấm hoặc gạch dưới.', 'err.usernameTaken': 'Tên đăng nhập này đã có người dùng. Hãy chọn tên khác.',
    'phone.optional': 'Số điện thoại (không bắt buộc)', 'phone.optHint': 'Để trung tâm liên lạc khi cần.',
    'consent.staff': 'Tôi đồng ý để Pollan Academy lưu họ tên, thông tin đăng nhập và ca dạy của tôi, chỉ để quản lý công việc tại trung tâm.',
    'pending.asStaff': 'Đăng ký là nhân viên', 'pending.asParent': 'Đăng ký là phụ huynh',
    'acc.username': 'Tên đăng nhập', 'acc.usernameTitle': 'Tên đăng nhập của {name}',
    'acc.usernameHint': 'Sau khi đặt, người này đăng nhập ở mục Nhân viên bằng tên này thay cho số điện thoại. Hãy báo cho họ biết.',
    'acc.usernameSaved': 'Đã đặt tên đăng nhập “{u}” cho {name}.',
    'word.btn': 'Tải file Word', 'word.title': 'Lịch làm việc: {a} – {b}', 'word.teacher': 'Giáo viên: {name}',
    'word.total': 'Tổng cộng', 'word.hours': 'Giờ', 'word.pay': 'Lương: {formula}', 'word.status': 'Trạng thái: {s}',
    'word.made': 'Xuất từ Cổng thông tin Pollan Academy ngày {date}.', 'word.fail': 'Chưa tạo được file Word. Kiểm tra mạng rồi thử lại.', 'word.done': 'Đã tạo file {file}.',    'type.part_time': 'Part time', 'type.full_time': 'Full time', 'type.label': 'Loại nhân viên',
    'type.partHint': 'Part time: tính theo số giờ dạy', 'type.fullHint': 'Full time: lương cứng + tiền làm thêm cho mỗi ca',
    'pay.hourly': 'Lương theo giờ (đồng)', 'pay.base': 'Lương cứng mỗi tháng (đồng)', 'pay.extra': 'Lương làm thêm mỗi ca (đồng)',
    'pay.extraHint': 'Mỗi ca dạy được cộng thêm số tiền này. Để 0 nếu không có.',
    'pay.payTitle': 'Lương của {name}', 'pay.paySaved': 'Đã lưu lương cho {name}.',
    'sh.payBox': 'Lương', 'sh.perHour': '{money}/giờ', 'sh.plusPerCa': '+ {money} / ca làm thêm', 'sh.hours': '{h} giờ',
    'sh.formulaPart': '{h} giờ × {rate} = {amount}', 'sh.formulaFull': '{base} lương cứng + {n} ca × {extra} = {amount}',
    'sh.missingHours': '{k} ca chưa có số giờ (lớp chưa đặt thời lượng) nên chưa được tính vào lương.',
    'pay.needHours': 'Còn {k} ca chưa có số giờ. Hãy đặt thời lượng cho lớp trong mục Lớp học trước khi chốt.',
    'pay.closeQ2': '{formula}. Sau khi chốt, giáo viên không thêm hoặc bỏ ca của tháng này được nữa.',
    'pay.paidNote2': 'Đã trả {amount} ngày {date} ({formula}).',
    'class.hours': 'Thời lượng mỗi buổi (giờ)', 'class.hoursHint': 'Dùng để tính lương part time. Ví dụ: 1,5', 'class.hoursErr': 'Nhập số giờ từ 0,25 đến 12, ví dụ 1,5.',
    'class.perLesson': '{h} giờ / buổi', 'class.noHours': 'Chưa đặt thời lượng',
    'farm.note': 'Đăng nhập tài khoản phụ huynh để vào Nông trại từ vựng. Học viên dùng tài khoản của phụ huynh; mỗi tài khoản có 1 nhân vật.', 'sh.otherHours': 'Số giờ', 'sh.otherHoursHint': 'Ví dụ: 1,5',  },
  en: {
    'portal.sub': 'Portal', logout: 'Log out', loading: 'Loading…',
    gardenLink: 'Word farm', aquaLink: 'Aquarium',
    backHome: '← Back to Pollan Academy home', help: 'Need help? Call or message on Zalo',
    'auth.title': 'Parent and teacher portal',
    'auth.lead': 'Parents see their child’s attendance. Teachers take attendance for their classes.',
    'auth.login': 'Log in', 'auth.signup': 'Create account',
    'auth.eyebrow': 'Parent and teacher portal',
    'auth.heroTitle': 'Follow your child’s learning, lesson by lesson.',
    'auth.p1': 'See if your child was present, late or absent at every lesson',
    'auth.p2': 'Teachers take attendance in seconds on their phone',
    'auth.p3': 'Only people approved by the centre can see it',
    'auth.welcome': 'Welcome back', 'auth.welcomeSub': 'Log in with the phone number you signed up with.',
    'auth.newTitle': 'Create your account', 'auth.newSub': 'For Pollan parents and teachers. The centre approves each account before you can see any information.',
    'auth.trust': 'Student information is only shown to that class’s parents and teachers.',
    'auth.zalo': 'Need help? Message the centre on Zalo', 'pw.show': 'Show password', 'pw.hide': 'Hide password',
    phone: 'Phone number', password: 'Password', fullName: 'Display name',
    'pw.hint': 'At least 8 characters', 'name.hint': 'Just your name, for example: Lan, Phuong. To change it later, message the centre.',
    'name.edit': 'Change display name', 'name.saved': 'Name changed to {name}.',
    'acc.rename': 'Rename', 'acc.renameTitle': 'Change {name}’s display name',
    'acc.renameHint': 'Just the name, without a title. For example: Lan, Phuong',
    'acc.role': 'Change role', 'acc.roleTitle': '{name}’s role', 'acc.roleLabel': 'Role',
    'acc.makeAdminTitle': 'Make {name} an admin?', 'acc.makeAdminOk': 'Make admin',
    'acc.adminWarn': 'Admins can see and change everything: classes, students, phone numbers, attendance and every account, including making other people admins. Only choose someone you trust.',
    'acc.selfDemoteTitle': 'Remove your own admin rights?', 'acc.selfDemoteQ': 'You will lose admin rights straight away and can’t give them back to yourself. Another admin would have to.', 'acc.selfDemoteOk': 'Remove my rights',
    'acc.lastAdmin': 'Can’t remove or delete: this is the only admin. Make someone else an admin first.',
    'title.label': 'Title', 'title.err': 'Choose a title.', 'title.none': 'Not chosen',
    'title.anh': 'Anh', 'title.chi': 'Chị', 'title.co': 'Cô', 'title.thay': 'Thầy', 'title.ong': 'Ông', 'title.ba': 'Bà',
    'rel.label': 'Relationship to the student', 'rel.err': 'Choose a relationship.', 'rel.unknown': 'Not set',
    'rel.bo': 'Father', 'rel.me': 'Mother', 'rel.ong': 'Grandfather', 'rel.ba': 'Grandmother', 'rel.giam_ho': 'Guardian',
    'rel.editTitle': '{parent}’s relationship to {student}', 'rel.saved': 'Relationship saved.', 'rel.change': 'Change relationship: {name}',
    'login.btn': 'Log in', 'signup.btn': 'Create account',
    'login.bad': 'Wrong phone number or password.',
    'login.forgot': 'Forgot your password? Message the centre on Zalo at 0975 795 446 to reset it.',
    'consent': 'I agree that Pollan Academy may store my name, my phone number and my child’s attendance, only to manage lessons at the centre. I can ask for it to be deleted at any time.',
    'err.phone': 'Enter a 10-digit phone number, for example 0912 345 678.',
    'err.password': 'The password needs at least 8 characters.',
    'err.name': 'Enter your full name.',
    'err.consent': 'Tick the box to agree before creating an account.',
    'err.exists': 'This phone number already has an account. Log in instead.',
    'err.network': 'Couldn’t connect. Check your internet and try again.',
    'err.generic': 'Something went wrong. Try again or message the centre on Zalo.',
    'err.stuck': 'Couldn’t load your information', 'err.stuckText': 'Tap “Try again”. If it still doesn’t work, take a screenshot of this screen and message the centre on Zalo.', retry: 'Try again',
    working: 'Working…',
    'signup.done': 'Sign-up sent! The centre will check and approve your account. Once it’s approved, log in here.',
    'who.useStaff': 'This is a staff account. Teachers and admins log in under "Staff": please enter your password again below.',
    'who.useParent': 'This is a parent account. Parents log in under "Parent": please enter your password again below.',
    'wait.login': 'Your account is waiting for the centre to approve it. You can log in once it’s approved. In a hurry? Message 0975 795 446 on Zalo.',
    'pending.rejected': 'This account isn’t active. Please contact the centre on Zalo at 0975 795 446.',
    hello: 'Hello, {name}',
    'parent.lead': 'Your child’s class and attendance.',
    'parent.none': 'The centre hasn’t linked your account to a student yet. Please message the centre on Zalo.',
    'parent.noneTitle': 'No students yet',
    'parent.month': 'This month', 'parent.history': 'Recent lessons', 'parent.noLessons': 'No lessons have been marked yet.',
    teacherLabel: 'Teacher', schedule: 'Schedule', noClass: 'Not in a class yet',
    present: 'Present', late: 'Late', absent: 'Absent',
    'teacher.lead': 'Choose a class and date, mark each student, then tap Save.',
    'teacher.none': 'You haven’t been added to a class yet. Please contact the centre.', 'teacher.noneTitle': 'No classes yet',
    'att.class': 'Class', 'att.date': 'Lesson date', 'att.allPresent': 'Rest: present', 'att.save': 'Save attendance',
    'att.today': 'Today', 'att.prev': 'Previous day', 'att.next': 'Next day', 'att.unmarked': 'Not marked',
    'att.savedShort': 'Saved', 'att.savedAt': '{n} students saved at {time}.', 'att.savedBefore': 'This day’s attendance is saved.',
    'att.progress': 'Marked {n} of {total}', 'att.discard': 'You haven’t saved this attendance. Discard your changes?',
    'att.saved': 'Attendance saved for {n} students.', 'att.pick': 'No students marked yet.',
    'att.noStudents': 'This class has no students yet.', 'att.recent': 'Lessons already marked',
    'reg.daily': 'One lesson', 'reg.book': 'Register', 'reg.modes': 'View',
    'reg.classLine': 'Class: {cls}', 'reg.fromLine': 'ATTENDANCE FROM {date}',
    'reg.start': 'Course starts on', 'reg.startHint': 'Lessons are numbered from this day, following the class days.',
    'reg.range': 'Lessons {a}–{b}', 'reg.prev': 'Earlier lessons', 'reg.next': 'Later lessons',
    'reg.no': 'LESSON', 'reg.date': 'DATE', 'reg.nick': 'Nickname', 'reg.total': 'Present',
    'reg.legend': '✓ present · L late · A absent · blank: not marked yet. Tap a lesson number to open it, tap a name to edit the nickname.',
    'reg.openDay': 'Lesson {n}, {date}: open to mark', 'reg.noDays': 'This class has no class days set, so the register only shows lessons already marked.',
    'reg.nickTitle': 'Nickname for {name}', 'reg.nickLabel': 'Nickname (English name)', 'reg.nickSaved': 'Nickname saved', 'reg.addNick': '+ nickname',
    'reg.startSaved': 'Course start saved', 'reg.excel': 'Download Excel', 'reg.excelBusy': 'Making the file…',
    'reg.excelDone': 'Downloaded {file}', 'reg.excelFail': 'Could not make the Excel file. Please try again.',
    'reg.sheet': 'Lessons {a}-{b}', 'reg.mk.present': '✓', 'reg.mk.late': 'L', 'reg.mk.absent': 'A',
    'reg.xLegend': '✓ = present    L = late    A = absent', 'reg.file': 'Attendance',
    'class.courseStart': 'Course start date (optional)', 'class.courseStartHint': 'The register numbers lessons 1, 2, 3… from this day.', 'att.unsaved': 'Not saved',
    'admin.title': 'Manage the centre',
    'tab.pending': 'Waiting', 'tab.classes': 'Classes', 'tab.students': 'Students', 'tab.accounts': 'Accounts', 'tab.attendance': 'Attendance',
    'pending.none': 'No accounts are waiting for approval.',
    'approve.parent': 'Approve as parent', 'approve.teacher': 'Approve as teacher', reject: 'Reject',
    signedUp: 'Signed up {date}',
    'class.add': 'Add class', 'class.name': 'Class name', 'class.schedule': 'Schedule (optional)',
    'class.namePh': 'Kids Movers A2', 'class.schedulePh': 'Tue and Thu, 17:30 – 18:45',
    'class.none': 'No classes yet. Add the first one above.',
    'class.teachers': 'Teachers', 'class.students': 'Students', 'class.delete': 'Delete class',
    'class.edit': 'Rename / schedule', 'class.newName': 'New class name:', 'class.newSchedule': 'Schedule (leave empty if not needed):',
    'student.edit': 'Edit name', 'student.newName': 'New name for the student:',
    'class.deleteQ': 'Delete the class "{name}"? All its attendance will be deleted too.',
    addTeacher: 'Add teacher…', addStudent: 'Add student…', addParent: 'Add parent…', add: 'Add',
    remove: 'Remove {name}', none: 'None yet',
    'student.add': 'Add student', 'student.name': 'Student’s full name', 'student.class': 'Class (optional)',
    'student.none': 'No students yet.', 'student.parents': 'Parents', 'student.classes': 'Classes',
    'student.delete': 'Delete student', 'student.deleteQ': 'Delete the student "{name}"? All their attendance will be deleted too.',
    'role.parent': 'Parent', 'role.teacher': 'Teacher', 'role.admin': 'Admin', 'role.rejected': 'Rejected', 'role.pending': 'Waiting',
    'acc.reset': 'Reset password', 'acc.delete': 'Delete account', 'acc.you': '(you)',
    'acc.resetQ': 'New password for {name} (at least 8 characters):', 'acc.resetDone': 'Password reset for {name}. Tell them the new password.',
    'acc.deleteQ': 'Permanently delete {name}’s account? This can’t be undone.',
    'acc.makeParent': 'Change to parent', 'acc.makeTeacher': 'Change to teacher',
    'acc.none': 'No approved accounts yet.',
    choose: 'Choose…',
    cancel: 'Cancel', save: 'Save', dismiss: 'Dismiss', edit: 'Edit', del: 'Delete',
    'ov.classes': 'Classes', 'ov.students': 'Students', 'ov.teachers': 'Teachers', 'ov.parents': 'Parents',
    'pending.emptyTitle': 'Nobody is waiting',
    'approved': '{name} approved.', 'reject.q': 'Reject {name}’s account? They won’t be able to log in. You can change this later under Accounts.', 'rejectedMsg': '{name} rejected.',
    'class.empty': 'No classes yet', 'class.emptyText': 'Create a class, then add its teachers and students.', 'class.addFirst': 'Add the first class',
    'class.editTitle': 'Edit class', 'class.added': 'Class {name} added.', 'class.saved': 'Changes saved.', 'class.deleted': 'Class {name} deleted.',
    'class.noSchedule': 'No schedule yet', 'class.nameErr': 'Enter a class name.',
    'pick.teacher': 'Add a teacher to {name}', 'pick.student': 'Add a student to {name}', 'pick.parent': 'Add a parent for {name}',
    'pick.teacherLabel': 'Teacher', 'pick.studentLabel': 'Student', 'pick.parentLabel': 'Parent',
    'pick.noTeacher': 'There are no other teachers. Approve a teacher account first.', 'pick.noStudent': 'Every student is already in this class, or there are no students yet.',
    'pick.noParent': 'There are no other parent accounts. Approve a parent account first.', 'pick.required': 'Choose one.',
    'added': 'Added.', 'removed': '{name} removed.',
    'student.search': 'Search students by name', 'student.noResults': 'No student matches "{q}". Try part of the name; accents are optional.',
    'student.empty': 'No students yet', 'student.emptyText': 'Add students, put them in a class and link them to their parents’ accounts.', 'student.addFirst': 'Add the first student',
    'student.editTitle': 'Edit student’s name', 'student.added': '{name} added.', 'student.deleted': '{name} deleted.', 'student.renamed': 'Name changed.',
    'acc.resetTitle': 'Reset password for {name}', 'acc.newPw': 'New password', 'acc.deleted': '{name}’s account deleted.', 'acc.roleChanged': '{name}’s role changed.',
    'att.discardTitle': 'Attendance not saved', 'att.discardOk': 'Discard changes',
    'class.summary': '{t} teachers · {s} students', 'class.tools': 'Edit or delete class',
    'tab.pay': 'Shifts & pay', 'tview.label': 'Section', 'tview.att': 'Attendance', 'tview.shifts': 'My shifts',
    'teacher.leadShifts': 'Choose a day, then tap each class you taught. Each tap is 1 shift.',
    'sh.addTitle': 'Record shifts', 'sh.classes': 'Classes taught this day', 'sh.tapHint': 'Tap a class to add 1 shift. Tap again to remove it.',
    'sh.other': 'Other shift', 'sh.otherTitle': 'Add another shift', 'sh.otherLabel': 'Note for this shift', 'sh.otherPh': 'For example: covering for Nhi', 'sh.otherErr': 'Enter a note for this shift.',
    'sh.dayCount': 'This day: {n} shifts', 'sh.dayNone': 'No shifts on this day yet.',
    'sh.added': 'Added 1 shift: {name}.', 'sh.removed': 'Removed 1 shift: {name}.',
    'sh.month': 'Month {m}', 'sh.prevMonth': 'Previous month', 'sh.nextMonth': 'Next month', 'sh.thisMonth': 'This month',
    'sh.total': 'Total', 'sh.n': '{n} shifts', 'sh.rate': 'Pay per shift', 'sh.perCa': '{money}/shift', 'sh.payout': 'Total pay',
    'sh.noRate': 'Pay not set yet', 'sh.breakdown': '{d} days × {k} shifts', 'sh.noShifts': 'No shifts this month yet.',
    'sh.weeks': 'Week by week', 'sh.weeksHint': 'Tap a week to see each day.', 'sh.week': '{a} – {b}',
    'sh.colDate': 'Date', 'sh.colDay': 'Day', 'sh.colCa': 'Shifts', 'sh.colClass': 'Classes', 'sh.off': 'Off', 'sh.edit': 'Edit {date}',
    'sh.paid': 'Paid on {date}', 'sh.open': 'Not closed yet',
    'sh.locked': 'This month has been closed and paid, so it can’t be changed. To fix something, message the centre.',
    'pay.allTotal': 'Total for {m}', 'pay.allSub': '{t} teachers · {n} shifts · {p}/{t} paid',
    'pay.setRate': 'Set pay', 'pay.changeRate': 'Change pay', 'pay.rateTitle': '{name}’s pay per shift',
    'pay.rateLabel': 'Pay per shift (đồng)', 'pay.rateHint': 'For example: 150000 or 150.000', 'pay.rateErr': 'Enter an amount, for example 150000.', 'pay.rateSaved': 'Pay per shift saved for {name}.',
    'pay.close': 'Close month & mark paid', 'pay.closeTitle': 'Close {m} for {name}?',
    'pay.closeQ': '{n} shifts × {rate} = {amount}. After closing, the teacher can’t add or remove shifts for this month.', 'pay.closeOk': 'Close month', 'pay.closed': '{m} closed for {name}.',
    'pay.reopen': 'Reopen month', 'pay.reopenTitle': 'Reopen {m} for {name}?',
    'pay.reopenQ': 'The teacher will be able to change this month’s shifts again. The record of paying {amount} will be deleted.', 'pay.reopened': '{m} reopened for {name}.',
    'pay.needRate': 'Set the pay per shift before closing the month.', 'pay.noneTitle': 'No teachers yet', 'pay.noneText': 'Approve teacher accounts so they can start recording shifts.',
    'pay.paidChip': 'Paid', 'pay.unpaidChip': 'Not paid', 'pay.paidNote': 'Paid {amount} on {date} ({n} shifts × {rate}).',
    'st.notSent': 'Not sent yet', 'st.submitted': 'Waiting for approval', 'st.returned': 'Sent back', 'st.approved': 'Approved', 'st.paid': 'Paid',
    'sh.send': 'Send {m} for approval', 'sh.sendHint': 'When you’ve recorded all of this month’s shifts, tap to send them to the centre.',
    'sh.sendTitle': 'Send {m} to the centre for approval?', 'sh.sendOk': 'Send',
    'sh.sendQ': '{n} shifts. After sending, you can’t add or remove shifts for this month unless you take it back or the centre sends it back.',
    'sh.sent': '{m} sent to the centre for approval.', 'sh.sentNote': 'Sent on {date}, waiting for the centre to approve.',
    'sh.withdraw': 'Take back to edit', 'sh.withdrawn': 'Taken back. You can edit your shifts and send again.',
    'sh.resend': 'Send {m} again', 'sh.returnedNote': 'The centre sent this back: “{note}”. Fix it, then tap Send again.',
    'sh.approvedNote': 'Approved by the centre on {date}. Payment follows for the month.',
    'sh.lockSent': 'You’ve sent this month for approval, so it’s locked for now. To edit, tap “Take back to edit” in the month section below.',
    'sh.lockApproved': 'The centre has approved this month, so it can’t be changed. To fix something, message the centre.',
    'sh.nothing': 'There are no shifts to send this month.',
    'pay.approve': 'Approve', 'pay.approved': '{m} approved for {name}.',
    'pay.return': 'Send back', 'pay.returnTitle': 'Send {m} back to {name}', 'pay.returnLabel': 'Reason (the teacher will see this)',
    'pay.returnPh': 'For example: missing the shift on the 22nd', 'pay.returnErr': 'Write a reason so the teacher knows what to fix.', 'pay.returned': '{m} sent back to {name}.',
    'pay.notSent': 'The teacher hasn’t sent this month for approval yet.', 'pay.returnedNote': 'Sent back: “{note}”. Waiting for the teacher to fix and resend.',
    'pay.waitingNote': 'Sent by the teacher on {date}. Check the weeks, then Approve or Send back.',
    'pay.approvedNote': 'Approved. Tap Close when you’ve paid.',
    'pay.allSub2': '{t} teachers · {n} shifts · {w} waiting · {p}/{t} paid',
    'sh.tickTitle': 'Tick your shifts day by day', 'sh.tickHint': 'Only days with your classes are shown. Tap a class you taught to tick it (every tick is 1 shift); tap again to undo. For a make-up lesson or covering, tap “Add shift” above.',
    'sh.toToday': 'Go to today', 'sh.addOtherOn': 'Add another shift on {date}', 'sh.monthPick': 'Choose month', 'sh.tickOn': '{cls}, {date}',
    'sh.noClassesTick': 'You haven’t been added to a class yet. You can still tap + to add shifts.',
    'class.viewTeacher': 'By teacher', 'class.viewType': 'By class type', 'class.viewLabel': 'Group classes',
    'class.noTeacherGroup': 'No teacher yet', 'class.groupSum': '{c} classes · {s} students', 'class.typeSum': '{c} classes · {t} teachers · {s} students',
    'class.category': 'Class type (optional)', 'class.categoryHint': 'Leave empty to take it from the class name. For example: Flyers 1.0 → Flyers', 'class.typeLabel': 'Type: {c}',
    'class.start': 'Start time', 'class.end': 'End time', 'class.timeHint': 'For example: 18:00 to 19:30. The length is worked out for you.',
    'class.timeErr': 'Enter both a start and an end time; the end must be after the start.', 'class.time': '{a} – {b}', 'class.noTime': 'No lesson time yet',
    'class.hoursAuto': 'Only needed if the class has no fixed time. With a time, it’s worked out for you.',
    'tab.ann': 'Notices', 'tview.ann': 'Notices',
    'fest.title': 'Holiday theme', 'fest.hint': 'Changes the look of the whole website: homepage, aquarium and portal. Everyone sees it when they open the site. Only admins can change it.',
    'fest.none': 'Normal', 'fest.christmas': 'Christmas', 'fest.tet': 'Lunar New Year (Tết)', 'fest.midautumn': 'Mid-Autumn', 'fest.halloween': 'Halloween',
    'fest.saved': 'Theme changed: {name}', 'fest.denied': 'Only admins can change the theme.', 'fest.label': 'Choose a holiday theme',
    'ann.kind.event': 'Event', 'ann.kind.notice': 'Notice', 'ann.kind.exam': 'Exam', 'ann.kind.holiday': 'No class',
    'ann.aud.public': 'Everyone (shown on the homepage)', 'ann.aud.members': 'All parents and teachers', 'ann.aud.class': 'One class only',
    'ann.audShort.public': 'Homepage', 'ann.audShort.members': 'Parents & teachers', 'ann.audShort.class': 'Class {name}',
    'ann.add': 'Post a notice', 'ann.newTitle': 'Post a new notice', 'ann.editTitle': 'Edit notice', 'ann.edit': 'Edit',
    'ann.kind': 'Type', 'ann.title': 'Title', 'ann.titlePh': 'For example: Flyers 1.0 end-of-course exam', 'ann.titleErr': 'Enter a title.',
    'ann.date': 'Date', 'ann.dateErr': 'Choose a date.', 'ann.time': 'Time (optional)',
    'ann.end': 'Until (optional)', 'ann.endHint': 'For events over several days, e.g. a holiday break.', 'ann.endErr': 'The end date must be on or after the start date.',
    'ann.location': 'Place (optional)', 'ann.locationPh': 'For example: At the centre',
    'ann.body': 'Details', 'ann.bodyPh': 'Details for parents and students…',
    'ann.audience': 'Who can see it', 'ann.class': 'Class', 'ann.classErr': 'Choose a class.',
    'ann.saved': 'Notice posted.', 'ann.updated': 'Changes saved.', 'ann.deleted': 'Notice deleted.',
    'ann.deleteTitle': 'Delete notice?', 'ann.deleteQ': 'Delete “{t}”? Nobody will see it any more.',
    'ann.upcoming': 'Now and coming up', 'ann.past': 'Past', 'ann.noneTitle': 'No notices yet',
    'ann.noneText': 'Tap “Post a notice” to share an event, exam dates or a day off.', 'ann.noneMember': 'No notices right now.',
    'ann.teacherHint': 'Your notices are only shown to the parents and teachers of the class you choose, e.g. that class’s exam dates.',
    'ann.adminHint': 'Choose “Everyone” to show it on the homepage, or send it to parents and teachers, or to one class.',
    'ann.forYou': 'Latest notices', 'ann.today': 'Today', 'ann.ongoing': 'Happening now', 'ann.inDays': 'In {n} days', 'ann.tomorrow': 'Tomorrow',
    'ann.until': 'until {date}', 'ann.by': 'Posted by {name}', 'ann.noClasses': 'You haven’t been added to a class yet, so you can’t post notices.',    'student.no': 'Number {n}', 'student.groupSum': '{n} students', 'student.noClassGroup': 'Not in a class yet', 'student.found': '{n} students found', 'student.searchHint': 'Type a student’s or a parent’s name; accents are optional.',
    'stu.inClass': 'Class: {name}', 'stu.noClass': 'Not in a class', 'stu.remove': 'Remove from class', 'stu.assign': 'Put in a class',
    'stu.removeTitle': 'Remove {name} from {cls}?', 'stu.removeQ': 'Their past attendance is kept. You can then put them in another class.', 'stu.removed': '{name} removed from {cls}.',
    'stu.assignTitle': 'Put {name} in a class', 'stu.assigned': '{name} is now in {cls}.', 'stu.alreadyIn': 'This student is already in a class. Remove them from it first, then add them to the new one.',
    'pick.noStudentFree': 'Every student already has a class. To move a student, go to Students and tap “Remove from class” on their current class first.',
    'pick.studentHint': 'Only students without a class are listed. Each student is in one class.',
    'sh.whatLabel': 'Which class', 'sh.otherOpt': 'Another shift (e.g. covering)', 'sh.addAnyDay': 'Add a shift', 'sh.addShift': 'Add shift',
    'sh.dayInMonth': 'Choose a day in the month you’re viewing.', 'sh.noClassDays': 'None of your classes meet this month.',
    'les.title': 'Lesson notes', 'les.content': 'What was taught', 'les.contentPh': 'For example: Unit 5 – Food. Food words, "I like…"',
    'les.homework': 'Homework', 'les.homeworkPh': 'For example: Workbook page 20, learn 10 new words',
    'les.teachers': 'Teacher(s) in charge', 'les.teachersHint': 'The class’s main teacher by default. If someone else covered the lesson, tap “Add teacher”.',
    'les.main': 'Main', 'les.addTeacher': 'Add teacher', 'les.pickTitle': 'Add a teacher for this lesson', 'les.pickLabel': 'Teacher',
    'les.noOther': 'There are no other teachers to add.', 'les.parentTitle': 'Lessons and homework', 'les.taughtBy': 'Teacher: {names}',
    'les.noNotes': 'No lesson notes yet.', 'les.savedAt': 'Lesson notes saved at {time}.', 'att.pickOrNote': 'Mark the students or write what was taught before saving.',
    'att.futureNote': 'This day hasn’t come yet. You can write the lesson plan ahead; take attendance on the day itself.',
    'att.classDay': 'class day', 'att.legendLesson': '{cls} meets on: {days}',
    'att.noDays': 'The centre hasn’t set fixed class days for this class; you can still pick any day.',
    'att.noDaysAdmin': 'This class has no fixed days yet. Go to Classes → Rename / schedule to choose them.',
    'class.days': 'Class days', 'class.daysHint': 'These days are marked on the teacher’s attendance calendar.',
    'att.week': 'Week {a} – {b}', 'att.prevWeek': 'Previous week', 'att.nextWeek': 'Next week', 'att.otherDate': 'Pick another date',
    'att.pickDay': 'Choose the lesson day', 'att.dayDone': 'attendance taken', 'att.dayFuture': 'not yet', 'att.legend': 'Green dot: attendance already taken.',
    'who.label': 'I am', 'who.parent': 'A parent', 'who.staff': 'Staff',
    'auth.staffWelcomeSub': 'Log in with your username (or your phone number if you don’t have a username yet).',
    'auth.staffNewSub': 'For Pollan teachers and staff. The centre approves each account before you can use it.',
    'auth.staffHeroTitle': 'Take attendance and record shifts on your phone.',
    'auth.sp1': 'Take attendance for your classes in seconds', 'auth.sp2': 'Record shifts and send them for approval each month', 'auth.sp3': 'See your monthly pay and download a Word file',
    'login.id': 'Username or phone number', 'err.loginId': 'Enter your username or phone number.',
    'username': 'Username', 'username.hint': '3–30 characters: letters without accents, numbers, dots or underscores. For example: lan.nguyen',
    'err.username': 'A username needs 3–30 characters: letters without accents, numbers, dots or underscores.', 'err.usernameTaken': 'That username is already taken. Choose another.',
    'phone.optional': 'Phone number (optional)', 'phone.optHint': 'So the centre can reach you if needed.',
    'consent.staff': 'I agree that Pollan Academy may store my name, login details and shifts, only to manage work at the centre.',
    'pending.asStaff': 'Signed up as staff', 'pending.asParent': 'Signed up as a parent',
    'acc.username': 'Username', 'acc.usernameTitle': '{name}’s username',
    'acc.usernameHint': 'After this, they log in under Staff with this username instead of their phone number. Let them know.',
    'acc.usernameSaved': 'Username “{u}” set for {name}.',
    'word.btn': 'Download Word file', 'word.title': 'Work schedule: {a} – {b}', 'word.teacher': 'Teacher: {name}',
    'word.total': 'Total', 'word.hours': 'Hours', 'word.pay': 'Pay: {formula}', 'word.status': 'Status: {s}',
    'word.made': 'Exported from the Pollan Academy portal on {date}.', 'word.fail': 'Couldn’t create the Word file. Check your internet and try again.', 'word.done': 'Created {file}.',    'type.part_time': 'Part time', 'type.full_time': 'Full time', 'type.label': 'Type of staff',
    'type.partHint': 'Part time: paid by hours taught', 'type.fullHint': 'Full time: fixed salary + extra pay for every shift',
    'pay.hourly': 'Pay per hour (đồng)', 'pay.base': 'Fixed monthly salary (đồng)', 'pay.extra': 'Extra pay per shift (đồng)',
    'pay.extraHint': 'Added for every shift taught. Use 0 if none.',
    'pay.payTitle': '{name}’s pay', 'pay.paySaved': 'Pay saved for {name}.',
    'sh.payBox': 'Pay', 'sh.perHour': '{money}/hour', 'sh.plusPerCa': '+ {money} / extra shift', 'sh.hours': '{h} hours',
    'sh.formulaPart': '{h} hours × {rate} = {amount}', 'sh.formulaFull': '{base} salary + {n} shifts × {extra} = {amount}',
    'sh.missingHours': '{k} shifts have no hours yet (the class has no lesson length), so they aren’t counted.',
    'pay.needHours': '{k} shifts have no hours. Set the lesson length for the class under Classes before closing.',
    'pay.closeQ2': '{formula}. After closing, the teacher can’t add or remove shifts for this month.',
    'pay.paidNote2': 'Paid {amount} on {date} ({formula}).',
    'class.hours': 'Lesson length (hours)', 'class.hoursHint': 'Used for part-time pay. For example: 1.5', 'class.hoursErr': 'Enter 0.25 to 12 hours, for example 1.5.',
    'class.perLesson': '{h} h / lesson', 'class.noHours': 'No lesson length yet',
    'farm.note': 'Log in with the parent account to play the Word Farm. Students use their parent’s account; each account has one character.', 'sh.otherHours': 'Hours', 'sh.otherHoursHint': 'For example: 1.5',  },
};

let lang = (() => {
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'en' || q === 'vi') return q;
  try { const s = localStorage.getItem('pollan-lang'); if (s === 'en' || s === 'vi') return s; } catch (e) {}
  return 'vi';
})();

function t(key, vars) {
  let s = (TEXT[lang] && TEXT[lang][key]) || TEXT.vi[key] || key;
  if (vars) Object.keys(vars).forEach((k) => { s = s.split('{' + k + '}').join(vars[k]); });
  return s;
}

/* Class days (0 = Sunday … 6 = Saturday) */
const dowOf = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).getDay(); };
const dayShortName = (d) => (lang === 'en' ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d] : (d === 0 ? 'CN' : 'T' + (d + 1)));
const dayNames = (days) => [1, 2, 3, 4, 5, 6, 0].filter((d) => days.includes(d)).map(dayShortName).join(', ');
// The class's days as set by the admin, or a guess from its schedule text ("Thứ 7 và Chủ Nhật" -> Sat, Sun)
function weekdaysOf(c) {
  if (!c) return [];
  if (Array.isArray(c.weekdays) && c.weekdays.length) return c.weekdays.map(Number);
  const s = String(c.schedule || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase();
  const out = new Set();
  if (/chu nhat|\bcn\b|sunday|\bsun\b/.test(s)) out.add(0);
  const words = { hai: 1, ba: 2, tu: 3, nam: 4, sau: 5, bay: 6 };
  for (const m of s.matchAll(/(?:thu|\bt)\s*(\d|hai|ba|tu|nam|sau|bay)\b/g)) {
    const v = /\d/.test(m[1]) ? Number(m[1]) - 1 : words[m[1]];
    if (v >= 1 && v <= 6) out.add(v);
  }
  if (/cuoi tuan|weekend/.test(s)) { out.add(6); out.add(0); }
  return [...out];
}

/* ------------------------------------------------------------------
   Small DOM helper. User data always goes in as text, never as HTML.
   ------------------------------------------------------------------ */
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'text') el.textContent = v;
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    }
  }
  for (const kid of kids.flat()) {
    if (kid == null || kid === false) continue;
    el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  return el;
}

function render(...nodes) {
  app.replaceChildren(...nodes);
}
/* Never leave someone looking at "Loading…" forever: slow or failed loads show this card with a
   retry button and a short code the centre can pass on. */
function withTimeout(promise, ms) {
  let timer;
  return Promise.race([promise, new Promise((_, reject) => { timer = setTimeout(() => reject(Object.assign(new Error('timeout'), { code: 'timeout' })), ms); })])
    .finally(() => clearTimeout(timer));
}
function errCode(e) {
  if (!e) return '';
  return String(e.code || e.message || e).slice(0, 120);
}
function stuckState(e) {
  console.error(e);
  return h('div', { class: 'card empty' },
    h('span', { class: 'state-ico' }, icon('alert')),
    h('h2', { text: t('err.stuck') }),
    h('p', { class: 'lead', text: t('err.stuckText') }),
    h('button', { type: 'button', class: 'btn btn-primary', text: t('retry'), onclick: () => location.reload() }),
    errCode(e) ? h('p', { class: 'note', text: 'Mã lỗi / Error: ' + errCode(e) }) : null);
}
const stillLoading = () => !!app.querySelector('[data-t="loading"], .is-loading') || app.textContent.trim() === t('loading');
window.addEventListener('unhandledrejection', (ev) => { if (stillLoading()) render(stuckState(ev.reason)); });
window.addEventListener('error', (ev) => { if (stillLoading()) render(stuckState(ev.error || ev.message)); });

/* Totals count up quickly when they first appear or change (after "Number Ticker" on 21st.dev).
   Same number as last time: no animation, so saving or switching tabs stays calm. */
const COUNT_SEL = '.ov b, .stat b, .pay-total strong, .pay-stat-main strong';
const lastShown = new Map();
const calmMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
function countUp(scope) {
  if (calmMotion.matches) return;
  scope.querySelectorAll(COUNT_SEL).forEach((el, i) => {
    if (el.dataset.counted) return;
    el.dataset.counted = '1';
    const m = el.textContent.trim().match(/^(\d[\d.,]*)(\D*)$/);
    if (!m) return;
    const target = Number(m[1].replace(/[.,]/g, ''));
    const key = el.parentElement.className + '#' + i;
    const before = lastShown.get(key);
    lastShown.set(key, target);
    if (!target || before === target) return;
    const from = before != null && before < target ? before : 0;
    const fmt = new Intl.NumberFormat(lang === 'en' ? 'en-GB' : 'vi-VN');
    const start = performance.now();
    const dur = target >= 1000 ? 950 : 650;
    el.style.fontVariantNumeric = 'tabular-nums';
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt.format(Math.round(from + (target - from) * eased)) + m[2];
      if (p < 1) requestAnimationFrame(step);
    };
    el.textContent = fmt.format(from) + m[2];
    requestAnimationFrame(step);
  });
}
new MutationObserver(() => countUp(app)).observe(app, { childList: true, subtree: true });

/* Icons (Lucide-style outlines), drawn from fixed shapes, never from data */
const SVG_NS = 'http://www.w3.org/2000/svg';
const ICONS = {
  phone: [['path', { d: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z' }]],
  lock: [['rect', { x: 3, y: 11, width: 18, height: 11, rx: 2 }], ['path', { d: 'M7 11V7a5 5 0 0 1 10 0v4' }]],
  user: [['path', { d: 'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2' }], ['circle', { cx: 12, cy: 7, r: 4 }]],
  users: [['path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' }], ['circle', { cx: 9, cy: 7, r: 4 }], ['path', { d: 'M22 21v-2a4 4 0 0 0-3-3.87' }], ['path', { d: 'M16 3.13a4 4 0 0 1 0 7.75' }]],
  eye: [['path', { d: 'M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z' }], ['circle', { cx: 12, cy: 12, r: 3 }]],
  'eye-off': [['path', { d: 'M9.88 9.88a3 3 0 1 0 4.24 4.24' }], ['path', { d: 'M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68' }], ['path', { d: 'M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61' }], ['path', { d: 'M2 2l20 20' }]],
  calendar: [['rect', { x: 3, y: 4, width: 18, height: 18, rx: 2 }], ['path', { d: 'M16 2v4M8 2v4M3 10h18' }], ['path', { d: 'm9 16 2 2 4-4' }]],
  shield: [['path', { d: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10' }], ['path', { d: 'm9 12 2 2 4-4' }]],
  message: [['path', { d: 'M7.9 20A9 9 0 1 0 4 16.1L2 22Z' }]],
  chevron: [['path', { d: 'm9 18 6-6-6-6' }]],
  'chevron-left': [['path', { d: 'm15 18-6-6 6-6' }]],
  alert: [['circle', { cx: 12, cy: 12, r: 10 }], ['path', { d: 'M12 8v4M12 16h.01' }]],
  clock: [['circle', { cx: 12, cy: 12, r: 10 }], ['path', { d: 'M12 6v6l4 2' }]],
  check: [['path', { d: 'M20 6 9 17l-5-5' }]],
  plus: [['path', { d: 'M12 5v14M5 12h14' }]],
  edit: [['path', { d: 'M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z' }]],
  trash: [['path', { d: 'M3 6h18' }], ['path', { d: 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6' }], ['path', { d: 'M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' }]],
  search: [['circle', { cx: 11, cy: 11, r: 8 }], ['path', { d: 'm21 21-4.3-4.3' }]],
  key: [['circle', { cx: 7.5, cy: 15.5, r: 5.5 }], ['path', { d: 'm21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3' }]],
  swap: [['path', { d: 'M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5' }]],
  x: [['path', { d: 'M18 6 6 18M6 6l12 12' }]],
  file: [['path', { d: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z' }], ['path', { d: 'M14 2v5h6M9 13h6M9 17h6' }]],
  star: [['path', { d: 'M12 3.5 14.4 8.4l5.4.8-3.9 3.8.9 5.4L12 15.9l-4.8 2.5.9-5.4-3.9-3.8 5.4-.8Z' }]],
  wallet: [['path', { d: 'M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1' }], ['path', { d: 'M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4' }]],
};
function icon(name, cls) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', 'ico' + (cls ? ' ' + cls : ''));
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  (ICONS[name] || []).forEach(([tag, attrs]) => {
    const el = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    svg.append(el);
  });
  return svg;
}

function field(id, labelKey, input, hintKey, iconName, trailing) {
  input.id = id;
  const err = h('p', { class: 'err', id: id + '-err' });
  input.setAttribute('aria-describedby', (hintKey ? id + '-hint ' : '') + id + '-err');
  const control = iconName || trailing
    ? h('div', { class: 'input-wrap' + (iconName ? ' has-icon' : '') + (trailing ? ' has-trail' : '') },
        iconName ? icon(iconName, 'input-icon') : null, input, trailing)
    : input;
  return h('div', { class: 'field' },
    h('label', { for: id, text: t(labelKey) }),
    hintKey ? h('p', { class: 'hint', id: id + '-hint', text: t(hintKey) }) : null,
    control, err);
}

function pwToggle(input) {
  const btn = h('button', { type: 'button', class: 'pw-toggle', 'aria-pressed': 'false', 'aria-label': t('pw.show') }, icon('eye'));
  btn.addEventListener('click', () => {
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.setAttribute('aria-pressed', String(show));
    btn.setAttribute('aria-label', t(show ? 'pw.hide' : 'pw.show'));
    btn.replaceChildren(icon(show ? 'eye-off' : 'eye'));
  });
  return btn;
}

function setAlert(el, msg) {
  el.replaceChildren();
  el.hidden = !msg;
  if (msg) el.append(icon('alert'), h('span', { text: msg }));
}

/* Titles (how to address someone) and parent-child relationships */
const TITLES = ['anh', 'chi', 'co', 'thay', 'ong', 'ba'];
const RELATIONS = ['me', 'bo', 'ba', 'ong', 'giam_ho'];
// "Chị Phương": adds the title unless the name already starts with it
function displayName(p) {
  if (!p) return '';
  const name = String(p.full_name || '').trim();
  if (!p.title) return name;
  const label = t('title.' + p.title);
  return fold(name).startsWith(fold(label) + ' ') ? name : label + ' ' + name;
}

function pageHead(title, sub) {
  const words = (me.full_name || '?').trim().split(/\s+/);
  const initial = (words[words.length - 1] || '?').charAt(0).toUpperCase();
  // Only the admin changes display names (their own here, anyone's under Accounts).
  const canRename = me.role === 'admin';
  return h('header', { class: 'page-head' },
    h('span', { class: 'avatar', 'aria-hidden': 'true', text: initial }),
    h('div', { class: 'page-head-main' },
      h('p', { class: 'role-chip', text: t('role.' + me.role) }),
      h('h1', { text: title }),
      sub ? h('p', { class: 'lead', text: sub }) : null,
      canRename ? h('button', { type: 'button', class: 'name-edit', onclick: () => renameAccount(me) }, icon('edit'), t('name.edit')) : null));
}

function setErr(input, key) {
  const err = document.getElementById(input.id + '-err');
  if (err) err.textContent = key ? t(key) : '';
  if (key) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
  return !key;
}

function normalisePhone(v) {
  let d = String(v).replace(/[\s.\-()]/g, '');
  if (d.startsWith('+84')) d = '0' + d.slice(3);
  else if (d.startsWith('84') && d.length === 11) d = '0' + d.slice(2);
  return d;
}
const phoneOk = (p) => /^0\d{9}$/.test(p);
const fmtPhone = (p) => (p && p.length === 10 ? p.slice(0, 4) + ' ' + p.slice(4, 7) + ' ' + p.slice(7) : p || '');

function todayISO() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function fmtDate(iso, withWeekday = true) {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'vi-VN',
    withWeekday ? { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' } : { day: '2-digit', month: '2-digit', year: 'numeric' }
  ).format(date);
}
const byName = (a, b) => (a.full_name || a.name || '').localeCompare(b.full_name || b.name || '', 'vi');
const badge = (status) => h('span', { class: 'badge badge-' + status }, icon(STATUS_ICON[status]), t(status));

function busy(btn, on) {
  if (!btn) return;
  if (on) { btn.dataset.label = btn.textContent; btn.textContent = t('working'); btn.disabled = true; btn.classList.add('is-busy'); btn.setAttribute('aria-busy', 'true'); }
  else { btn.textContent = btn.dataset.label || btn.textContent; btn.disabled = false; btn.classList.remove('is-busy'); btn.removeAttribute('aria-busy'); }
}

async function check(promise) {
  const { data, error } = await promise;
  if (error) { console.error(error); throw error; }
  return data;
}

/* ------------------------------------------------------------------
   Language switch
   ------------------------------------------------------------------ */
function applyStaticText() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
  document.querySelectorAll('.lang-switch button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  document.title = 'Pollan Academy | ' + t('auth.title');
}
document.querySelectorAll('.lang-switch button').forEach((b) => b.addEventListener('click', () => {
  if (b.dataset.lang === lang) return;
  lang = b.dataset.lang;
  try { localStorage.setItem('pollan-lang', lang); } catch (e) {}
  applyStaticText();
  rerender();
}));

/* ------------------------------------------------------------------
   Session and routing
   ------------------------------------------------------------------ */
let me = null;          // { id, full_name, role }
let rerender = () => {};

async function start() {
  applyStaticText();
  let session;
  try { ({ data: { session } } = await withTimeout(sb.auth.getSession(), 15000)); }
  catch (e) { return render(stuckState(e)); }
  if (!session) return showAuth();
  await routeForUser(session.user.id);
}

// via: which login tab was used ('parent' | 'staff'); only checked right after logging in
async function routeForUser(userId, phone, via) {
  try {
    me = await withTimeout(check(sb.from('profiles').select('id, full_name, role, title').eq('id', userId).single()), 20000);
  } catch (e) {
    if (e && e.code === 'timeout') return render(stuckState(e));
    await sb.auth.signOut();
    return showAuth();
  }
  if (!['admin', 'teacher', 'parent'].includes(me.role)) {
    // Not approved (yet): never stay logged in. Explain and show the login page.
    const notice = me.role === 'rejected'
      ? { kind: 'bad', key: 'pending.rejected', phone }
      : { kind: 'wait', key: 'wait.login', phone };
    me = null;
    await sb.auth.signOut();
    return showAuth('login', notice);
  }
  // Staff (teachers, admins) log in only under "Staff", parents only under "Parent".
  // Wrong tab: log out again and open the right tab with what they typed filled in.
  const right = me.role === 'parent' ? 'parent' : 'staff';
  if (via && via !== right) {
    me = null;
    await sb.auth.signOut();
    authWho = right;
    try { localStorage.setItem('pollan-who', right); } catch (e) {}
    return showAuth('login', { kind: 'bad', key: right === 'staff' ? 'who.useStaff' : 'who.useParent', phone });
  }
  if (FROM_FARM) { location.replace('garden.html'); return; }   // students choose their character in the farm
  logoutBtn.hidden = false;
  document.body.classList.remove('is-auth');
  // The homepage header shows this name instead of "My account" (kept on this device only)
  try { localStorage.setItem('pollan-me', JSON.stringify({ id: me.id, name: String(me.full_name || '').trim() })); } catch (e) {}
  if (me.role === 'admin') return showAdmin();
  if (me.role === 'teacher') return showTeacher();
  return showParent();
}

logoutBtn.addEventListener('click', async () => {
  try { localStorage.removeItem('pollan-me'); } catch (e) {}
  await sb.auth.signOut();
  me = null;
  logoutBtn.hidden = true;
  showAuth();
});

/* ------------------------------------------------------------------
   Log in / create account
   ------------------------------------------------------------------ */
// Who is logging in: parents use their phone number; staff use a username (or phone).
const STAFF_DOMAIN = 'staff.pollan.invalid';
const USERNAME_RE = /^[a-z0-9._]{3,30}$/;
// Opened from the word farm (portal.html?from=farm): parent tab first, a short note, and back to the farm after logging in
const FROM_FARM = new URLSearchParams(location.search).get('from') === 'farm';
let authWho = (() => { if (FROM_FARM) return 'parent'; try { return localStorage.getItem('pollan-who') === 'staff' ? 'staff' : 'parent'; } catch (e) { return 'parent'; } })();

// notice: optional { kind: 'ok' | 'wait' | 'bad', key, phone } shown above the form (phone = what to prefill)
function showAuth(tab = 'login', notice = null) {
  rerender = () => showAuth(tab, notice);
  logoutBtn.hidden = true;
  document.body.classList.add('is-auth');
  const isLogin = tab === 'login';
  const staff = authWho === 'staff';
  const noticeEl = notice
    ? h('div', { class: 'notice notice-' + notice.kind, role: 'status' },
        icon(notice.kind === 'ok' ? 'check' : notice.kind === 'wait' ? 'clock' : 'alert'),
        h('span', { text: t(notice.key) }))
    : null;

  // Parent / Staff choice, as two big buttons
  const setWho = (w) => {
    if (w === authWho) return;
    authWho = w;
    try { localStorage.setItem('pollan-who', w); } catch (e) {}
    showAuth(tab);
    const b = document.querySelector('.who-switch [aria-checked="true"]');
    if (b) b.focus();
  };
  const who = h('div', { class: 'who-switch', role: 'radiogroup', 'aria-label': t('who.label') },
    [['parent', 'who.parent', 'users'], ['staff', 'who.staff', 'shield']].map(([w, key, ic]) => h('button', {
      type: 'button', role: 'radio', 'aria-checked': String(authWho === w), onclick: () => setWho(w),
    }, icon(ic), h('span', { text: t(key) }))));

  const switchTo = (next) => { if (next === tab) return; showAuth(next); document.getElementById('tab-' + next).focus(); };
  const tabBtn = (id, key) => h('button', {
    type: 'button', role: 'tab', id: 'tab-' + id, 'aria-controls': 'auth-form',
    'aria-selected': String(tab === id), tabindex: tab === id ? '0' : '-1',
    onclick: () => switchTo(id), text: t(key),
  });
  const tabs = h('div', { class: 'segmented', role: 'tablist', 'aria-label': t('auth.eyebrow') },
    tabBtn('login', 'auth.login'), tabBtn('signup', 'auth.signup'));
  tabs.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      switchTo(isLogin ? 'signup' : 'login');
    }
  });

  const points = staff ? [['check', 'auth.sp1'], ['clock', 'auth.sp2'], ['wallet', 'auth.sp3']] : [['calendar', 'auth.p1'], ['users', 'auth.p2'], ['lock', 'auth.p3']];
  const hero = h('aside', { class: 'auth-hero' },
    h('img', {
      class: 'auth-photo', src: 'img/teacher-1000.webp', srcset: 'img/teacher-600.webp 600w, img/teacher-1000.webp 1000w',
      sizes: '(max-width: 899px) 100vw, 50vw', width: '1000', height: '750', alt: '', decoding: 'async', fetchpriority: 'high',
    }),
    h('div', { class: 'auth-hero-inner' },
      h('p', { class: 'eyebrow' }, icon('shield'), t('auth.eyebrow')),
      h('h1', { class: 'auth-title', text: t(staff ? 'auth.staffHeroTitle' : 'auth.heroTitle') }),
      h('ul', { class: 'auth-points' }, points.map(([i, k]) =>
        h('li', null, h('span', { class: 'pt-ico' }, icon(i)), h('span', { text: t(k) }))))));

  const sub = isLogin ? (staff ? 'auth.staffWelcomeSub' : 'auth.welcomeSub') : (staff ? 'auth.staffNewSub' : 'auth.newSub');
  const panel = h('section', { class: 'auth-panel', 'aria-labelledby': 'auth-heading' },
    h('div', { class: 'auth-card' },
      who,
      h('h2', { id: 'auth-heading', text: t(isLogin ? 'auth.welcome' : 'auth.newTitle') }),
      h('p', { class: 'auth-sub', text: t(sub) }),
      tabs,
      FROM_FARM && isLogin ? h('div', { class: 'notice notice-ok farm-note', role: 'note' }, icon('users'), h('span', { text: t('farm.note') })) : null,
      noticeEl,
      h('div', { id: 'auth-form', role: 'tabpanel', 'aria-labelledby': 'tab-' + tab }, isLogin ? loginForm(notice && notice.phone) : signupForm()),
      h('p', { class: 'trust' }, icon('shield'), h('span', { text: t('auth.trust') }))),
    h('a', { class: 'help-card', href: 'https://zalo.me/0975795446', target: '_blank', rel: 'noopener' },
      h('span', { class: 'help-ico' }, icon('message')),
      h('span', null, h('strong', { text: t('auth.zalo') }), h('small', { text: '0975 795 446' })),
      icon('chevron', 'arrow')));

  render(h('div', { class: 'auth' }, hero, panel));
}

// Turns what was typed into the hidden login address. Parents: phone only. Staff: username or phone.
function loginEmailFor(value) {
  const p = normalisePhone(value);
  if (phoneOk(p)) return { email: p + '@' + EMAIL_DOMAIN, id: p };
  const u = String(value || '').trim().toLowerCase();
  if (authWho === 'staff' && USERNAME_RE.test(u)) return { email: u + '@' + STAFF_DOMAIN, id: u };
  return null;
}

function loginForm(prefill) {
  const staff = authWho === 'staff';
  const idInput = staff
    ? h('input', { type: 'text', autocomplete: 'username', autocapitalize: 'none', autocorrect: 'off', spellcheck: 'false', required: true, maxlength: '40', value: prefill || null })
    : h('input', { type: 'tel', inputmode: 'tel', autocomplete: 'tel', placeholder: '0912 345 678', required: true, value: prefill ? fmtPhone(prefill) : null });
  const pw = h('input', { type: 'password', autocomplete: 'current-password', required: true });
  const status = h('div', { class: 'alert', role: 'alert', hidden: true });
  const btn = h('button', { type: 'submit', class: 'btn btn-primary btn-block', text: t('login.btn') });
  const form = h('form', { novalidate: true },
    staff ? field('l-id', 'login.id', idInput, null, 'user') : field('l-phone', 'phone', idInput, null, 'phone'),
    field('l-pw', 'password', pw, null, 'lock', pwToggle(pw)),
    btn, status,
    h('p', { class: 'forgot', text: t('login.forgot') }));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    setAlert(status, '');
    const target = loginEmailFor(idInput.value);
    const ok = [setErr(idInput, target ? null : (staff ? 'err.loginId' : 'err.phone')), setErr(pw, pw.value ? null : 'err.password')].every(Boolean);
    if (!ok) { (target ? pw : idInput).focus(); return; }
    busy(btn, true);
    const { data, error } = await sb.auth.signInWithPassword({ email: target.email, password: pw.value });
    busy(btn, false);
    if (error) { setAlert(status, /fetch|network/i.test(error.message) ? t('err.network') : t('login.bad')); return; }
    await routeForUser(data.user.id, target.id, staff ? 'staff' : 'parent');
    app.focus();
  });
  return form;
}

function signupForm() {
  const staff = authWho === 'staff';
  const name = h('input', { type: 'text', autocomplete: 'name', required: true, maxlength: '80' });
  const username = staff ? h('input', { type: 'text', autocomplete: 'username', autocapitalize: 'none', autocorrect: 'off', spellcheck: 'false', required: true, maxlength: '30', placeholder: 'lan.nguyen' }) : null;
  const phone = h('input', { type: 'tel', inputmode: 'tel', autocomplete: 'tel', placeholder: '0912 345 678', required: !staff });
  const pw = h('input', { type: 'password', autocomplete: 'new-password', required: true, minlength: '8' });
  const consent = h('input', { type: 'checkbox', id: 's-consent' });
  const consentErr = h('p', { class: 'err', id: 's-consent-err' });
  const status = h('div', { class: 'alert', role: 'alert', hidden: true });
  const btn = h('button', { type: 'submit', class: 'btn btn-primary btn-block', text: t('signup.btn') });
  const titleErr = h('p', { class: 'err', id: 's-title-err' });
  const titleSet = h('fieldset', { class: 'field title-pick', 'aria-describedby': 's-title-err' },
    h('legend', { text: t('title.label') }),
    h('div', { class: 'title-options' }, TITLES.map((k) => h('label', { class: 'title-opt' },
      h('input', { type: 'radio', name: 's-title', value: k, onchange: () => { titleErr.textContent = ''; titleSet.removeAttribute('aria-invalid'); } }),
      h('span', { text: t('title.' + k) })))),
    titleErr);
  const form = h('form', { novalidate: true },
    titleSet,
    field('s-name', 'fullName', name, 'name.hint', 'user'),
    staff ? field('s-user', 'username', username, 'username.hint', 'key') : null,
    staff ? field('s-phone', 'phone.optional', phone, 'phone.optHint', 'phone') : field('s-phone', 'phone', phone, null, 'phone'),
    field('s-pw', 'password', pw, 'pw.hint', 'lock', pwToggle(pw)),
    h('div', { class: 'field' }, h('label', { class: 'check', for: 's-consent' }, consent, h('span', { text: t(staff ? 'consent.staff' : 'consent') })), consentErr),
    btn, status);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    setAlert(status, '');
    const p = phone.value.trim() ? normalisePhone(phone.value) : '';
    const u = staff ? username.value.trim().toLowerCase() : '';
    const n = name.value.trim();
    const titlePicked = (form.querySelector('input[name="s-title"]:checked') || {}).value || '';
    titleErr.textContent = titlePicked ? '' : t('title.err');
    if (titlePicked) titleSet.removeAttribute('aria-invalid'); else titleSet.setAttribute('aria-invalid', 'true');
    const ok = [
      !!titlePicked,
      setErr(name, n.length >= 2 ? null : 'err.name'),
      staff ? setErr(username, USERNAME_RE.test(u) ? null : 'err.username') : true,
      setErr(phone, (staff && !p) || phoneOk(p) ? null : 'err.phone'),
      setErr(pw, pw.value.length >= 8 ? null : 'err.password'),
      setErr(consent, consent.checked ? null : 'err.consent'),
    ].every(Boolean);
    if (!ok) {
      const first = form.querySelector('[aria-invalid="true"]');
      if (first) (first.tagName === 'FIELDSET' ? first.querySelector('input') : first).focus();
      return;
    }
    busy(btn, true);
    let res;
    try {
      res = await fetch(SUPABASE_URL + '/functions/v1/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: SUPABASE_KEY },
        body: JSON.stringify({ kind: staff ? 'staff' : 'parent', username: u || undefined, phone: p || undefined, full_name: n, title: titlePicked, password: pw.value, consent: true }),
      });
    } catch (err) {
      busy(btn, false); setAlert(status, t('err.network')); return;
    }
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      busy(btn, false);
      const key = { exists: 'err.exists', phone: 'err.phone', username: 'err.username', username_taken: 'err.usernameTaken' }[body.error] || 'err.generic';
      setAlert(status, t(key));
      return;
    }
    // Not logged in until the centre approves the account.
    busy(btn, false);
    showAuth('login', { kind: 'ok', key: 'signup.done', phone: staff ? u : p });
    app.focus();
  });
  return form;
}
/* ------------------------------------------------------------------
   Announcements: events, notices, exam dates, days off
   ------------------------------------------------------------------ */
const ANN_KINDS = ['event', 'notice', 'exam', 'holiday'];
const ANN_ICON = { event: 'star', notice: 'message', exam: 'file', holiday: 'calendar' };
const ANN_COLS = 'id, kind, title, body, location, starts_on, start_time, ends_on, audience, class_id, created_by, created_at, classes(name)';
const annEnd = (a) => a.ends_on || a.starts_on;
function daysBetween(a, b) { const [y1, m1, d1] = a.split('-').map(Number); const [y2, m2, d2] = b.split('-').map(Number); return Math.round((new Date(y2, m2 - 1, d2) - new Date(y1, m1 - 1, d1)) / 86400000); }
function annWhen(a) {
  const today = todayISO();
  if (a.starts_on <= today && annEnd(a) >= today) return a.starts_on === annEnd(a) ? t('ann.today') : t('ann.ongoing');
  const n = daysBetween(today, a.starts_on);
  return n === 1 ? t('ann.tomorrow') : n > 1 ? t('ann.inDays', { n }) : '';
}
async function loadAnnouncements(onlyCurrent) {
  let q = sb.from('announcements').select(ANN_COLS).order('starts_on', { ascending: true });
  if (onlyCurrent) q = q.or(`ends_on.gte.${todayISO()},and(ends_on.is.null,starts_on.gte.${todayISO()})`);
  return check(q);
}

// A notice as a card: a calendar tile with the date, then type, title, time, place and details.
function annCard(a, { onEdit, onDelete, showAudience } = {}) {
  const [y, m, d] = a.starts_on.split('-');
  const multi = a.ends_on && a.ends_on !== a.starts_on;
  const when = annWhen(a);
  const meta = [
    a.start_time ? hhmm(a.start_time) : null,
    multi ? t('ann.until', { date: fmtDate(a.ends_on, false) }) : null,
    a.location || null,
  ].filter(Boolean).join(' · ');
  const audience = a.audience === 'class' ? t('ann.audShort.class', { name: (a.classes && a.classes.name) || '' }) : t('ann.audShort.' + a.audience);
  const body = (a.body || '').trim();
  return h('article', { class: 'ann-card kind-' + a.kind + (annEnd(a) < todayISO() ? ' is-past' : '') },
    h('div', { class: 'ann-date', 'aria-hidden': 'true' },
      h('span', { class: 'ann-day', text: String(Number(d)) }),
      h('span', { class: 'ann-month', text: (lang === 'en' ? new Intl.DateTimeFormat('en-GB', { month: 'short' }).format(new Date(+y, +m - 1, 1)) : 'Th ' + Number(m)) }),
      h('span', { class: 'ann-wd', text: weekdayShort(a.starts_on) })),
    h('div', { class: 'ann-main' },
      h('p', { class: 'ann-tags' },
        h('span', { class: 'ann-kind' }, icon(ANN_ICON[a.kind]), t('ann.kind.' + a.kind)),
        showAudience || a.audience === 'class' ? h('span', { class: 'ann-aud', text: audience }) : null,
        when ? h('span', { class: 'ann-when', text: when }) : null),
      h('h3', { class: 'ann-title', text: a.title }),
      h('p', { class: 'ann-meta' }, fmtDate(a.starts_on), meta ? ' · ' + meta : ''),
      body ? h('p', { class: 'ann-body', text: body }) : null,
      onEdit || onDelete ? h('div', { class: 'ann-actions' },
        onEdit ? sBtn('ann.edit', 'btn-ghost', () => onEdit(a), 'edit') : null,
        onDelete ? sBtn('del', 'btn-text-danger', () => onDelete(a), 'trash') : null) : null));
}

// Date, time and multi-line text fields for the notice form
function dDate(name, labelKey, value, { required = false, hint = null, errKey = 'ann.dateErr' } = {}) {
  const input = h('input', { type: 'date', class: 'date-input', value: value || '' });
  return { name, input, node: field('dlg-' + (++fieldSeq), labelKey, input, hint), value: () => input.value || null,
    validate: () => setErr(input, !required || input.value ? null : errKey) };
}
function dTime(name, labelKey, value) {
  const input = h('input', { type: 'time', value: hhmm(value) });
  return { name, node: field('dlg-' + (++fieldSeq), labelKey, input), value: () => input.value || null };
}
function dArea(name, labelKey, value, { max = 2000, placeholder = null } = {}) {
  const input = h('textarea', { rows: '4', maxlength: String(max), placeholder });
  input.value = value || '';
  return { name, node: field('dlg-' + (++fieldSeq), labelKey, input), value: () => input.value.trim() };
}

// The notice form. The admin picks who sees it; a teacher posts to one of their classes.
async function annDialog(existing, classes, isAdmin) {
  const a = existing || { kind: isAdmin ? 'event' : 'exam', starts_on: todayISO(), audience: isAdmin ? 'public' : 'class', class_id: classes.length === 1 ? classes[0].id : '' };
  const kind = dSelect('kind', 'ann.kind', ANN_KINDS.map((k) => [k, t('ann.kind.' + k)]), { value: a.kind });
  const title = dText('title', 'ann.title', a.title || '', { max: 120, placeholder: t('ann.titlePh'), errKey: 'ann.titleErr' });
  const start = dDate('starts_on', 'ann.date', a.starts_on, { required: true });
  const time = dTime('start_time', 'ann.time', a.start_time);
  const end = dDate('ends_on', 'ann.end', a.ends_on, { hint: 'ann.endHint', errKey: 'ann.endErr' });
  end.validate = () => setErr(end.input, !end.input.value || !start.input.value || end.input.value >= start.input.value ? null : 'ann.endErr');
  const place = dText('location', 'ann.location', a.location || '', { required: false, max: 120, placeholder: t('ann.locationPh') });
  const body = dArea('body', 'ann.body', a.body, { placeholder: t('ann.bodyPh') });
  const fields = [kind, title, start, time, end, place, body];
  const clsSel = dSelect('class_id', 'ann.class', classes.slice().sort(byName).map((c) => [c.id, c.name]), { value: a.class_id || '', errKey: 'ann.classErr' });
  if (isAdmin) {
    const aud = dSelect('audience', 'ann.audience', ['public', 'members', 'class'].map((k) => [k, t('ann.aud.' + k)]), { value: a.audience });
    const audSel = aud.node.querySelector('select');
    const show = () => { clsSel.node.hidden = audSel.value !== 'class'; };
    audSel.addEventListener('change', show); show();
    const classOk = clsSel.validate;
    clsSel.validate = () => audSel.value !== 'class' || classOk();
    fields.push(aud, clsSel);
  } else {
    fields.push(clsSel);
  }
  const v = await openDialog({ title: t(existing ? 'ann.editTitle' : 'ann.newTitle'), text: t(isAdmin ? 'ann.adminHint' : 'ann.teacherHint'), fields, okText: existing ? t('save') : t('ann.add') });
  if (!v) return false;
  const audience = isAdmin ? v.audience : 'class';
  const row = { kind: v.kind, title: v.title, starts_on: v.starts_on, start_time: v.start_time, ends_on: v.ends_on && v.ends_on !== v.starts_on ? v.ends_on : null,
    location: v.location || null, body: v.body, audience, class_id: audience === 'class' ? v.class_id : null };
  try {
    if (existing) await check(sb.from('announcements').update(row).eq('id', existing.id));
    else await check(sb.from('announcements').insert(row));
    toast(t(existing ? 'ann.updated' : 'ann.saved'));
    return true;
  } catch (e) { toast(t('err.generic'), 'bad'); return false; }
}

// Holiday theme for the whole website (admin only; the database refuses anyone else)
const FEST = [['none', '#1A7D3D'], ['christmas', '#B4232C'], ['tet', '#C21F1F'], ['midautumn', '#B4530A'], ['halloween', '#3B1F5C']];
function themePicker() {
  let cur = (window.PollanTheme && window.PollanTheme.current()) || 'none', busy = false;
  const btns = FEST.map(([id, col]) => h('button', {
    type: 'button', role: 'radio', class: 'fest-opt', 'data-fest': id, style: `--sw:${col}`, onclick: () => pick(id),
  }, h('span', { class: 'fest-sw', 'aria-hidden': 'true' }), h('span', { text: t('fest.' + id) })));
  const mark = () => btns.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.fest === cur)));
  async function pick(id) {
    if (busy || id === cur) return;
    busy = true;
    try {
      const rows = await check(sb.from('site_theme').update({ theme: id }).eq('id', 1).select('theme'));
      if (!rows || !rows.length) { toast(t('fest.denied'), 'bad'); return; }
      cur = rows[0].theme; mark();
      if (window.PollanTheme) window.PollanTheme.show(cur);
      toast(t('fest.saved', { name: t('fest.' + cur) }));
    } catch (e) { toast(t(e && e.code === '42501' ? 'fest.denied' : 'err.generic'), 'bad'); } finally { busy = false; }
  }
  mark();
  check(sb.from('site_theme').select('theme').eq('id', 1).maybeSingle()).then((r) => { if (r && r.theme) { cur = r.theme; mark(); } }).catch(() => {});
  return h('section', { class: 'fest-pick' },
    h('h2', { text: t('fest.title') }),
    h('p', { class: 'note', text: t('fest.hint') }),
    h('div', { class: 'fest-opts', role: 'radiogroup', 'aria-label': t('fest.label') }, btns));
}

// List with "Now and coming up" first and "Past" folded below. Used by the admin and by teachers.
function annManager({ classes, isAdmin }) {
  const wrap = h('div', null, h('p', { class: 'note', text: t('loading') }));
  async function load() {
    let list;
    try { list = await loadAnnouncements(false); } catch (e) { wrap.replaceChildren(h('p', { class: 'note bad', text: t('err.generic') })); return; }
    const today = todayISO();
    const canManage = (a) => isAdmin || (a.created_by === me.id && a.audience === 'class');
    const opts = (a) => (canManage(a) ? { onEdit: edit, onDelete: del, showAudience: true } : { showAudience: true });
    const upcoming = list.filter((a) => annEnd(a) >= today);
    const past = list.filter((a) => annEnd(a) < today).reverse().slice(0, 30);
    const canPost = isAdmin || classes.length > 0;
    wrap.replaceChildren(...[
      h('div', { class: 'section-bar' }, h('h2', { text: t('tab.ann') }),
        canPost ? sBtn('ann.add', 'btn-primary', add, 'plus') : null),
      h('p', { class: 'note ann-hint', text: t(isAdmin ? 'ann.adminHint' : canPost ? 'ann.teacherHint' : 'ann.noClasses') }),
      upcoming.length
        ? [h('h3', { class: 'ann-group', text: t('ann.upcoming') }), h('div', { class: 'ann-list' }, upcoming.map((a) => annCard(a, opts(a))))]
        : emptyState('calendar', 'ann.noneTitle', canPost ? 'ann.noneText' : 'ann.noneMember', canPost ? sBtn('ann.add', 'btn-primary', add, 'plus') : null),
      past.length ? h('details', { class: 'ann-past fold' },
        h('summary', null, h('span', { text: t('ann.past') + ' · ' + past.length }), icon('chevron', 'fold-chev')),
        h('div', { class: 'ann-list' }, past.map((a) => annCard(a, opts(a))))) : null,
    ].flat().filter(Boolean));
  }
  async function add() { if (await annDialog(null, classes, isAdmin)) load(); }
  async function edit(a) { if (await annDialog(a, classes, isAdmin)) load(); }
  async function del(a) {
    if (!(await confirmDialog(t('ann.deleteTitle'), t('ann.deleteQ', { t: a.title }), t('del')))) return;
    try { await check(sb.from('announcements').delete().eq('id', a.id)); toast(t('ann.deleted')); } catch (e) { toast(t('err.generic'), 'bad'); }
    load();
  }
  load();
  return wrap;
}

// For parents (and at the top of the teacher view): what's on now and coming up, read-only.
function annFeed() {
  const box = h('section', { class: 'card ann-feed', hidden: true, 'aria-labelledby': 'ann-feed-title' });
  loadAnnouncements(true).then((rows) => {
    const list = rows.filter((a) => annEnd(a) >= todayISO());
    if (!list.length) return;
    box.replaceChildren(h('h2', { id: 'ann-feed-title' }, icon('message'), t('ann.forYou')), h('div', { class: 'ann-list' }, list.slice(0, 6).map((a) => annCard(a))));
    box.hidden = false;
  }).catch(() => {});
  return box;
}
/* ------------------------------------------------------------------
   Parent view
   ------------------------------------------------------------------ */
async function showParent() {
  rerender = showParent;
  render(h('p', { class: 'note is-loading', text: t('loading') }));
  let links;
  try {
    links = await withTimeout(check(sb.from('student_parents')
      .select('students(id, full_name, class_students(classes(id, name, schedule, start_time, end_time, class_teachers(profiles(full_name, title)))), attendance(lesson_date, status, class_id))')
      .eq('parent_id', me.id)), 25000);
  } catch (e) { return render(stuckState(e)); }
  try { await drawParent(links); } catch (e) { render(stuckState(e)); }
}
// One class per student, so the database may send a child's class as a single item instead of a list
const asList = (x) => (Array.isArray(x) ? x : x ? [x] : []);
async function drawParent(links) {

  const kids = links.map((l) => l.students).filter(Boolean).sort(byName);
  // Lesson notes (what was taught, homework, who taught) for the children's classes
  let lessonNotes = [];
  let teacherById = {};
  try {
    const classIds = [...new Set(kids.flatMap((k) => asList(k.class_students).map((cs) => cs.classes && cs.classes.id).filter(Boolean)))];
    if (classIds.length) {
      lessonNotes = (await withTimeout(check(sb.from('lessons').select('class_id, lesson_date, content, homework, teacher_ids')
        .in('class_id', classIds).order('lesson_date', { ascending: false }).limit(40)), 15000)).filter((l) => l.content || l.homework);
      const ids = [...new Set(lessonNotes.flatMap((l) => l.teacher_ids || []))];
      if (ids.length) teacherById = Object.fromEntries((await withTimeout(check(sb.from('profiles').select('id, full_name, title').in('id', ids)), 15000)).map((p) => [p.id, p]));
    }
  } catch (e) { lessonNotes = []; }
  const head = [pageHead(t('hello', { name: displayName(me) }), t('parent.lead'))];
  if (!kids.length) return render(...head, annFeed(), emptyState('users', 'parent.noneTitle', 'parent.none'));

  const month = todayISO().slice(0, 7);
  const cards = kids.map((kid) => {
    const classes = asList(kid.class_students).map((cs) => cs.classes).filter(Boolean);
    const classNames = Object.fromEntries(classes.map((c) => [c.id, c.name]));
    const att = asList(kid.attendance).slice().sort((a, b) => b.lesson_date.localeCompare(a.lesson_date));
    const thisMonth = att.filter((a) => a.lesson_date.startsWith(month));
    const n = (s) => thisMonth.filter((a) => a.status === s).length;
    return h('section', { class: 'card kid-card' },
      h('header', { class: 'kid-head' }, h('span', { class: 'kid-avatar', 'aria-hidden': 'true', text: initialOf(kid.full_name) }), h('h2', { text: kid.full_name })),
      classes.length ? classes.map((c) => h('div', { class: 'class-info' },
        h('p', { class: 'class-info-name', text: c.name }),
        h('p', { class: 'info-row' }, icon('calendar'), h('span', { text: c.schedule || t('class.noSchedule') })),
        classTime(c) ? h('p', { class: 'info-row' }, icon('clock'), h('span', { text: classTime(c) })) : null,
        h('p', { class: 'info-row' }, icon('user'), h('span', { text:
          asList(c.class_teachers).map((ct) => ct.profiles && displayName(ct.profiles)).filter(Boolean).join(', ') || t('none') }))))
        : h('p', { class: 'note', text: t('noClass') }),
      h('h3', { class: 'kid-section', text: t('parent.month') }),
      h('div', { class: 'stats' },
        h('div', { class: 'stat stat-present' }, icon('check'), h('b', { text: n('present') }), h('span', { text: t('present') })),
        h('div', { class: 'stat stat-late' }, icon('clock'), h('b', { text: n('late') }), h('span', { text: t('late') })),
        h('div', { class: 'stat stat-absent' }, icon('x'), h('b', { text: n('absent') }), h('span', { text: t('absent') }))),
      h('h3', { class: 'kid-section', text: t('les.parentTitle') }),
      (() => {
        const mine = lessonNotes.filter((l) => classes.some((c) => c.id === l.class_id)).slice(0, 6);
        if (!mine.length) return h('p', { class: 'note', text: t('les.noNotes') });
        return h('ul', { class: 'lesson-list' }, mine.map((l) => h('li', { class: 'lesson-item' },
          h('p', { class: 'lesson-date' }, h('strong', { text: fmtDate(l.lesson_date) }), classes.length > 1 ? h('span', { text: ' · ' + (classNames[l.class_id] || '') }) : null),
          l.content ? h('p', null, h('b', { text: t('les.content') + ': ' }), l.content) : null,
          l.homework ? h('p', { class: 'lesson-hw' }, h('b', { text: t('les.homework') + ': ' }), l.homework) : null,
          (l.teacher_ids || []).length ? h('p', { class: 'note', text: t('les.taughtBy', { names: l.teacher_ids.map((id) => teacherById[id] ? displayName(teacherById[id]) : '').filter(Boolean).join(', ') }) }) : null)));
      })(),
      h('h3', { class: 'kid-section', text: t('parent.history') }),
      att.length
        ? h('ul', { class: 'history' }, att.slice(0, 30).map((a) => h('li', null,
            h('span', null, fmtDate(a.lesson_date), classes.length > 1 ? h('span', { class: 'note', text: ' · ' + (classNames[a.class_id] || '') }) : null),
            badge(a.status))))
        : h('p', { class: 'note', text: t('parent.noLessons') }));
  });
  render(...head, annFeed(), ...cards);
}

/* ------------------------------------------------------------------
   Taking attendance (teachers, and the admin for any class)
   ------------------------------------------------------------------ */
const STATUSES = ['present', 'late', 'absent'];
const STATUS_ICON = { present: 'check', late: 'clock', absent: 'x' };
const isoOf = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
function shiftISO(iso, days) { const [y, m, d] = iso.split('-').map(Number); return isoOf(new Date(y, m - 1, d + days)); }
function fmtLong(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(y, m - 1, d));
}
function initialOf(name) { const w = String(name || '?').trim().split(/\s+/); return (w[w.length - 1] || '?').charAt(0).toUpperCase(); }

function attendanceTaker(classes, state = {}) {
  if (!classes.length) return emptyState('calendar', 'teacher.noneTitle', 'teacher.none');
  const sorted = classes.slice().sort(byName);
  if (!state.classId || !sorted.some((c) => c.id === state.classId)) state.classId = sorted[0].id;
  if (!state.date) state.date = todayISO();

  let students = [];
  let dirty = false;
  let savedCount = 0; // marks already stored for this class and day

  const classPicker = h('div', { class: 'class-pills', role: 'radiogroup', 'aria-label': t('att.class') });
  const dayLabel = h('h3', { class: 'day-label' });
  const todayBtn = h('button', { type: 'button', class: 'btn btn-ghost btn-sm', text: t('att.today') });
  // Month calendar for the chosen class: its class days are coloured, days already marked get a dot.
  const calTitle = h('strong', { class: 'cal-title' });
  const prevMonth = h('button', { type: 'button', class: 'icon-btn', 'aria-label': t('sh.prevMonth'), title: t('sh.prevMonth') }, icon('chevron-left'));
  const nextMonth = h('button', { type: 'button', class: 'icon-btn', 'aria-label': t('sh.nextMonth'), title: t('sh.nextMonth') }, icon('chevron'));
  const cal = h('div', { class: 'cal-grid', role: 'radiogroup', 'aria-label': t('att.pickDay') });
  const legend = h('p', { class: 'cal-legend' });
  // Later days and months can be opened (e.g. to write the lesson plan ahead); a short note says the day hasn't come yet.
  const futureNote = h('p', { class: 'future-note', hidden: true }, icon('clock'), h('span', { text: t('att.futureNote') }));
  let savedDates = new Set();
  const summary = h('div', { class: 'att-summary', 'aria-live': 'polite' });
  const allBtn = h('button', { type: 'button', class: 'btn btn-ghost btn-sm', text: t('att.allPresent') });
  const list = h('div', { class: 'att-list' });
  const progress = h('strong', { class: 'att-progress' });
  const status = h('span', { class: 'att-status', role: 'status' });
  const saveBtn = h('button', { type: 'button', class: 'btn btn-light', text: t('att.save') });
  const bar = h('div', { class: 'att-bar' }, h('div', { class: 'att-bar-text' }, progress, status), saveBtn);
  const recent = h('ul', { class: 'recent-list' });
  if (!state.mode) state.mode = 'day';
  const reg = attRegister(state, () => sorted.find((c) => c.id === state.classId), (iso) => { setMode('day'); go(state.classId, iso); });
  const modeBtns = [['day', 'reg.daily', 'check'], ['book', 'reg.book', 'file']].map(([id, key, ic]) => h('button', {
    type: 'button', role: 'tab', 'data-mode': id, 'aria-selected': String(state.mode === id), onclick: () => setMode(id),
  }, icon(ic), h('span', { text: t(key) })));
  const modeBar = h('div', { class: 'tabs tabs-2 reg-modes', role: 'tablist', 'aria-label': t('reg.modes') }, modeBtns);
  let dayBox = null;
  function setMode(m) {
    state.mode = m;
    modeBtns.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.mode === m)));
    if (dayBox) dayBox.hidden = m !== 'day';
    reg.node.hidden = m !== 'book';
    if (m === 'book') reg.load();
  }

  // Lesson note: what was taught, homework and who taught it. The class's own teachers are filled in;
  // another teacher can be added when they covered the lesson. Saved with the same Save button.
  let lessonSaved = false;
  let lessonTeachers = []; // ids, in order
  let classTeacherIds = [];
  let staff = null; // { id: profile } for every teacher and admin
  const contentIn = h('textarea', { id: 'les-content', rows: '3', maxlength: '2000', placeholder: t('les.contentPh') });
  const homeworkIn = h('textarea', { id: 'les-homework', rows: '2', maxlength: '2000', placeholder: t('les.homeworkPh') });
  const teacherChips = h('div', { class: 'chips' });
  const staffName = (id) => (staff && staff[id] ? displayName(staff[id]) : '…');
  function drawTeachers() {
    teacherChips.replaceChildren(
      ...lessonTeachers.map((id) => {
        const main = classTeacherIds.includes(id);
        return h('span', { class: 'chip' + (main ? ' chip-main-teacher' : '') },
          main ? h('b', { class: 'rel-tag', text: t('les.main') }) : null, staffName(id),
          lessonTeachers.length > 1 ? h('button', { type: 'button', 'aria-label': t('remove', { name: staffName(id) }), title: t('remove', { name: staffName(id) }),
            onclick: () => { lessonTeachers = lessonTeachers.filter((x) => x !== id); drawTeachers(); onMark(); } }, icon('x')) : null);
      }),
      h('button', { type: 'button', class: 'chip-add', onclick: addTeacher }, icon('plus'), t('les.addTeacher')));
  }
  async function addTeacher() {
    const options = Object.values(staff || {}).filter((p) => !lessonTeachers.includes(p.id)).sort(byName).map((p) => [p.id, displayName(p)]);
    if (!options.length) { toast(t('les.noOther'), 'info'); return; }
    const v = await openDialog({ title: t('les.pickTitle'), okText: t('add'), fields: [dSelect('id', 'les.pickLabel', options)] });
    if (v) { lessonTeachers.push(v.id); drawTeachers(); onMark(); }
  }
  const noteBox = h('section', { class: 'lesson-note', 'aria-labelledby': 'les-title' },
    h('h3', { id: 'les-title' }, icon('file'), t('les.title')),
    h('div', { class: 'field' }, h('label', { for: 'les-content', text: t('les.content') }), contentIn),
    h('div', { class: 'field' }, h('label', { for: 'les-homework', text: t('les.homework') }), homeworkIn),
    h('p', { class: 'label', text: t('les.teachers') }),
    h('p', { class: 'note', text: t('les.teachersHint') }),
    teacherChips);
  contentIn.addEventListener('input', () => onMark());
  homeworkIn.addEventListener('input', () => onMark());

  const okToLeave = async () => !dirty || !!(await confirmDialog(t('att.discardTitle'), t('att.discard'), t('att.discardOk')));
  const currentClass = () => sorted.find((c) => c.id === state.classId);
  const isLessonDay = (iso, c) => { const days = weekdaysOf(c); return days.includes(dowOf(iso)); };
  // The most recent class day on or before a date (within a week), so a class opens on a sensible day
  function nearestLessonDay(iso, c) {
    if (!weekdaysOf(c).length) return iso;
    for (let i = 0; i < 7; i++) { const d = shiftISO(iso, -i); if (isLessonDay(d, c)) return d; }
    return iso;
  }
  async function go(classId, iso) {
    if (classId === state.classId && iso === state.date) return;
    if (!(await okToLeave())) return;
    if (classId !== state.classId) {
      const c = sorted.find((x) => x.id === classId);
      if (!isLessonDay(iso, c)) iso = nearestLessonDay(iso, c);
    }
    state.classId = classId; state.date = iso; state.calMonth = monthOf(iso);
    load();
  }

  function drawHeader() {
    classPicker.replaceChildren(...sorted.map((c) => h('button', {
      type: 'button', role: 'radio', class: 'pill', 'aria-checked': String(c.id === state.classId),
      onclick: () => go(c.id, state.date),
    }, c.name)));
    dayLabel.textContent = fmtLong(state.date);
    todayBtn.hidden = state.date === todayISO();
    futureNote.hidden = state.date <= todayISO();
    drawCalendar();
  }

  function drawCalendar() {
    const c = currentClass();
    const lessonDays = weekdaysOf(c);
    const month = state.calMonth || monthOf(state.date);
    const today = todayISO();
    calTitle.textContent = t('sh.month', { m: monthLabel(month) });
    nextMonth.disabled = month >= addMonths(monthOf(today), 12); // up to a year ahead
    const days = monthDays(month);
    const lead = (dowOf(days[0]) + 6) % 7; // Monday first
    const head = [1, 2, 3, 4, 5, 6, 0].map((d) => h('span', { class: 'cal-wd' + (lessonDays.includes(d) ? ' is-lesson' : ''), 'aria-hidden': 'true', text: dayShortName(d) }));
    const blanks = Array.from({ length: lead }, () => h('span', { class: 'cal-blank', 'aria-hidden': 'true' }));
    const cells = days.map((day) => {
      const lesson = lessonDays.includes(dowOf(day));
      const done = savedDates.has(day);
      const future = day > today;
      const label = fmtLong(day) + (lesson ? ', ' + t('att.classDay') : '') + (done ? ', ' + t('att.dayDone') : '') + (future ? ', ' + t('att.dayFuture') : '');
      return h('button', {
        type: 'button', role: 'radio', 'aria-label': label, 'aria-checked': String(day === state.date),
        class: 'cal-day' + (lesson ? ' is-lesson' : '') + (done ? ' is-done' : '') + (day === today ? ' is-today' : '') + (future ? ' is-future' : ''),
        onclick: () => go(state.classId, day),
      }, h('span', { class: 'cal-num', text: String(Number(day.slice(8, 10))) }), h('span', { class: 'cal-dot', 'aria-hidden': 'true' }));
    });
    cal.replaceChildren(...head, ...blanks, ...cells);
    legend.replaceChildren(...(lessonDays.length
      ? [h('span', { class: 'lg lg-lesson' }, h('i', { 'aria-hidden': 'true' }), t('att.legendLesson', { cls: c.name, days: dayNames(lessonDays) })),
         h('span', { class: 'lg lg-done' }, h('i', { 'aria-hidden': 'true' }), t('att.dayDone'))]
      : [h('span', { class: 'lg' }, t(me.role === 'admin' ? 'att.noDaysAdmin' : 'att.noDays'))]));
  }
  function picked(s) { const r = list.querySelector(`input[name="st-${s.id}"]:checked`); return r ? r.value : null; }

  function refreshCounts() {
    const n = { present: 0, late: 0, absent: 0 };
    let marked = 0;
    students.forEach((s) => { const v = picked(s); if (v) { n[v]++; marked++; } });
    list.querySelectorAll('.att-row').forEach((row) => { row.dataset.status = picked({ id: row.dataset.id }) || ''; });
    summary.replaceChildren(
      ...STATUSES.map((st) => h('span', { class: 'sum sum-' + st }, icon(STATUS_ICON[st]), `${t(st)} ${n[st]}`)),
      h('span', { class: 'sum sum-unmarked' }, `${t('att.unmarked')} ${students.length - marked}`));
    progress.textContent = t('att.progress', { n: marked, total: students.length });
    bar.hidden = !students.length;
  }

  function setStatus(key, kind, vars) { status.textContent = key ? t(key, vars) : ''; status.dataset.kind = kind || ''; }

  // Button shows "✓ Đã lưu" while what's on screen matches what's saved; "Lưu điểm danh" once anything changes.
  function drawSaveBtn() {
    const saved = !dirty && (savedCount > 0 || lessonSaved);
    saveBtn.classList.toggle('is-saved', saved);
    saveBtn.replaceChildren(...(saved ? [icon('check'), t('att.savedShort')] : [t('att.save')]));
  }

  function onMark() { dirty = true; setStatus('att.unsaved', 'wait'); refreshCounts(); drawSaveBtn(); }

  async function load() {
    dirty = false;
    drawHeader();
    if (state.mode === 'book') reg.load();
    setStatus('');
    list.replaceChildren(h('p', { class: 'note', text: t('loading') }));
    try {
      const [cs, marks, hist, notes, cts, staffRows] = await Promise.all([
        check(sb.from('class_students').select('student_id, students(id, full_name, nickname, active)').eq('class_id', state.classId)),
        check(sb.from('attendance').select('student_id, status').eq('class_id', state.classId).eq('lesson_date', state.date)),
        check(sb.from('attendance').select('lesson_date, status').eq('class_id', state.classId).order('lesson_date', { ascending: false }).limit(1000)),
        check(sb.from('lessons').select('content, homework, teacher_ids').eq('class_id', state.classId).eq('lesson_date', state.date)),
        check(sb.from('class_teachers').select('teacher_id').eq('class_id', state.classId)),
        staff ? Promise.resolve(null) : check(sb.from('profiles').select('id, full_name, title, role').in('role', ['teacher', 'admin'])),
      ]);
      if (staffRows) staff = Object.fromEntries(staffRows.map((p) => [p.id, p]));
      students = cs.map((r) => r.students).filter((s) => s && s.active).sort(byName);
      const mark = Object.fromEntries(marks.map((m) => [m.student_id, m.status]));
      savedCount = marks.length;
      // Lesson note: the saved one, or an empty one with the class's own teachers
      const note = notes[0] || null;
      lessonSaved = !!note;
      classTeacherIds = cts.map((r) => r.teacher_id);
      contentIn.value = note ? note.content : '';
      homeworkIn.value = note ? note.homework : '';
      lessonTeachers = note && note.teacher_ids && note.teacher_ids.length ? note.teacher_ids.slice() : classTeacherIds.slice();
      drawTeachers();
      dirty = false;
      drawSaveBtn();
      if (savedCount || lessonSaved) setStatus('att.savedBefore', 'ok');
      if (!students.length) list.replaceChildren(h('p', { class: 'note', text: t('att.noStudents') }));
      else list.replaceChildren(...students.map((s, i) => h('div', { class: 'att-row', 'data-id': s.id },
        h('span', { class: 'row-num', 'aria-hidden': 'true', text: String(i + 1) }),
        h('span', { class: 'name', id: 'n-' + s.id }, s.full_name, s.nickname ? h('small', { class: 'nick', text: s.nickname }) : null),
        h('div', { class: 'seg', role: 'radiogroup', 'aria-labelledby': 'n-' + s.id },
          STATUSES.map((st) => h('label', { class: 'seg-' + st, title: t(st) },
            h('input', { type: 'radio', name: 'st-' + s.id, value: st, checked: mark[s.id] === st, onchange: onMark }),
            icon(STATUS_ICON[st]),
            h('span', { class: 'visually-hidden', text: t(st) })))))));
      refreshCounts();

      const byDate = {};
      hist.forEach((r) => { (byDate[r.lesson_date] = byDate[r.lesson_date] || { present: 0, late: 0, absent: 0 })[r.status]++; });
      savedDates = new Set(Object.keys(byDate));
      drawCalendar();
      const dates = Object.keys(byDate).slice(0, 10);
      recent.replaceChildren(...(dates.length ? dates.map((d) => h('li', null,
        h('button', { type: 'button', class: 'recent-item', 'aria-current': d === state.date ? 'date' : null, onclick: () => go(state.classId, d) },
          h('span', { class: 'recent-date', text: fmtDate(d) }),
          h('span', { class: 'recent-counts' }, STATUSES.map((st) => h('span', { class: 'mini mini-' + st, title: t(st) }, icon(STATUS_ICON[st]), String(byDate[d][st]))))))) :
        [h('li', { class: 'note', text: t('parent.noLessons') })]));
    } catch (e) {
      list.replaceChildren(h('p', { class: 'note bad', text: t('err.generic') }));
    }
  }

  allBtn.addEventListener('click', () => {
    let changed = false;
    students.forEach((s) => {
      if (!picked(s)) { const r = list.querySelector(`input[name="st-${s.id}"][value="present"]`); if (r) { r.checked = true; changed = true; } }
    });
    if (changed) onMark();
  });

  saveBtn.addEventListener('click', async () => {
    const rows = students.map((s) => { const v = picked(s); return v ? { class_id: state.classId, student_id: s.id, lesson_date: state.date, status: v } : null; }).filter(Boolean);
    const content = contentIn.value.trim(), homework = homeworkIn.value.trim();
    if (!rows.length && !content && !homework) { setStatus('att.pickOrNote', 'bad'); return; }
    busy(saveBtn, true);
    try {
      if (rows.length) await check(sb.from('attendance').upsert(rows, { onConflict: 'class_id,student_id,lesson_date' }));
      // The lesson note is saved with the attendance: content, homework and the teachers in charge
      await check(sb.from('lessons').upsert({ class_id: state.classId, lesson_date: state.date, content, homework,
        teacher_ids: lessonTeachers, updated_at: new Date().toISOString() }, { onConflict: 'class_id,lesson_date' }));
      busy(saveBtn, false);
      await load();
      const time = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'vi-VN', { hour: '2-digit', minute: '2-digit' }).format(new Date());
      setStatus(rows.length ? 'att.savedAt' : 'les.savedAt', 'ok', { n: rows.length, time });
    } catch (e) {
      busy(saveBtn, false);
      drawSaveBtn();
      setStatus('err.generic', 'bad');
    }
  });

  prevMonth.addEventListener('click', () => { state.calMonth = addMonths(state.calMonth || monthOf(state.date), -1); drawCalendar(); });
  nextMonth.addEventListener('click', () => { state.calMonth = addMonths(state.calMonth || monthOf(state.date), 1); drawCalendar(); });
  todayBtn.addEventListener('click', () => go(state.classId, todayISO()));
  // First visit: start on today's class, or the most recent class day before it
  if (!state.calMonth) { state.date = nearestLessonDay(state.date, currentClass()); state.calMonth = monthOf(state.date); }
  load();

  dayBox = h('div', { class: 'att-daybox', hidden: state.mode !== 'day' },
    h('div', { class: 'cal-card' },
      h('div', { class: 'week-head' }, prevMonth, calTitle, nextMonth),
      cal,
      legend),
    h('div', { class: 'att-day' }, dayLabel, todayBtn),
    futureNote,
    summary,
    h('div', { class: 'att-tools' }, allBtn),
    list,
    noteBox,
    bar,
    h('h3', { class: 'recent-title', text: t('att.recent') }),
    recent);
  reg.node.hidden = state.mode !== 'book';
  return h('section', { class: 'card att-card' },
    h('p', { class: 'label', text: t('att.class') }),
    classPicker,
    modeBar,
    dayBox,
    reg.node);
}

/* ------------------------------------------------------------------
   Attendance register (sổ điểm danh): the centre's paper/Excel form.
   One row per student (full name, nickname), lessons 1–24 across with their dates,
   and an Excel download laid out like the centre's template.
   ------------------------------------------------------------------ */
const REG_N = 24;
const EXCELJS_URL = 'https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js';
let excelLib = null;
function loadExcel() {
  if (window.ExcelJS) return Promise.resolve(window.ExcelJS);
  if (!excelLib) excelLib = new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = EXCELJS_URL; s.async = true; s.crossOrigin = 'anonymous';
    s.integrity = 'sha384-Pqp51FUN2/qzfxZxBCtF0stpc9ONI6MYZpVqmo8m20SoaQCzf+arZvACkLkirlPz';
    s.onload = () => (window.ExcelJS ? ok(window.ExcelJS) : no(new Error('ExcelJS missing')));
    s.onerror = () => { excelLib = null; no(new Error('ExcelJS load failed')); };
    document.head.append(s);
  });
  return excelLib;
}
// "T7+CN : 18h-19h30 - Cô My", like the first line of the centre's sheet
function regSchedule(c, teacherNames) {
  const days = weekdaysOf(c);
  const dayPart = days.length ? [1, 2, 3, 4, 5, 6, 0].filter((d) => days.includes(d)).map(dayShortName).join('+') : String(c.schedule || '').trim();
  const tm = (x) => { const [hh, mm] = String(x).split(':'); return lang === 'en' ? hh + ':' + mm : Number(hh) + 'h' + (mm === '00' ? '' : mm); };
  const time = c.start_time && c.end_time ? tm(c.start_time) + '-' + tm(c.end_time) : '';
  return [[dayPart, time].filter(Boolean).join(' : '), teacherNames.join(', ')].filter(Boolean).join(' - ');
}
const ddmmyyyy = (iso) => iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4);
// Lesson dates from the course start: the class days (and any extra day that was marked), padded to whole pages of 24
function regDates(c, start, marked) {
  const days = weekdaysOf(c);
  const set = new Set(marked.filter((d) => d >= start));
  if (days.length) {
    const last = [todayISO(), ...marked].sort().pop();
    let d = start;
    for (let i = 0; i < 1200; i++) {
      if (days.includes(dowOf(d))) set.add(d);
      if (d >= last && set.size && set.size % REG_N === 0) break;
      d = shiftISO(d, 1);
    }
  }
  return [...set].sort();
}

function attRegister(state, getClass, openDay) {
  const head = h('div', { class: 'reg-head' });
  const startIn = h('input', { type: 'date', class: 'date-input', id: 'reg-start' });
  const prevBtn = h('button', { type: 'button', class: 'icon-btn', 'aria-label': t('reg.prev'), title: t('reg.prev') }, icon('chevron-left'));
  const nextBtn = h('button', { type: 'button', class: 'icon-btn', 'aria-label': t('reg.next'), title: t('reg.next') }, icon('chevron'));
  const range = h('strong', { class: 'reg-range', 'aria-live': 'polite' });
  const xlBtn = h('button', { type: 'button', class: 'btn btn-primary btn-sm excel-btn' }, icon('file'), t('reg.excel'));
  const grid = h('div', { class: 'reg-scroll' });
  const note = h('p', { class: 'note reg-legend', text: t('reg.legend') });
  const noDays = h('p', { class: 'note', hidden: true, text: t('reg.noDays') });
  let data = null; // { students, marks: {sid: {date: status}}, dates, teachers }
  let seq = 0;
  state.regStart = state.regStart || {};
  state.regPage = state.regPage || {};

  const startOf = (c) => state.regStart[c.id] || c.course_start || (data && data.firstMarked) || nearestDay(c);
  function nearestDay(c) {
    const days = weekdaysOf(c); let d = todayISO();
    if (!days.length) return d;
    for (let i = 0; i < 7; i++) { if (days.includes(dowOf(d))) return d; d = shiftISO(d, -1); }
    return todayISO();
  }
  function pages() {
    const c = getClass();
    const all = regDates(c, startOf(c), data.markedDates);
    const out = [];
    for (let i = 0; i < Math.max(all.length, 1); i += REG_N) out.push(all.slice(i, i + REG_N));
    return out;
  }
  // Open on the page with today's lesson (or the last one marked)
  function pickPage(ps) {
    const c = getClass();
    if (state.regPage[c.id] != null && state.regPage[c.id] < ps.length) return state.regPage[c.id];
    const today = todayISO();
    let p = ps.findIndex((pg) => pg.length && pg[pg.length - 1] >= today);
    if (p < 0) p = ps.length - 1;
    return Math.max(0, p);
  }

  async function load() {
    const c = getClass(); if (!c) return;
    const my = ++seq;
    grid.replaceChildren(h('p', { class: 'note reg-wait', text: t('loading') }));
    try {
      const [cs, att, cts] = await Promise.all([
        check(sb.from('class_students').select('student_id, students(id, full_name, nickname, active)').eq('class_id', c.id)),
        check(sb.from('attendance').select('student_id, lesson_date, status').eq('class_id', c.id).order('lesson_date').limit(5000)),
        check(sb.from('class_teachers').select('teacher_id').eq('class_id', c.id)),
      ]);
      const tIds = cts.map((r) => r.teacher_id);
      const profs = tIds.length ? await check(sb.from('profiles').select('id, full_name, title').in('id', tIds)) : [];
      if (my !== seq) return;
      const marks = {};
      att.forEach((r) => { (marks[r.student_id] = marks[r.student_id] || {})[r.lesson_date] = r.status; });
      const markedDates = [...new Set(att.map((r) => r.lesson_date))].sort();
      data = {
        students: cs.map((r) => r.students).filter((s) => s && s.active).sort(byName),
        marks, markedDates, firstMarked: markedDates[0] || null,
        teachers: profs.map(displayName).sort(),
      };
      draw();
    } catch (e) {
      if (my === seq) grid.replaceChildren(h('p', { class: 'note bad', text: t('err.generic') }));
    }
  }

  function draw() {
    const c = getClass(); if (!c || !data) return;
    const start = startOf(c);
    head.replaceChildren(
      h('strong', { text: t('reg.classLine', { cls: c.name }) }),
      h('span', { text: regSchedule(c, data.teachers) }),
      h('span', { class: 'reg-from', text: t('reg.fromLine', { date: ddmmyyyy(start) }) }));
    startIn.value = start;
    noDays.hidden = weekdaysOf(c).length > 0;
    const ps = pages();
    const pi = pickPage(ps);
    const dates = ps[pi], base = pi * REG_N, today = todayISO();
    range.textContent = t('reg.range', { a: base + 1, b: base + REG_N });
    prevBtn.disabled = pi === 0; nextBtn.disabled = pi >= ps.length - 1;
    prevBtn.onclick = () => { state.regPage[c.id] = pi - 1; draw(); };
    nextBtn.onclick = () => { state.regPage[c.id] = pi + 1; draw(); };
    const cols = Array.from({ length: REG_N }, (_, i) => dates[i] || null);
    const mk = (st) => t('reg.mk.' + st);
    const thNo = cols.map((d, i) => h('th', { scope: 'col', class: 'reg-no' + (d === today ? ' is-today' : '') },
      d ? h('button', { type: 'button', 'aria-label': t('reg.openDay', { n: base + i + 1, date: fmtDate(d) }), title: fmtDate(d), onclick: () => openDay(d) }, String(base + i + 1))
        : h('span', { text: String(base + i + 1) })));
    const thDate = cols.map((d) => h('th', { scope: 'col', class: 'reg-date' + (d === today ? ' is-today' : ''), text: d ? ddmm(d) : '' }));
    const rows = data.students.map((s) => {
      const m = data.marks[s.id] || {};
      let here = 0, done = 0;
      const cells = cols.map((d) => {
        const st = d ? m[d] : null;
        if (st) { done++; if (st !== 'absent') here++; }
        return h('td', { class: 'reg-c' + (st ? ' reg-' + st : '') + (d && d > today ? ' is-future' : '') + (d === today ? ' is-today' : ''),
          title: d ? fmtDate(d) + (st ? ' · ' + t(st) : '') : null }, st ? h('span', { 'aria-label': t(st), text: mk(st) }) : null);
      });
      return h('tr', null,
        h('th', { scope: 'row', class: 'reg-namecol' },
          h('button', { type: 'button', class: 'reg-name', onclick: () => editNick(s) },
            h('b', { text: s.full_name }),
            s.nickname ? h('small', { text: s.nickname }) : h('small', { class: 'add', text: t('reg.addNick') }))),
        ...cells,
        h('td', { class: 'reg-total', text: done ? here + '/' + done : '–' }));
    });
    grid.replaceChildren(data.students.length ? h('table', { class: 'reg-table' },
      h('thead', null,
        h('tr', null, h('th', { scope: 'col', class: 'reg-namecol reg-corner', text: t('reg.no') }), ...thNo, h('th', { scope: 'col', class: 'reg-total', rowspan: '2', text: t('reg.total') })),
        h('tr', null, h('th', { scope: 'col', class: 'reg-namecol reg-corner', text: t('reg.date') }), ...thDate)),
      h('tbody', null, rows)) : h('p', { class: 'note', text: t('att.noStudents') }));
    xlBtn.disabled = !data.students.length;
    // Keep today's column in view on a phone
    // On a phone, open with the latest lesson (today's, or the last one before it) in view
    const nowCol = cols.reduce((k, d, i) => (d && d <= today ? i : k), -1);
    requestAnimationFrame(() => {
      const ths = grid.querySelectorAll('th.reg-no'), name = grid.querySelector('.reg-namecol');
      const x = ths[Math.max(0, nowCol)];
      if (x && name) grid.scrollLeft = Math.max(0, x.offsetLeft - name.offsetWidth - x.offsetWidth * 3);
    });
  }

  async function editNick(s) {
    const v = await openDialog({ title: t('reg.nickTitle', { name: s.full_name }), fields: [dText('nick', 'reg.nickLabel', s.nickname || '', { required: false, max: 40, placeholder: 'Andy' })] });
    if (!v) return;
    try {
      await check(sb.rpc('set_student_nickname', { p_student: s.id, p_nick: v.nick }));
      s.nickname = v.nick || null;
      if (db && db.student && db.student[s.id]) db.student[s.id].nickname = s.nickname;
      toast(t('reg.nickSaved')); draw();
    } catch (e) { toast(t('err.generic'), 'bad'); }
  }

  startIn.addEventListener('change', async () => {
    const c = getClass(), v = startIn.value;
    if (!c || !v) return;
    state.regStart[c.id] = v; delete state.regPage[c.id];
    draw();
    try { await check(sb.rpc('set_course_start', { p_class: c.id, p_start: v })); c.course_start = v; toast(t('reg.startSaved')); }
    catch (e) { toast(t('err.generic'), 'bad'); }
  });

  xlBtn.addEventListener('click', async () => {
    const c = getClass(); if (!c || !data || xlBtn.disabled) return;
    xlBtn.disabled = true; xlBtn.setAttribute('aria-busy', 'true');
    const label = xlBtn.lastChild.textContent; xlBtn.lastChild.textContent = t('reg.excelBusy');
    try {
      const file = await regExcel(c, startOf(c), pages(), data);
      toast(t('reg.excelDone', { file }));
    } catch (e) { console.error(e); toast(t('reg.excelFail'), 'bad'); }
    xlBtn.lastChild.textContent = label; xlBtn.disabled = false; xlBtn.removeAttribute('aria-busy');
  });

  const node = h('div', { class: 'reg-box' },
    head,
    h('div', { class: 'reg-tools' },
      h('div', { class: 'field reg-start' }, h('label', { for: 'reg-start', text: t('reg.start') }), startIn, h('p', { class: 'hint', text: t('reg.startHint') })),
      h('div', { class: 'reg-nav' }, prevBtn, range, nextBtn),
      xlBtn),
    noDays,
    grid,
    note);
  return { node, load, draw };
}

// The Excel file: one sheet per 24 lessons, laid out like the centre's "ĐIỂM DANH" template
async function regExcel(c, start, pages, data) {
  const ExcelJS = await loadExcel();
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Pollan Academy';
  const TNR = 'Times New Roman';
  const thin = { style: 'thin', color: { argb: 'FF000000' } };
  const box = { top: thin, left: thin, bottom: thin, right: thin };
  const fill = (argb) => ({ type: 'pattern', pattern: 'solid', fgColor: { argb } });
  const GREEN = 'FFA9D08E', GREY = 'FFDBDBDB';
  const MK = { present: 'FF1A7D3D', late: 'FF8A5A00', absent: 'FFC0392B' };
  const lastCol = 2 + REG_N; // Z
  const title = [t('reg.classLine', { cls: c.name }), ' ' + regSchedule(c, data.teachers), ' ' + t('reg.fromLine', { date: ddmmyyyy(start) })].join('\n');
  pages.forEach((dates, pi) => {
    const base = pi * REG_N;
    const ws = wb.addWorksheet(t('reg.sheet', { a: base + 1, b: base + REG_N }), {
      views: [{ state: 'frozen', xSplit: 2, ySplit: 3 }],
      pageSetup: { orientation: 'landscape', paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0, margins: { left: .4, right: .4, top: .5, bottom: .5, header: .3, footer: .3 } },
    });
    ws.columns = [{ width: 32.57 }, { width: 14 }, ...Array.from({ length: REG_N }, () => ({ width: 4.6 }))];
    ws.mergeCells(1, 1, 1, lastCol);
    const t1 = ws.getCell(1, 1);
    t1.value = title;
    t1.font = { name: TNR, size: 18, bold: true };
    t1.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    for (let col = 1; col <= lastCol; col++) ws.getCell(1, col).border = { bottom: thin };
    ws.getRow(1).height = 75;
    // Row 2: SỐ BUỔI · Nickname · 1…24 ; Row 3: NGÀY · · dates
    const r2 = ws.getRow(2), r3 = ws.getRow(3);
    r2.height = 18.75; r3.height = 42;
    const headCell = (cell, value, size, bg) => {
      cell.value = value; cell.font = { name: TNR, size, bold: true }; cell.fill = fill(bg); cell.border = box;
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
    };
    headCell(r2.getCell(1), t('reg.no'), 14, GREEN);
    headCell(r2.getCell(2), t('reg.nick'), 12, GREEN);
    headCell(r3.getCell(1), t('reg.date'), 14, GREEN);
    headCell(r3.getCell(2), '', 12, GREEN);
    for (let i = 0; i < REG_N; i++) {
      headCell(r2.getCell(3 + i), base + i + 1, 14, GREY);
      const dc = r3.getCell(3 + i);
      dc.value = dates[i] ? ddmm(dates[i]) : '';
      dc.font = { name: TNR, size: 10, bold: true }; dc.border = box;
      dc.alignment = { horizontal: 'center', vertical: 'middle', textRotation: 90 };
    }
    data.students.forEach((s, k) => {
      const row = ws.getRow(4 + k);
      row.height = 28.5;
      const m = data.marks[s.id] || {};
      const nameCell = (cell, value) => { cell.value = value; cell.font = { name: TNR, size: 14, bold: true }; cell.border = box; cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }; };
      nameCell(row.getCell(1), s.full_name);
      nameCell(row.getCell(2), s.nickname || '');
      for (let i = 0; i < REG_N; i++) {
        const cell = row.getCell(3 + i), st = dates[i] ? m[dates[i]] : null;
        cell.value = st ? t('reg.mk.' + st) : '';
        cell.font = { name: TNR, size: 14, bold: true, color: { argb: st ? MK[st] : 'FF000000' } };
        cell.border = box; cell.alignment = { horizontal: 'center', vertical: 'middle' };
      }
    });
    const lg = ws.getCell(4 + data.students.length + 1, 1);
    lg.value = t('reg.xLegend'); lg.font = { name: TNR, size: 12, italic: true };
  });
  const buf = await wb.xlsx.writeBuffer();
  const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const file = t('reg.file') + '-' + (fold(c.name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'lop') + '.xlsx';
  const a = h('a', { href: URL.createObjectURL(blob), download: file });
  document.body.append(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  return file;
}


async function showTeacher() {
  const state = { view: 'att', att: {}, shifts: {} }; // shifts.month: the month being shown
  rerender = () => drawTeacher(state);
  drawTeacher(state);
}
async function drawTeacher(state) {
  render(h('p', { class: 'note', text: t('loading') }));
  let classes;
  try {
    classes = (await check(sb.from('class_teachers').select('classes(id, name, schedule, active, hours, start_time, end_time, weekdays, course_start)').eq('teacher_id', me.id)))
      .map((r) => r.classes).filter((c) => c && c.active);
  } catch (e) { return render(h('p', { class: 'note bad', text: t('err.generic') })); }
  const views = [['att', 'tview.att', 'check'], ['shifts', 'tview.shifts', 'clock'], ['ann', 'tview.ann', 'message']];
  const tabs = h('div', { class: 'tabs tabs-3', role: 'tablist', 'aria-label': t('tview.label') }, views.map(([id, key, ic]) => h('button', {
    type: 'button', role: 'tab', 'aria-selected': String(state.view === id),
    onclick: () => { if (state.view !== id) { state.view = id; drawTeacher(state); } },
  }, icon(ic), h('span', { text: t(key) }))));
  const body = state.view === 'shifts' ? teacherShifts(classes, state.shifts)
    : state.view === 'ann' ? annManager({ classes, isAdmin: false })
    : attendanceTaker(classes, state.att);
  render(pageHead(t('hello', { name: displayName(me) }), state.view === 'ann' ? null : t(state.view === 'shifts' ? 'teacher.leadShifts' : 'teacher.lead')), tabs, body);
}

/* ------------------------------------------------------------------
   Shifts (ca) and monthly pay
   ------------------------------------------------------------------ */
const money = (n) => new Intl.NumberFormat(lang === 'en' ? 'en-GB' : 'vi-VN').format(n) + 'đ';
const monthOf = (iso) => iso.slice(0, 7) + '-01';
function addMonths(month, k) { const [y, m] = month.split('-').map(Number); return isoOf(new Date(y, m - 1 + k, 1)); }
const monthLabel = (month) => month.slice(5, 7) + '/' + month.slice(0, 4);
const ddmm = (iso) => iso.slice(8, 10) + '/' + iso.slice(5, 7);
function weekdayLong(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const s = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'vi-VN', { weekday: 'long' }).format(new Date(y, m - 1, d));
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function monthDays(month) {
  const [y, m] = month.split('-').map(Number);
  const n = new Date(y, m, 0).getDate();
  return Array.from({ length: n }, (_, i) => isoOf(new Date(y, m - 1, i + 1)));
}
async function loadShiftMonth(teacherId, month) {
  const [shifts, payouts, pays, subs] = await Promise.all([
    check(sb.from('shifts').select('id, work_date, class_id, label, hours').eq('teacher_id', teacherId)
      .gte('work_date', month).lt('work_date', addMonths(month, 1)).order('created_at')),
    check(sb.from('payouts').select(PAYOUT_COLS).eq('teacher_id', teacherId).eq('month', month)),
    check(sb.from('teacher_rates').select(PAY_COLS).eq('teacher_id', teacherId)),
    check(sb.from('month_submissions').select('status, note, submitted_at, decided_at').eq('teacher_id', teacherId).eq('month', month)),
  ]);
  return { shifts, payout: payouts[0] || null, pay: pays[0] || null, sub: subs[0] || null };
}
const PAY_COLS = 'teacher_id, pay_type, hourly_rate, base_salary, extra_rate';
const PAYOUT_COLS = 'teacher_id, month, pay_type, shifts, hours, base_salary, rate, amount, paid_at';
// Where a teacher's month stands: notSent → submitted → (returned →) approved → paid
function monthStatus(payout, sub) {
  if (payout) return 'paid';
  return sub ? sub.status : 'notSent';
}
const dateOf = (ts) => fmtDate(ts.slice(0, 10), false);
const fmtHours = (h) => new Intl.NumberFormat(lang === 'en' ? 'en-GB' : 'vi-VN', { maximumFractionDigits: 2 }).format(h);
function parseHours(v) { const x = Number(String(v || '').trim().replace(',', '.')); return Number.isFinite(x) ? x : NaN; }

/* Pay for a month.
   part_time: hours taught × pay per hour (a class shift's hours = the class's lesson length)
   full_time: fixed salary + every shift × extra pay per shift
   Once a month is paid, the saved figures are used as they were. */
function computePay(shifts, pay, payout, classHours = {}) {
  if (payout) {
    const type = payout.pay_type;
    return { type, set: true, n: payout.shifts, hours: Number(payout.hours), missing: 0, amount: Number(payout.amount),
      hourly: payout.rate, base: payout.base_salary, extra: payout.rate };
  }
  const type = pay ? pay.pay_type : null;
  const hoursOf = (s) => (s.hours != null ? Number(s.hours) : (s.class_id && classHours[s.class_id] != null ? Number(classHours[s.class_id]) : null));
  let hours = 0, missing = 0;
  shifts.forEach((s) => { const x = hoursOf(s); if (x == null) missing++; else hours += x; });
  const n = shifts.length;
  const out = { type, n, hours, missing, hourly: pay && pay.hourly_rate, base: pay && pay.base_salary, extra: pay && pay.extra_rate, set: false, amount: null };
  if (type === 'part_time' && pay.hourly_rate != null) { out.set = true; out.amount = Math.round(hours * pay.hourly_rate); }
  if (type === 'full_time' && pay.base_salary != null) { out.set = true; out.amount = pay.base_salary + n * (pay.extra_rate || 0); }
  return out;
}
function payFormula(c) {
  if (!c.set) return '';
  return c.type === 'part_time'
    ? t('sh.formulaPart', { h: fmtHours(c.hours), rate: money(c.hourly), amount: money(c.amount) })
    : t('sh.formulaFull', { base: money(c.base || 0), n: c.n, extra: money(c.extra || 0), amount: money(c.amount) });
}

/* One button turns a month into a Word file laid out like the paper timesheet:
   Ngày | Thứ | Ca | (Giờ) | Lớp, busy days in yellow, days off in grey, then the totals and pay. */
let docxLib = null;
async function exportWord(month, person, { shifts, payout, pay, sub, classHours }, btn) {
  if (btn.disabled) return;
  btn.disabled = true; btn.setAttribute('aria-busy', 'true');
  try {
    if (!docxLib) docxLib = await import('https://cdn.jsdelivr.net/npm/docx@9/+esm');
    const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, ShadingType } = docxLib;
    const hoursOf = (s) => (s.hours != null ? Number(s.hours) : (s.class_id && classHours && classHours[s.class_id] != null ? Number(classHours[s.class_id]) : null));
    const c = computePay(shifts, pay, payout, classHours);
    const partTime = c.type === 'part_time';
    const byDay = {};
    shifts.forEach((s) => { (byDay[s.work_date] = byDay[s.work_date] || []).push(s); });
    const days = monthDays(month);

    const run = (text, opts = {}) => new TextRun({ text: String(text), bold: !!opts.bold, size: opts.size || 22, font: 'Arial' });
    const para = (text, opts = {}) => new Paragraph({ alignment: opts.align || AlignmentType.LEFT, spacing: { after: opts.after ?? 120 }, children: [run(text, opts)] });
    const cell = (text, opts = {}) => new TableCell({
      columnSpan: opts.span,
      shading: opts.fill ? { type: ShadingType.CLEAR, color: 'auto', fill: opts.fill } : undefined,
      margins: { top: 60, bottom: 60, left: 100, right: 100 },
      children: [new Paragraph({ alignment: opts.left ? AlignmentType.LEFT : AlignmentType.CENTER, children: [run(text, opts)] })],
    });
    const cols = ['sh.colDate', 'sh.colDay', 'sh.colCa'].map((k) => t(k)).concat(partTime ? [t('word.hours')] : [], [t('sh.colClass')]);
    const header = new TableRow({ tableHeader: true, children: cols.map((x) => cell(x, { bold: true, fill: 'DCE6F2' })) });
    const rows = days.map((d) => {
      const list = byDay[d] || [];
      const fill = !list.length ? 'EEEEEE' : list.length > 1 ? 'FFF2CC' : undefined;
      const h = list.reduce((a, s) => a + (hoursOf(s) || 0), 0);
      const caText = list.length ? t('sh.n', { n: list.length }) : t('sh.off');
      return new TableRow({ children: [
        cell(d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4), { fill }),
        cell(weekdayLong(d), { fill }),
        cell(caText, { fill, bold: list.length !== 1 }),
        ...(partTime ? [cell(list.length ? fmtHours(h) : '', { fill })] : []),
        cell(list.map((s) => s.label).join(', '), { fill }),
      ] });
    });
    const perDay = {};
    Object.values(byDay).forEach((list) => { perDay[list.length] = (perDay[list.length] || 0) + 1; });
    const breakdown = Object.keys(perDay).map(Number).sort((a, b) => a - b).map((k) => t('sh.breakdown', { d: perDay[k], k })).join(', ');
    const total = new TableRow({ children: [
      cell(t('word.total'), { bold: true, fill: 'DCE6F2', span: 2 }),
      cell(t('sh.n', { n: c.n }), { bold: true, fill: 'DCE6F2' }),
      ...(partTime ? [cell(fmtHours(c.hours), { bold: true, fill: 'DCE6F2' })] : []),
      cell(breakdown, { fill: 'DCE6F2' }),
    ] });

    const st = monthStatus(payout, sub);
    const statusText = st === 'paid' ? t('sh.paid', { date: dateOf(payout.paid_at) }) : t('st.' + st);
    const doc = new Document({
      creator: 'Pollan Academy',
      title: t('word.title', { a: fmtDate(days[0], false), b: fmtDate(days[days.length - 1], false) }),
      sections: [{ properties: { page: { margin: { top: 1000, bottom: 1000, left: 1000, right: 1000 } } }, children: [
        para('Pollan Academy', { bold: true, size: 24, after: 60 }),
        para(t('word.title', { a: fmtDate(days[0], false), b: fmtDate(days[days.length - 1], false) }), { bold: true, size: 32, align: AlignmentType.CENTER, after: 120 }),
        para(t('word.teacher', { name: displayName(person) }) + (c.type ? ' · ' + t('type.' + c.type) : ''), { size: 24, align: AlignmentType.CENTER, after: 240 }),
        new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [header, ...rows, total] }),
        para('', { after: 120 }),
        c.set ? para(t('word.pay', { formula: payFormula(c) }), { bold: true, size: 24 }) : para(t('sh.payout') + ': ' + t('sh.noRate'), { size: 24 }),
        para(t('word.status', { s: statusText }), { size: 22 }),
        para(t('word.made', { date: fmtDate(todayISO(), false) }), { size: 18 }),
      ] }],
    });
    const blob = await Packer.toBlob(doc);
    const file = 'Lich-lam-viec-' + (fold(displayName(person)).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'giao-vien') + '-' + month.slice(5, 7) + '-' + month.slice(0, 4) + '.docx';
    const a = h('a', { href: URL.createObjectURL(blob), download: file });
    document.body.append(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    toast(t('word.done', { file }));
  } catch (e) {
    console.error(e);
    toast(t('word.fail'), 'bad');
  }
  btn.disabled = false; btn.removeAttribute('aria-busy');
}
/* Month summary (shifts, pay, total) and a week-by-week table like a paper timesheet.
   Weeks stay folded so the page stays short. */
function monthReport(month, { shifts, payout, pay, sub, classHours }, onPickDay, onEditPay, person, showWeeks = true) {
  const hoursOf = (s) => (s.hours != null ? Number(s.hours) : (s.class_id && classHours && classHours[s.class_id] != null ? Number(classHours[s.class_id]) : null));
  const byDay = {};
  shifts.forEach((s) => { (byDay[s.work_date] = byDay[s.work_date] || []).push(s); });
  const c = computePay(shifts, pay, payout, classHours);
  const partTime = c.type === 'part_time';
  const perDay = {};
  Object.values(byDay).forEach((list) => { perDay[list.length] = (perDay[list.length] || 0) + 1; });
  const breakdown = Object.keys(perDay).map(Number).sort((a, b) => a - b).map((k) => t('sh.breakdown', { d: perDay[k], k })).join(' · ');

  const stat = (label, value, cls, ...extra) => h('div', { class: 'pay-stat' + (cls ? ' ' + cls : '') }, h('span', { text: label }), h('strong', { text: value }), extra);
  const payValue = !c.set ? t('sh.noRate') : partTime ? t('sh.perHour', { money: money(c.hourly) }) : money(c.base || 0);
  const summary = h('div', { class: 'pay-sum' },
    stat(t('sh.total'), t('sh.n', { n: c.n }), null, partTime ? h('small', { text: t('sh.hours', { h: fmtHours(c.hours) }) }) : null),
    // The admin changes the pay right inside its box (not once the month is paid: that amount is final)
    stat(c.type ? t('sh.payBox') + ' · ' + t('type.' + c.type) : t('sh.payBox'), payValue, c.set ? null : 'is-empty',
      c.set && !partTime ? h('small', { text: t('sh.plusPerCa', { money: money(c.extra || 0) }) }) : null,
      onEditPay && !payout ? h('button', { type: 'button', class: 'stat-edit', onclick: onEditPay }, icon('edit'), t(c.set ? 'pay.changeRate' : 'pay.setRate')) : null),
    stat(t('sh.payout'), c.amount == null ? '—' : money(c.amount), 'pay-stat-main'));
  const st = monthStatus(payout, sub);
  const status = h('p', { class: 'pay-status st-' + st }, icon(st === 'paid' || st === 'approved' ? 'check' : st === 'returned' ? 'alert' : 'clock'),
    h('span', { text: st === 'paid' ? t('sh.paid', { date: dateOf(payout.paid_at) }) : t('st.' + st) }));
  // Weeks run Monday to Sunday, cut at the month's edges.
  const weeks = [];
  monthDays(month).forEach((d) => {
    const [y, m, dd] = d.split('-').map(Number);
    if (!weeks.length || new Date(y, m - 1, dd).getDay() === 1) weeks.push([]);
    weeks[weeks.length - 1].push(d);
  });
  const weekNodes = weeks.map((days) => {
    const count = days.reduce((sum, d) => sum + (byDay[d] ? byDay[d].length : 0), 0);
    const rows = days.map((d) => {
      const list = byDay[d] || [];
      const dateCell = onPickDay
        ? h('button', { type: 'button', class: 'day-link', 'aria-label': t('sh.edit', { date: fmtDate(d, false) }), onclick: () => onPickDay(d) }, ddmm(d))
        : ddmm(d);
      return h('tr', { class: list.length ? (list.length > 1 ? 'is-busy' : '') : 'is-off' },
        h('td', null, dateCell), h('td', { text: weekdayLong(d) }),
        h('td', { class: 'num', text: !list.length ? t('sh.off') : t('sh.n', { n: list.length }) + (partTime ? ' · ' + t('sh.hours', { h: fmtHours(list.reduce((a, s) => a + (hoursOf(s) || 0), 0)) }) : '') }),
        h('td', { text: list.map((s) => s.label).join(', ') }));
    });
    return h('details', { class: 'week fold' },
      h('summary', null,
        h('span', { class: 'week-range', text: t('sh.week', { a: ddmm(days[0]), b: ddmm(days[days.length - 1]) }) }),
        h('span', { class: 'week-count', text: t('sh.n', { n: count }) }),
        icon('chevron', 'fold-chev')),
      h('div', { class: 'table-wrap' }, h('table', { class: 'sh-table' },
        h('thead', null, h('tr', null, ['sh.colDate', 'sh.colDay', 'sh.colCa', 'sh.colClass'].map((k) => h('th', { scope: 'col', text: t(k) })))),
        h('tbody', null, rows))));
  });

  return h('div', { class: 'month-report' },
    summary, status,
    c.set && c.n ? h('p', { class: 'pay-formula', text: payFormula(c) }) : null,
    partTime && c.missing ? h('p', { class: 'note bad', text: t('sh.missingHours', { k: c.missing }) }) : null,
    shifts.length ? h('p', { class: 'note', text: breakdown }) : h('p', { class: 'note', text: t('sh.noShifts') }),
    showWeeks ? [h('h3', { class: 'weeks-title', text: t('sh.weeks') }), h('p', { class: 'note', text: t('sh.weeksHint') }), h('div', { class: 'weeks' }, weekNodes)] : null,
    person ? h('button', { type: 'button', class: 'btn btn-ghost btn-block word-btn', onclick: (e) => exportWord(month, person, { shifts, payout, pay, sub, classHours }, e.currentTarget) }, icon('file'), t('word.btn')) : null);
}

// Month chooser: arrows plus a dropdown of months, so any month is one tap away
function monthNav(month, onGo) {
  const thisMonth = monthOf(todayISO());
  const months = [];
  for (let k = -12; k <= 3; k++) months.push(addMonths(thisMonth, k));
  if (!months.includes(month)) months.push(month);
  months.sort().reverse();
  const sel = h('select', { class: 'month-select', 'aria-label': t('sh.monthPick') },
    months.map((m) => h('option', { value: m, text: t('sh.month', { m: monthLabel(m) }) + (m === thisMonth ? ' •' : '') })));
  sel.value = month;
  sel.addEventListener('change', () => onGo(sel.value));
  return h('div', { class: 'month-nav' },
    h('button', { type: 'button', class: 'icon-btn', 'aria-label': t('sh.prevMonth'), onclick: () => onGo(addMonths(month, -1)) }, icon('chevron-left')),
    h('div', { class: 'month-name' }, sel,
      month !== thisMonth ? h('button', { type: 'button', class: 'btn btn-ghost btn-sm', text: t('sh.thisMonth'), onclick: () => onGo(thisMonth) }) : null),
    h('button', { type: 'button', class: 'icon-btn', 'aria-label': t('sh.nextMonth'), onclick: () => onGo(addMonths(month, 1)) }, icon('chevron')));
}
/* Teacher: every day of the month in one list; tick the classes taught that day (1 tick = 1 shift).
   Above it: the month chooser, total and pay; below it: send the month for approval. */
const weekdayShort = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  const wd = new Date(y, m - 1, d).getDay();
  return lang === 'en' ? new Intl.DateTimeFormat('en-GB', { weekday: 'short' }).format(new Date(y, m - 1, d)) : (wd === 0 ? 'CN' : 'T' + (wd + 1));
};
function teacherShifts(classes, state) {
  if (!state.month) state.month = monthOf(todayISO());
  const sorted = classes.slice().sort(byName);
  const wrap = h('div', null, h('p', { class: 'note', text: t('loading') }));
  const classHours = Object.fromEntries(classes.map((c) => [c.id, c.hours]));
  let data = null;
  let working = false;

  async function load() {
    try { data = await loadShiftMonth(me.id, state.month); draw(); }
    catch (e) { wrap.replaceChildren(h('p', { class: 'note bad', text: t('err.generic') })); }
  }
  function goMonth(m) { state.month = m; wrap.replaceChildren(h('p', { class: 'note', text: t('loading') })); load(); }

  async function change(promise, msg) {
    if (working) return;
    working = true;
    wrap.querySelectorAll('.shift-tick, .chip button, .tick-add, .add-any').forEach((b) => { b.disabled = true; });
    try { await check(promise); toast(msg); } catch (e) { toast(t('err.generic'), 'bad'); }
    working = false;
    await load();
  }
  // A class shift's hours are set by the database from the class; other shifts carry their own hours.
  const addShift = (day, classId, label, hours = null) => change(sb.from('shifts').insert({ teacher_id: me.id, work_date: day, class_id: classId, label, hours }), t('sh.added', { name: label + ' · ' + ddmm(day) }));
  const removeShift = (s) => change(sb.from('shifts').delete().eq('id', s.id), t('sh.removed', { name: s.label + ' · ' + ddmm(s.work_date) }));
  // Add a shift on any day: one of my classes (e.g. a make-up lesson) or another shift with a note and hours
  async function addOther(day) {
    const kind = dSelect('what', 'sh.whatLabel', sorted.map((c) => [c.id, c.name]).concat([['other', t('sh.otherOpt')]]), { value: 'other' });
    const dateF = day ? null : dDate('day', 'ann.date', monthOf(todayISO()) === state.month ? todayISO() : state.month, { required: true });
    const note = dText('label', 'sh.otherLabel', '', { placeholder: t('sh.otherPh'), errKey: 'sh.otherErr' });
    const hrs = dHours('hours', 'sh.otherHours', '', true);
    const sel = kind.node.querySelector('select');
    const show = () => { const other = sel.value === 'other'; note.node.hidden = !other; hrs.node.hidden = !other; };
    sel.addEventListener('change', show); show();
    const noteOk = note.validate, hrsOk = hrs.validate;
    note.validate = () => sel.value !== 'other' || noteOk();
    hrs.validate = () => sel.value !== 'other' || hrsOk();
    if (dateF) {
      const inMonth = dateF.validate;
      dateF.validate = () => inMonth() && setErr(dateF.input, monthOf(dateF.input.value) === state.month ? null : 'sh.dayInMonth');
    }
    const v = await openDialog({ title: day ? t('sh.addOtherOn', { date: fmtDate(day, false) }) : t('sh.addAnyDay'), okText: t('add'),
      fields: [dateF, kind, note, hrs].filter(Boolean) });
    if (!v) return;
    const when = day || v.day;
    if (v.what === 'other') addShift(when, null, v.label, v.hours);
    else { const c = sorted.find((x) => x.id === v.what); addShift(when, c.id, c.name); }
  }
  // Send the whole month to the admin; take it back while it's still waiting.
  async function sendMonth() {
    const month = state.month;
    if (!data.shifts.length) { toast(t('sh.nothing'), 'info'); return; }
    const ok = await openDialog({ title: t('sh.sendTitle', { m: monthLabel(month) }), text: t('sh.sendQ', { n: data.shifts.length }), okText: t('sh.sendOk') });
    if (!ok) return;
    const row = { status: 'submitted', note: null, submitted_at: new Date().toISOString(), decided_at: null, decided_by: null };
    change(data.sub
      ? sb.from('month_submissions').update(row).eq('teacher_id', me.id).eq('month', month)
      : sb.from('month_submissions').insert({ teacher_id: me.id, month, ...row }), t('sh.sent', { m: monthLabel(month) }));
  }
  const withdraw = () => change(sb.from('month_submissions').delete().eq('teacher_id', me.id).eq('month', state.month), t('sh.withdrawn'));

  function draw() {
    const month = state.month;
    const m = monthLabel(month);
    const today = todayISO();
    const st = monthStatus(data.payout, data.sub);
    const locked = st === 'paid' || st === 'approved' || st === 'submitted';
    const lockKey = { paid: 'sh.locked', approved: 'sh.lockApproved', submitted: 'sh.lockSent' }[st];
    const byDay = {};
    data.shifts.forEach((s) => { (byDay[s.work_date] = byDay[s.work_date] || []).push(s); });

    // A short list: only days when one of my classes meets (or when I already recorded a shift),
    // and on each day only that day's classes. Days with nothing are left out.
    const classesOn = (d) => sorted.filter((c) => weekdaysOf(c).includes(dowOf(d)));
    const rows = monthDays(month).filter((d) => classesOn(d).length || byDay[d]).map((d) => {
      const list = byDay[d] || [];
      const scheduled = classesOn(d);
      const extraClasses = sorted.filter((c) => !scheduled.includes(c) && list.some((s) => s.class_id === c.id));
      const ticks = scheduled.concat(extraClasses).map((c) => {
        const mine = list.filter((s) => s.class_id === c.id);
        const on = mine.length > 0;
        return h('button', {
          type: 'button', class: 'shift-tick', role: 'checkbox', 'aria-checked': String(on), disabled: locked,
          'aria-label': t('sh.tickOn', { cls: c.name, date: fmtDate(d, false) }),
          onclick: () => (on ? removeShift(mine[mine.length - 1]) : addShift(d, c.id, c.name)),
        }, h('span', { class: 'tick-box', 'aria-hidden': 'true' }, on ? icon('check') : null),
          h('span', { class: 'shift-tick-name' }, h('span', { text: c.name }), classTime(c) ? h('small', { text: classTime(c) }) : null),
          mine.length > 1 ? h('span', { class: 'pill-n', text: '×' + mine.length }) : null);
      });
      const others = list.filter((s) => !s.class_id || !sorted.some((c) => c.id === s.class_id))
        .map((s) => (locked ? h('span', { class: 'chip chip-static', text: s.label }) : chip(s.label, () => removeShift(s))));
      return h('li', { class: 'shift-day' + (list.length ? ' has-ca' : '') + (d === today ? ' is-today' : ''), id: 'day-' + d },
        h('div', { class: 'shift-date' }, h('span', { text: weekdayShort(d) }), h('strong', { text: ddmm(d) }),
          list.length ? h('small', { text: t('sh.n', { n: list.length }) }) : null),
        h('div', { class: 'shift-opts' }, ticks, others));
    });
    const grid = rows.length ? h('ul', { class: 'shift-days' }, rows) : h('p', { class: 'note', text: t('sh.noClassDays') });    const submit = {
      notSent: () => [h('p', { class: 'note', text: t('sh.sendHint') }),
        h('button', { type: 'button', class: 'btn btn-primary btn-block', disabled: !data.shifts.length, onclick: sendMonth }, icon('check'), t('sh.send', { m }))],
      returned: () => [h('p', { class: 'note', text: t('sh.sendHint') }),
        h('button', { type: 'button', class: 'btn btn-primary btn-block', onclick: sendMonth }, icon('check'), t('sh.resend', { m }))],
      submitted: () => [h('p', { class: 'note', text: t('sh.sentNote', { date: dateOf(data.sub.submitted_at) }) }),
        h('button', { type: 'button', class: 'btn btn-ghost btn-block', onclick: withdraw }, icon('edit'), t('sh.withdraw'))],
      approved: () => [h('p', { class: 'note ok', text: t('sh.approvedNote', { date: dateOf(data.sub.decided_at || data.sub.submitted_at) }) })],
      paid: () => [],
    }[st]();

    const summary = h('section', { class: 'card' },
      monthNav(month, goMonth),
      monthReport(month, { ...data, classHours }, null, null, me, false));
    const sheet = h('section', { class: 'card tick-card' },
      h('div', { class: 'tick-head' }, h('h2', { text: t('sh.tickTitle') }),
        h('div', { class: 'tick-head-actions' },
          monthOf(today) === month ? h('button', { type: 'button', class: 'btn btn-ghost btn-sm', text: t('sh.toToday'),
            onclick: () => { const r = document.getElementById('day-' + today); if (r) r.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }) : null,
          locked ? null : h('button', { type: 'button', class: 'btn btn-primary btn-sm add-any', onclick: () => addOther(null) }, icon('plus'), t('sh.addShift')))),
      locked ? h('p', { class: 'lock-note' }, icon('lock'), h('span', { text: t(lockKey) })) : null,
      st === 'returned' ? h('p', { class: 'lock-note is-returned' }, icon('alert'), h('span', { text: t('sh.returnedNote', { note: data.sub.note || '' }) })) : null,
      h('p', { class: 'note', text: t(sorted.length ? 'sh.tickHint' : 'sh.noClassesTick') }),
      grid,
      submit.length ? h('div', { class: 'submit-box' }, submit) : null);
    wrap.replaceChildren(summary, sheet);
  }

  load();
  return wrap;
}
/* ------------------------------------------------------------------
   Dialogs (in-page, replace browser pop-ups) and short messages
   ------------------------------------------------------------------ */
const modal = document.createElement('dialog');
modal.className = 'modal';
document.body.append(modal);
let finishDialog = null; // set while a dialog is open
modal.addEventListener('click', (e) => { if (e.target === modal && finishDialog) finishDialog(null); });
modal.addEventListener('cancel', (e) => { e.preventDefault(); if (finishDialog) finishDialog(null); }); // Escape key
// A late "close" signal from an earlier dialog must not close the next one, so only act if nothing is open.
modal.addEventListener('close', () => { if (finishDialog && !modal.open) finishDialog(null); });
const toasts = h('div', { class: 'toasts' });
document.body.append(toasts);

// Success notes disappear after a few seconds; errors stay until dismissed.
function toast(msg, kind = 'ok') {
  const isErr = kind === 'bad';
  const el = h('div', { class: 'toast toast-' + kind, role: isErr ? 'alert' : 'status' },
    icon(isErr ? 'alert' : kind === 'info' ? 'clock' : 'check'), h('span', { text: msg }));
  if (isErr) el.append(h('button', { type: 'button', class: 'toast-close', 'aria-label': t('dismiss'), onclick: () => el.remove() }, icon('x')));
  toasts.append(el);
  if (!isErr) setTimeout(() => el.remove(), 3800);
}

// Resolves with the field values on OK, or null on Cancel / Escape / tap outside.
function openDialog({ title, text, fields = [], okText, danger = false }) {
  return new Promise((resolve) => {
    const opener = document.activeElement;
    // Finish straight away instead of waiting for the browser's "close" event.
    const finish = (value) => {
      if (finishDialog !== finish) return;
      finishDialog = null;
      if (modal.open) modal.close();
      resolve(value);
      if (opener && opener.isConnected) opener.focus();
    };
    const ok = h('button', { type: 'submit', class: 'btn ' + (danger ? 'btn-danger-solid' : 'btn-primary'), text: okText || t('save') });
    const cancel = h('button', { type: 'button', class: 'btn btn-ghost', text: t('cancel'), onclick: () => finish(null) });
    const form = h('form', { class: 'modal-card', novalidate: true },
      h('h2', { id: 'modal-title', text: title }),
      text ? h('p', { class: 'modal-text', text }) : null,
      fields.map((f) => f.node),
      h('div', { class: 'modal-actions' }, cancel, ok));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const valid = fields.map((f) => (f.validate ? f.validate() : true)).every(Boolean);
      if (!valid) { const first = form.querySelector('[aria-invalid="true"]'); if (first) first.focus(); return; }
      finish(Object.fromEntries(fields.map((f) => [f.name, f.value()])));
    });
    if (finishDialog) finishDialog(null); // only one dialog at a time
    finishDialog = finish;
    modal.setAttribute('aria-labelledby', 'modal-title');
    modal.replaceChildren(form);
    modal.showModal();
    // Start on the first field; for delete/reject questions start on Cancel, the safe choice.
    (form.querySelector('input, select') || (danger ? cancel : ok)).focus();
  });
}
const confirmDialog = (title, text, okText) => openDialog({ title, text, okText, danger: true });

let fieldSeq = 0;
function dText(name, labelKey, value, { required = true, min = 1, max = 80, errKey = 'err.name', placeholder = null, hint = null } = {}) {
  const input = h('input', { type: 'text', maxlength: String(max), value: value || '', placeholder });
  return { name, node: field('dlg-' + (++fieldSeq), labelKey, input, hint), value: () => input.value.trim().replace(/\s+/g, ' '),
    validate: () => setErr(input, !required || input.value.trim().length >= min ? null : errKey) };
}
function dSelect(name, labelKey, options, { required = true, value = '', errKey = 'pick.required' } = {}) {
  const sel = h('select', null, h('option', { value: '', text: t('choose') }), options.map(([v, label]) => h('option', { value: v, text: label })));
  sel.value = value || '';
  return { name, node: field('dlg-' + (++fieldSeq), labelKey, sel), value: () => sel.value,
    validate: () => setErr(sel, !required || sel.value ? null : errKey) };
}
// Class days: seven tick boxes, Monday first
function dWeekdays(value) {
  const chosen = new Set(value || []);
  const boxes = [1, 2, 3, 4, 5, 6, 0].map((d) => {
    const input = h('input', { type: 'checkbox', value: String(d), checked: chosen.has(d) });
    return h('label', { class: 'wd-opt' }, input, h('span', { text: dayShortName(d) }));
  });
  const node = h('fieldset', { class: 'field wd-field' },
    h('legend', { text: t('class.days') }),
    h('p', { class: 'hint', text: t('class.daysHint') }),
    h('div', { class: 'wd-options' }, boxes));
  return { name: 'weekdays', node, value: () => { const v = [...node.querySelectorAll('input:checked')].map((i) => Number(i.value)); return v.length ? v : null; } };
}// Lesson time: two time boxes (start, end) in one field
const hhmm = (v) => (v ? String(v).slice(0, 5) : '');
function dTimes(start, end) {
  const a = h('input', { type: 'time', value: hhmm(start), 'aria-label': t('class.start') });
  const b = h('input', { type: 'time', value: hhmm(end), 'aria-label': t('class.end') });
  const id = 'dlg-' + (++fieldSeq);
  const err = h('p', { class: 'err', id: id + '-err' });
  const node = h('div', { class: 'field' },
    h('span', { class: 'field-label', text: t('class.start') + ' – ' + t('class.end') }),
    h('p', { class: 'hint', text: t('class.timeHint') }),
    h('div', { class: 'time-pair' }, a, h('span', { 'aria-hidden': 'true', text: '–' }), b), err);
  const ok = () => (!a.value && !b.value) || (a.value && b.value && b.value > a.value);
  return {
    name: 'times', node,
    value: () => ({ start: a.value || null, end: b.value || null }),
    validate: () => { const good = ok(); err.textContent = good ? '' : t('class.timeErr'); [a, b].forEach((x) => (good ? x.removeAttribute('aria-invalid') : x.setAttribute('aria-invalid', 'true'))); return good; },
  };
}
const classTime = (c) => (c.start_time && c.end_time ? t('class.time', { a: hhmm(c.start_time), b: hhmm(c.end_time) }) : '');
// Hours like "1,5" or "1.5"; empty is allowed when not required
function dHours(name, labelKey, value, required, hintKey = 'class.hoursHint') {
  const input = h('input', { type: 'text', inputmode: 'decimal', maxlength: '5', value: value == null || value === '' ? '' : fmtHours(value), placeholder: '1,5' });
  const ok = () => { const v = input.value.trim(); if (!v) return !required; const x = parseHours(v); return x >= 0.25 && x <= 12; };
  return { name, node: field('dlg-' + (++fieldSeq), labelKey, input, hintKey), value: () => (input.value.trim() ? parseHours(input.value) : null),
    validate: () => setErr(input, ok() ? null : 'class.hoursErr') };
}
function dPassword(name, labelKey) {
  const input = h('input', { type: 'password', autocomplete: 'new-password' });
  return { name, node: field('dlg-' + (++fieldSeq), labelKey, input, 'pw.hint', 'lock', pwToggle(input)), value: () => input.value,
    validate: () => setErr(input, input.value.length >= 8 ? null : 'err.password') };
}

/* Small building blocks */
const avatar = (name) => h('span', { class: 'mini-avatar', 'aria-hidden': 'true', text: initialOf(name) });
function sBtn(labelKey, cls, onclick, ic, vars) {
  return h('button', { type: 'button', class: 'btn btn-sm ' + cls, onclick }, ic ? icon(ic) : null, t(labelKey, vars));
}
function iconBtn(ic, label, onclick, danger) {
  return h('button', { type: 'button', class: 'icon-btn' + (danger ? ' icon-btn-danger' : ''), 'aria-label': label, title: label, onclick }, icon(ic));
}
function emptyState(ic, titleKey, textKey, action) {
  return h('div', { class: 'card empty' },
    h('span', { class: 'state-ico' }, icon(ic)),
    h('h2', { text: t(titleKey) }),
    textKey ? h('p', { class: 'lead', text: t(textKey) }) : null,
    action || null);
}
function chip(label, onRemove) {
  return h('span', { class: 'chip' }, label,
    h('button', { type: 'button', 'aria-label': t('remove', { name: label }), title: t('remove', { name: label }), onclick: onRemove }, icon('x')));
}
const addChip = (onclick) => h('button', { type: 'button', class: 'chip-add', onclick }, icon('plus'), t('add'));
const fold = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

/* ------------------------------------------------------------------
   Admin
   ------------------------------------------------------------------ */
const adminState = { tab: null, attendance: {}, q: '', openClasses: new Set(), openGroups: new Set(), classView: 'teacher', payMonth: null, payOpen: new Set() };
let db = null;

async function loadAdminData() {
  const [profiles, classes, classTeachers, students, classStudents, studentParents, waiting] = await Promise.all([
    check(sb.from('profiles').select('id, full_name, role, title, signup_as, created_at, profile_phones(phone), profile_usernames(username)')),
    check(sb.from('classes').select('id, name, schedule, active, hours, category, start_time, end_time, weekdays, course_start, created_at')),
    check(sb.from('class_teachers').select('class_id, teacher_id')),
    check(sb.from('students').select('id, full_name, nickname, active')),
    check(sb.from('class_students').select('class_id, student_id')),
    check(sb.from('student_parents').select('student_id, parent_id, relation')),
    check(sb.from('month_submissions').select('teacher_id').eq('status', 'submitted')),
  ]);
  profiles.forEach((p) => {
    const ph = Array.isArray(p.profile_phones) ? p.profile_phones[0] : p.profile_phones;
    p.phone = ph ? ph.phone : '';
    const un = Array.isArray(p.profile_usernames) ? p.profile_usernames[0] : p.profile_usernames;
    p.username = un ? un.username : '';
  });
  db = { profiles, classes, classTeachers, students, classStudents, studentParents, waitingMonths: waiting.length };
  db.byId = Object.fromEntries(profiles.map((p) => [p.id, p]));
  db.student = Object.fromEntries(students.map((s) => [s.id, s]));
  db.class = Object.fromEntries(classes.map((c) => [c.id, c]));
}

async function showAdmin() {
  rerender = drawAdmin;
  render(h('p', { class: 'note', text: t('loading') }));
  try { await loadAdminData(); } catch (e) { return render(h('p', { class: 'note bad', text: t('err.generic') })); }
  if (!adminState.tab) adminState.tab = db.profiles.some((p) => p.role === 'pending') ? 'pending' : 'classes';
  drawAdmin();
}

async function refreshAdmin() {
  try { await loadAdminData(); } catch (e) { toast(t('err.generic'), 'bad'); }
  drawAdmin();
}

async function act(promise, okMsg) {
  try { await check(promise); if (okMsg) toast(okMsg); } catch (e) { toast(t('err.generic'), 'bad'); }
  await refreshAdmin();
}

const people = (role) => db.profiles.filter((p) => p.role === role).sort(byName);
function personLabel(p) { return displayName(p) + (p.phone ? ' · ' + fmtPhone(p.phone) : ''); }
function setTab(id) { adminState.tab = id; drawAdmin(); }

function drawAdmin() {
  const pendingN = people('pending').length;
  const overview = h('div', { class: 'overview' }, [
    ['classes', 'ov.classes', db.classes.length, 'calendar'],
    ['students', 'ov.students', db.students.length, 'users'],
    ['accounts', 'ov.teachers', people('teacher').length, 'user'],
    ['accounts', 'ov.parents', people('parent').length, 'users'],
  ].map(([tab, key, n, ic]) => h('button', { type: 'button', class: 'ov', onclick: () => setTab(tab) },
    h('span', { class: 'ov-ico' }, icon(ic)), h('b', { text: n }), h('span', { text: t(key) }))));

  const tabDefs = [['pending', 'tab.pending', 'clock'], ['classes', 'tab.classes', 'calendar'], ['students', 'tab.students', 'users'], ['accounts', 'tab.accounts', 'user'], ['attendance', 'tab.attendance', 'check'], ['pay', 'tab.pay', 'wallet'], ['ann', 'tab.ann', 'message']];
  const tabs = h('div', { class: 'tabs tabs-7', role: 'tablist', 'aria-label': t('admin.title') }, tabDefs.map(([id, key, ic]) => h('button', {
    type: 'button', role: 'tab', 'data-tab': id, 'aria-selected': String(adminState.tab === id), onclick: () => setTab(id),
  }, icon(ic), h('span', { text: t(key) }),
    id === 'pending' && pendingN ? h('span', { class: 'count', text: pendingN }) : null,
    id === 'pay' && db.waitingMonths ? h('span', { class: 'count', text: db.waitingMonths }) : null)));

  const body = {
    pending: adminPending, classes: adminClasses, students: adminStudents, accounts: adminAccounts,
    attendance: () => attendanceTaker(db.classes.filter((c) => c.active), adminState.attendance),
    pay: adminPay,
    ann: () => h('div', null, themePicker(), annManager({ classes: db.classes, isAdmin: true })),
  }[adminState.tab]();
  render(pageHead(t('admin.title'), t('hello', { name: displayName(me) })), overview, tabs, body);
}

/* Rename any account and set its title (admin) */
async function renameAccount(p) {
  const v = await openDialog({ title: t('acc.renameTitle', { name: displayName(p) }), fields: [
    dSelect('title', 'title.label', TITLES.map((k) => [k, t('title.' + k)]), { value: p.title || '', errKey: 'title.err' }),
    dText('name', 'fullName', p.full_name, { min: 2, hint: 'acc.renameHint' }),
  ] });
  if (!v || (v.name === p.full_name && v.title === (p.title || ''))) return;
  if (p.id === me.id) { me.full_name = v.name; me.title = v.title; }
  act(sb.from('profiles').update({ full_name: v.name, title: v.title }).eq('id', p.id), t('name.saved', { name: displayName({ full_name: v.name, title: v.title }) }));
}

/* Parent-child relationship (admin) */
async function relationDialog(student, parent, current) {
  return openDialog({ title: t('rel.editTitle', { parent: displayName(parent), student: student.full_name }), fields: [
    dSelect('relation', 'rel.label', RELATIONS.map((k) => [k, t('rel.' + k)]), { value: current || '', errKey: 'rel.err' }),
  ] });
}

/* Waiting accounts */
function adminPending() {
  const list = people('pending').sort((a, b) => a.created_at.localeCompare(b.created_at));
  if (!list.length) return emptyState('check', 'pending.emptyTitle', 'pending.none');
  const setRole = (p, role, msgKey) => act(sb.from('profiles').update({ role }).eq('id', p.id), t(msgKey, { name: displayName(p) }));
  return h('div', { class: 'card-list' }, list.map((p) => h('article', { class: 'person-card' },
    h('div', { class: 'person' }, avatar(p.full_name),
      h('div', { class: 'person-main' }, h('strong', { text: displayName(p) }),
        h('span', { text: [p.signup_as ? t(p.signup_as === 'staff' ? 'pending.asStaff' : 'pending.asParent') : null, p.username ? '@' + p.username : null, p.phone ? fmtPhone(p.phone) : null, t('signedUp', { date: fmtDate(p.created_at.slice(0, 10), false) })].filter(Boolean).join(' · ') })),
      iconBtn('edit', t('acc.rename'), () => renameAccount(p))),
    h('div', { class: 'person-actions' },
      // Only the role they signed up for: a staff account approved as a parent (or the other way round) could not log in
      // on its own login page. Old sign-ups that did not say which one keep both buttons.
      p.signup_as === 'staff' ? sBtn('approve.teacher', 'btn-primary', () => setRole(p, 'teacher', 'approved'), 'check')
        : p.signup_as === 'parent' ? sBtn('approve.parent', 'btn-primary', () => setRole(p, 'parent', 'approved'), 'check')
        : [sBtn('approve.parent', 'btn-primary', () => setRole(p, 'parent', 'approved'), 'check'), sBtn('approve.teacher', 'btn-ghost', () => setRole(p, 'teacher', 'approved'))],
      sBtn('reject', 'btn-text-danger', async () => {
        if (await confirmDialog(t('reject'), t('reject.q', { name: displayName(p) }), t('reject'))) setRole(p, 'rejected', 'rejectedMsg');
      })))));
}

/* Classes */
// Class type for grouping: the one the admin typed, or a guess from the name ("Flyers 1.0" -> "Flyers")
function classType(c) {
  if (c.category && c.category.trim()) return c.category.trim();
  const words = String(c.name || '').trim().split(/\s+/);
  while (words.length > 1 && /\d/.test(words[words.length - 1])) words.pop();
  return words.join(' ') || c.name;
}
const dCategory = (value) => dText('category', 'class.category', value || '', { required: false, max: 40, placeholder: 'Flyers', hint: 'class.categoryHint' });

async function addClassDialog() {
  const v = await openDialog({ title: t('class.add'), okText: t('class.add'), fields: [
    dText('name', 'class.name', '', { placeholder: t('class.namePh'), errKey: 'class.nameErr' }),
    dText('schedule', 'class.schedule', '', { required: false, max: 120, placeholder: t('class.schedulePh') }),
    dWeekdays(null),
    dTimes(null, null),
    dHours('hours', 'class.hours', '', false, 'class.hoursAuto'),
    dCategory(''),
    dDate('courseStart', 'class.courseStart', '', { hint: 'class.courseStartHint' }),
  ] });
  if (v) act(sb.from('classes').insert({ name: v.name, schedule: v.schedule, start_time: v.times.start, end_time: v.times.end, hours: v.hours, category: v.category || null, weekdays: v.weekdays, course_start: v.courseStart }), t('class.added', { name: v.name }));
}

async function pickDialog(titleKey, vars, labelKey, options, emptyKey, onPick, hintKey) {
  if (!options.length) { toast(t(emptyKey), 'info'); return; }
  const v = await openDialog({ title: t(titleKey, vars), text: hintKey ? t(hintKey) : null, okText: t('add'), fields: [dSelect('id', labelKey, options)] });
  if (v) onPick(v.id);
}

// Put a student in a class; the database refuses if they already have one (one class per student)
async function addToClass(classId, student, cls) {
  try {
    await check(sb.from('class_students').insert({ class_id: classId, student_id: student.id }));
    toast(t('stu.assigned', { name: student.full_name, cls: cls.name }));
  } catch (e) { toast(t(e && e.code === '23505' ? 'stu.alreadyIn' : 'err.generic'), 'bad'); }
  await refreshAdmin();
}
const classOfStudent = (sid) => { const x = db.classStudents.find((r) => r.student_id === sid); return x ? db.class[x.class_id] : null; };

const teacherIdsOf = (c) => db.classTeachers.filter((x) => x.class_id === c.id).map((x) => x.teacher_id);
const studentIdsOf = (c) => db.classStudents.filter((x) => x.class_id === c.id).map((x) => x.student_id);

// One class, folded: name, schedule, length and counts. Tap to change its teachers and students.
// key: where this card sits (a class can appear under two teachers), so each copy opens on its own.
function classCard(c, key) {
  const teachers = people('teacher');
  const tIds = teacherIdsOf(c);
  const sIds = studentIdsOf(c);
  const studentsIn = sIds.map((id) => db.student[id]).filter(Boolean).sort(byName);
  const openKey = key + ':' + c.id;
  const edit = async () => {
    const v = await openDialog({ title: t('class.editTitle'), fields: [
      dText('name', 'class.name', c.name, { errKey: 'class.nameErr' }),
      dText('schedule', 'class.schedule', c.schedule, { required: false, max: 120, placeholder: t('class.schedulePh') }),
      dWeekdays(weekdaysOf(c)),
      dTimes(c.start_time, c.end_time),
      dHours('hours', 'class.hours', c.hours, false, 'class.hoursAuto'),
      dCategory(c.category),
      dDate('courseStart', 'class.courseStart', c.course_start, { hint: 'class.courseStartHint' }),
    ] });
    if (v) act(sb.from('classes').update({ name: v.name, schedule: v.schedule, start_time: v.times.start, end_time: v.times.end, hours: v.hours, category: v.category || null, weekdays: v.weekdays, course_start: v.courseStart }).eq('id', c.id), t('class.saved'));
  };
  const del = async () => {
    if (await confirmDialog(t('class.delete'), t('class.deleteQ', { name: c.name }), t('class.delete'))) {
      act(sb.from('classes').delete().eq('id', c.id), t('class.deleted', { name: c.name }));
    }
  };
  const card = h('details', { class: 'class-card fold', open: adminState.openClasses.has(openKey) },
    h('summary', { class: 'cc-head' },
      h('div', { class: 'cc-title' },
        h('h3', { text: c.name }),
        h('p', { class: 'cc-sub' }, icon('calendar'), h('span', { text: dayNames(weekdaysOf(c)) || c.schedule || t('class.noSchedule') })),
        h('p', { class: 'cc-sub' }, icon('clock'), h('span', { text: [classTime(c) || t('class.noTime'), c.hours != null ? t('class.perLesson', { h: fmtHours(c.hours) }) : null].filter(Boolean).join(' · ') })),
        h('p', { class: 'cc-meta', text: t('class.summary', { t: tIds.length, s: studentsIn.length }) })),
      icon('chevron', 'fold-chev')),
    h('div', { class: 'cc-tools', role: 'group', 'aria-label': t('class.tools') },
      sBtn('class.edit', 'btn-ghost', edit, 'edit'), sBtn('class.delete', 'btn-text-danger', del, 'trash')),
    h('p', { class: 'note', text: t('class.typeLabel', { c: classType(c) }) }),
    h('p', { class: 'label', text: t('class.teachers') }),
    h('div', { class: 'chips' },
      tIds.map((id) => db.byId[id]).filter(Boolean).map((p) =>
        chip(displayName(p), () => act(sb.from('class_teachers').delete().eq('class_id', c.id).eq('teacher_id', p.id), t('removed', { name: displayName(p) })))),
      addChip(() => pickDialog('pick.teacher', { name: c.name }, 'pick.teacherLabel',
        teachers.filter((p) => !tIds.includes(p.id)).map((p) => [p.id, personLabel(p)]), 'pick.noTeacher',
        (id) => act(sb.from('class_teachers').insert({ class_id: c.id, teacher_id: id }), t('added'))))),
    h('p', { class: 'label', text: `${t('class.students')} · ${studentsIn.length}` }),
    h('div', { class: 'chips' },
      // Numbered so the class list is easy to count: 1. An, 2. Ben…
      studentsIn.map((s, i) => h('span', { class: 'chip chip-numbered' },
        h('b', { class: 'chip-num', 'aria-hidden': 'true', text: String(i + 1) }), s.full_name,
        h('button', { type: 'button', 'aria-label': t('remove', { name: s.full_name }), title: t('remove', { name: s.full_name }),
          onclick: () => act(sb.from('class_students').delete().eq('class_id', c.id).eq('student_id', s.id), t('removed', { name: s.full_name })) }, icon('x')))),
      addChip(() => pickDialog('pick.student', { name: c.name }, 'pick.studentLabel',
        db.students.filter((s) => !classOfStudent(s.id)).sort(byName).map((s) => [s.id, s.full_name]), 'pick.noStudentFree',
        (id) => addToClass(c.id, db.student[id], c), 'pick.studentHint'))));
  card.addEventListener('toggle', () => { if (card.open) adminState.openClasses.add(openKey); else adminState.openClasses.delete(openKey); });
  return card;
}

// A folded group (a teacher, or a class type). Tap it to see all its classes.
function classGroup(key, head, sub, classes) {
  const g = h('details', { class: 'group-card fold', open: adminState.openGroups.has(key) },
    h('summary', null, head, h('div', { class: 'person-main' }, h('strong', { text: sub.title }), h('span', { text: sub.text })), icon('chevron', 'fold-chev')),
    h('div', { class: 'card-grid group-body' }, classes.map((c) => classCard(c, key))));
  g.addEventListener('toggle', () => { if (g.open) adminState.openGroups.add(key); else adminState.openGroups.delete(key); });
  return g;
}

function adminClasses() {
  if (!db.classes.length) {
    return emptyState('calendar', 'class.empty', 'class.emptyText', sBtn('class.addFirst', 'btn-primary', addClassDialog, 'plus'));
  }
  const view = adminState.classView || 'teacher';
  const all = db.classes.slice().sort(byName);
  const studentCount = (list) => new Set(list.flatMap((c) => studentIdsOf(c))).size;
  let groups;
  if (view === 'teacher') {
    // Each teacher with the classes they teach; classes nobody teaches yet go last.
    const teacherIds = [...new Set(db.classTeachers.map((x) => x.teacher_id))].filter((id) => db.byId[id]);
    people('teacher').forEach((p) => { if (!teacherIds.includes(p.id)) teacherIds.push(p.id); });
    groups = teacherIds.map((id) => db.byId[id]).sort(byName).map((p) => {
      const list = all.filter((c) => teacherIdsOf(c).includes(p.id));
      return classGroup('t:' + p.id, avatar(p.full_name), { title: displayName(p), text: t('class.groupSum', { c: list.length, s: studentCount(list) }) }, list);
    });
    const none = all.filter((c) => !teacherIdsOf(c).length);
    if (none.length) groups.push(classGroup('t:none', h('span', { class: 'mini-avatar group-ico', 'aria-hidden': 'true' }, icon('alert')),
      { title: t('class.noTeacherGroup'), text: t('class.groupSum', { c: none.length, s: studentCount(none) }) }, none));
  } else {
    // Similar classes together, e.g. Flyers 1.0 and Flyers 2.0 under "Flyers"
    const types = {};
    all.forEach((c) => { const k = classType(c); (types[k] = types[k] || []).push(c); });
    groups = Object.keys(types).sort((a, b) => a.localeCompare(b, 'vi')).map((k) => {
      const list = types[k];
      const tCount = new Set(list.flatMap((c) => teacherIdsOf(c))).size;
      return classGroup('k:' + k, h('span', { class: 'mini-avatar group-ico', 'aria-hidden': 'true' }, icon('calendar')),
        { title: k, text: t('class.typeSum', { c: list.length, t: tCount, s: studentCount(list) }) }, list);
    });
  }
  const setView = (v) => { if (v !== view) { adminState.classView = v; drawAdmin(); } };
  const switcher = h('div', { class: 'who-switch view-switch', role: 'radiogroup', 'aria-label': t('class.viewLabel') },
    [['teacher', 'class.viewTeacher', 'user'], ['type', 'class.viewType', 'calendar']].map(([v, key, ic]) =>
      h('button', { type: 'button', role: 'radio', 'aria-checked': String(view === v), onclick: () => setView(v) }, icon(ic), h('span', { text: t(key) }))));
  return h('div', null,
    h('div', { class: 'section-bar' }, h('h2', { text: `${t('tab.classes')} · ${db.classes.length}` }), sBtn('class.add', 'btn-primary', addClassDialog, 'plus')),
    switcher,
    h('div', { class: 'card-list' }, groups));
}
/* Shifts and pay: one folded card per teacher; open it to see the month and close it as paid */
// Keep the red number on the "Shifts & pay" tab in step with months waiting for approval
async function refreshPayBadge() {
  try {
    const rows = await check(sb.from('month_submissions').select('teacher_id').eq('status', 'submitted'));
    db.waitingMonths = rows.length;
    const btn = document.querySelector('.tabs [data-tab="pay"]');
    if (!btn) return;
    let c = btn.querySelector('.count');
    if (!rows.length) { if (c) c.remove(); return; }
    if (!c) { c = h('span', { class: 'count' }); btn.append(c); }
    c.textContent = rows.length;
  } catch (e) { /* the badge is only a hint */ }
}
function parseMoney(v) { const d = String(v || '').replace(/[^\d]/g, ''); return d ? Number(d) : NaN; }

function adminPay() {
  if (!adminState.payMonth) adminState.payMonth = monthOf(todayISO());
  const wrap = h('div', null, h('p', { class: 'note', text: t('loading') }));

  async function load() {
    const month = adminState.payMonth;
    let shifts, payouts, rates, subs;
    try {
      [shifts, payouts, rates, subs] = await Promise.all([
        check(sb.from('shifts').select('id, teacher_id, work_date, class_id, label, hours').gte('work_date', month).lt('work_date', addMonths(month, 1)).order('created_at')),
        check(sb.from('payouts').select(PAYOUT_COLS).eq('month', month)),
        check(sb.from('teacher_rates').select(PAY_COLS)),
        check(sb.from('month_submissions').select('teacher_id, status, note, submitted_at, decided_at').eq('month', month)),
      ]);
    } catch (e) { wrap.replaceChildren(h('p', { class: 'note bad', text: t('err.generic') })); return; }
    draw(month, shifts, payouts, rates, subs);
  }
  const go = (m) => { adminState.payMonth = m; wrap.replaceChildren(h('p', { class: 'note', text: t('loading') })); load(); };
  async function run(promise, msg) {
    try { await check(promise); toast(msg); } catch (e) { toast(t('err.generic'), 'bad'); }
    load();
    refreshPayBadge();
  }

  function draw(month, shifts, payouts, rates, subs) {
    const payOf = Object.fromEntries(rates.map((r) => [r.teacher_id, r]));
    const classHours = Object.fromEntries(db.classes.map((c) => [c.id, c.hours]));
    const paidOf = Object.fromEntries(payouts.map((p) => [p.teacher_id, p]));
    const subOf = Object.fromEntries(subs.map((s) => [s.teacher_id, s]));
    // Everyone who teaches now, plus anyone else who has shifts or a payout this month.
    const ids = new Set(people('teacher').map((p) => p.id));
    shifts.forEach((s) => ids.add(s.teacher_id));
    payouts.forEach((p) => ids.add(p.teacher_id));
    const list = [...ids].map((id) => db.byId[id]).filter(Boolean).sort(byName);

    const rows = list.map((p) => {
      const mine = shifts.filter((s) => s.teacher_id === p.id);
      const payout = paidOf[p.id] || null;
      const sub = subOf[p.id] || null;
      const pay = payOf[p.id] || null;
      const c = computePay(mine, pay, payout, classHours);
      return { p, mine, payout, sub, st: monthStatus(payout, sub), pay, c, n: c.n, amount: c.amount };
    });
    const total = rows.reduce((sum, r) => sum + (r.amount || 0), 0);
    const totalShifts = rows.reduce((sum, r) => sum + r.n, 0);
    const paidN = rows.filter((r) => r.payout).length;
    const waitN = rows.filter((r) => r.st === 'submitted').length;

    // Pay setup: part time (per hour) or full time (fixed salary + extra per shift)
    const setRate = async (p, current) => {
      const cur = current || { pay_type: 'part_time' };
      const typeSel = dSelect('pay_type', 'type.label', [['part_time', t('type.partHint')], ['full_time', t('type.fullHint')]], { value: cur.pay_type });
      const moneyField = (name, labelKey, value, hint) => {
        const f = dText(name, labelKey, value == null ? '' : String(value), { required: false, max: 14, hint: hint || 'pay.rateHint', errKey: 'pay.rateErr' });
        const input = f.node.querySelector('input');
        input.setAttribute('inputmode', 'numeric');
        f.input = input;
        return f;
      };
      const hourly = moneyField('hourly', 'pay.hourly', cur.hourly_rate);
      const base = moneyField('base', 'pay.base', cur.base_salary);
      const extra = moneyField('extra', 'pay.extra', cur.extra_rate == null ? (cur.pay_type === 'full_time' ? '' : '0') : cur.extra_rate, 'pay.extraHint');
      const sel = typeSel.node.querySelector('select');
      const show = () => { const full = sel.value === 'full_time'; hourly.node.hidden = full; base.node.hidden = !full; extra.node.hidden = !full; };
      sel.addEventListener('change', show);
      show();
      const okMoney = (f, allowZero) => { const v = parseMoney(f.input.value); return setErr(f.input, Number.isFinite(v) && (allowZero ? v >= 0 : v > 0) && v <= 1000000000 ? null : 'pay.rateErr'); };
      hourly.validate = () => sel.value !== 'part_time' || okMoney(hourly, false);
      base.validate = () => sel.value !== 'full_time' || okMoney(base, false);
      extra.validate = () => sel.value !== 'full_time' || okMoney(extra, true);
      const v = await openDialog({ title: t('pay.payTitle', { name: displayName(p) }), fields: [typeSel, hourly, base, extra] });
      if (!v) return;
      const num = (x) => { const n = parseMoney(x); return Number.isFinite(n) ? n : null; };
      run(sb.from('teacher_rates').upsert({ teacher_id: p.id, pay_type: v.pay_type, hourly_rate: num(v.hourly), base_salary: num(v.base), extra_rate: num(v.extra), updated_at: new Date().toISOString() }),
        t('pay.paySaved', { name: displayName(p) }));
    };
    const closeMonth = async (r) => {
      if (!r.c.set) { toast(t('pay.needRate'), 'info'); return; }
      if (r.c.type === 'part_time' && r.c.missing) { toast(t('pay.needHours', { k: r.c.missing }), 'info'); return; }
      const ok = await openDialog({ title: t('pay.closeTitle', { m: monthLabel(month), name: displayName(r.p) }),
        text: t('pay.closeQ2', { formula: payFormula(r.c) }), okText: t('pay.closeOk') });
      if (ok) run(sb.from('payouts').insert({ teacher_id: r.p.id, month, pay_type: r.c.type, shifts: r.c.n, hours: r.c.hours, base_salary: r.c.type === 'full_time' ? (r.c.base || 0) : 0,
        rate: r.c.type === 'part_time' ? r.c.hourly : (r.c.extra || 0), amount: r.c.amount, paid_by: me.id }),
        t('pay.closed', { m: monthLabel(month), name: displayName(r.p) }));
    };    const reopen = async (r) => {
      if (await confirmDialog(t('pay.reopenTitle', { m: monthLabel(month), name: displayName(r.p) }), t('pay.reopenQ', { amount: money(r.payout.amount) }), t('pay.reopen'))) {
        run(sb.from('payouts').delete().eq('teacher_id', r.p.id).eq('month', month), t('pay.reopened', { m: monthLabel(month), name: displayName(r.p) }));
      }
    };

    // Approve, or send back with a reason the teacher will see
    const decide = (r, status, note) => sb.from('month_submissions').update({ status, note, decided_at: new Date().toISOString(), decided_by: me.id })
      .eq('teacher_id', r.p.id).eq('month', month);
    const approve = (r) => run(decide(r, 'approved', null), t('pay.approved', { m: monthLabel(month), name: displayName(r.p) }));
    const sendBack = async (r) => {
      const v = await openDialog({ title: t('pay.returnTitle', { m: monthLabel(month), name: displayName(r.p) }), okText: t('pay.return'),
        fields: [dText('note', 'pay.returnLabel', '', { min: 2, max: 300, placeholder: t('pay.returnPh'), errKey: 'pay.returnErr' })] });
      if (v) run(decide(r, 'returned', v.note), t('pay.returned', { m: monthLabel(month), name: displayName(r.p) }));
    };

    function actionsFor(r) {
      switch (r.st) {
        case 'paid': return [
          h('p', { class: 'note ok', text: t('pay.paidNote2', { amount: money(r.c.amount), date: dateOf(r.payout.paid_at), formula: payFormula(r.c) }) }),
          sBtn('pay.reopen', 'btn-text-danger', () => reopen(r))];
        case 'approved': return [h('p', { class: 'note', text: t('pay.approvedNote') }),
          sBtn('pay.return', 'btn-text-danger', () => sendBack(r)), sBtn('pay.close', 'btn-primary', () => closeMonth(r), 'check')];
        case 'submitted': return [h('p', { class: 'note', text: t('pay.waitingNote', { date: dateOf(r.sub.submitted_at) }) }),
          sBtn('pay.return', 'btn-text-danger', () => sendBack(r)), sBtn('pay.approve', 'btn-primary', () => approve(r), 'check')];
        case 'returned': return [h('p', { class: 'note', text: t('pay.returnedNote', { note: r.sub.note || '' }) })];
        default: return [h('p', { class: 'note', text: t('pay.notSent') })];
      }
    }

    const cards = rows.map((r) => {
      const card = h('details', { class: 'pay-card fold', open: adminState.payOpen.has(r.p.id) },
        h('summary', null,
          avatar(r.p.full_name),
          h('div', { class: 'person-main' },
            h('strong', { text: displayName(r.p) }),
            h('span', { text: (r.c.type ? t('type.' + r.c.type) + ' · ' : '') + t('sh.n', { n: r.n }) + ' · ' + (r.amount == null ? t('sh.noRate') : money(r.amount)) })),
          h('span', { class: 'pay-chip st-' + r.st, text: t('st.' + r.st) }),
          icon('chevron', 'fold-chev')),
        monthReport(month, { shifts: r.mine, payout: r.payout, pay: r.pay, sub: r.sub, classHours }, null, () => setRate(r.p, r.pay), r.p),
        h('div', { class: 'pay-actions' }, actionsFor(r)));
      card.addEventListener('toggle', () => { if (card.open) adminState.payOpen.add(r.p.id); else adminState.payOpen.delete(r.p.id); });
      return card;
    });

    wrap.replaceChildren(
      h('section', { class: 'card pay-head' },
        monthNav(month, go),
        h('div', { class: 'pay-total' },
          h('span', { text: t('pay.allTotal', { m: monthLabel(month) }) }),
          h('strong', { text: money(total) }),
          h('span', { class: 'note', text: t('pay.allSub2', { t: rows.length, n: totalShifts, w: waitN, p: paidN }) }))),
      rows.length ? h('div', { class: 'card-list' }, cards) : emptyState('user', 'pay.noneTitle', 'pay.noneText'));
  }

  load();
  return wrap;
}

/* Students */
async function addStudentDialog() {
  const v = await openDialog({ title: t('student.add'), okText: t('student.add'), fields: [
    dText('name', 'student.name', '', { min: 2 }),
    dSelect('classId', 'student.class', db.classes.slice().sort(byName).map((c) => [c.id, c.name]), { required: false }),
  ] });
  if (!v) return;
  try {
    const s = await check(sb.from('students').insert({ full_name: v.name }).select('id').single());
    if (v.classId) await check(sb.from('class_students').insert({ class_id: v.classId, student_id: s.id }));
    toast(t('student.added', { name: v.name }));
  } catch (err) { toast(t('err.generic'), 'bad'); }
  await refreshAdmin();
}

function adminStudents() {
  if (!db.students.length) {
    return emptyState('users', 'student.empty', 'student.emptyText', sBtn('student.addFirst', 'btn-primary', addStudentDialog, 'plus'));
  }
  const parents = people('parent');
  const all = db.students.slice().sort(byName);
  // n: the student's number in the list shown (1, 2, 3…), so long lists are easy to count and refer to
  const card = (s, n) => {
    const links = db.studentParents.filter((x) => x.student_id === s.id)
      .sort((a, b) => { const r = (x) => { const i = RELATIONS.indexOf(x.relation); return i < 0 ? 99 : i; }; return r(a) - r(b); });
    const pIds = links.map((x) => x.parent_id);
    const cNames = db.classStudents.filter((x) => x.student_id === s.id).map((x) => db.class[x.class_id]).filter(Boolean).map((c) => c.name);
    const edit = async () => {
      const v = await openDialog({ title: t('student.editTitle'), fields: [dText('name', 'student.name', s.full_name, { min: 2 }),
        dText('nick', 'reg.nickLabel', s.nickname || '', { required: false, max: 40, placeholder: 'Andy' })] });
      if (v) act(sb.from('students').update({ full_name: v.name, nickname: v.nick || null }).eq('id', s.id), t('student.renamed'));
    };
    const del = async () => {
      if (await confirmDialog(t('student.delete'), t('student.deleteQ', { name: s.full_name }), t('student.delete'))) {
        act(sb.from('students').delete().eq('id', s.id), t('student.deleted', { name: s.full_name }));
      }
    };
    return h('article', { class: 'student-card' },
      h('header', { class: 'cc-head' },
        h('div', { class: 'person' }, n ? h('span', { class: 'row-num', 'aria-label': t('student.no', { n }) , text: String(n) }) : null, avatar(s.full_name),
          h('div', { class: 'person-main' }, h('strong', { text: s.full_name }), s.nickname ? h('span', { class: 'nick', text: s.nickname }) : null)),
        h('div', { class: 'cc-tools' }, iconBtn('edit', t('student.edit'), edit), iconBtn('trash', t('student.delete'), del, true))),
      // The student's class, with a button to take them out of it (needed before moving to another class)
      (() => {
        const cls = classOfStudent(s.id);
        const remove = async () => {
          if (!(await confirmDialog(t('stu.removeTitle', { name: s.full_name, cls: cls.name }), t('stu.removeQ'), t('stu.remove')))) return;
          act(sb.from('class_students').delete().eq('class_id', cls.id).eq('student_id', s.id), t('stu.removed', { name: s.full_name, cls: cls.name }));
        };
        const assign = async () => {
          const opts = db.classes.slice().sort(byName).map((c) => [c.id, c.name]);
          const v = await openDialog({ title: t('stu.assignTitle', { name: s.full_name }), okText: t('stu.assign'), fields: [dSelect('id', 'student.class', opts)] });
          if (v) addToClass(v.id, s, db.class[v.id]);
        };
        return h('div', { class: 'stu-class' + (cls ? '' : ' is-none') },
          h('span', { class: 'stu-class-name' }, icon('calendar'), h('span', { text: cls ? t('stu.inClass', { name: cls.name }) : t('stu.noClass') })),
          cls ? sBtn('stu.remove', 'btn-text-danger', remove, 'x') : sBtn('stu.assign', 'btn-ghost', assign, 'plus'));
      })(),
      h('p', { class: 'label', text: t('student.parents') }),
      h('div', { class: 'chips' },
        links.map((l) => {
          const p = db.byId[l.parent_id];
          if (!p) return null;
          const changeRel = async () => {
            const v = await relationDialog(s, p, l.relation);
            if (v && v.relation !== l.relation) act(sb.from('student_parents').update({ relation: v.relation }).eq('student_id', s.id).eq('parent_id', p.id), t('rel.saved'));
          };
          return h('span', { class: 'chip chip-parent' },
            h('button', { type: 'button', class: 'chip-main', title: t('rel.change', { name: displayName(p) }), 'aria-label': t('rel.change', { name: displayName(p) }), onclick: changeRel },
              h('span', { class: 'rel-tag' + (l.relation ? '' : ' rel-unknown'), text: l.relation ? t('rel.' + l.relation) : t('rel.unknown') }),
              h('span', { text: personLabel(p) })),
            h('button', { type: 'button', class: 'chip-x', 'aria-label': t('remove', { name: displayName(p) }), title: t('remove', { name: displayName(p) }),
              onclick: () => act(sb.from('student_parents').delete().eq('student_id', s.id).eq('parent_id', p.id), t('removed', { name: displayName(p) })) }, icon('x')));
        }),
        addChip(async () => {
          const options = parents.filter((p) => !pIds.includes(p.id)).map((p) => [p.id, personLabel(p)]);
          if (!options.length) { toast(t('pick.noParent'), 'info'); return; }
          const v = await openDialog({ title: t('pick.parent', { name: s.full_name }), okText: t('add'), fields: [
            dSelect('id', 'pick.parentLabel', options),
            dSelect('relation', 'rel.label', RELATIONS.map((k) => [k, t('rel.' + k)]), { errKey: 'rel.err' }),
          ] });
          if (v) act(sb.from('student_parents').insert({ student_id: s.id, parent_id: v.id, relation: v.relation }), t('added'));
        })));
  };

  // Without a search: one folded group per class (a student in two classes is in both).
  // With a search: every matching student from all classes, in one list.
  const search = h('input', { type: 'search', class: 'search-input', placeholder: t('student.search'), 'aria-label': t('student.search'), value: adminState.q || '' });
  const results = h('div', { 'aria-live': 'polite' });
  const parentNames = (s) => db.studentParents.filter((x) => x.student_id === s.id).map((x) => db.byId[x.parent_id]).filter(Boolean).map((p) => displayName(p)).join(' ');
  const draw = () => {
    adminState.q = search.value;
    const q = fold(search.value.trim());
    results.className = q ? '' : 'card-list';
    if (q) {
      const shown = all.filter((s) => fold(s.full_name).includes(q) || fold(parentNames(s)).includes(q));
      results.replaceChildren(
        h('p', { class: 'note search-count', text: t('student.found', { n: shown.length }) }),
        shown.length ? h('div', { class: 'card-grid' }, shown.map((st, i) => card(st, i + 1))) : h('p', { class: 'note', text: t('student.noResults', { q: search.value.trim() }) }));
      return;
    }
    const groups = db.classes.slice().sort(byName).map((c) => [c.id, c.name,
      db.classStudents.filter((x) => x.class_id === c.id).map((x) => db.student[x.student_id]).filter(Boolean).sort(byName)]);
    const inAClass = new Set(db.classStudents.map((x) => x.student_id));
    const none = all.filter((s) => !inAClass.has(s.id));
    if (none.length) groups.push(['none', t('student.noClassGroup'), none]);
    results.replaceChildren(...groups.map(([id, name, list]) => {
      const key = 's:' + id;
      const g = h('details', { class: 'group-card fold', open: adminState.openGroups.has(key) },
        h('summary', null,
          h('span', { class: 'mini-avatar group-ico', 'aria-hidden': 'true' }, icon(id === 'none' ? 'alert' : 'users')),
          h('div', { class: 'person-main' }, h('strong', { text: name }), h('span', { text: t('student.groupSum', { n: list.length }) })),
          icon('chevron', 'fold-chev')),
        list.length ? h('div', { class: 'card-grid group-body' }, list.map((st, i) => card(st, i + 1))) : h('p', { class: 'note', text: t('att.noStudents') }));
      g.addEventListener('toggle', () => { if (g.open) adminState.openGroups.add(key); else adminState.openGroups.delete(key); });
      return g;
    }));
  };
  search.addEventListener('input', draw);
  draw();
  return h('div', null,
    h('div', { class: 'section-bar' }, h('h2', { text: `${t('tab.students')} · ${all.length}` }), sBtn('student.add', 'btn-primary', addStudentDialog, 'plus')),
    h('div', { class: 'student-search' },
      h('div', { class: 'input-wrap has-icon search-wrap' }, icon('search', 'input-icon'), search),
      h('p', { class: 'note', text: t('student.searchHint') })),
    results);
}
/* Accounts */
async function callAdminFn(payload) {
  const { data: { session } } = await sb.auth.getSession();
  const res = await fetch(SUPABASE_URL + '/functions/v1/admin-users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: SUPABASE_KEY, Authorization: 'Bearer ' + (session ? session.access_token : '') },
    body: JSON.stringify(payload),
  });
  if (!res.ok) { const b = await res.json().catch(() => ({})); const err = new Error('admin-users ' + res.status); err.code = b.error; throw err; }
}

function adminAccounts() {
  const groups = ['admin', 'teacher', 'parent', 'rejected'].map((role) => [role, people(role)]).filter(([, list]) => list.length);
  if (!groups.length) return emptyState('user', 'acc.none', null);
  const lastAdminMsg = (e) => /last admin/i.test((e && (e.message || e.details || e.hint)) || '') ? t('acc.lastAdmin') : t('err.generic');

  // Change anyone's role, including making them an admin (with a warning) or removing admin rights.
  async function changeRole(p) {
    const isMe = p.id === me.id;
    const roles = ['parent', 'teacher', 'admin', 'rejected'].map((r) => [r, t('role.' + r)]);
    const v = await openDialog({ title: t('acc.roleTitle', { name: displayName(p) }), fields: [dSelect('role', 'acc.roleLabel', roles, { value: p.role })] });
    if (!v || v.role === p.role) return;
    if (v.role === 'admin' && !(await confirmDialog(t('acc.makeAdminTitle', { name: displayName(p) }), t('acc.adminWarn'), t('acc.makeAdminOk')))) return;
    if (isMe && !(await confirmDialog(t('acc.selfDemoteTitle'), t('acc.selfDemoteQ'), t('acc.selfDemoteOk')))) return;
    try {
      await check(sb.from('profiles').update({ role: v.role }).eq('id', p.id));
      toast(t('acc.roleChanged', { name: displayName(p) }));
    } catch (e) { toast(lastAdminMsg(e), 'bad'); return refreshAdmin(); }
    if (isMe) { adminState.tab = null; return routeForUser(me.id); }
    refreshAdmin();
  }

  // Staff username: they then log in under Staff with it instead of their phone number
  async function setUsername(p) {
    const f = dText('username', 'username', p.username || '', { min: 3, max: 30, errKey: 'err.username', placeholder: 'lan.nguyen', hint: 'username.hint' });
    const input = f.node.querySelector('input');
    input.setAttribute('autocapitalize', 'none'); input.setAttribute('autocorrect', 'off'); input.setAttribute('spellcheck', 'false');
    f.validate = () => setErr(input, USERNAME_RE.test(input.value.trim().toLowerCase()) ? null : 'err.username');
    const v = await openDialog({ title: t('acc.usernameTitle', { name: displayName(p) }), text: t('acc.usernameHint'), fields: [f] });
    if (!v) return;
    const u = v.username.toLowerCase();
    if (u === p.username) return;
    try { await callAdminFn({ action: 'set_username', user_id: p.id, username: u }); toast(t('acc.usernameSaved', { u, name: displayName(p) })); }
    catch (e) { toast(t(e.code === 'username_taken' ? 'err.usernameTaken' : e.code === 'username' ? 'err.username' : 'err.generic'), 'bad'); }
    await refreshAdmin();
  }

  const row = (p) => {
    const isMe = p.id === me.id;
    const reset = async () => {
      const v = await openDialog({ title: t('acc.resetTitle', { name: displayName(p) }), fields: [dPassword('pw', 'acc.newPw')] });
      if (!v) return;
      try { await callAdminFn({ action: 'reset_password', user_id: p.id, password: v.pw }); toast(t('acc.resetDone', { name: displayName(p) })); }
      catch (e) { toast(t('err.generic'), 'bad'); }
    };
    const del = async () => {
      if (!(await confirmDialog(t('acc.delete'), t('acc.deleteQ', { name: displayName(p) }), t('acc.delete')))) return;
      try { await callAdminFn({ action: 'delete_user', user_id: p.id }); toast(t('acc.deleted', { name: displayName(p) })); }
      catch (e) { toast(p.role === 'admin' && people('admin').length <= 1 ? t('acc.lastAdmin') : t('err.generic'), 'bad'); }
      await refreshAdmin();
    };
    return h('article', { class: 'person-card' },
      h('div', { class: 'person' }, avatar(p.full_name),
        h('div', { class: 'person-main' },
          h('strong', null, displayName(p), isMe ? h('span', { class: 'you', text: ' ' + t('acc.you') }) : null),
          h('span', { text: [p.username ? '@' + p.username : null, fmtPhone(p.phone)].filter(Boolean).join(' · ') })),
        iconBtn('edit', t('acc.rename'), () => renameAccount(p))),
      h('div', { class: 'person-actions' },
        sBtn('acc.role', 'btn-ghost', () => changeRole(p), 'swap'),
        p.role === 'teacher' || p.role === 'admin' ? sBtn('acc.username', 'btn-ghost', () => setUsername(p), 'user') : null,
        sBtn('acc.reset', 'btn-ghost', reset, 'key'),
        isMe ? null : sBtn('acc.delete', 'btn-text-danger', del, 'trash')));
  };
  return h('div', null, groups.map(([role, list]) => h('section', { class: 'acc-group' },
    h('h2', { class: 'group-title', text: `${t('role.' + role)} · ${list.length}` }),
    h('div', { class: 'card-list' }, list.map(row)))));
}

start();
