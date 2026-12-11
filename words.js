/* The word farm's word list, by Cambridge level and topic.
   Each word: ['English', 'nghĩa tiếng Việt', 'English example sentence.', 'part of speech', 'Câu ví dụ tiếng Việt.']
   Part of speech: n (danh từ), v (động từ), adj (tính từ), adv (trạng từ), phr (cụm từ), prep, pron, det, conj, int.
   To add your own words, copy a line into a topic (or add a new { level, topic, words } group). Levels:
   little → Little Farm (Pre-A1, picture words for kids 3–6, see below) · starters, movers, flyers, ket → Khu 1 (A1–A2), pet → Khu 2 (B1), b2 → Khu 3 (B2), c1 → Khu 4, c2 → Khu 5.
   New words are read by the device voice; the 480 words here also have a recorded voice (audio/words). */
window.POLLAN_WORDS = [
  /* ---------- LITTLE FARM (Pre-A1, for kids 3–6): the 6th item is the picture ----------
     A picture is an emoji ('🐱'), a colour ('#E53935'), a count ('3*🍎') or a shape ('shape:circle', square, rectangle, triangle, star, heart).
     Kids hear the word and tap the right picture: no reading or typing. */
  { level: 'little', topic: ['Colours', 'Màu sắc'], words: [
    ['red', 'màu đỏ', '', 'adj', '', '#E53935'], ['blue', 'màu xanh dương', '', 'adj', '', '#1E88E5'], ['yellow', 'màu vàng', '', 'adj', '', '#FDD835'],
    ['green', 'màu xanh lá', '', 'adj', '', '#43A047'], ['orange', 'màu cam', '', 'adj', '', '#FB8C00'], ['pink', 'màu hồng', '', 'adj', '', '#F48FB1'],
    ['purple', 'màu tím', '', 'adj', '', '#8E24AA'], ['black', 'màu đen', '', 'adj', '', '#212121'], ['white', 'màu trắng', '', 'adj', '', '#FFFFFF'],
    ['brown', 'màu nâu', '', 'adj', '', '#795548']
  ] },
  { level: 'little', topic: ['Numbers 1–10', 'Số đếm 1–10'], words: [
    ['one', 'số một', '', 'n', '', '1*🍎'], ['two', 'số hai', '', 'n', '', '2*🍎'], ['three', 'số ba', '', 'n', '', '3*🍎'], ['four', 'số bốn', '', 'n', '', '4*🍎'],
    ['five', 'số năm', '', 'n', '', '5*🍎'], ['six', 'số sáu', '', 'n', '', '6*🍎'], ['seven', 'số bảy', '', 'n', '', '7*🍎'], ['eight', 'số tám', '', 'n', '', '8*🍎'],
    ['nine', 'số chín', '', 'n', '', '9*🍎'], ['ten', 'số mười', '', 'n', '', '10*🍎']
  ] },
  { level: 'little', topic: ['Shapes', 'Hình dạng'], words: [
    ['circle', 'hình tròn', '', 'n', '', 'shape:circle'], ['square', 'hình vuông', '', 'n', '', 'shape:square'], ['triangle', 'hình tam giác', '', 'n', '', 'shape:triangle'],
    ['rectangle', 'hình chữ nhật', '', 'n', '', 'shape:rectangle'], ['star', 'ngôi sao', '', 'n', '', 'shape:star'], ['heart', 'trái tim', '', 'n', '', 'shape:heart']
  ] },
  { level: 'little', topic: ['Animals', 'Con vật'], words: [
    ['cat', 'con mèo', '', 'n', '', '🐱'], ['dog', 'con chó', '', 'n', '', '🐶'], ['bird', 'con chim', '', 'n', '', '🐦'], ['fish', 'con cá', '', 'n', '', '🐟'],
    ['duck', 'con vịt', '', 'n', '', '🦆'], ['cow', 'con bò', '', 'n', '', '🐄'], ['pig', 'con heo', '', 'n', '', '🐷'], ['horse', 'con ngựa', '', 'n', '', '🐴'],
    ['rabbit', 'con thỏ', '', 'n', '', '🐰'], ['frog', 'con ếch', '', 'n', '', '🐸'], ['chicken', 'con gà', '', 'n', '', '🐔'], ['sheep', 'con cừu', '', 'n', '', '🐑']
  ] },
  { level: 'little', topic: ['My family', 'Gia đình'], words: [
    ['mum', 'mẹ', '', 'n', '', '👩'], ['dad', 'bố', '', 'n', '', '👨'], ['baby', 'em bé', '', 'n', '', '👶'], ['grandma', 'bà', '', 'n', '', '👵'],
    ['grandpa', 'ông', '', 'n', '', '👴'], ['brother', 'anh / em trai', '', 'n', '', '👦'], ['sister', 'chị / em gái', '', 'n', '', '👧']
  ] },
  { level: 'little', topic: ['My body', 'Cơ thể'], words: [
    ['eye', 'mắt', '', 'n', '', '👁️'], ['ear', 'tai', '', 'n', '', '👂'], ['nose', 'mũi', '', 'n', '', '👃'], ['mouth', 'miệng', '', 'n', '', '👄'],
    ['hand', 'bàn tay', '', 'n', '', '✋'], ['foot', 'bàn chân', '', 'n', '', '🦶'], ['leg', 'chân', '', 'n', '', '🦵'], ['tooth', 'răng', '', 'n', '', '🦷']
  ] },
  { level: 'little', topic: ['Food', 'Đồ ăn'], words: [
    ['apple', 'quả táo', '', 'n', '', '🍎'], ['banana', 'quả chuối', '', 'n', '', '🍌'], ['grapes', 'quả nho', '', 'n', '', '🍇'], ['milk', 'sữa', '', 'n', '', '🥛'],
    ['water', 'nước', '', 'n', '', '💧'], ['bread', 'bánh mì', '', 'n', '', '🍞'], ['cake', 'bánh kem', '', 'n', '', '🎂'], ['egg', 'quả trứng', '', 'n', '', '🥚'],
    ['ice cream', 'kem', '', 'n', '', '🍦'], ['rice', 'cơm', '', 'n', '', '🍚'], ['cheese', 'phô mai', '', 'n', '', '🧀'], ['carrot', 'cà rốt', '', 'n', '', '🥕']
  ] },
  { level: 'little', topic: ['Toys', 'Đồ chơi'], words: [
    ['ball', 'quả bóng', '', 'n', '', '⚽'], ['teddy bear', 'gấu bông', '', 'n', '', '🧸'], ['car', 'xe ô tô', '', 'n', '', '🚗'], ['train', 'tàu hỏa', '', 'n', '', '🚂'],
    ['balloon', 'bóng bay', '', 'n', '', '🎈'], ['robot', 'người máy', '', 'n', '', '🤖'], ['drum', 'cái trống', '', 'n', '', '🥁'], ['boat', 'con thuyền', '', 'n', '', '⛵']
  ] },
  { level: 'little', topic: ['Clothes', 'Quần áo'], words: [
    ['hat', 'cái mũ', '', 'n', '', '🧢'], ['shoes', 'đôi giày', '', 'n', '', '👟'], ['T-shirt', 'áo phông', '', 'n', '', '👕'], ['dress', 'váy đầm', '', 'n', '', '👗'],
    ['socks', 'đôi tất', '', 'n', '', '🧦'], ['coat', 'áo khoác', '', 'n', '', '🧥']
  ] },
  { level: 'little', topic: ['Weather and nature', 'Thời tiết và thiên nhiên'], words: [
    ['sun', 'mặt trời', '', 'n', '', '☀️'], ['rain', 'mưa', '', 'n', '', '🌧️'], ['cloud', 'đám mây', '', 'n', '', '☁️'], ['snow', 'tuyết', '', 'n', '', '❄️'],
    ['moon', 'mặt trăng', '', 'n', '', '🌙'], ['tree', 'cái cây', '', 'n', '', '🌳'], ['flower', 'bông hoa', '', 'n', '', '🌸']
  ] },
  { level: 'little', topic: ['Feelings', 'Cảm xúc'], words: [
    ['happy', 'vui', '', 'adj', '', '😀'], ['sad', 'buồn', '', 'adj', '', '😢'], ['angry', 'tức giận', '', 'adj', '', '😠'], ['sleepy', 'buồn ngủ', '', 'adj', '', '😴']
  ] },
  /* ---------- STARTERS ---------- */
  { level: 'starters', topic: ['Colours', 'Màu sắc'], words: [
    ['red', 'màu đỏ', 'My ball is red.', 'adj', 'Quả bóng của em màu đỏ.'],
    ['blue', 'màu xanh dương', 'The sky is blue.', 'adj', 'Bầu trời màu xanh dương.'],
    ['green', 'màu xanh lá', 'The grass is green.', 'adj', 'Cỏ màu xanh lá.'],
    ['yellow', 'màu vàng', 'The sun is yellow.', 'adj', 'Mặt trời màu vàng.'],
    ['pink', 'màu hồng', 'She has a pink bag.', 'adj', 'Bạn ấy có một chiếc túi màu hồng.'],
    ['orange', 'màu cam', 'I have an orange T-shirt.', 'adj', 'Em có một chiếc áo phông màu cam.'],
    ['purple', 'màu tím', 'I have a purple pencil.', 'adj', 'Em có một cây bút chì màu tím.'],
    ['black', 'màu đen', 'The cat is black.', 'adj', 'Con mèo màu đen.'],
    ['white', 'màu trắng', 'The milk in my cup is white.', 'adj', 'Sữa trong cốc của em màu trắng.'],
    ['brown', 'màu nâu', 'The dog is brown.', 'adj', 'Con chó màu nâu.']
  ] },
  { level: 'starters', topic: ['Animals', 'Động vật'], words: [
    ['cat', 'con mèo', 'The cat is on the bed.', 'n', 'Con mèo ở trên giường.'],
    ['dog', 'con chó', 'My dog can run fast.', 'n', 'Con chó của em chạy rất nhanh.'],
    ['fish', 'con cá', 'The fish is in the water.', 'n', 'Con cá ở dưới nước.'],
    ['bird', 'con chim', 'The bird can fly.', 'n', 'Con chim biết bay.'],
    ['horse', 'con ngựa', 'I can ride a horse.', 'n', 'Em biết cưỡi ngựa.'],
    ['cow', 'con bò', 'The cow is eating grass.', 'n', 'Con bò đang ăn cỏ.'],
    ['duck', 'con vịt', 'The duck can swim.', 'n', 'Con vịt biết bơi.'],
    ['frog', 'con ếch', 'The frog is green.', 'n', 'Con ếch màu xanh lá.'],
    ['monkey', 'con khỉ', 'The monkey likes bananas.', 'n', 'Con khỉ thích ăn chuối.'],
    ['elephant', 'con voi', 'The elephant is very big.', 'n', 'Con voi rất to.']
  ] },
  { level: 'starters', topic: ['Family', 'Gia đình'], words: [
    ['mum', 'mẹ', 'My mum is a teacher.', 'n', 'Mẹ em là cô giáo.'],
    ['dad', 'bố', 'My dad is tall.', 'n', 'Bố em rất cao.'],
    ['brother', 'anh trai, em trai', 'I have one brother.', 'n', 'Em có một anh trai.'],
    ['sister', 'chị gái, em gái', 'My sister is six.', 'n', 'Chị gái em sáu tuổi.'],
    ['baby', 'em bé', 'The baby is sleeping.', 'n', 'Em bé đang ngủ.'],
    ['grandma', 'bà', 'My grandma makes cakes.', 'n', 'Bà em làm bánh.'],
    ['grandpa', 'ông', 'My grandpa reads books.', 'n', 'Ông em đọc sách.'],
    ['family', 'gia đình', 'I love my family.', 'n', 'Em yêu gia đình của em.'],
    ['boy', 'cậu bé', 'The boy is happy.', 'n', 'Cậu bé rất vui.'],
    ['girl', 'cô bé', 'The girl has long hair.', 'n', 'Cô bé có mái tóc dài.']
  ] },
  { level: 'starters', topic: ['My body', 'Cơ thể'], words: [
    ['head', 'đầu', 'Touch your head with your hand.', 'n', 'Hãy lấy tay chạm vào đầu nhé.'],
    ['eye', 'mắt', 'Please close one eye now.', 'n', 'Bây giờ hãy nhắm một mắt lại nào.'],
    ['ear', 'tai', 'Point to your ear.', 'n', 'Hãy chỉ vào tai của bạn.'],
    ['nose', 'mũi', 'The clown has a red nose.', 'n', 'Chú hề có cái mũi màu đỏ.'],
    ['mouth', 'miệng', 'Open your mouth, please.', 'n', 'Hãy há miệng ra nào.'],
    ['hand', 'bàn tay', 'Put up your hand.', 'n', 'Hãy giơ tay lên.'],
    ['arm', 'cánh tay', 'Raise your arm, please.', 'n', 'Hãy giơ cánh tay lên nào.'],
    ['leg', 'chân', 'Stand on one leg.', 'n', 'Hãy đứng bằng một chân.'],
    ['foot', 'bàn chân', 'Kick the ball with your foot.', 'n', 'Hãy đá quả bóng bằng bàn chân.'],
    ['hair', 'tóc', 'Her hair is black.', 'n', 'Tóc của cô ấy màu đen.']
  ] },
  { level: 'starters', topic: ['Food', 'Đồ ăn'], words: [
    ['apple', 'quả táo', 'I eat an apple every day.', 'n', 'Ngày nào em cũng ăn một quả táo.'],
    ['banana', 'quả chuối', 'This banana is yellow.', 'n', 'Quả chuối này màu vàng.'],
    ['bread', 'bánh mì', 'I have bread for breakfast.', 'n', 'Em ăn bánh mì vào bữa sáng.'],
    ['rice', 'cơm', 'We eat rice for dinner.', 'n', 'Chúng em ăn cơm vào bữa tối.'],
    ['egg', 'quả trứng', 'I want an egg, please.', 'n', 'Cho em xin một quả trứng ạ.'],
    ['milk', 'sữa', 'I drink milk every morning.', 'n', 'Sáng nào em cũng uống sữa.'],
    ['water', 'nước', 'Can I have some water?', 'n', 'Cho em xin một ít nước được không ạ?'],
    ['cake', 'bánh ngọt', 'This cake is very nice.', 'n', 'Cái bánh ngọt này rất ngon.'],
    ['ice cream', 'kem', 'I love chocolate ice cream.', 'n', 'Em rất thích kem sô-cô-la.'],
    ['carrot', 'củ cà rốt', 'The rabbit eats a carrot.', 'n', 'Con thỏ ăn một củ cà rốt.']
  ] },
  { level: 'starters', topic: ['School and toys', 'Trường học và đồ chơi'], words: [
    ['book', 'quyển sách', 'Open your book, please.', 'n', 'Hãy mở sách ra nào.'],
    ['pen', 'bút mực', 'I write with a pen.', 'n', 'Em viết bằng bút mực.'],
    ['pencil', 'bút chì', 'Can I have a pencil?', 'n', 'Cho em mượn một cái bút chì được không ạ?'],
    ['ruler', 'thước kẻ', 'My ruler is long.', 'n', 'Thước kẻ của em dài.'],
    ['bag', 'cái cặp', 'My bag is on the chair.', 'n', 'Cái cặp của em ở trên ghế.'],
    ['eraser', 'cục tẩy', 'This is my eraser.', 'n', 'Đây là cục tẩy của em.'],
    ['ball', 'quả bóng', "Let's play with the ball.", 'n', 'Chúng mình cùng chơi bóng nào.'],
    ['doll', 'búp bê', 'She has a pretty doll.', 'n', 'Bạn ấy có một con búp bê rất xinh.'],
    ['kite', 'con diều', 'My kite is in the sky.', 'n', 'Con diều của em đang bay trên trời.'],
    ['robot', 'người máy', 'My robot can walk.', 'n', 'Người máy của em biết đi.']
  ] },

  /* ---------- MOVERS ---------- */
  { level: 'movers', topic: ['My home', 'Nhà của em'], words: [
    ['house', 'ngôi nhà', 'Our house has a red door.', 'n', 'Ngôi nhà của chúng em có cánh cửa màu đỏ.'],
    ['bedroom', 'phòng ngủ', 'My bedroom is small.', 'n', 'Phòng ngủ của em nhỏ.'],
    ['kitchen', 'nhà bếp', 'Mum is cooking in the kitchen.', 'n', 'Mẹ đang nấu ăn trong nhà bếp.'],
    ['bathroom', 'phòng tắm', 'The bathroom is upstairs.', 'n', 'Phòng tắm ở trên tầng.'],
    ['garden', 'khu vườn', 'There are flowers in the garden.', 'n', 'Trong khu vườn có nhiều hoa.'],
    ['bed', 'cái giường', 'I go to bed at nine.', 'n', 'Em đi ngủ lúc chín giờ.'],
    ['sofa', 'ghế sofa', 'Dad is sitting on the sofa.', 'n', 'Bố đang ngồi trên ghế sofa.'],
    ['table', 'cái bàn', 'Put the cups on the table.', 'n', 'Hãy đặt mấy cái cốc lên bàn.'],
    ['window', 'cửa sổ', 'Please open the window.', 'n', 'Làm ơn mở cửa sổ ra.'],
    ['door', 'cửa ra vào', 'Close the door, please.', 'n', 'Làm ơn đóng cửa lại nhé.']
  ] },
  { level: 'movers', topic: ['Clothes', 'Quần áo'], words: [
    ['T-shirt', 'áo phông', 'He is wearing a white T-shirt.', 'n', 'Cậu ấy đang mặc một chiếc áo phông trắng.'],
    ['dress', 'váy đầm', 'Her dress is very pretty.', 'n', 'Chiếc váy đầm của cô ấy rất đẹp.'],
    ['skirt', 'chân váy', 'She has a long skirt.', 'n', 'Bạn ấy có một chiếc chân váy dài.'],
    ['trousers', 'quần dài', 'These trousers are too big.', 'n', 'Chiếc quần dài này rộng quá.'],
    ['shoes', 'đôi giày', 'Put on your shoes.', 'n', 'Hãy đi giày vào nhé.'],
    ['socks', 'đôi tất', 'My socks are blue.', 'n', 'Đôi tất của em màu xanh dương.'],
    ['hat', 'cái mũ', 'Wear a hat in the sun.', 'n', 'Hãy đội mũ khi đi nắng nhé.'],
    ['jacket', 'áo khoác', 'Take your jacket with you.', 'n', 'Nhớ mang theo áo khoác nhé.'],
    ['scarf', 'khăn quàng cổ', 'This scarf is warm.', 'n', 'Chiếc khăn quàng cổ này ấm lắm.'],
    ['glasses', 'kính mắt', 'Grandpa wears glasses to read.', 'n', 'Ông đeo kính để đọc sách.']
  ] },
  { level: 'movers', topic: ['Weather', 'Thời tiết'], words: [
    ['weather', 'thời tiết', "What's the weather like today?", 'n', 'Hôm nay thời tiết thế nào?'],
    ['sunny', 'có nắng', 'It is sunny today.', 'adj', 'Hôm nay trời có nắng.'],
    ['rainy', 'có mưa', 'It is a rainy day.', 'adj', 'Hôm nay là một ngày có mưa.'],
    ['windy', 'có gió', 'It is very windy outside.', 'adj', 'Ngoài trời đang có gió rất to.'],
    ['cloudy', 'nhiều mây', 'The sky is cloudy.', 'adj', 'Bầu trời nhiều mây.'],
    ['hot', 'nóng', 'It is very hot in summer.', 'adj', 'Mùa hè trời rất nóng.'],
    ['cold', 'lạnh', 'The water is very cold.', 'adj', 'Nước rất lạnh.'],
    ['snow', 'tuyết', 'Children play in the snow.', 'n', 'Trẻ em chơi đùa trên tuyết.'],
    ['rainbow', 'cầu vồng', 'I can see a rainbow.', 'n', 'Em nhìn thấy cầu vồng.'],
    ['umbrella', 'cái ô', 'Take an umbrella with you.', 'n', 'Nhớ mang theo một cái ô nhé.']
  ] },
  { level: 'movers', topic: ['Places in town', 'Địa điểm trong phố'], words: [
    ['park', 'công viên', 'We play football in the park.', 'n', 'Chúng em chơi bóng đá ở công viên.'],
    ['shop', 'cửa hàng', 'The shop opens at eight.', 'n', 'Cửa hàng mở cửa lúc tám giờ.'],
    ['market', 'chợ', 'Grandma buys fish at the market.', 'n', 'Bà mua cá ở chợ.'],
    ['hospital', 'bệnh viện', 'The doctor works at the hospital.', 'n', 'Bác sĩ làm việc ở bệnh viện.'],
    ['library', 'thư viện', 'I read books in the library.', 'n', 'Em đọc sách ở thư viện.'],
    ['cinema', 'rạp chiếu phim', "Let's watch a film at the cinema.", 'n', 'Mình cùng đi xem phim ở rạp chiếu phim nhé.'],
    ['zoo', 'sở thú', 'We saw lions at the zoo.', 'n', 'Chúng em đã thấy sư tử ở sở thú.'],
    ['street', 'đường phố', 'This street is very busy.', 'n', 'Đường phố này rất đông đúc.'],
    ['bus stop', 'trạm xe buýt', 'Wait for me at the bus stop.', 'n', 'Hãy đợi mình ở trạm xe buýt nhé.'],
    ['swimming pool', 'bể bơi', 'The swimming pool is near my house.', 'n', 'Bể bơi ở gần nhà em.']
  ] },
  { level: 'movers', topic: ['Health', 'Sức khỏe'], words: [
    ['ill', 'bị ốm', 'My brother is ill today.', 'adj', 'Hôm nay anh trai em bị ốm.'],
    ['headache', 'đau đầu', 'I have a headache.', 'n', 'Em bị đau đầu.'],
    ['toothache', 'đau răng', 'She has a bad toothache.', 'n', 'Bạn ấy bị đau răng rất nặng.'],
    ['stomach-ache', 'đau bụng', 'I have a stomach-ache after lunch.', 'n', 'Em bị đau bụng sau bữa trưa.'],
    ['cough', 'cơn ho', 'He has a bad cough.', 'n', 'Cậu ấy bị ho rất nặng.'],
    ['fever', 'sốt', 'The baby has a fever.', 'n', 'Em bé bị sốt.'],
    ['doctor', 'bác sĩ', 'You should see a doctor.', 'n', 'Bạn nên đi khám bác sĩ.'],
    ['nurse', 'y tá', 'The nurse is very kind.', 'n', 'Cô y tá rất tốt bụng.'],
    ['medicine', 'thuốc', 'Take this medicine after dinner.', 'n', 'Hãy uống thuốc này sau bữa tối.'],
    ['dentist', 'nha sĩ', 'I go to the dentist twice a year.', 'n', 'Mỗi năm em đi khám nha sĩ hai lần.']
  ] },
  { level: 'movers', topic: ['Sports and hobbies', 'Thể thao và sở thích'], words: [
    ['football', 'bóng đá', 'Boys play football after school.', 'n', 'Các bạn nam chơi bóng đá sau giờ học.'],
    ['basketball', 'bóng rổ', 'He is tall and good at basketball.', 'n', 'Cậu ấy cao và chơi bóng rổ giỏi.'],
    ['badminton', 'cầu lông', 'We play badminton in the park.', 'n', 'Chúng em chơi cầu lông ở công viên.'],
    ['volleyball', 'bóng chuyền', 'They play volleyball on the beach.', 'n', 'Họ chơi bóng chuyền trên bãi biển.'],
    ['tennis', 'quần vợt', 'Can you play tennis?', 'n', 'Bạn có biết chơi quần vợt không?'],
    ['swim', 'bơi', 'I can swim very well.', 'v', 'Em bơi rất giỏi.'],
    ['dance', 'nhảy múa', 'She likes to dance.', 'v', 'Bạn ấy thích nhảy múa.'],
    ['sing', 'hát', "Let's sing a song together.", 'v', 'Chúng mình cùng hát một bài nhé.'],
    ['draw', 'vẽ', 'I like to draw animals.', 'v', 'Em thích vẽ các con vật.'],
    ['hobby', 'sở thích', 'My hobby is reading books.', 'n', 'Sở thích của em là đọc sách.']
  ] },

  /* ---------- FLYERS ---------- */
  { level: 'flyers', topic: ['Time', 'Thời gian'], words: [
    ['morning', 'buổi sáng', 'I get up early in the morning.', 'n', 'Em dậy sớm vào buổi sáng.'],
    ['afternoon', 'buổi chiều', 'We have English in the afternoon.', 'n', 'Chúng em học tiếng Anh vào buổi chiều.'],
    ['evening', 'buổi tối', 'I do my homework in the evening.', 'n', 'Em làm bài tập về nhà vào buổi tối.'],
    ['yesterday', 'hôm qua', 'I went to the zoo yesterday.', 'adv', 'Hôm qua em đã đi sở thú.'],
    ['tomorrow', 'ngày mai', 'We will have a test tomorrow.', 'adv', 'Ngày mai chúng em sẽ có bài kiểm tra.'],
    ['week', 'tuần', 'There are seven days in a week.', 'n', 'Một tuần có bảy ngày.'],
    ['weekend', 'cuối tuần', 'What do you do at the weekend?', 'n', 'Bạn thường làm gì vào cuối tuần?'],
    ['month', 'tháng', 'My birthday is next month.', 'n', 'Sinh nhật em vào tháng sau.'],
    ['hour', 'giờ đồng hồ', 'The lesson lasts one hour.', 'n', 'Buổi học kéo dài một giờ đồng hồ.'],
    ['minute', 'phút', 'Please wait a minute.', 'n', 'Vui lòng đợi một phút.']
  ] },
  { level: 'flyers', topic: ['Jobs', 'Nghề nghiệp'], words: [
    ['farmer', 'nông dân', 'The farmer grows rice.', 'n', 'Người nông dân trồng lúa.'],
    ['pilot', 'phi công', 'The pilot flies the plane.', 'n', 'Phi công lái máy bay.'],
    ['cook', 'đầu bếp', 'My uncle is a cook in a hotel.', 'n', 'Chú em là đầu bếp ở một khách sạn.'],
    ['driver', 'tài xế', 'The bus driver is very friendly.', 'n', 'Bác tài xế xe buýt rất thân thiện.'],
    ['artist', 'họa sĩ', 'The artist paints beautiful pictures.', 'n', 'Người họa sĩ vẽ những bức tranh rất đẹp.'],
    ['singer', 'ca sĩ', 'She wants to be a singer.', 'n', 'Cô ấy muốn trở thành ca sĩ.'],
    ['police officer', 'cảnh sát', 'The police officer helps people.', 'n', 'Chú cảnh sát giúp đỡ mọi người.'],
    ['firefighter', 'lính cứu hỏa', 'A firefighter is very brave.', 'n', 'Lính cứu hỏa rất dũng cảm.'],
    ['engineer', 'kỹ sư', 'My dad is an engineer.', 'n', 'Bố em là kỹ sư.'],
    ['astronaut', 'phi hành gia', 'The astronaut went to the moon.', 'n', 'Phi hành gia đã bay lên mặt trăng.']
  ] },
  { level: 'flyers', topic: ['Transport', 'Phương tiện giao thông'], words: [
    ['bicycle', 'xe đạp', 'I ride my bicycle to school.', 'n', 'Em đi xe đạp đến trường.'],
    ['motorbike', 'xe máy', 'My mum goes to work by motorbike.', 'n', 'Mẹ em đi làm bằng xe máy.'],
    ['train', 'tàu hỏa', 'The train is very fast.', 'n', 'Tàu hỏa chạy rất nhanh.'],
    ['plane', 'máy bay', 'The plane is in the sky.', 'n', 'Máy bay đang ở trên bầu trời.'],
    ['boat', 'con thuyền', 'We went on a boat on the river.', 'n', 'Chúng em đã đi thuyền trên sông.'],
    ['ship', 'tàu thủy', 'The ship sails across the sea.', 'n', 'Con tàu thủy băng qua biển.'],
    ['helicopter', 'máy bay trực thăng', 'A helicopter is flying over the city.', 'n', 'Một chiếc máy bay trực thăng đang bay trên thành phố.'],
    ['taxi', 'xe taxi', "Let's take a taxi home.", 'n', 'Mình đi xe taxi về nhà nhé.'],
    ['airport', 'sân bay', 'We arrived at the airport early.', 'n', 'Chúng em đã đến sân bay sớm.'],
    ['station', 'nhà ga', 'The train leaves the station at ten.', 'n', 'Tàu rời nhà ga lúc mười giờ.']
  ] },
  { level: 'flyers', topic: ['Nature', 'Thiên nhiên'], words: [
    ['river', 'dòng sông', 'The river is long and wide.', 'n', 'Dòng sông dài và rộng.'],
    ['mountain', 'ngọn núi', 'We climbed a high mountain.', 'n', 'Chúng em đã leo lên một ngọn núi cao.'],
    ['forest', 'khu rừng', 'Many animals live in the forest.', 'n', 'Nhiều loài động vật sống trong khu rừng.'],
    ['lake', 'hồ nước', 'Ducks swim on the lake.', 'n', 'Đàn vịt bơi trên hồ nước.'],
    ['island', 'hòn đảo', 'They live on a small island.', 'n', 'Họ sống trên một hòn đảo nhỏ.'],
    ['beach', 'bãi biển', 'We play on the beach in summer.', 'n', 'Mùa hè chúng em chơi trên bãi biển.'],
    ['sea', 'biển', 'The sea is blue and clean.', 'n', 'Biển xanh và sạch.'],
    ['sky', 'bầu trời', 'There are no clouds in the sky.', 'n', 'Trên bầu trời không có đám mây nào.'],
    ['star', 'ngôi sao', 'I can see a bright star.', 'n', 'Em nhìn thấy một ngôi sao sáng.'],
    ['moon', 'mặt trăng', 'The moon is round tonight.', 'n', 'Tối nay mặt trăng tròn.']
  ] },
  { level: 'flyers', topic: ['Describing words', 'Từ miêu tả'], words: [
    ['happy', 'vui vẻ', 'I am happy to see you.', 'adj', 'Mình rất vui khi được gặp bạn.'],
    ['sad', 'buồn', 'Why are you sad today?', 'adj', 'Sao hôm nay bạn buồn thế?'],
    ['tired', 'mệt', 'I am tired after school.', 'adj', 'Em thấy mệt sau giờ học.'],
    ['hungry', 'đói', 'The baby is hungry again.', 'adj', 'Em bé lại đói rồi.'],
    ['thirsty', 'khát nước', 'Are you thirsty after the game?', 'adj', 'Bạn có khát nước sau trận đấu không?'],
    ['clever', 'thông minh', 'She is a clever girl.', 'adj', 'Bạn ấy là một cô bé thông minh.'],
    ['quiet', 'yên lặng', 'Please be quiet in the library.', 'adj', 'Hãy giữ yên lặng trong thư viện.'],
    ['loud', 'to, ồn', 'The music is too loud.', 'adj', 'Nhạc to quá.'],
    ['beautiful', 'đẹp', 'This is a beautiful flower.', 'adj', 'Đây là một bông hoa đẹp.'],
    ['difficult', 'khó', 'This question is very difficult.', 'adj', 'Câu hỏi này rất khó.']
  ] },
  { level: 'flyers', topic: ['Action verbs', 'Động từ hành động'], words: [
    ['wash', 'rửa', 'Please wash your hands before lunch.', 'v', 'Hãy rửa tay trước bữa trưa nhé.'],
    ['clean', 'dọn dẹp', 'I clean my room at the weekend.', 'v', 'Em dọn dẹp phòng vào cuối tuần.'],
    ['help', 'giúp đỡ', 'Can you help me, please?', 'v', 'Bạn giúp đỡ mình được không?'],
    ['carry', 'mang, xách', 'Can you carry this bag?', 'v', 'Bạn xách giúp mình cái túi này được không?'],
    ['climb', 'leo, trèo', 'The cat can climb the tree.', 'v', 'Con mèo có thể trèo cây.'],
    ['catch', 'bắt', 'Can you catch the ball?', 'v', 'Bạn có bắt được quả bóng không?'],
    ['throw', 'ném', 'Can you throw the ball to me?', 'v', 'Bạn ném quả bóng cho mình được không?'],
    ['listen', 'lắng nghe', 'Please listen to the teacher.', 'v', 'Các em hãy lắng nghe cô giáo.'],
    ['laugh', 'cười', 'We laugh at funny stories.', 'v', 'Chúng em cười khi nghe những câu chuyện vui.'],
    ['build', 'xây', 'They build a sandcastle on the beach.', 'v', 'Họ xây lâu đài cát trên bãi biển.']
  ] },

  /* ---------- KET (A2) ---------- */
  { level: 'ket', topic: ['Daily routine', 'Sinh hoạt hằng ngày'], words: [
    ['breakfast', 'bữa sáng', 'I have breakfast with my family at seven.', 'n', 'Tôi ăn bữa sáng cùng gia đình lúc bảy giờ.'],
    ['lunch', 'bữa trưa', 'We have lunch in the school canteen.', 'n', 'Chúng tôi ăn bữa trưa ở căng-tin của trường.'],
    ['dinner', 'bữa tối', 'My mother cooks dinner every evening.', 'n', 'Tối nào mẹ tôi cũng nấu bữa tối.'],
    ['shower', 'tắm vòi sen', 'I take a shower before bed.', 'n', 'Tôi tắm vòi sen trước khi đi ngủ.'],
    ['homework', 'bài tập về nhà', 'I finish my homework before dinner.', 'n', 'Tôi làm xong bài tập về nhà trước bữa tối.'],
    ['housework', 'việc nhà', 'I help my parents with the housework.', 'n', 'Tôi giúp bố mẹ làm việc nhà.'],
    ['usually', 'thường', 'I usually walk to school.', 'adv', 'Tôi thường đi bộ đến trường.'],
    ['always', 'luôn luôn', 'She always gets up early.', 'adv', 'Cô ấy luôn luôn dậy sớm.'],
    ['sometimes', 'thỉnh thoảng', 'We sometimes eat out at the weekend.', 'adv', 'Thỉnh thoảng chúng tôi đi ăn ngoài vào cuối tuần.'],
    ['never', 'không bao giờ', 'He never drinks coffee.', 'adv', 'Anh ấy không bao giờ uống cà phê.']
  ] },
  { level: 'ket', topic: ['Food and drink', 'Đồ ăn và thức uống'], words: [
    ['restaurant', 'nhà hàng', 'We had dinner at a new restaurant.', 'n', 'Chúng tôi đã ăn tối ở một nhà hàng mới.'],
    ['menu', 'thực đơn', 'Can I see the menu, please?', 'n', 'Cho tôi xem thực đơn được không?'],
    ['waiter', 'người phục vụ bàn', 'The waiter brought us some water.', 'n', 'Người phục vụ bàn mang nước đến cho chúng tôi.'],
    ['vegetable', 'rau củ', 'Broccoli is my favourite vegetable.', 'n', 'Súp lơ xanh là loại rau củ tôi thích nhất.'],
    ['soup', 'món súp', 'This chicken soup is very hot.', 'n', 'Món súp gà này rất nóng.'],
    ['salad', 'món sa lát', 'I would like a green salad, please.', 'n', 'Cho tôi một đĩa sa lát rau xanh nhé.'],
    ['sandwich', 'bánh mì kẹp', 'He made a cheese sandwich for lunch.', 'n', 'Anh ấy làm một chiếc bánh mì kẹp phô mai cho bữa trưa.'],
    ['dessert', 'món tráng miệng', 'We had ice cream for dessert.', 'n', 'Chúng tôi ăn kem làm món tráng miệng.'],
    ['delicious', 'ngon', 'This pizza is really delicious.', 'adj', 'Chiếc pizza này thật sự rất ngon.'],
    ['recipe', 'công thức nấu ăn', 'My grandmother gave me her cake recipe.', 'n', 'Bà tôi đã cho tôi công thức làm bánh của bà.']
  ] },
  { level: 'ket', topic: ['Shopping', 'Mua sắm'], words: [
    ['price', 'giá tiền', 'What is the price of this bag?', 'n', 'Giá tiền của chiếc túi này là bao nhiêu?'],
    ['cheap', 'rẻ', 'These shoes are cheap but nice.', 'adj', 'Đôi giày này rẻ mà đẹp.'],
    ['expensive', 'đắt', 'That phone is too expensive for me.', 'adj', 'Chiếc điện thoại đó quá đắt đối với tôi.'],
    ['buy', 'mua', 'I want to buy a present for my sister.', 'v', 'Tôi muốn mua một món quà cho em gái.'],
    ['sell', 'bán', 'They sell fresh fruit at the market.', 'v', 'Họ bán trái cây tươi ở chợ.'],
    ['pay', 'trả tiền', 'Can I pay by card?', 'v', 'Tôi có thể trả tiền bằng thẻ không?'],
    ['customer', 'khách hàng', 'The shop assistant smiled at the customer.', 'n', 'Cô nhân viên bán hàng mỉm cười với khách hàng.'],
    ['size', 'kích cỡ', 'Do you have this shirt in a bigger size?', 'n', 'Chiếc áo sơ mi này có kích cỡ lớn hơn không?'],
    ['receipt', 'hóa đơn', 'Please keep your receipt.', 'n', 'Vui lòng giữ lại hóa đơn của bạn.'],
    ['shopping centre', 'trung tâm mua sắm', "Let's meet at the shopping centre.", 'n', 'Mình gặp nhau ở trung tâm mua sắm nhé.']
  ] },
  { level: 'ket', topic: ['Travel and holidays', 'Du lịch và kỳ nghỉ'], words: [
    ['holiday', 'kỳ nghỉ', 'We went to the beach for our summer holiday.', 'n', 'Chúng tôi đã đi biển trong kỳ nghỉ hè.'],
    ['hotel', 'khách sạn', 'Our hotel was near the sea.', 'n', 'Khách sạn của chúng tôi ở gần biển.'],
    ['passport', 'hộ chiếu', 'You need a passport to travel abroad.', 'n', 'Bạn cần có hộ chiếu để đi du lịch nước ngoài.'],
    ['suitcase', 'va li', 'My suitcase is too heavy.', 'n', 'Va li của tôi nặng quá.'],
    ['ticket', 'vé', 'I bought a train ticket online.', 'n', 'Tôi đã mua vé tàu trên mạng.'],
    ['map', 'bản đồ', "Let's look at the map.", 'n', 'Chúng ta cùng xem bản đồ nhé.'],
    ['journey', 'chuyến đi', 'The journey took three hours.', 'n', 'Chuyến đi mất ba tiếng.'],
    ['tourist', 'khách du lịch', 'A tourist asked me for directions.', 'n', 'Một khách du lịch hỏi đường tôi.'],
    ['visit', 'thăm', 'We will visit our grandparents next week.', 'v', 'Tuần sau chúng tôi sẽ đến thăm ông bà.'],
    ['souvenir', 'quà lưu niệm', 'I bought a small souvenir for my friend.', 'n', 'Tôi đã mua một món quà lưu niệm nhỏ cho bạn tôi.']
  ] },
  { level: 'ket', topic: ['Feelings', 'Cảm xúc'], words: [
    ['excited', 'hào hứng', 'I am excited about the school trip.', 'adj', 'Tôi rất hào hứng với chuyến dã ngoại của trường.'],
    ['worried', 'lo lắng', 'She is worried about her exam.', 'adj', 'Cô ấy lo lắng về bài thi.'],
    ['bored', 'chán', 'I was bored, so I read a book.', 'adj', 'Tôi thấy chán nên đã đọc một cuốn sách.'],
    ['nervous', 'hồi hộp', 'He felt nervous before the speaking test.', 'adj', 'Cậu ấy thấy hồi hộp trước bài thi nói.'],
    ['surprised', 'ngạc nhiên', 'I was surprised to get a letter.', 'adj', 'Tôi rất ngạc nhiên khi nhận được một lá thư.'],
    ['proud', 'tự hào', 'My parents are proud of me.', 'adj', 'Bố mẹ tôi tự hào về tôi.'],
    ['angry', 'tức giận', 'Mum was angry because I was late.', 'adj', 'Mẹ đã tức giận vì tôi về muộn.'],
    ['relaxed', 'thư giãn', 'I feel relaxed after a hot bath.', 'adj', 'Tôi thấy thư giãn sau khi tắm nước nóng.'],
    ['friendly', 'thân thiện', 'Our new neighbours are very friendly.', 'adj', 'Những người hàng xóm mới của chúng tôi rất thân thiện.'],
    ['upset', 'buồn bã', 'She was upset when she lost her keys.', 'adj', 'Cô ấy buồn bã khi làm mất chìa khóa.']
  ] },
  { level: 'ket', topic: ['Technology', 'Công nghệ'], words: [
    ['computer', 'máy tính', 'I use the computer to do my homework.', 'n', 'Tôi dùng máy tính để làm bài tập về nhà.'],
    ['laptop', 'máy tính xách tay', 'She takes her laptop to work.', 'n', 'Cô ấy mang máy tính xách tay đi làm.'],
    ['mobile phone', 'điện thoại di động', 'Please turn off your mobile phone.', 'n', 'Vui lòng tắt điện thoại di động.'],
    ['email', 'thư điện tử', 'I sent an email to my teacher.', 'n', 'Tôi đã gửi một thư điện tử cho thầy giáo của tôi.'],
    ['internet', 'mạng internet', 'I found the answer on the internet.', 'n', 'Tôi đã tìm thấy câu trả lời trên mạng internet.'],
    ['website', 'trang web', 'This website has lots of English games.', 'n', 'Trang web này có rất nhiều trò chơi tiếng Anh.'],
    ['keyboard', 'bàn phím', 'The keyboard on my laptop is broken.', 'n', 'Bàn phím máy tính xách tay của tôi bị hỏng.'],
    ['screen', 'màn hình', 'Do not sit too close to the screen.', 'n', 'Đừng ngồi quá gần màn hình.'],
    ['download', 'tải xuống', 'You can download the app for free.', 'v', 'Bạn có thể tải xuống ứng dụng này miễn phí.'],
    ['message', 'tin nhắn', 'I will send you a message later.', 'n', 'Lát nữa tôi sẽ gửi tin nhắn cho bạn.']
  ] },

  /* ---------- PET (B1) ---------- */
  { level: 'pet', topic: ['Education', 'Giáo dục'], words: [
    ['subject', 'môn học', 'My favourite subject at school is history.', 'n', 'Môn học em thích nhất ở trường là lịch sử.'],
    ['timetable', 'thời khóa biểu', 'Check your timetable before you pack your bag.', 'n', 'Hãy xem thời khóa biểu trước khi soạn cặp nhé.'],
    ['uniform', 'đồng phục', 'Students must wear a uniform at our school.', 'n', 'Học sinh trường mình phải mặc đồng phục.'],
    ['exam', 'kỳ thi', 'I have an important exam next week.', 'n', 'Tuần sau mình có một kỳ thi quan trọng.'],
    ['revise', 'ôn tập', 'I need to revise for my English test.', 'v', 'Mình cần ôn tập cho bài kiểm tra tiếng Anh.'],
    ['course', 'khóa học', 'She is taking a cooking course this summer.', 'n', 'Mùa hè này cô ấy đang theo học một khóa học nấu ăn.'],
    ['university', 'trường đại học', 'My brother wants to study at university.', 'n', 'Anh trai mình muốn học ở trường đại học.'],
    ['certificate', 'chứng chỉ', 'You will get a certificate at the end of the course.', 'n', 'Bạn sẽ nhận được chứng chỉ khi kết thúc khóa học.'],
    ['knowledge', 'kiến thức', 'Reading books can improve your knowledge.', 'n', 'Đọc sách có thể giúp bạn nâng cao kiến thức.'],
    ['improve', 'cải thiện', 'Practise every day to improve your speaking.', 'v', 'Hãy luyện tập mỗi ngày để cải thiện kỹ năng nói.']
  ] },
  { level: 'pet', topic: ['Work', 'Công việc'], words: [
    ['career', 'sự nghiệp', 'She wants a career in medicine.', 'n', 'Cô ấy muốn theo đuổi sự nghiệp trong ngành y.'],
    ['interview', 'buổi phỏng vấn', 'I have a job interview tomorrow morning.', 'n', 'Sáng mai mình có một buổi phỏng vấn xin việc.'],
    ['salary', 'tiền lương', 'The salary for this job is quite good.', 'n', 'Tiền lương của công việc này khá tốt.'],
    ['colleague', 'đồng nghiệp', 'A colleague helped me with the report.', 'n', 'Một đồng nghiệp đã giúp tôi làm bản báo cáo.'],
    ['manager', 'người quản lý', 'The manager is in a meeting.', 'n', 'Người quản lý đang họp.'],
    ['office', 'văn phòng', 'My mother works in a big office.', 'n', 'Mẹ mình làm việc trong một văn phòng lớn.'],
    ['experience', 'kinh nghiệm', 'Do you have any experience with children?', 'n', 'Bạn có kinh nghiệm làm việc với trẻ em không?'],
    ['apply', 'ứng tuyển', 'I want to apply for a summer job.', 'v', 'Mình muốn ứng tuyển một công việc làm thêm vào mùa hè.'],
    ['part-time', 'bán thời gian', 'He has a part-time job at a café.', 'adj', 'Anh ấy có một công việc bán thời gian ở một quán cà phê.'],
    ['volunteer', 'tình nguyện viên', 'She works as a volunteer at the animal shelter.', 'n', 'Cô ấy làm tình nguyện viên ở trại cứu hộ động vật.']
  ] },
  { level: 'pet', topic: ['Health and fitness', 'Sức khỏe và thể chất'], words: [
    ['exercise', 'tập thể dục', 'Regular exercise is good for your heart.', 'n', 'Tập thể dục thường xuyên rất tốt cho tim.'],
    ['healthy', 'khỏe mạnh', 'Eating fruit helps you stay healthy.', 'adj', 'Ăn trái cây giúp bạn luôn khỏe mạnh.'],
    ['diet', 'chế độ ăn', 'A balanced diet includes fruit and vegetables.', 'n', 'Một chế độ ăn cân bằng cần có trái cây và rau củ.'],
    ['gym', 'phòng tập gym', 'He goes to the gym three times a week.', 'n', 'Anh ấy đến phòng tập gym ba lần một tuần.'],
    ['fit', 'khỏe khoắn', 'Swimming keeps me fit.', 'adj', 'Bơi lội giúp mình luôn khỏe khoắn.'],
    ['muscle', 'cơ bắp', 'Stretch each muscle before you run.', 'n', 'Hãy giãn từng cơ bắp trước khi chạy.'],
    ['energy', 'năng lượng', 'Bananas give you lots of energy.', 'n', 'Chuối cung cấp cho bạn rất nhiều năng lượng.'],
    ['stress', 'sự căng thẳng', 'Exams can cause a lot of stress.', 'n', 'Thi cử có thể gây ra rất nhiều căng thẳng.'],
    ['appointment', 'cuộc hẹn', 'I have an appointment with the dentist today.', 'n', 'Hôm nay mình có cuộc hẹn với nha sĩ.'],
    ['recover', 'hồi phục', 'It took him a week to recover from the flu.', 'v', 'Anh ấy mất một tuần mới hồi phục sau trận cúm.']
  ] },
  { level: 'pet', topic: ['Media and entertainment', 'Truyền thông và giải trí'], words: [
    ['programme', 'chương trình', 'My favourite TV programme starts at eight.', 'n', 'Chương trình TV mình thích nhất bắt đầu lúc tám giờ.'],
    ['channel', 'kênh', 'Which channel is the football match on?', 'n', 'Trận bóng đá được chiếu trên kênh nào vậy?'],
    ['documentary', 'phim tài liệu', 'We watched a documentary about whales.', 'n', 'Chúng mình đã xem một bộ phim tài liệu về cá voi.'],
    ['advertisement', 'quảng cáo', 'I saw an advertisement for a new phone.', 'n', 'Mình đã thấy một quảng cáo về chiếc điện thoại mới.'],
    ['magazine', 'tạp chí', 'She reads a fashion magazine every month.', 'n', 'Tháng nào cô ấy cũng đọc một tạp chí thời trang.'],
    ['newspaper', 'tờ báo', 'My grandfather reads the newspaper every morning.', 'n', 'Sáng nào ông mình cũng đọc báo.'],
    ['audience', 'khán giả', 'The audience clapped at the end of the show.', 'n', 'Khán giả vỗ tay khi buổi biểu diễn kết thúc.'],
    ['concert', 'buổi hòa nhạc', 'We went to a concert in the park.', 'n', 'Chúng mình đã đi xem một buổi hòa nhạc trong công viên.'],
    ['festival', 'lễ hội', 'The town holds a music festival every summer.', 'n', 'Mùa hè nào thị trấn cũng tổ chức một lễ hội âm nhạc.'],
    ['exhibition', 'triển lãm', 'There is an art exhibition at the museum.', 'n', 'Ở bảo tàng đang có một cuộc triển lãm nghệ thuật.']
  ] },
  { level: 'pet', topic: ['Personality', 'Tính cách'], words: [
    ['confident', 'tự tin', 'She feels confident when she speaks English.', 'adj', 'Cô ấy cảm thấy tự tin khi nói tiếng Anh.'],
    ['patient', 'kiên nhẫn', 'A good teacher is always patient.', 'adj', 'Một giáo viên giỏi luôn kiên nhẫn.'],
    ['honest', 'trung thực', 'Please be honest and tell me the truth.', 'adj', 'Hãy trung thực và nói cho mình biết sự thật.'],
    ['generous', 'hào phóng', 'My uncle is very generous with his time.', 'adj', 'Chú mình luôn hào phóng dành thời gian cho mọi người.'],
    ['polite', 'lịch sự', 'It is polite to say thank you.', 'adj', 'Nói lời cảm ơn là cách cư xử lịch sự.'],
    ['shy', 'nhút nhát', 'He was shy on his first day.', 'adj', 'Cậu ấy rất nhút nhát vào ngày đầu tiên.'],
    ['hard-working', 'chăm chỉ', 'She is a hard-working student.', 'adj', 'Cô ấy là một học sinh chăm chỉ.'],
    ['reliable', 'đáng tin cậy', 'You can trust him because he is reliable.', 'adj', 'Bạn có thể tin anh ấy vì anh ấy là người đáng tin cậy.'],
    ['creative', 'sáng tạo', 'Our art teacher is very creative.', 'adj', 'Thầy dạy mỹ thuật của chúng mình rất sáng tạo.'],
    ['responsible', 'có trách nhiệm', 'Older students should be responsible and helpful.', 'adj', 'Học sinh lớn hơn nên có trách nhiệm và biết giúp đỡ người khác.']
  ] },
  { level: 'pet', topic: ['Environment', 'Môi trường'], words: [
    ['environment', 'môi trường', 'We must take care of the environment.', 'n', 'Chúng ta phải giữ gìn môi trường.'],
    ['pollution', 'sự ô nhiễm', 'Air pollution is a big problem in cities.', 'n', 'Ô nhiễm không khí là một vấn đề lớn ở các thành phố.'],
    ['recycle', 'tái chế', 'We recycle paper and glass at home.', 'v', 'Ở nhà, chúng mình tái chế giấy và thủy tinh.'],
    ['rubbish', 'rác', 'Please put your rubbish in the bin.', 'n', 'Hãy bỏ rác vào thùng nhé.'],
    ['plastic', 'nhựa', 'Try to use less plastic every day.', 'n', 'Hãy cố gắng dùng ít nhựa hơn mỗi ngày.'],
    ['climate', 'khí hậu', 'The climate here is hot and wet.', 'n', 'Khí hậu ở đây nóng và ẩm.'],
    ['protect', 'bảo vệ', 'We should protect forests and rivers.', 'v', 'Chúng ta nên bảo vệ rừng và sông ngòi.'],
    ['wildlife', 'động vật hoang dã', 'The park is home to lots of wildlife.', 'n', 'Công viên là nơi sinh sống của rất nhiều động vật hoang dã.'],
    ['save', 'tiết kiệm', 'Turn off the lights to save energy.', 'v', 'Hãy tắt đèn để tiết kiệm năng lượng.'],
    ['global warming', 'sự nóng lên toàn cầu', 'Cars and factories add to global warming.', 'n', 'Xe hơi và nhà máy góp phần gây ra sự nóng lên toàn cầu.']
  ] },

  /* ---------- B2 ---------- */
  { level: 'b2', topic: ['Work and careers', 'Công việc và sự nghiệp'], words: [
    ['promotion', 'sự thăng chức', 'She finally got a promotion after three years in the company.', 'n', 'Cuối cùng cô ấy cũng được thăng chức sau ba năm làm việc ở công ty.'],
    ['deadline', 'hạn chót', 'We must finish the report before the deadline on Friday.', 'n', 'Chúng ta phải hoàn thành bản báo cáo trước hạn chót vào thứ Sáu.'],
    ['employer', 'người sử dụng lao động', 'My employer offers free training to all new staff.', 'n', 'Người sử dụng lao động của tôi tổ chức đào tạo miễn phí cho mọi nhân viên mới.'],
    ['qualification', 'bằng cấp', 'You need a teaching qualification to work in this school.', 'n', 'Bạn cần có bằng cấp sư phạm để dạy ở trường này.'],
    ['resign', 'từ chức, xin nghỉ việc', 'He decided to resign because the job was too stressful.', 'v', 'Anh ấy quyết định xin nghỉ việc vì công việc quá căng thẳng.'],
    ['negotiate', 'đàm phán', 'It is wise to negotiate your salary before you accept an offer.', 'v', 'Bạn nên đàm phán mức lương trước khi nhận lời mời làm việc.'],
    ['workload', 'khối lượng công việc', 'My workload has doubled since my colleague left.', 'n', 'Khối lượng công việc của tôi đã tăng gấp đôi từ khi đồng nghiệp nghỉ việc.'],
    ['recruit', 'tuyển dụng', 'The company plans to recruit twenty engineers next year.', 'v', 'Công ty dự định tuyển dụng hai mươi kỹ sư vào năm tới.'],
    ['redundant', 'bị cho thôi việc', 'Fifty workers were made redundant when the factory closed.', 'adj', 'Năm mươi công nhân bị cho thôi việc khi nhà máy đóng cửa.'],
    ['freelance', 'làm tự do', 'She works as a freelance designer from home.', 'adj', 'Cô ấy làm thiết kế tự do tại nhà.']
  ] },
  { level: 'b2', topic: ['Environment and nature', 'Môi trường và thiên nhiên'], words: [
    ['emissions', 'khí thải', 'Cities are trying to cut harmful emissions from traffic.', 'n', 'Các thành phố đang cố gắng cắt giảm khí thải độc hại từ xe cộ.'],
    ['renewable', 'tái tạo được', 'Solar and wind power are renewable sources of energy.', 'adj', 'Năng lượng mặt trời và năng lượng gió là những nguồn năng lượng tái tạo được.'],
    ['drought', 'hạn hán', 'The long drought destroyed most of the rice crop.', 'n', 'Đợt hạn hán kéo dài đã phá hủy phần lớn vụ lúa.'],
    ['endangered', 'có nguy cơ tuyệt chủng', 'The tiger is an endangered species in many countries.', 'adj', 'Ở nhiều quốc gia, hổ là loài có nguy cơ tuyệt chủng.'],
    ['habitat', 'môi trường sống', 'New roads can destroy the natural habitat of many animals.', 'n', 'Những con đường mới có thể phá hủy môi trường sống tự nhiên của nhiều loài động vật.'],
    ['sustainable', 'bền vững', 'We need a more sustainable way of producing food.', 'adj', 'Chúng ta cần một cách sản xuất lương thực bền vững hơn.'],
    ['deforestation', 'nạn phá rừng', 'Heavy rain combined with deforestation often causes landslides.', 'n', 'Mưa lớn cộng với nạn phá rừng thường gây ra sạt lở đất.'],
    ['conservation', 'sự bảo tồn', 'The government has spent millions on wildlife conservation.', 'n', 'Chính phủ đã chi hàng triệu cho công tác bảo tồn động vật hoang dã.'],
    ['carbon', 'các-bon', 'Trees take in carbon and give out oxygen.', 'n', 'Cây xanh hấp thụ các-bon và thải ra khí ô-xi.'],
    ['extinct', 'tuyệt chủng', 'Dinosaurs became extinct millions of years ago.', 'adj', 'Khủng long đã tuyệt chủng từ hàng triệu năm trước.']
  ] },
  { level: 'b2', topic: ['News and media', 'Tin tức và truyền thông'], words: [
    ['journalist', 'nhà báo', 'The journalist asked the minister some difficult questions.', 'n', 'Nhà báo đã hỏi bộ trưởng một số câu hỏi hóc búa.'],
    ['headline', 'tiêu đề báo', 'The headline on the front page was about the floods.', 'n', 'Tiêu đề trên trang nhất nói về trận lũ lụt.'],
    ['broadcast', 'phát sóng', 'The match will be broadcast live on national television.', 'v', 'Trận đấu sẽ được phát sóng trực tiếp trên truyền hình quốc gia.'],
    ['editor', 'biên tập viên', 'The editor checks every article before it is printed.', 'n', 'Biên tập viên kiểm tra mọi bài viết trước khi đưa đi in.'],
    ['coverage', 'sự đưa tin', 'The election received a lot of coverage in the press.', 'n', 'Cuộc bầu cử được báo chí đưa tin rất nhiều.'],
    ['biased', 'thiên vị', 'Some newspapers are biased towards one political party.', 'adj', 'Một số tờ báo thiên vị một đảng phái chính trị.'],
    ['censorship', 'sự kiểm duyệt', 'Many writers have spoken out against censorship.', 'n', 'Nhiều nhà văn đã lên tiếng phản đối sự kiểm duyệt.'],
    ['publish', 'xuất bản, đăng', 'The magazine will publish her story next month.', 'v', 'Tạp chí sẽ đăng câu chuyện của cô ấy vào tháng sau.'],
    ['viral', 'lan truyền nhanh', 'The funny video went viral overnight.', 'adj', 'Đoạn video hài hước đã lan truyền nhanh chóng chỉ sau một đêm.'],
    ['podcast', 'chương trình nghe trực tuyến', 'I listen to a history podcast on my way to work.', 'n', 'Trên đường đi làm, tôi nghe một chương trình podcast về lịch sử.']
  ] },
  { level: 'b2', topic: ['Health and medicine', 'Sức khỏe và y học'], words: [
    ['symptom', 'triệu chứng', 'A high temperature is a common symptom of flu.', 'n', 'Sốt cao là một triệu chứng thường gặp của bệnh cúm.'],
    ['treatment', 'sự điều trị', 'The new treatment helped him recover quickly.', 'n', 'Phương pháp điều trị mới đã giúp anh ấy hồi phục nhanh chóng.'],
    ['infection', 'sự nhiễm trùng', 'Wash the cut carefully to prevent infection.', 'n', 'Hãy rửa sạch vết cắt cẩn thận để tránh nhiễm trùng.'],
    ['prescription', 'đơn thuốc', 'You need a prescription from your doctor to buy this medicine.', 'n', 'Bạn cần có đơn thuốc của bác sĩ để mua loại thuốc này.'],
    ['surgery', 'ca phẫu thuật', 'She needed surgery on her knee after the accident.', 'n', 'Sau vụ tai nạn, cô ấy cần một ca phẫu thuật đầu gối.'],
    ['vaccine', 'vắc-xin', 'Scientists developed a vaccine against the virus in record time.', 'n', 'Các nhà khoa học đã phát triển vắc-xin chống lại vi-rút trong thời gian kỷ lục.'],
    ['allergy', 'dị ứng', 'My brother has an allergy to peanuts.', 'n', 'Em trai mình bị dị ứng đậu phộng.'],
    ['injury', 'chấn thương', 'The player missed three games because of a back injury.', 'n', 'Cầu thủ đó đã vắng mặt ba trận vì chấn thương lưng.'],
    ['diagnosis', 'sự chẩn đoán', 'Early diagnosis makes the disease much easier to treat.', 'n', 'Chẩn đoán sớm giúp việc điều trị bệnh dễ dàng hơn nhiều.'],
    ['contagious', 'dễ lây', 'Stay at home because the illness is very contagious.', 'adj', 'Hãy ở nhà vì bệnh này rất dễ lây.']
  ] },
  { level: 'b2', topic: ['Society', 'Xã hội'], words: [
    ['poverty', 'sự nghèo đói', 'Millions of families around the world still live in poverty.', 'n', 'Hàng triệu gia đình trên khắp thế giới vẫn đang sống trong cảnh nghèo đói.'],
    ['unemployment', 'tình trạng thất nghiệp', 'Youth unemployment has risen sharply this year.', 'n', 'Tình trạng thất nghiệp ở giới trẻ đã tăng mạnh trong năm nay.'],
    ['charity', 'tổ chức từ thiện', 'She raises money for a children\'s charity.', 'n', 'Cô ấy quyên góp tiền cho một tổ chức từ thiện dành cho trẻ em.'],
    ['homeless', 'vô gia cư', 'The shelter provides hot meals for homeless people.', 'adj', 'Mái ấm cung cấp bữa ăn nóng cho những người vô gia cư.'],
    ['inequality', 'sự bất bình đẳng', 'There is still great inequality between rich and poor areas.', 'n', 'Vẫn còn sự bất bình đẳng lớn giữa các khu vực giàu và nghèo.'],
    ['community', 'cộng đồng', 'Our local community organised a big clean-up day.', 'n', 'Cộng đồng địa phương chúng tôi đã tổ chức một ngày dọn dẹp lớn.'],
    ['crime', 'tội phạm', 'The police say crime in the city has fallen.', 'n', 'Cảnh sát cho biết tình hình tội phạm trong thành phố đã giảm.'],
    ['immigration', 'sự nhập cư', 'The country has a long history of immigration.', 'n', 'Đất nước này có lịch sử nhập cư lâu đời.'],
    ['discrimination', 'sự phân biệt đối xử', 'The law protects workers from discrimination based on age or gender.', 'n', 'Luật pháp bảo vệ người lao động khỏi sự phân biệt đối xử dựa trên tuổi tác hoặc giới tính.'],
    ['elderly', 'cao tuổi', 'Volunteers visit elderly people who live alone.', 'adj', 'Các tình nguyện viên đến thăm những người cao tuổi sống một mình.']
  ] },
  { level: 'b2', topic: ['Science and technology', 'Khoa học và công nghệ'], words: [
    ['experiment', 'thí nghiệm', 'We did an experiment to see how plants react to light.', 'n', 'Chúng tôi đã làm một thí nghiệm để xem cây phản ứng với ánh sáng như thế nào.'],
    ['research', 'nghiên cứu', 'Her research focuses on new treatments for cancer.', 'n', 'Nghiên cứu của cô ấy tập trung vào các phương pháp điều trị ung thư mới.'],
    ['invention', 'phát minh', 'The printing press was an invention that changed the world.', 'n', 'Máy in là một phát minh đã thay đổi thế giới.'],
    ['device', 'thiết bị', 'This small device can measure your heart rate.', 'n', 'Thiết bị nhỏ này có thể đo nhịp tim của bạn.'],
    ['laboratory', 'phòng thí nghiệm', 'The samples were sent to a laboratory for testing.', 'n', 'Các mẫu đã được gửi đến phòng thí nghiệm để xét nghiệm.'],
    ['data', 'dữ liệu', 'The app collects data about how users sleep.', 'n', 'Ứng dụng này thu thập dữ liệu về giấc ngủ của người dùng.'],
    ['software', 'phần mềm', 'You need to update the software on your laptop.', 'n', 'Bạn cần cập nhật phần mềm trên máy tính xách tay.'],
    ['innovation', 'sự đổi mới', 'The company is famous for its innovation in design.', 'n', 'Công ty này nổi tiếng nhờ sự đổi mới trong thiết kế.'],
    ['artificial', 'nhân tạo', 'Many jobs may change because of artificial intelligence.', 'adj', 'Nhiều công việc có thể thay đổi vì trí tuệ nhân tạo.'],
    ['discovery', 'sự khám phá', 'The discovery of penicillin saved millions of lives.', 'n', 'Sự khám phá ra penicillin đã cứu sống hàng triệu người.']
  ] },

  /* ---------- C1 ---------- */
  { level: 'c1', topic: ['Argument and opinion', 'Lập luận và quan điểm'], words: [
    ['controversial', 'gây tranh cãi', 'The new tax is a highly controversial policy.', 'adj', 'Thuế mới là một chính sách gây tranh cãi lớn.'],
    ['persuasive', 'có sức thuyết phục', 'She made a persuasive case for longer school holidays.', 'adj', 'Cô ấy đã đưa ra lập luận có sức thuyết phục cho việc kéo dài kỳ nghỉ ở trường.'],
    ['assert', 'khẳng định', 'Critics assert that the plan will cost far too much.', 'v', 'Các nhà phê bình khẳng định rằng kế hoạch này sẽ tốn kém quá mức.'],
    ['concede', 'miễn cưỡng thừa nhận', 'He had to concede that his opponent was right.', 'v', 'Anh ấy đành miễn cưỡng thừa nhận rằng đối thủ đã đúng.'],
    ['compelling', 'đầy sức thuyết phục', 'The lawyer presented compelling arguments to the court.', 'adj', 'Luật sư đã đưa ra những lập luận đầy sức thuyết phục trước tòa.'],
    ['dismiss', 'gạt bỏ, bác bỏ', 'You should not dismiss an idea just because it is new.', 'v', 'Bạn không nên gạt bỏ một ý tưởng chỉ vì nó mới.'],
    ['perspective', 'góc nhìn', 'Travel gives you a fresh perspective on your own culture.', 'n', 'Du lịch mang lại cho bạn một góc nhìn mới về chính nền văn hóa của mình.'],
    ['refute', 'bác bỏ (bằng lý lẽ)', 'The scientist was able to refute the claim with clear figures.', 'v', 'Nhà khoa học đã bác bỏ được tuyên bố đó bằng những số liệu rõ ràng.'],
    ['valid', 'có cơ sở, hợp lý', 'That is a valid point, but I still disagree.', 'adj', 'Đó là một ý kiến có cơ sở, nhưng tôi vẫn không đồng ý.'],
    ['acknowledge', 'thừa nhận, công nhận', 'We must acknowledge that the problem is complex.', 'v', 'Chúng ta phải thừa nhận rằng vấn đề này rất phức tạp.']
  ] },
  { level: 'c1', topic: ['Economy and finance', 'Kinh tế và tài chính'], words: [
    ['inflation', 'lạm phát', 'Rising inflation means that food costs more every month.', 'n', 'Lạm phát tăng cao khiến giá thực phẩm đắt hơn mỗi tháng.'],
    ['recession', 'suy thoái kinh tế', 'Many small businesses closed during the recession.', 'n', 'Nhiều doanh nghiệp nhỏ đã đóng cửa trong thời kỳ suy thoái kinh tế.'],
    ['investment', 'sự đầu tư', 'Buying a house is often a good long-term investment.', 'n', 'Mua nhà thường là một khoản đầu tư dài hạn tốt.'],
    ['revenue', 'doanh thu', 'The firm\'s revenue grew by ten per cent last year.', 'n', 'Doanh thu của công ty đã tăng mười phần trăm vào năm ngoái.'],
    ['debt', 'khoản nợ', 'They worked hard to pay off their debt.', 'n', 'Họ đã làm việc chăm chỉ để trả hết khoản nợ.'],
    ['subsidy', 'khoản trợ cấp', 'Farmers receive a subsidy to grow certain crops.', 'n', 'Nông dân nhận được khoản trợ cấp để trồng một số loại cây nhất định.'],
    ['entrepreneur', 'doanh nhân khởi nghiệp', 'The young entrepreneur started her first business at nineteen.', 'n', 'Nữ doanh nhân khởi nghiệp trẻ tuổi ấy đã mở công ty đầu tiên khi mới mười chín tuổi.'],
    ['fluctuate', 'dao động, lên xuống', 'Fuel prices fluctuate from week to week.', 'v', 'Giá nhiên liệu lên xuống theo từng tuần.'],
    ['prosperity', 'sự thịnh vượng', 'Trade brought great prosperity to the region.', 'n', 'Thương mại đã mang lại sự thịnh vượng lớn cho khu vực.'],
    ['consumer', 'người tiêu dùng', 'Every consumer has the right to a refund for faulty goods.', 'n', 'Mọi người tiêu dùng đều có quyền được hoàn tiền khi mua phải hàng lỗi.']
  ] },
  { level: 'c1', topic: ['Mind and behaviour', 'Tâm lý và hành vi'], words: [
    ['motivation', 'động lực', 'Lack of motivation is a common problem for students.', 'n', 'Thiếu động lực là vấn đề thường gặp ở học sinh.'],
    ['anxiety', 'sự lo âu', 'Talking to a friend can help reduce anxiety before exams.', 'n', 'Trò chuyện với bạn bè có thể giúp giảm bớt sự lo âu trước kỳ thi.'],
    ['cognitive', 'thuộc về nhận thức', 'Puzzles may help to keep your cognitive skills sharp.', 'adj', 'Giải đố có thể giúp các kỹ năng nhận thức của bạn luôn nhạy bén.'],
    ['resilience', 'khả năng phục hồi', 'Children often show remarkable resilience after difficult experiences.', 'n', 'Trẻ em thường cho thấy khả năng phục hồi đáng kinh ngạc sau những trải nghiệm khó khăn.'],
    ['perception', 'sự nhận thức, cách nhìn', 'Social media can change our perception of beauty.', 'n', 'Mạng xã hội có thể thay đổi cách nhìn của chúng ta về cái đẹp.'],
    ['subconscious', 'tiềm thức', 'Dreams may reveal our subconscious fears.', 'adj', 'Giấc mơ có thể hé lộ những nỗi sợ trong tiềm thức của chúng ta.'],
    ['impulsive', 'bốc đồng', 'He regretted his impulsive decision to quit his job.', 'adj', 'Anh ấy hối hận về quyết định bốc đồng bỏ việc của mình.'],
    ['empathy', 'sự đồng cảm', 'Good nurses show great empathy towards their patients.', 'n', 'Những y tá giỏi luôn thể hiện sự đồng cảm sâu sắc với bệnh nhân.'],
    ['introvert', 'người hướng nội', 'As an introvert, she enjoys spending time alone.', 'n', 'Là người hướng nội, cô ấy thích dành thời gian một mình.'],
    ['temperament', 'tính khí', 'The puppy has a calm and gentle temperament.', 'n', 'Chú cún con có tính khí điềm tĩnh và hiền lành.']
  ] },
  { level: 'c1', topic: ['Law and justice', 'Pháp luật và công lý'], words: [
    ['evidence', 'bằng chứng', 'The police found new evidence at the scene of the crime.', 'n', 'Cảnh sát đã tìm thấy bằng chứng mới tại hiện trường vụ án.'],
    ['verdict', 'phán quyết', 'The court reached a verdict after two days.', 'n', 'Tòa án đã đưa ra phán quyết sau hai ngày.'],
    ['defendant', 'bị cáo', 'The defendant denied all the charges against him.', 'n', 'Bị cáo phủ nhận mọi cáo buộc chống lại mình.'],
    ['witness', 'nhân chứng', 'A witness saw the thief run towards the station.', 'n', 'Một nhân chứng đã thấy tên trộm chạy về phía nhà ga.'],
    ['prosecute', 'truy tố', 'The authorities decided to prosecute the company for illegal dumping.', 'v', 'Nhà chức trách quyết định truy tố công ty vì xả thải trái phép.'],
    ['legislation', 'luật pháp, đạo luật', 'New legislation bans smoking in all public places.', 'n', 'Đạo luật mới cấm hút thuốc ở mọi nơi công cộng.'],
    ['convict', 'kết án', 'There was not enough proof to convict him.', 'v', 'Không có đủ chứng cứ để kết án anh ta.'],
    ['appeal', 'kháng cáo', 'Her lawyers plan to appeal against the decision.', 'v', 'Các luật sư của cô ấy dự định kháng cáo quyết định này.'],
    ['lawsuit', 'vụ kiện', 'The family filed a lawsuit against the hospital.', 'n', 'Gia đình đã đệ đơn kiện bệnh viện.'],
    ['jury', 'bồi thẩm đoàn', 'The jury listened carefully to every witness.', 'n', 'Bồi thẩm đoàn đã lắng nghe cẩn thận lời khai của từng nhân chứng.']
  ] },
  { level: 'c1', topic: ['Arts and culture', 'Nghệ thuật và văn hóa'], words: [
    ['masterpiece', 'kiệt tác', 'Many critics consider the novel a masterpiece.', 'n', 'Nhiều nhà phê bình coi cuốn tiểu thuyết này là một kiệt tác.'],
    ['sculpture', 'tác phẩm điêu khắc', 'A huge bronze sculpture stands in the town square.', 'n', 'Một tác phẩm điêu khắc bằng đồng khổng lồ đứng sừng sững ở quảng trường thị trấn.'],
    ['genre', 'thể loại', 'Science fiction is my favourite genre of film.', 'n', 'Khoa học viễn tưởng là thể loại phim mình thích nhất.'],
    ['heritage', 'di sản', 'The old town is part of the country\'s cultural heritage.', 'n', 'Phố cổ là một phần di sản văn hóa của đất nước.'],
    ['contemporary', 'đương đại', 'The gallery shows contemporary art from Asia.', 'adj', 'Phòng trưng bày giới thiệu nghệ thuật đương đại châu Á.'],
    ['aesthetic', 'tính thẩm mỹ', 'The building has a simple, modern aesthetic.', 'n', 'Tòa nhà mang tính thẩm mỹ đơn giản và hiện đại.'],
    ['portrait', 'bức chân dung', 'The artist painted a portrait of her grandmother.', 'n', 'Nữ họa sĩ đã vẽ một bức chân dung bà của mình.'],
    ['abstract', 'trừu tượng', 'I find abstract paintings hard to understand.', 'adj', 'Tôi thấy những bức tranh trừu tượng thật khó hiểu.'],
    ['playwright', 'nhà viết kịch', 'The playwright wrote his first play at the age of twenty.', 'n', 'Nhà viết kịch ấy viết vở kịch đầu tay năm hai mươi tuổi.'],
    ['renowned', 'nổi tiếng, lừng danh', 'The city is renowned for its street food.', 'adj', 'Thành phố này nổi tiếng với các món ăn đường phố.']
  ] },
  { level: 'c1', topic: ['Politics and government', 'Chính trị và chính phủ'], words: [
    ['democracy', 'nền dân chủ', 'In a democracy, citizens choose their own leaders.', 'n', 'Trong một nền dân chủ, người dân tự chọn ra những nhà lãnh đạo của mình.'],
    ['election', 'cuộc bầu cử', 'The next general election will be held in May.', 'n', 'Cuộc bầu cử toàn quốc tiếp theo sẽ diễn ra vào tháng Năm.'],
    ['policy', 'chính sách', 'The government announced a new policy on housing.', 'n', 'Chính phủ đã công bố một chính sách mới về nhà ở.'],
    ['parliament', 'quốc hội', 'The new law must be approved by parliament.', 'n', 'Luật mới phải được quốc hội thông qua.'],
    ['campaign', 'chiến dịch', 'She led a campaign to save the old library.', 'n', 'Cô ấy đã dẫn dắt một chiến dịch để cứu thư viện cũ.'],
    ['candidate', 'ứng cử viên', 'Each candidate gave a short speech to the voters.', 'n', 'Mỗi ứng cử viên có một bài phát biểu ngắn trước cử tri.'],
    ['reform', 'cải cách', 'Many teachers support the reform of the exam system.', 'n', 'Nhiều giáo viên ủng hộ việc cải cách hệ thống thi cử.'],
    ['referendum', 'cuộc trưng cầu dân ý', 'The country held a referendum on the new constitution.', 'n', 'Đất nước đã tổ chức một cuộc trưng cầu dân ý về bản hiến pháp mới.'],
    ['opposition', 'phe đối lập', 'The opposition criticised the budget plans.', 'n', 'Phe đối lập đã chỉ trích các kế hoạch ngân sách.'],
    ['diplomacy', 'ngoại giao', 'The conflict was finally resolved through diplomacy.', 'n', 'Cuộc xung đột cuối cùng đã được giải quyết bằng con đường ngoại giao.']
  ] },

  /* ---------- C2 ---------- */
  { level: 'c2', topic: ['Thought and reasoning', 'Tư duy và suy luận'], words: [
    ['paradox', 'nghịch lý', 'It is a paradox that more choice can make us less happy.', 'n', 'Thật là một nghịch lý khi có nhiều lựa chọn hơn lại có thể khiến chúng ta kém hạnh phúc hơn.'],
    ['fallacy', 'ngụy biện, quan niệm sai', 'It is a fallacy that money always brings happiness.', 'n', 'Cho rằng tiền bạc luôn mang lại hạnh phúc là một quan niệm sai lầm.'],
    ['premise', 'tiền đề', 'The whole argument rests on a false premise.', 'n', 'Toàn bộ lập luận dựa trên một tiền đề sai.'],
    ['inference', 'sự suy luận', 'From these results, we can draw a clear inference.', 'n', 'Từ những kết quả này, chúng ta có thể rút ra một suy luận rõ ràng.'],
    ['coherent', 'mạch lạc', 'Your essay needs a more coherent structure.', 'adj', 'Bài luận của bạn cần có bố cục mạch lạc hơn.'],
    ['ambiguous', 'mơ hồ, nước đôi', 'The instructions were ambiguous, so nobody knew what to do.', 'adj', 'Hướng dẫn quá mơ hồ nên không ai biết phải làm gì.'],
    ['empirical', 'dựa trên thực nghiệm', 'There is little empirical support for the theory.', 'adj', 'Có rất ít bằng chứng dựa trên thực nghiệm ủng hộ lý thuyết này.'],
    ['plausible', 'nghe có vẻ hợp lý', 'His excuse sounded plausible, but nobody believed him.', 'adj', 'Lời bào chữa của anh ta nghe có vẻ hợp lý, nhưng không ai tin.'],
    ['tenuous', 'mong manh, yếu ớt', 'The link between the two events is tenuous at best.', 'adj', 'Mối liên hệ giữa hai sự kiện này nói cho cùng cũng rất mong manh.'],
    ['dichotomy', 'sự phân đôi đối lập', 'The writer questions the simple dichotomy between good and evil.', 'n', 'Nhà văn đặt câu hỏi về sự phân đôi đối lập đơn giản giữa thiện và ác.']
  ] },
  { level: 'c2', topic: ['Language and rhetoric', 'Ngôn ngữ và tu từ'], words: [
    ['eloquent', 'hùng hồn, lưu loát', 'She gave an eloquent speech about the value of education.', 'adj', 'Cô ấy đã có một bài phát biểu hùng hồn về giá trị của giáo dục.'],
    ['articulate', 'diễn đạt rõ ràng', 'He is an articulate speaker who explains ideas clearly.', 'adj', 'Anh ấy là người diễn đạt rõ ràng, luôn giải thích ý tưởng rất dễ hiểu.'],
    ['rhetoric', 'lời lẽ hoa mỹ', 'Voters are tired of empty political rhetoric.', 'n', 'Cử tri đã chán ngấy những lời lẽ hoa mỹ sáo rỗng của giới chính trị.'],
    ['verbose', 'dài dòng', 'The report is too verbose and needs cutting.', 'adj', 'Bản báo cáo quá dài dòng và cần được rút gọn.'],
    ['euphemism', 'uyển ngữ', 'Saying someone has passed away is a euphemism for death.', 'n', 'Nói ai đó \'đã ra đi\' là một uyển ngữ để chỉ cái chết.'],
    ['nuance', 'sắc thái', 'Translators must capture every nuance of the original text.', 'n', 'Người dịch phải nắm bắt được mọi sắc thái của văn bản gốc.'],
    ['connotation', 'hàm ý, nghĩa liên tưởng', 'The word \'cheap\' often has a negative connotation.', 'n', 'Từ \'cheap\' thường mang hàm ý tiêu cực.'],
    ['colloquial', 'thông tục, khẩu ngữ', 'Avoid colloquial expressions in formal essays.', 'adj', 'Hãy tránh dùng các cách diễn đạt thông tục trong bài luận trang trọng.'],
    ['succinct', 'ngắn gọn, súc tích', 'Please give a succinct summary of the main points.', 'adj', 'Vui lòng đưa ra một bản tóm tắt ngắn gọn, súc tích các ý chính.'],
    ['jargon', 'biệt ngữ chuyên ngành', 'The contract was full of legal jargon.', 'n', 'Bản hợp đồng đầy rẫy biệt ngữ pháp lý.']
  ] },
  { level: 'c2', topic: ['Character and conduct', 'Tính cách và cách cư xử'], words: [
    ['meticulous', 'tỉ mỉ, kỹ lưỡng', 'She keeps meticulous records of every test she runs.', 'adj', 'Cô ấy ghi chép tỉ mỉ mọi thí nghiệm mình thực hiện.'],
    ['complacent', 'tự mãn', 'After winning twice, the team became complacent.', 'adj', 'Sau hai lần chiến thắng, đội bóng trở nên tự mãn.'],
    ['gregarious', 'thích giao du', 'My gregarious sister makes friends wherever she goes.', 'adj', 'Chị gái mình vốn thích giao du nên đi đâu cũng kết được bạn.'],
    ['pragmatic', 'thực tế, thực dụng', 'We need a pragmatic solution, not a perfect one.', 'adj', 'Chúng ta cần một giải pháp thực tế, không cần phải hoàn hảo.'],
    ['obstinate', 'bướng bỉnh, cố chấp', 'The obstinate child refused to eat anything green.', 'adj', 'Đứa trẻ bướng bỉnh nhất quyết không chịu ăn bất cứ thứ gì màu xanh.'],
    ['magnanimous', 'cao thượng, hào hiệp', 'The champion was magnanimous in victory and praised her opponent.', 'adj', 'Nhà vô địch tỏ ra cao thượng khi chiến thắng và hết lời khen ngợi đối thủ.'],
    ['candid', 'thẳng thắn', 'Thank you for your candid opinion of my work.', 'adj', 'Cảm ơn bạn đã nhận xét thẳng thắn về bài làm của tôi.'],
    ['diligent', 'cần mẫn', 'Only diligent students finish the course on time.', 'adj', 'Chỉ những học viên cần mẫn mới hoàn thành khóa học đúng hạn.'],
    ['conceited', 'tự phụ, kiêu ngạo', 'He is so conceited that he never listens to advice.', 'adj', 'Anh ta tự phụ đến mức chẳng bao giờ chịu nghe lời khuyên.'],
    ['tenacious', 'kiên trì, bền bỉ', 'The tenacious climber reached the summit on her third attempt.', 'adj', 'Nhà leo núi kiên trì ấy đã lên tới đỉnh trong lần thử thứ ba.']
  ] },
  { level: 'c2', topic: ['Power and society', 'Quyền lực và xã hội'], words: [
    ['bureaucracy', 'bộ máy quan liêu', 'Too much bureaucracy slows down every decision.', 'n', 'Bộ máy quan liêu quá cồng kềnh làm chậm mọi quyết định.'],
    ['autonomy', 'quyền tự chủ', 'Universities want more autonomy from the government.', 'n', 'Các trường đại học muốn có thêm quyền tự chủ, ít phụ thuộc vào chính phủ hơn.'],
    ['sovereignty', 'chủ quyền', 'Every nation defends its sovereignty over its territory.', 'n', 'Mọi quốc gia đều bảo vệ chủ quyền đối với lãnh thổ của mình.'],
    ['hierarchy', 'hệ thống thứ bậc', 'The company has a strict hierarchy of managers.', 'n', 'Công ty có một hệ thống thứ bậc quản lý chặt chẽ.'],
    ['marginalise', 'gạt ra lề xã hội', 'Policies like this marginalise the poorest families.', 'v', 'Những chính sách như thế này gạt các gia đình nghèo nhất ra lề xã hội.'],
    ['egalitarian', 'theo chủ nghĩa bình đẳng', 'They hope to build a more egalitarian society.', 'adj', 'Họ hy vọng xây dựng một xã hội bình đẳng hơn.'],
    ['ideology', 'hệ tư tưởng', 'The party\'s ideology has changed over the years.', 'n', 'Hệ tư tưởng của đảng đã thay đổi qua nhiều năm.'],
    ['dissent', 'sự bất đồng chính kiến', 'The government does not tolerate any form of dissent.', 'n', 'Chính phủ không dung thứ bất kỳ hình thức bất đồng chính kiến nào.'],
    ['propaganda', 'sự tuyên truyền', 'Wartime posters were a powerful form of propaganda.', 'n', 'Áp phích thời chiến là một hình thức tuyên truyền đầy sức mạnh.'],
    ['regime', 'chế độ cầm quyền', 'The old regime collapsed after years of protest.', 'n', 'Chế độ cũ đã sụp đổ sau nhiều năm biểu tình.']
  ] },
  { level: 'c2', topic: ['Science and inquiry', 'Khoa học và nghiên cứu'], words: [
    ['hypothesis', 'giả thuyết', 'The results did not support our original hypothesis.', 'n', 'Kết quả không ủng hộ giả thuyết ban đầu của chúng tôi.'],
    ['phenomenon', 'hiện tượng', 'The northern lights are a natural phenomenon.', 'n', 'Cực quang là một hiện tượng tự nhiên.'],
    ['anomaly', 'sự bất thường', 'The researchers noticed a strange anomaly in the results.', 'n', 'Các nhà nghiên cứu nhận thấy một điểm bất thường kỳ lạ trong kết quả.'],
    ['catalyst', 'chất xúc tác', 'The crisis acted as a catalyst for change.', 'n', 'Cuộc khủng hoảng đóng vai trò như chất xúc tác cho sự thay đổi.'],
    ['synthesis', 'sự tổng hợp', 'The book is a synthesis of ideas from many fields.', 'n', 'Cuốn sách là sự tổng hợp ý tưởng từ nhiều lĩnh vực.'],
    ['paradigm', 'hệ hình, mô hình tư duy', 'The theory caused a paradigm shift in physics.', 'n', 'Lý thuyết này đã tạo ra một sự thay đổi hệ hình trong vật lý.'],
    ['correlation', 'mối tương quan', 'There is a strong correlation between sleep and memory.', 'n', 'Có mối tương quan chặt chẽ giữa giấc ngủ và trí nhớ.'],
    ['replicate', 'lặp lại (kết quả)', 'Other scientists failed to replicate the results.', 'v', 'Các nhà khoa học khác đã không lặp lại được kết quả đó.'],
    ['rigorous', 'chặt chẽ, nghiêm ngặt', 'All new drugs go through rigorous testing.', 'adj', 'Mọi loại thuốc mới đều phải trải qua quá trình thử nghiệm nghiêm ngặt.'],
    ['obsolete', 'lỗi thời', 'This technology will soon be obsolete.', 'adj', 'Công nghệ này sẽ sớm trở nên lỗi thời.']
  ] },
  { level: 'c2', topic: ['Attitudes and emotions', 'Thái độ và cảm xúc'], words: [
    ['ambivalent', 'phân vân, mâu thuẫn', 'I feel ambivalent about moving to a new city.', 'adj', 'Tôi thấy phân vân về việc chuyển đến một thành phố mới.'],
    ['apprehensive', 'e ngại, lo lắng', 'She was apprehensive about her first day at work.', 'adj', 'Cô ấy e ngại về ngày đầu tiên đi làm.'],
    ['nostalgia', 'nỗi hoài niệm', 'Old songs fill me with nostalgia for my childhood.', 'n', 'Những bài hát cũ khiến tôi tràn ngập nỗi hoài niệm về tuổi thơ.'],
    ['indignant', 'phẫn nộ', 'Customers were indignant when the prices rose again.', 'adj', 'Khách hàng phẫn nộ khi giá lại tăng thêm lần nữa.'],
    ['melancholy', 'u sầu', 'The film has a strangely melancholy ending.', 'adj', 'Bộ phim có một cái kết u sầu đến lạ.'],
    ['euphoria', 'niềm hưng phấn tột độ', 'There was euphoria in the streets after the team won.', 'n', 'Đường phố ngập tràn niềm hưng phấn tột độ sau khi đội nhà giành chiến thắng.'],
    ['disillusioned', 'vỡ mộng', 'Many voters feel disillusioned with politics.', 'adj', 'Nhiều cử tri cảm thấy vỡ mộng với chính trị.'],
    ['resentment', 'sự oán giận', 'The unfair decision caused deep resentment among the staff.', 'n', 'Quyết định bất công đã gây ra sự oán giận sâu sắc trong đội ngũ nhân viên.'],
    ['apathy', 'sự thờ ơ', 'Voter apathy led to a very low turnout.', 'n', 'Sự thờ ơ của cử tri dẫn đến tỷ lệ đi bầu rất thấp.'],
    ['exasperated', 'bực tức, phát cáu', 'The teacher was exasperated by the constant noise.', 'adj', 'Cô giáo bực tức vì tiếng ồn không ngớt.']
  ] }
];
