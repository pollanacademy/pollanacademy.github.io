/* Pollan word farm: grammar topics, A1 to C2.
   The farm teaches them in this order inside each area: Khu 1 = A1, A2, A2+ · Khu 2 = B1 · Khu 3 = B2 · Khu 4 = C1 · Khu 5 = C2.
   A student finishes a topic with 3 right answers; cooking at the restaurant asks about the topic they are on.

   To edit: change the text inside the quotes. To add a topic, copy one { ... } block and put it where it belongs in the order.
   - level:     "A1", "A2", "A2+", "B1", "B2", "C1" or "C2"
   - category:  a heading such as "Tenses" or "Prepositions"
   - topic:     the title the students see (renaming it starts that topic again for everyone)
   - explain:   ["the rule in English", "the rule in Vietnamese"]
   - formula:   the pattern, parts separated by " · "
   - examples:  ["English sentence", "Vietnamese translation"]
   - forms:     one row each: ["+", "<s>subject</s> <v>verb</v><e>ending</e>", "example"]  (labels: + − ? or a short word)
   - questions: { q: "sentence with one ___ gap", answers: ["RIGHT ANSWER FIRST", "wrong", "wrong"], why: "the reason",
                  whyVi: "the reason in Vietnamese (B1 and up; A1–A2 reasons are already in Vietnamese)" }  (the game shuffles the answers) */
window.POLLAN_GRAMMAR = [
  {
    level: "A1", category: "Tenses", topic: "be (am / is / are)", topicVi: "Động từ be (am / is / are)",
    explain: [
      "We use am with I, is with he, she, it, and are with you, we, they.",
      "Dùng am với I, is với he / she / it, và are với you / we / they."
    ],
    formula: "I am · he / she / it is · you / we / they are · − isn't / aren't · ? Is she…? Are you…?",
    examples: [
      ["I am nine years old.", "Tôi chín tuổi."],
      ["My cat is black.", "Con mèo của tôi màu đen."],
      ["They are in the garden.", "Họ đang ở trong vườn."]
    ],
    forms: [
      ["+", "<s>I</s> <v>am</v> · <s>He / She / It</s> <v>is</v> · <s>You / We / They</s> <v>are</v>", "She is my sister."],
      ["−", "<s>I</s> <v>am not</v> · <s>He / She / It</s> <v>isn't</v> · <s>You / We / They</s> <v>aren't</v>", "We aren't tired."],
      ["?", "<v>Am</v> <s>I</s>…? · <v>Is</v> <s>she</s>…? · <v>Are</v> <s>you</s>…?", "Are you ten? – Yes, I am."]
    ],
    questions: [
      { q: "She ___ my sister.", answers: ["is", "am", "are"], why: "She là ngôi thứ 3 số ít → dùng is" },
      { q: "I ___ a student.", answers: ["am", "is", "are"], why: "Chủ ngữ I luôn đi với am" },
      { q: "We ___ happy today.", answers: ["are", "is", "am"], why: "We là số nhiều → dùng are" },
      { q: "The dog ___ under the table.", answers: ["is", "are", "am"], why: "The dog = it (một con) → dùng is" },
      { q: "___ you ten years old?", answers: ["Are", "Is", "Am"], why: "Câu hỏi với you → đưa Are lên đầu: Are you…?" }
    ]
  },
  {
    level: "A1", category: "Tenses", topic: "Present simple (+ / − / ?)", topicVi: "Thì hiện tại đơn (+ / − / ?)",
    explain: [
      "We use the present simple for habits and things that are always true. Add -s or -es with he, she, it.",
      "Thì hiện tại đơn dùng cho thói quen và sự thật. Thêm -s hoặc -es khi chủ ngữ là he, she, it."
    ],
    formula: "+ I play · she plays · − I don't play · she doesn't play · ? Do you play? · Does she play?",
    examples: [
      ["My brother plays football every day.", "Anh trai tôi chơi bóng đá mỗi ngày."],
      ["I don't like carrots.", "Tôi không thích cà rốt."],
      ["Does your mum cook dinner?", "Mẹ bạn có nấu bữa tối không?"]
    ],
    forms: [
      ["+", "<s>He / She / It</s> <v>play</v><e>s</e> · <s>I / You / We / They</s> <v>play</v>", "She plays the piano."],
      ["-es", "<v>brush</v><e>es</e> · <v>watch</v><e>es</e> · <v>go</v><e>es</e> · <v>stud</v><e>ies</e>", "He watches TV every day."],
      ["−", "<s>He / She / It</s> <v>doesn't play</v> · <s>I / You / We / They</s> <v>don't play</v>", "I don't play golf."],
      ["?", "<v>Does</v> <s>he / she / it</s> <v>play</v>…? · <v>Do</v> <s>you / they</s> <v>play</v>…?", "Do you play chess? – Yes, I do."]
    ],
    questions: [
      { q: "My sister ___ milk every morning.", answers: ["drinks", "drink", "drinking"], why: "My sister = she, có 'every morning' → thêm -s: drinks" },
      { q: "They ___ go to school on Sunday.", answers: ["don't", "doesn't", "isn't"], why: "They là số nhiều → phủ định dùng don't" },
      { q: "___ he like ice cream?", answers: ["Does", "Do", "Is"], why: "He là ngôi thứ 3 số ít → hỏi bằng Does, động từ giữ nguyên" },
      { q: "Tom ___ his teeth after breakfast.", answers: ["brushes", "brush", "brushs"], why: "Tom = he; brush tận cùng -sh → thêm -es: brushes" },
      { q: "We ___ English at school.", answers: ["learn", "learns", "learning"], why: "We là số nhiều → động từ giữ nguyên: learn" }
    ]
  },
  {
    level: "A1", category: "Tenses", topic: "Present continuous", topicVi: "Thì hiện tại tiếp diễn",
    explain: [
      "We use the present continuous for things happening now: am / is / are + verb-ing.",
      "Thì hiện tại tiếp diễn dùng cho việc đang xảy ra ngay lúc này: am / is / are + động từ thêm -ing."
    ],
    formula: "+ I am eating · she is eating · − he isn't eating · ? Are they eating?",
    examples: [
      ["Look! The baby is sleeping.", "Nhìn kìa! Em bé đang ngủ."],
      ["We are playing in the park.", "Chúng tôi đang chơi trong công viên."],
      ["Is your dad watching TV?", "Bố bạn đang xem TV à?"]
    ],
    forms: [
      ["+", "<s>I</s> <v>am eat</v><e>ing</e> · <s>He / She / It</s> <v>is eat</v><e>ing</e> · <s>You / We / They</s> <v>are eat</v><e>ing</e>", "I am eating an apple."],
      ["−", "<s>I</s> <v>am not eat</v><e>ing</e> · <s>He / She</s> <v>isn't eat</v><e>ing</e> · <s>They</s> <v>aren't eat</v><e>ing</e>", "He isn't eating now."],
      ["?", "<v>Am</v> <s>I</s> <v>eat</v><e>ing</e>…? · <v>Is</v> <s>she</s> <v>eat</v><e>ing</e>…? · <v>Are</v> <s>they</s> <v>eat</v><e>ing</e>…?", "Are they eating? – Yes, they are."]
    ],
    questions: [
      { q: "Listen! The bird ___ in the tree.", answers: ["is singing", "sing", "are singing"], why: "Có 'Listen!' → đang xảy ra; the bird = it → is singing" },
      { q: "The children ___ a picture now.", answers: ["are drawing", "is drawing", "draws"], why: "The children số nhiều, có 'now' → are drawing" },
      { q: "I ___ my homework at the moment.", answers: ["am doing", "is doing", "do"], why: "Chủ ngữ I, có 'at the moment' → am doing" },
      { q: "She ___ running. She's walking.", answers: ["isn't", "aren't", "don't"], why: "She → phủ định là isn't + -ing (không dùng don't)" },
      { q: "___ you eating an apple?", answers: ["Are", "Is", "Do"], why: "Hỏi với you ở thì tiếp diễn → Are you eating…?" }
    ]
  },
  {
    level: "A1", category: "Tenses", topic: "was / were", topicVi: "Quá khứ của động từ be: was / were",
    explain: [
      "Was and were are the past of be. Use was with I, he, she, it and were with you, we, they.",
      "Was và were là quá khứ của động từ be. Dùng was với I / he / she / it và were với you / we / they."
    ],
    formula: "I / he / she / it was · you / we / they were · − wasn't / weren't · ? Was he…? Were they…?",
    examples: [
      ["I was at home yesterday.", "Hôm qua tôi ở nhà."],
      ["The cakes were very nice.", "Những cái bánh rất ngon."],
      ["Was your teacher happy?", "Cô giáo của bạn có vui không?"]
    ],
    forms: [
      ["+", "<s>I / He / She / It</s> <v>was</v> · <s>You / We / They</s> <v>were</v>", "I was tired last night."],
      ["−", "<s>I / He / She / It</s> <v>wasn't</v> · <s>You / We / They</s> <v>weren't</v>", "They weren't at home."],
      ["?", "<v>Was</v> <s>he</s>…? · <v>Were</v> <s>you / they</s>…?", "Were you at school? – Yes, I was."]
    ],
    questions: [
      { q: "I ___ tired last night.", answers: ["was", "were", "am"], why: "Có 'last night' → quá khứ; I → was" },
      { q: "My friends ___ at the zoo last Saturday.", answers: ["were", "was", "are"], why: "My friends số nhiều + 'last Saturday' → were" },
      { q: "The weather ___ cold yesterday.", answers: ["was", "were", "is"], why: "The weather = it, có 'yesterday' → was" },
      { q: "___ you at school yesterday?", answers: ["Were", "Was", "Are"], why: "Hỏi với you ở quá khứ → Were you…?" },
      { q: "The shop ___ open yesterday, so we went home.", answers: ["wasn't", "weren't", "isn't"], why: "The shop = it, có 'yesterday' → wasn't" }
    ]
  },
  {
    level: "A1", category: "Tenses", topic: "Past simple: regular verbs", topicVi: "Thì quá khứ đơn: động từ có quy tắc",
    explain: [
      "We use the past simple for finished actions in the past. For regular verbs, add -ed.",
      "Thì quá khứ đơn dùng cho hành động đã xong trong quá khứ. Với động từ có quy tắc, ta thêm -ed."
    ],
    formula: "+ play → played · like → liked · stop → stopped · − didn't play · ? Did you play?",
    examples: [
      ["We played football yesterday.", "Hôm qua chúng tôi đã chơi bóng đá."],
      ["She didn't watch TV last night.", "Tối qua cô ấy không xem TV."],
      ["Did you visit your grandma?", "Bạn có đến thăm bà không?"]
    ],
    forms: [
      ["+", "<s>I / She / They</s> <v>play</v><e>ed</e> · <v>like</v><e>d</e> · <v>stop</v><e>ped</e> · <v>stud</v><e>ied</e>", "We played football yesterday."],
      ["−", "<s>I / She / They</s> <v>didn't play</v>", "I didn't play yesterday."],
      ["?", "<v>Did</v> <s>you / he</s> <v>play</v>…?", "Did you play? – Yes, I did."]
    ],
    questions: [
      { q: "Yesterday we ___ basketball after school.", answers: ["played", "play", "plaied"], why: "Có 'Yesterday' → quá khứ: play + ed = played" },
      { q: "My mum ___ a cake last Sunday.", answers: ["baked", "bakes", "bakeed"], why: "Có 'last Sunday' → quá khứ; bake tận cùng -e → chỉ thêm -d: baked" },
      { q: "The bus ___ at the zoo ten minutes ago.", answers: ["stopped", "stoped", "stopping"], why: "Có 'ago' → quá khứ; stop gấp đôi p rồi thêm -ed: stopped" },
      { q: "I ___ watch the film last night.", answers: ["didn't", "don't", "wasn't"], why: "Phủ định quá khứ: didn't + động từ nguyên mẫu" },
      { q: "Did you ___ your room yesterday?", answers: ["clean", "cleaned", "cleaning"], why: "Sau Did, động từ trở về nguyên mẫu: clean" }
    ]
  },
  {
    level: "A1", category: "Prepositions", topic: "Prepositions of place", topicVi: "Giới từ chỉ nơi chốn",
    explain: [
      "Prepositions of place tell us where something is.",
      "Giới từ chỉ nơi chốn cho biết đồ vật hoặc người ở đâu."
    ],
    formula: "in · on · under · next to · behind · in front of · between · above · below",
    examples: [
      ["The ball is under the bed.", "Quả bóng ở dưới gầm giường."],
      ["The cat is between the two boxes.", "Con mèo ở giữa hai cái hộp."],
      ["There is a lamp above the table.", "Có một cái đèn ở phía trên cái bàn."]
    ],
    forms: [
      ["in", "<e>in</e> → bên trong", "The fish are in the water."],
      ["on", "<e>on</e> → bên trên, chạm mặt", "The picture is on the wall."],
      ["under", "<e>under</e> → bên dưới", "The cat is under the table."],
      ["next to", "<e>next to</e> → bên cạnh", "The cat is next to the dog."],
      ["between", "<e>between</e> A and B → ở giữa", "Sam is between Anna and Ben."],
      ["in front of", "<e>in front of</e> → phía trước · <e>behind</e> → phía sau", "The car is in front of the house."]
    ],
    questions: [
      { q: "The fish are ___ the water.", answers: ["in", "on", "between"], why: "Cá ở bên trong nước → in the water" },
      { q: "Sam is ___ Anna and Ben.", answers: ["between", "next", "under"], why: "Ở giữa hai người (Anna and Ben) → between" },
      { q: "The picture is ___ the wall.", answers: ["on", "in", "under"], why: "Tranh treo dính trên mặt tường → on the wall" },
      { q: "The car is ___ front of the house.", answers: ["in", "on", "at"], why: "'phía trước' = in front of → điền in" },
      { q: "The cat is sitting next ___ the dog.", answers: ["to", "of", "at"], why: "'bên cạnh' = next to → luôn có to" }
    ]
  },
  {
    level: "A1", category: "Prepositions", topic: "Time: in / on / at (basics)", topicVi: "Giới từ chỉ thời gian: in / on / at (cơ bản)",
    explain: [
      "Use in with parts of the day, on with days, and at with clock times.",
      "Dùng in với buổi trong ngày, on với thứ trong tuần, và at với giờ."
    ],
    formula: "in the morning / afternoon / evening · on Monday · at 7 o'clock · at night",
    examples: [
      ["I get up at 6 o'clock.", "Tôi thức dậy lúc 6 giờ."],
      ["We have English on Tuesday.", "Chúng tôi học tiếng Anh vào thứ Ba."],
      ["My dad reads in the evening.", "Bố tôi đọc sách vào buổi tối."]
    ],
    forms: [
      ["in", "<e>in</e> + the morning / afternoon / evening", "I read books in the evening."],
      ["on", "<e>on</e> + thứ (Monday, Friday…)", "We go swimming on Saturday."],
      ["at", "<e>at</e> + giờ · <e>at</e> night", "School starts at 8 o'clock."]
    ],
    questions: [
      { q: "I have breakfast ___ the morning.", answers: ["in", "on", "at"], why: "Buổi trong ngày → in the morning" },
      { q: "We go swimming ___ Saturday.", answers: ["on", "in", "at"], why: "Thứ trong tuần → on Saturday" },
      { q: "School starts ___ 8 o'clock.", answers: ["at", "in", "on"], why: "Giờ cụ thể → at 8 o'clock" },
      { q: "The stars come out ___ night.", answers: ["at", "in", "on"], why: "Cụm đặc biệt cần nhớ: at night" },
      { q: "My birthday party is ___ Friday.", answers: ["on", "in", "at"], why: "Thứ trong tuần → on Friday" }
    ]
  },
  {
    level: "A1", category: "Modals", topic: "can / can't", topicVi: "can / can't (có thể / không thể)",
    explain: [
      "Use can to say you are able to do something and can't when you are not able. The verb after can has no -s.",
      "Dùng can để nói mình có thể làm gì, can't khi không thể. Động từ sau can giữ nguyên, không thêm -s."
    ],
    formula: "+ I can swim · − she can't swim · ? Can you swim? · Yes, I can. / No, I can't.",
    examples: [
      ["A bird can fly.", "Con chim có thể bay."],
      ["My little brother can't read.", "Em trai tôi chưa biết đọc."],
      ["Can you ride a bike?", "Bạn có biết đi xe đạp không?"]
    ],
    forms: [
      ["+", "<s>I / He / They</s> <v>can swim</v>", "Fish can swim."],
      ["−", "<s>I / He / They</s> <v>can't swim</v>", "A baby can't drive a car."],
      ["?", "<v>Can</v> <s>you / she</s> <v>swim</v>?", "Can you swim? – Yes, I can."]
    ],
    questions: [
      { q: "Fish ___ swim, but they can't walk.", answers: ["can", "can't", "cans"], why: "Cá biết bơi (khẳng định) → can" },
      { q: "My cat can ___ up the tree.", answers: ["climb", "climbs", "climbing"], why: "Sau can, động từ giữ nguyên: climb (không -s, không -ing)" },
      { q: "___ your sister play the piano? Yes, she can.", answers: ["Can", "Does", "Is"], why: "Câu trả lời 'Yes, she can' → hỏi bằng Can" },
      { q: "A baby ___ drive a car.", answers: ["can't", "can", "isn't"], why: "Em bé không thể lái xe → can't" },
      { q: "He can ___ very fast.", answers: ["run", "runs", "to run"], why: "Sau can dùng động từ nguyên mẫu, không có to: run" }
    ]
  },
  {
    level: "A1", category: "Modals", topic: "must / have to", topicVi: "must / have to (phải)",
    explain: [
      "Use must or have to when something is necessary. Use has to with he, she, it.",
      "Dùng must hoặc have to khi việc gì đó là bắt buộc. Dùng has to với he, she, it."
    ],
    formula: "must + verb · I / you / we / they have to + verb · he / she / it has to + verb",
    examples: [
      ["You must wash your hands before lunch.", "Con phải rửa tay trước bữa trưa."],
      ["I have to do my homework now.", "Bây giờ tôi phải làm bài tập về nhà."],
      ["She has to feed the cat.", "Cô ấy phải cho mèo ăn."]
    ],
    forms: [
      ["+", "<s>I / You / We / They</s> <v>must</v> / <v>have to</v> · <s>He / She / It</s> <v>has to</v> + động từ", "She has to tidy her room."],
      ["must", "<v>must</v> + động từ nguyên mẫu (không có to)", "You must be quiet."],
      ["−", "<s>You</s> <v>mustn't</v> (cấm) · <s>I</s> <v>don't have to</v> · <s>He</s> <v>doesn't have to</v> (không cần)", "You mustn't run here."],
      ["?", "<v>Do</v> <s>you</s> <v>have to</v>…? · <v>Does</v> <s>she</s> <v>have to</v>…?", "Do you have to go? – Yes, I do."]
    ],
    questions: [
      { q: "You must ___ quiet in the library.", answers: ["be", "to be", "being"], why: "Sau must dùng động từ nguyên mẫu, không có to: must be" },
      { q: "My brother ___ to get up early on Monday.", answers: ["has", "have", "must"], why: "My brother = he → has to" },
      { q: "We ___ to wear a uniform at school.", answers: ["have", "has", "must"], why: "We → have to (must không đi với to)" },
      { q: "Children must ___ across the road with an adult.", answers: ["walk", "walks", "to walk"], why: "Sau must dùng nguyên mẫu, không có to: must walk" },
      { q: "She has to ___ her room every Saturday.", answers: ["tidy", "tidies", "tidying"], why: "Sau has to, động từ giữ nguyên: tidy" }
    ]
  },
  {
    level: "A1", category: "Nouns & Determiners", topic: "a / an / the", topicVi: "Mạo từ a / an / the",
    explain: [
      "Use a before consonant sounds and an before vowel sounds (a, e, i, o, u). Use the when we know which one.",
      "Dùng a trước âm phụ âm, an trước âm nguyên âm (a, e, i, o, u). Dùng the khi đã biết rõ là vật nào."
    ],
    formula: "a dog · a banana · an apple · an egg · the sun · I've got a cat. The cat is white.",
    examples: [
      ["I have an orange and a banana.", "Tôi có một quả cam và một quả chuối."],
      ["Look at the moon!", "Nhìn mặt trăng kìa!"],
      ["She's got a dog. The dog is very big.", "Cô ấy có một con chó. Con chó rất to."]
    ],
    forms: [
      ["a", "<e>a</e> + từ bắt đầu bằng phụ âm (b, c, d…)", "I've got a dog."],
      ["an", "<e>an</e> + từ bắt đầu bằng nguyên âm (a, e, i, o, u)", "She is eating an apple."],
      ["the", "<e>the</e> + vật duy nhất / vật đã nhắc đến", "I've got a cat. The cat is white."]
    ],
    questions: [
      { q: "My dad has got ___ umbrella.", answers: ["an", "a", "some"], why: "umbrella bắt đầu bằng nguyên âm u- → an umbrella" },
      { q: "It's ___ big red ball.", answers: ["a", "an", "some"], why: "big bắt đầu bằng phụ âm b- → a big red ball" },
      { q: "Look at ___ sun. It's very hot today.", answers: ["the", "a", "an"], why: "Chỉ có một mặt trời → the sun" },
      { q: "I've got a cat. ___ cat's name is Kitty.", answers: ["The", "A", "An"], why: "Con mèo đã nhắc ở câu trước → The cat" },
      { q: "He is eating ___ orange.", answers: ["an", "a", "two"], why: "orange bắt đầu bằng nguyên âm o- → an orange" }
    ]
  },
  {
    level: "A1", category: "Nouns & Determiners", topic: "Plural nouns (regular and irregular)", topicVi: "Danh từ số nhiều (có quy tắc và bất quy tắc)",
    explain: [
      "To make most nouns plural, add -s or -es. Some nouns are irregular: child → children, mouse → mice.",
      "Hầu hết danh từ số nhiều được tạo bằng cách thêm -s hoặc -es. Một số danh từ bất quy tắc: child → children, mouse → mice."
    ],
    formula: "cat → cats · box → boxes · baby → babies · man → men · foot → feet · child → children · sheep → sheep",
    examples: [
      ["I have two brothers.", "Tôi có hai anh trai."],
      ["There are three mice in the kitchen.", "Có ba con chuột trong bếp."],
      ["The children are playing with the boxes.", "Bọn trẻ đang chơi với những cái hộp."]
    ],
    forms: [
      ["-s", "cat<e>s</e> · dog<e>s</e> · toe<e>s</e>", "I have two cats."],
      ["-es", "box<e>es</e> · bus<e>es</e> · watch<e>es</e>", "There are two boxes."],
      ["-y", "baby → bab<e>ies</e> · lady → lad<e>ies</e>", "The babies are sleeping."],
      ["bất quy tắc", "man → <e>men</e> · foot → <e>feet</e> · child → <e>children</e>", "The men are playing football."],
      ["giữ nguyên", "sheep → <e>sheep</e> · fish → <e>fish</e>", "I can see three sheep."]
    ],
    questions: [
      { q: "I can see three ___ in the field.", answers: ["sheep", "sheeps", "sheepes"], why: "'sheep' số nhiều vẫn là sheep, không thêm -s" },
      { q: "We have got ten ___ on our feet.", answers: ["toes", "toe", "toees"], why: "toe số nhiều chỉ thêm -s: toes" },
      { q: "There are five ___ in my group.", answers: ["children", "childs", "childrens"], why: "child số nhiều bất quy tắc → children (không thêm -s)" },
      { q: "My mum bought two ___ of fruit.", answers: ["boxes", "boxs", "box"], why: "box tận cùng -x → thêm -es: boxes" },
      { q: "The ___ are playing football.", answers: ["men", "mans", "mens"], why: "man số nhiều bất quy tắc → men" }
    ]
  },
  {
    level: "A1", category: "Nouns & Determiners", topic: "this / that / these / those", topicVi: "Từ chỉ định: this / that / these / those",
    explain: [
      "Use this and these for things near you, that and those for things far away. This and that are for one thing; these and those are for more than one.",
      "This / these dùng cho vật ở gần, that / those cho vật ở xa. This / that dùng cho một vật, these / those dùng cho nhiều vật."
    ],
    formula: "near: this book · these books · far: that book · those books",
    examples: [
      ["This is my pencil.", "Đây là bút chì của tôi."],
      ["Look at those birds in the sky!", "Nhìn những con chim trên trời kia kìa!"],
      ["These shoes are new.", "Đôi giày này mới."]
    ],
    forms: [
      ["this", "<e>this</e> + 1 vật ở gần", "This book is new."],
      ["these", "<e>these</e> + nhiều vật ở gần", "These apples are red."],
      ["that", "<e>that</e> + 1 vật ở xa", "Look at that plane!"],
      ["those", "<e>those</e> + nhiều vật ở xa", "Those cows are brown."]
    ],
    questions: [
      { q: "___ apples here are red.", answers: ["These", "This", "That"], why: "apples số nhiều + 'here' (gần) → These" },
      { q: "Look at ___ plane up there!", answers: ["that", "these", "those"], why: "plane số ít + 'up there' (xa) → that" },
      { q: "Is ___ your bag here on my chair?", answers: ["this", "these", "those"], why: "bag số ít + 'here' (gần) → this" },
      { q: "___ cows over there are brown.", answers: ["Those", "This", "These"], why: "cows số nhiều + 'over there' (xa) → Those" },
      { q: "I like ___ shoes I'm wearing.", answers: ["these", "this", "that"], why: "shoes số nhiều, đang mang trên chân (gần) → these" }
    ]
  },
  {
    level: "A1", category: "Nouns & Determiners", topic: "some / any", topicVi: "Lượng từ some / any",
    explain: [
      "Use some in positive sentences. Use any in negative sentences and questions.",
      "Dùng some trong câu khẳng định. Dùng any trong câu phủ định và câu hỏi."
    ],
    formula: "+ There are some eggs. · − There aren't any eggs. · ? Are there any eggs?",
    examples: [
      ["I've got some sweets.", "Tôi có một ít kẹo."],
      ["We haven't got any milk.", "Nhà mình không còn chút sữa nào."],
      ["Are there any cats in the garden?", "Có con mèo nào trong vườn không?"]
    ],
    forms: [
      ["+", "<e>some</e> + danh từ (câu khẳng định)", "There are some eggs."],
      ["−", "not … <e>any</e> + danh từ (câu phủ định)", "There aren't any eggs."],
      ["?", "… <e>any</e> + danh từ? (câu hỏi)", "Are there any eggs? – Yes, there are."]
    ],
    questions: [
      { q: "There are ___ books on the desk.", answers: ["some", "any", "a"], why: "Câu khẳng định + danh từ số nhiều → some" },
      { q: "I haven't got ___ pets.", answers: ["any", "some", "a"], why: "Câu phủ định (haven't) → any" },
      { q: "Are there ___ bananas in the kitchen?", answers: ["any", "a", "an"], why: "Câu hỏi → any" },
      { q: "She wants ___ water.", answers: ["some", "any", "an"], why: "Câu khẳng định → some water" },
      { q: "There isn't ___ juice in the fridge.", answers: ["any", "some", "a"], why: "Câu phủ định (isn't) → any" }
    ]
  },
  {
    level: "A1", category: "Nouns & Determiners", topic: "there is / there are", topicVi: "Cấu trúc there is / there are",
    explain: [
      "Use there is with one thing and there are with two or more things.",
      "Dùng there is với một vật và there are với hai vật trở lên."
    ],
    formula: "There is a cat. · There are two cats. · − There isn't / There aren't · ? Is there…? Are there…?",
    examples: [
      ["There is a ball in the box.", "Có một quả bóng trong hộp."],
      ["There are four chairs in the kitchen.", "Có bốn cái ghế trong bếp."],
      ["Is there a park near your house?", "Gần nhà bạn có công viên không?"]
    ],
    forms: [
      ["+", "<s>There</s> <v>is</v> + 1 vật · <s>There</s> <v>are</v> + nhiều vật", "There are two cats."],
      ["−", "<s>There</s> <v>isn't</v> · <s>There</s> <v>aren't</v>", "There aren't any chairs."],
      ["?", "<v>Is</v> <s>there</s>…? · <v>Are</v> <s>there</s>…?", "Is there a cat? – Yes, there is."]
    ],
    questions: [
      { q: "There ___ a dog in the garden.", answers: ["is", "are", "am"], why: "a dog (một con) → There is" },
      { q: "There ___ six eggs in the box.", answers: ["are", "is", "be"], why: "six eggs (số nhiều) → There are" },
      { q: "___ there any milk in the cup?", answers: ["Is", "Are", "Do"], why: "milk không đếm được → Is there…?" },
      { q: "There ___ any chairs in the room.", answers: ["aren't", "isn't", "not"], why: "chairs số nhiều, câu phủ định → aren't" },
      { q: "How many children ___ there in your class?", answers: ["are", "is", "be"], why: "children số nhiều → How many children are there…?" }
    ]
  },
  {
    level: "A1", category: "Pronouns & Possessives", topic: "I / me / my / mine", topicVi: "Đại từ và sở hữu: I / me / my / mine",
    explain: [
      "I is the subject, me is the object, my goes before a noun, and mine is used alone.",
      "I làm chủ ngữ, me làm tân ngữ, my đứng trước danh từ, còn mine đứng một mình (nghĩa là của tôi)."
    ],
    formula: "I – me – my – mine · you – you – your – yours · he – him – his – his · she – her – her – hers",
    examples: [
      ["I like my new bike.", "Tôi thích chiếc xe đạp mới của tôi."],
      ["Can you help me?", "Bạn giúp tôi được không?"],
      ["This bag is mine.", "Cái túi này là của tôi."]
    ],
    forms: [
      ["chủ ngữ", "<e>I</e> · <e>you</e> · <e>he</e> · <e>she</e> · <e>we</e> · <e>they</e>", "I am eight years old."],
      ["tân ngữ", "<e>me</e> · <e>you</e> · <e>him</e> · <e>her</e> · <e>us</e> · <e>them</e>", "Please give me the ball."],
      ["my", "<e>my</e> · <e>your</e> · <e>his</e> · <e>her</e> + danh từ", "This is my teacher."],
      ["mine", "<e>mine</e> · <e>yours</e> · <e>his</e> · <e>hers</e> (không có danh từ phía sau)", "This pencil is mine."]
    ],
    questions: [
      { q: "___ am eight years old.", answers: ["I", "Me", "My"], why: "Đứng đầu câu làm chủ ngữ → I" },
      { q: "Please give ___ the ball.", answers: ["me", "I", "my"], why: "Sau động từ give → dùng tân ngữ me" },
      { q: "This is ___ teacher, Miss Lan.", answers: ["my", "mine", "me"], why: "Trước danh từ teacher → my" },
      { q: "That pencil is not yours. It is ___.", answers: ["mine", "my", "me"], why: "Không có danh từ phía sau → mine (= my pencil)" },
      { q: "She is my friend. I play with ___ every day.", answers: ["her", "she", "hers"], why: "Sau play with → dùng tân ngữ her" }
    ]
  },
  {
    level: "A1", category: "Pronouns & Possessives", topic: "Possessive 's", topicVi: "Sở hữu cách 's",
    explain: [
      "Add 's to a person or animal to show who has something. With plural nouns ending in -s, add only '.",
      "Thêm 's sau người hoặc con vật để chỉ sự sở hữu. Với danh từ số nhiều tận cùng bằng -s, chỉ thêm dấu '."
    ],
    formula: "Tom's bike · my sister's room · the dog's ball · my parents' car · the children's toys",
    examples: [
      ["This is Anna's bag.", "Đây là cái túi của Anna."],
      ["The cat's bed is soft.", "Giường của con mèo rất mềm."],
      ["My grandparents' house is big.", "Nhà của ông bà tôi rất to."]
    ],
    forms: [
      ["'s", "người / con vật + <e>'s</e> + đồ vật", "This is Tom's bike."],
      ["s'", "số nhiều có -s + <e>'</e>", "This is my parents' car."],
      ["bất quy tắc", "children / men + <e>'s</e>", "These are the children's toys."]
    ],
    questions: [
      { q: "This is ___ book.", answers: ["Ben's", "Bens", "Ben"], why: "Cuốn sách của Ben → Ben's book" },
      { q: "The ___ tail is long.", answers: ["dog's", "dogs", "dog"], why: "Cái đuôi của con chó → dog's tail" },
      { q: "My ___ name is Mai.", answers: ["mother's", "mothers", "mother"], why: "Tên của mẹ → mother's name" },
      { q: "These are the ___ toys.", answers: ["children's", "childrens'", "childrens"], why: "children đã là số nhiều (không có -s) → thêm 's: children's" },
      { q: "My two ___ bedroom is big.", answers: ["brothers'", "brother's", "brothers"], why: "two brothers số nhiều có -s → chỉ thêm ': brothers'" }
    ]
  },
  {
    level: "A1", category: "Adjectives & Adverbs", topic: "Comparatives and superlatives (short adjectives)", topicVi: "So sánh hơn và so sánh nhất (tính từ ngắn)",
    explain: [
      "Add -er to compare two things and -est to say something is number one. Use than after the comparative and the before the superlative.",
      "Thêm -er để so sánh hai vật, thêm -est để nói vật đứng nhất. Dùng than sau so sánh hơn và the trước so sánh nhất."
    ],
    formula: "tall → taller → the tallest · big → bigger → the biggest · happy → happier → the happiest",
    examples: [
      ["An elephant is bigger than a dog.", "Con voi to hơn con chó."],
      ["My dad is taller than my mum.", "Bố tôi cao hơn mẹ tôi."],
      ["Giraffes are the tallest animals.", "Hươu cao cổ là loài vật cao nhất."]
    ],
    forms: [
      ["-er / -est", "tall<e>er</e> · the tall<e>est</e>", "Lily is the tallest girl."],
      ["gấp đôi", "big → bigg<e>er</e> · the bigg<e>est</e> · hot → hott<e>er</e>", "A cat is bigger than a mouse."],
      ["-y", "happy → happ<e>ier</e> · the happ<e>iest</e> · heavy → heav<e>ier</e>", "My bag is heavier than yours."],
      ["than / the", "so sánh hơn + <e>than</e> · <e>the</e> + so sánh nhất", "Today is hotter than yesterday."]
    ],
    questions: [
      { q: "A cat is ___ than a mouse.", answers: ["bigger", "biger", "big"], why: "Có 'than' → so sánh hơn; big gấp đôi g: bigger" },
      { q: "Lily is the ___ girl in our class.", answers: ["tallest", "taller", "tall"], why: "Có 'the … in our class' → so sánh nhất: tallest" },
      { q: "My bag is ___ than your bag.", answers: ["heavier", "heavyer", "more heavy"], why: "heavy tận cùng -y → đổi thành -ier: heavier" },
      { q: "Today is ___ than yesterday.", answers: ["hotter", "hoter", "hottest"], why: "Có 'than'; hot gấp đôi t: hotter" },
      { q: "The blue whale is the ___ animal in the world.", answers: ["biggest", "bigger", "bigest"], why: "Có 'the … in the world' → biggest (gấp đôi g)" }
    ]
  },
  {
    level: "A1", category: "Adjectives & Adverbs", topic: "Adverbs of frequency", topicVi: "Trạng từ chỉ tần suất",
    explain: [
      "Always, usually, sometimes and never tell us how often. They go before the main verb but after be.",
      "Always, usually, sometimes, never cho biết mức độ thường xuyên. Chúng đứng trước động từ thường nhưng đứng sau động từ be."
    ],
    formula: "always (100%) · usually · sometimes · never (0%) · I always walk. · She is never late.",
    examples: [
      ["I always brush my teeth before bed.", "Tôi luôn đánh răng trước khi đi ngủ."],
      ["We sometimes eat pizza.", "Thỉnh thoảng chúng tôi ăn pizza."],
      ["My cat is never angry.", "Con mèo của tôi không bao giờ cáu."]
    ],
    forms: [
      ["always", "<e>always</e> (100%)", "I always walk to school."],
      ["usually", "<e>usually</e> (80%) · <e>sometimes</e> (50%)", "I sometimes eat noodles."],
      ["never", "<e>never</e> (0%)", "I never eat fish."],
      ["trước V", "<s>I</s> <e>usually</e> <v>go</v> · <s>She</s> <e>always</e> <v>goes</v>", "I usually go to school by bus."],
      ["sau be", "<s>He</s> <v>is</v> <e>always</e> · <s>She</s> <v>is</v> <e>never</e>", "Ben is always happy."]
    ],
    questions: [
      { q: "I ___ eat fish. I don't like it!", answers: ["never", "always", "usually"], why: "'I don't like it' → không bao giờ ăn → never" },
      { q: "Tom is ___ late. He gets up early every day.", answers: ["never", "always", "sometimes"], why: "Ngày nào cũng dậy sớm → không bao giờ trễ → never" },
      { q: "She ___ goes to bed at nine. She goes at nine every night.", answers: ["always", "never", "sometimes"], why: "Tối nào cũng đi ngủ lúc 9 giờ → always" },
      { q: "I ___ to school by bus.", answers: ["usually go", "go usually", "usually goes"], why: "Trạng từ tần suất đứng trước động từ thường; I → go" },
      { q: "Ben ___ happy. He smiles all the time.", answers: ["is always", "always is", "always are"], why: "Trạng từ tần suất đứng sau be: is always" }
    ]
  },
  {
    level: "A1", category: "Sentences & Questions", topic: "have got", topicVi: "Cấu trúc have got (có)",
    explain: [
      "Use have got / has got to talk about things you own and your family. Use has got with he, she, it.",
      "Dùng have got / has got để nói về đồ vật mình có hoặc người trong gia đình. Dùng has got với he, she, it."
    ],
    formula: "+ I have got (I've got) · she has got (she's got) · − haven't got / hasn't got · ? Have you got…?",
    examples: [
      ["I've got a new kite.", "Tôi có một con diều mới."],
      ["My sister has got long hair.", "Chị gái tôi có mái tóc dài."],
      ["Have you got a pet?", "Bạn có nuôi thú cưng không?"]
    ],
    forms: [
      ["+", "<s>I / You / We / They</s> <v>have got</v> ('ve got) · <s>He / She / It</s> <v>has got</v> ('s got)", "She has got two brothers."],
      ["−", "<s>I / They</s> <v>haven't got</v> · <s>He / She / It</s> <v>hasn't got</v>", "My dog hasn't got a long tail."],
      ["?", "<v>Have</v> <s>you</s> <v>got</v>…? · <v>Has</v> <s>she</s> <v>got</v>…?", "Have you got a pencil? – Yes, I have."]
    ],
    questions: [
      { q: "She ___ got two brothers.", answers: ["has", "have", "is"], why: "She là ngôi thứ 3 số ít → has got" },
      { q: "We have ___ a big garden.", answers: ["got", "get", "gots"], why: "Cấu trúc cố định: have got (không dùng get)" },
      { q: "___ you got a pencil?", answers: ["Have", "Has", "Do"], why: "Hỏi với you → Have you got…?" },
      { q: "My dog ___ got a long tail. It's short.", answers: ["hasn't", "haven't", "isn't"], why: "My dog = it, câu phủ định → hasn't got" },
      { q: "They ___ got a red car.", answers: ["have", "has", "are"], why: "They là số nhiều → have got" }
    ]
  },
  {
    level: "A1", category: "Sentences & Questions", topic: "Question words", topicVi: "Từ để hỏi",
    explain: [
      "Question words start questions: what (thing), where (place), who (person), how many (number), how old (age), whose (owner).",
      "Từ để hỏi: what (cái gì), where (ở đâu), who (ai), how many (bao nhiêu), how old (bao nhiêu tuổi), whose (của ai)."
    ],
    formula: "What…? · Where…? · Who…? · How many…? · How old…? · Whose…?",
    examples: [
      ["Where is my hat?", "Mũ của tôi ở đâu?"],
      ["How many sisters have you got?", "Bạn có mấy chị em gái?"],
      ["Whose shoes are these?", "Đây là giày của ai?"]
    ],
    forms: [
      ["What", "<e>What</e> → cái gì", "What is your name?"],
      ["Where", "<e>Where</e> → ở đâu", "Where do you live?"],
      ["Who", "<e>Who</e> → ai", "Who is that girl?"],
      ["How many", "<e>How many</e> + danh từ số nhiều → bao nhiêu", "How many legs has a spider got?"],
      ["How old", "<e>How old</e> → mấy tuổi", "How old is your brother?"],
      ["Whose", "<e>Whose</e> + danh từ → của ai", "Whose bag is this?"]
    ],
    questions: [
      { q: "___ is your name? – My name is Nam.", answers: ["What", "Who", "Where"], why: "Hỏi tên → What is your name?" },
      { q: "___ do you live? – In a small town.", answers: ["Where", "What", "Who"], why: "Trả lời là nơi chốn (In a small town) → Where" },
      { q: "___ legs has a spider got? – Eight.", answers: ["How many", "How old", "What"], why: "Trả lời là con số (Eight) → How many" },
      { q: "___ is your brother? – He's twelve.", answers: ["How old", "How many", "Who"], why: "Trả lời là tuổi (twelve) → How old" },
      { q: "___ bag is this? – It's Lucy's.", answers: ["Whose", "Who", "What"], why: "Trả lời 'It's Lucy's' (của ai) → Whose" }
    ]
  },
  {
    level: "A1", category: "Sentences & Questions", topic: "Imperatives", topicVi: "Câu mệnh lệnh",
    explain: [
      "Use the base verb to tell someone what to do. Use Don't + verb to tell someone not to do something.",
      "Dùng động từ nguyên mẫu để yêu cầu ai đó làm gì. Dùng Don't + động từ để bảo ai đó đừng làm gì."
    ],
    formula: "+ Open your book. · Sit down, please. · − Don't run! · Don't touch the dog!",
    examples: [
      ["Close the door, please.", "Làm ơn đóng cửa lại."],
      ["Don't eat in class.", "Đừng ăn trong lớp."],
      ["Look at the board.", "Hãy nhìn lên bảng."]
    ],
    forms: [
      ["+", "<v>Open</v> your book. · <v>Sit</v> down.", "Wash your hands."],
      ["−", "<v>Don't run</v>! · <v>Don't touch</v> …!", "Don't shout!"],
      ["please", "<e>Please</e> <v>sit</v> down. · <v>Turn</v> to page ten, <e>please</e>.", "Please sit down."]
    ],
    questions: [
      { q: "___ your hands before lunch.", answers: ["Wash", "Washes", "Washing"], why: "Câu mệnh lệnh bắt đầu bằng động từ nguyên mẫu: Wash" },
      { q: "___ shout! The baby is sleeping.", answers: ["Don't", "Not", "No"], why: "Mệnh lệnh phủ định → Don't + động từ" },
      { q: "Please ___ down.", answers: ["sit", "sits", "sitting"], why: "Sau please dùng động từ nguyên mẫu: sit" },
      { q: "___ touch the cooker. It's hot!", answers: ["Don't", "Doesn't", "Not"], why: "Cấm làm gì → Don't + động từ (không dùng Doesn't)" },
      { q: "___ to page ten, please.", answers: ["Turn", "Turns", "To turn"], why: "Câu mệnh lệnh bắt đầu bằng động từ nguyên mẫu: Turn" }
    ]
  },
  {
    level: "A1", category: "Sentences & Questions", topic: "like / love + -ing", topicVi: "like / love + -ing (thích làm gì)",
    explain: [
      "After like, love and hate we often use a verb with -ing.",
      "Sau like, love, hate ta thường dùng động từ thêm -ing."
    ],
    formula: "I like swimming. · She loves dancing. · He doesn't like cooking. · Do you like reading?",
    examples: [
      ["I love playing with my dog.", "Tôi rất thích chơi với con chó của tôi."],
      ["My dad likes fishing.", "Bố tôi thích câu cá."],
      ["Do you like drawing?", "Bạn có thích vẽ không?"]
    ],
    forms: [
      ["+", "<s>I</s> <v>like swimm</v><e>ing</e> · <s>She</s> <v>loves danc</v><e>ing</e>", "I like riding my bike."],
      ["−", "<s>I</s> <v>don't like cook</v><e>ing</e> · <s>He</s> <v>doesn't like cook</v><e>ing</e>", "We don't like washing the dishes."],
      ["?", "<v>Do</v> <s>you</s> <v>like read</v><e>ing</e>? · <v>Does</v> <s>he</s> <v>like read</v><e>ing</e>?", "Do you like reading? – Yes, I do."]
    ],
    questions: [
      { q: "I like ___ my bike.", answers: ["riding", "ride", "rides"], why: "Sau like dùng động từ thêm -ing: riding (bỏ e)" },
      { q: "She loves ___ to music.", answers: ["listening", "listen", "listens"], why: "Sau love dùng động từ -ing: listening" },
      { q: "We don't like ___ the dishes.", answers: ["washing", "wash", "washes"], why: "Sau like (cả câu phủ định) dùng -ing: washing" },
      { q: "Does your brother like ___ football?", answers: ["playing", "plays", "played"], why: "Sau like dùng -ing: playing" },
      { q: "My cat loves ___ in the sun.", answers: ["sleeping", "sleep", "sleeps"], why: "Sau love dùng -ing: sleeping" }
    ]
  },
  {
    level: "A1", category: "Sentences & Questions", topic: "and / but / or", topicVi: "Liên từ and / but / or",
    explain: [
      "Use and to add ideas, but to show a difference, and or to give a choice.",
      "Dùng and để nối thêm ý, but để chỉ sự trái ngược, or để đưa ra lựa chọn."
    ],
    formula: "and (+) · but (≠) · or (?) · I like cats and dogs. · I like cats, but not dogs. · Cats or dogs?",
    examples: [
      ["I've got a pen and a ruler.", "Tôi có một cây bút và một cây thước."],
      ["It's sunny but cold.", "Trời nắng nhưng lạnh."],
      ["Do you want milk or juice?", "Bạn muốn uống sữa hay nước ép?"]
    ],
    forms: [
      ["and", "<e>and</e> → thêm ý giống nhau (+)", "I like cats and dogs."],
      ["but", "<e>but</e> → ý ngược lại (≠)", "My house is small but nice."],
      ["or", "<e>or</e> → lựa chọn (?)", "Do you want rice or noodles?"]
    ],
    questions: [
      { q: "I like apples ___ bananas. They're my favourite fruits.", answers: ["and", "but", "or"], why: "Thích cả hai loại quả → and" },
      { q: "My house is small ___ very nice.", answers: ["but", "or", "so"], why: "small (nhỏ) ngược ý với very nice (rất đẹp) → but" },
      { q: "Is your cat black ___ white?", answers: ["or", "but", "so"], why: "Hỏi chọn một trong hai màu → or" },
      { q: "He can swim, ___ he can't ride a bike.", answers: ["but", "and", "or"], why: "Biết bơi ≠ không biết đi xe đạp → but" },
      { q: "Do you want rice ___ noodles for dinner?", answers: ["or", "but", "so"], why: "Hỏi chọn rice hay noodles → or" }
    ]
  },
  {
    level: "A2", category: "Tenses", topic: "Past simple: irregular verbs", topicVi: "Thì quá khứ đơn: động từ bất quy tắc",
    explain: [
      "Many common verbs do not add -ed in the past. You need to learn them: go → went, eat → ate.",
      "Nhiều động từ thông dụng không thêm -ed ở quá khứ. Cần học thuộc: go → went, eat → ate."
    ],
    formula: "go → went · see → saw · eat → ate · buy → bought · − didn't go · ? Did you go?",
    examples: [
      ["We went to the beach last summer.", "Hè năm ngoái chúng tôi đã đi biển."],
      ["I saw a rainbow yesterday.", "Hôm qua tôi đã nhìn thấy cầu vồng."],
      ["She didn't buy any sweets.", "Cô ấy đã không mua cái kẹo nào."]
    ],
    forms: [
      ["+", "<s>I / She / They</s> <v>went</v> · <v>saw</v> · <v>ate</v> · <v>bought</v>", "We went to the museum."],
      ["bất quy tắc", "have → <v>had</v> · break → <v>broke</v> · send → <v>sent</v>", "She sent me a postcard."],
      ["−", "<s>I / She / They</s> <v>didn't go</v>", "She didn't go to school."],
      ["?", "<v>Did</v> <s>you</s> <v>go</v>…?", "Did you see it? – Yes, I did."]
    ],
    questions: [
      { q: "Last night I ___ a strange dream.", answers: ["had", "haved", "have"], why: "Có 'Last night' → quá khứ; have bất quy tắc → had" },
      { q: "We ___ to the museum last Saturday.", answers: ["went", "goed", "go"], why: "Có 'last Saturday' → quá khứ của go là went (không phải goed)" },
      { q: "My brother ___ his leg last week.", answers: ["broke", "breaked", "broken"], why: "Có 'last week' → quá khứ của break là broke" },
      { q: "Did you ___ the pirate film?", answers: ["see", "saw", "seen"], why: "Sau Did, động từ trở về nguyên mẫu: see" },
      { q: "She ___ me a postcard from the island.", answers: ["sent", "sended", "send"], why: "Quá khứ của send là sent (không phải sended)" }
    ]
  },
  {
    level: "A2", category: "Tenses", topic: "Past continuous", topicVi: "Thì quá khứ tiếp diễn",
    explain: [
      "Use the past continuous for an action that was in progress at a time in the past: was / were + verb-ing.",
      "Thì quá khứ tiếp diễn diễn tả hành động đang xảy ra tại một thời điểm trong quá khứ: was / were + động từ -ing."
    ],
    formula: "+ I was reading · they were reading · − she wasn't reading · ? Were you reading?",
    examples: [
      ["At 8 o'clock I was having dinner.", "Lúc 8 giờ tôi đang ăn tối."],
      ["The children were playing in the snow.", "Bọn trẻ đang chơi đùa trong tuyết."],
      ["What were you doing at 3 pm?", "Lúc 3 giờ chiều bạn đang làm gì?"]
    ],
    forms: [
      ["+", "<s>I / He / She</s> <v>was read</v><e>ing</e> · <s>You / We / They</s> <v>were read</v><e>ing</e>", "I was reading at 7 o'clock."],
      ["−", "<s>She</s> <v>wasn't read</v><e>ing</e> · <s>They</s> <v>weren't read</v><e>ing</e>", "She wasn't sleeping."],
      ["?", "<v>Was</v> <s>he</s> <v>read</v><e>ing</e>…? · <v>Were</v> <s>you</s> <v>read</v><e>ing</e>…?", "Were you reading? – Yes, I was."]
    ],
    questions: [
      { q: "At 7 o'clock yesterday, I ___ my homework.", answers: ["was doing", "were doing", "am doing"], why: "Lúc 7 giờ hôm qua đang làm; I → was doing" },
      { q: "The birds ___ when we woke up.", answers: ["were singing", "was singing", "are singing"], why: "The birds số nhiều, đang hót lúc đó → were singing" },
      { q: "What ___ you doing at 10 o'clock last night?", answers: ["were", "was", "did"], why: "Hỏi với you ở quá khứ tiếp diễn → were" },
      { q: "She ___ sleeping at midnight. She was reading.", answers: ["wasn't", "weren't", "didn't"], why: "She → wasn't + -ing (không dùng didn't)" },
      { q: "It was ___ all day yesterday.", answers: ["raining", "rain", "rained"], why: "was + động từ -ing: was raining" }
    ]
  },
  {
    level: "A2", category: "Tenses", topic: "Present perfect (ever, never, just, already, yet)", topicVi: "Thì hiện tại hoàn thành (ever, never, just, already, yet)",
    explain: [
      "Use have / has + past participle for experiences and for things that happened very recently. Ever and yet are used in questions and negatives.",
      "Dùng have / has + quá khứ phân từ để nói về trải nghiệm hoặc việc vừa mới xảy ra. Ever và yet thường dùng trong câu hỏi và câu phủ định."
    ],
    formula: "have / has + past participle · Have you ever…? · I've never… · I've just / already… · I haven't… yet.",
    examples: [
      ["Have you ever seen a dolphin?", "Bạn đã bao giờ nhìn thấy cá heo chưa?"],
      ["I've just finished my lunch.", "Tôi vừa mới ăn trưa xong."],
      ["We haven't packed our bags yet.", "Chúng tôi vẫn chưa xếp đồ vào túi."]
    ],
    forms: [
      ["+", "<s>I / You / We / They</s> <v>have seen</v> · <s>He / She / It</s> <v>has seen</v>", "I've already seen it."],
      ["−", "<s>I</s> <v>haven't seen</v> … yet · <s>She</s> <v>hasn't seen</v>", "I haven't finished yet."],
      ["?", "<v>Have</v> <s>you</s> ever <v>seen</v>…? · <v>Has</v> <s>he</s> <v>seen</v>… yet?", "Have you ever been to Hue? – Yes, I have."],
      ["ever / never", "<e>ever</e> (đã bao giờ – câu hỏi) · <e>never</e> (chưa bao giờ)", "I've never eaten snake."],
      ["just / already / yet", "<e>just</e> (vừa mới) · <e>already</e> (đã… rồi) · <e>yet</e> (cuối câu hỏi / phủ định)", "She has just arrived."]
    ],
    questions: [
      { q: "Have you ___ been to a castle?", answers: ["ever", "yet", "ago"], why: "Hỏi 'đã bao giờ… chưa' → Have you ever…?" },
      { q: "I have ___ eaten snake. I don't want to try it!", answers: ["never", "ever", "yet"], why: "'I don't want to try it' → chưa bao giờ ăn → never" },
      { q: "She has ___ arrived. She's taking off her coat now.", answers: ["just", "yet", "ever"], why: "Vừa mới đến, đang cởi áo khoác → just" },
      { q: "Has Tom finished his homework ___?", answers: ["yet", "ever", "just"], why: "Câu hỏi 'đã… chưa', đứng cuối câu → yet" },
      { q: "We have ___ seen this film three times.", answers: ["already", "yet", "ever"], why: "Đã xem rồi, tới 3 lần → already" }
    ]
  },
  {
    level: "A2", category: "Tenses", topic: "be going to", topicVi: "Thì tương lai gần: be going to",
    explain: [
      "Use be going to for plans and for things we can see will happen soon.",
      "Dùng be going to để nói về dự định, hoặc điều sắp xảy ra mà ta có thể thấy trước."
    ],
    formula: "am / is / are going to + verb · − isn't / aren't going to · ? Are you going to…?",
    examples: [
      ["I'm going to visit my aunt next week.", "Tuần sau tôi sẽ đi thăm dì."],
      ["Look at those clouds! It's going to rain.", "Nhìn những đám mây kia kìa! Trời sắp mưa rồi."],
      ["Are you going to play tennis tomorrow?", "Ngày mai bạn có định chơi quần vợt không?"]
    ],
    forms: [
      ["+", "<s>I</s> <v>am going to</v> · <s>He / She</s> <v>is going to</v> · <s>We / They</s> <v>are going to</v> + động từ", "We are going to have a picnic."],
      ["−", "<s>I</s> <v>am not going to</v> · <s>He</s> <v>isn't going to</v> · <s>They</s> <v>aren't going to</v>", "They aren't going to watch TV."],
      ["?", "<v>Is</v> <s>she</s> <v>going to</v>…? · <v>Are</v> <s>you</s> <v>going to</v>…?", "Are you going to sing? – Yes, I am."]
    ],
    questions: [
      { q: "We ___ going to have a picnic on Sunday.", answers: ["are", "is", "will"], why: "We là số nhiều → are going to" },
      { q: "Be careful! You're going to ___!", answers: ["fall", "falling", "fell"], why: "Sau going to dùng động từ nguyên mẫu: fall" },
      { q: "My dad is going ___ a new car.", answers: ["to buy", "buy", "buying"], why: "Cấu trúc be going to + động từ: going to buy" },
      { q: "___ she going to sing at the party?", answers: ["Is", "Does", "Will"], why: "She → hỏi bằng Is she going to…?" },
      { q: "They ___ going to watch TV tonight. They're going to read.", answers: ["aren't", "isn't", "don't"], why: "They số nhiều, câu phủ định → aren't going to" }
    ]
  },
  {
    level: "A2", category: "Tenses", topic: "will for predictions", topicVi: "Thì tương lai đơn: will (dự đoán)",
    explain: [
      "Use will + verb to say what we think will happen in the future.",
      "Dùng will + động từ để dự đoán điều sẽ xảy ra trong tương lai."
    ],
    formula: "+ will + verb (I'll, she'll) · − won't + verb · ? Will it…? · I think… will…",
    examples: [
      ["I think it will be sunny tomorrow.", "Tôi nghĩ ngày mai trời sẽ nắng."],
      ["People will live on the moon one day.", "Một ngày nào đó con người sẽ sống trên mặt trăng."],
      ["Don't worry, you won't be late.", "Đừng lo, bạn sẽ không bị muộn đâu."]
    ],
    forms: [
      ["+", "<s>I / She / They</s> <v>will</v> ('ll) + động từ", "I think it will rain."],
      ["−", "<s>I / She / They</s> <v>won't</v> + động từ", "She won't like this film."],
      ["?", "<v>Will</v> <s>it / you</s> + động từ…?", "Will it snow? – Yes, it will."]
    ],
    questions: [
      { q: "I think our team ___ win the match.", answers: ["will", "wills", "is"], why: "Dự đoán với 'I think' → will (không thêm -s)" },
      { q: "In the future, robots will ___ the housework.", answers: ["do", "to do", "doing"], why: "Sau will dùng động từ nguyên mẫu: do" },
      { q: "She ___ like this film. It's too scary for her.", answers: ["won't", "willn't", "doesn't will"], why: "Phủ định của will là won't" },
      { q: "___ it snow tomorrow?", answers: ["Will", "Does", "Is"], why: "Hỏi dự đoán tương lai → Will it…?" },
      { q: "Maybe we'll ___ a dinosaur egg one day!", answers: ["find", "found", "finding"], why: "Sau will ('ll) dùng động từ nguyên mẫu: find" }
    ]
  },
  {
    level: "A2", category: "Prepositions", topic: "Time: in, on, at, before, after, until, during", topicVi: "Giới từ thời gian: in, on, at, before, after, until, during",
    explain: [
      "Use in for months and years, on for days and dates, and at for times. Before, after, until and during show order and how long.",
      "Dùng in với tháng, năm; on với thứ, ngày; at với giờ. Before, after, until, during cho biết thứ tự và khoảng thời gian."
    ],
    formula: "in July · in 2025 · on 5th May · at midnight · before / after lunch · until 6 pm · during the lesson",
    examples: [
      ["My birthday is in June.", "Sinh nhật tôi vào tháng Sáu."],
      ["Wash your hands before dinner.", "Hãy rửa tay trước bữa tối."],
      ["Don't talk during the test.", "Đừng nói chuyện trong lúc làm bài kiểm tra."]
    ],
    forms: [
      ["in", "<e>in</e> + tháng / năm / mùa", "We went there in August."],
      ["on", "<e>on</e> + ngày / thứ", "I was born on 3rd March."],
      ["at", "<e>at</e> + giờ · <e>at</e> midnight", "I go to bed at 9 o'clock."],
      ["before / after", "<e>before</e> (trước khi) · <e>after</e> (sau khi)", "Brush your teeth before bed."],
      ["until", "<e>until</e> → cho đến khi", "The shop is open until 9 pm."],
      ["during", "<e>during</e> + sự việc → trong suốt", "I fell asleep during the film."]
    ],
    questions: [
      { q: "We went to the mountains ___ August.", answers: ["in", "on", "at"], why: "Tháng (August) → in" },
      { q: "I fell asleep ___ the film.", answers: ["during", "until", "at"], why: "Trong lúc phim đang chiếu → during the film" },
      { q: "The shop is open ___ 9 o'clock in the evening. Then it closes.", answers: ["until", "during", "in"], why: "Mở cửa cho đến 9 giờ rồi đóng → until" },
      { q: "Brush your teeth ___ you go to bed.", answers: ["before", "during", "until"], why: "Đánh răng trước khi đi ngủ → before" },
      { q: "My cousin was born ___ 3rd March.", answers: ["on", "in", "at"], why: "Ngày cụ thể (3rd March) → on" }
    ]
  },
  {
    level: "A2", category: "Prepositions", topic: "Movement: into, out of, across, along, through, up, down", topicVi: "Chuyển động: into, out of, across, along, through, up, down",
    explain: [
      "Prepositions of movement show where someone or something is going.",
      "Giới từ chỉ sự chuyển động cho biết người hoặc vật di chuyển theo hướng nào."
    ],
    formula: "into · out of · across · along · through · up · down",
    examples: [
      ["The frog jumped into the pond.", "Con ếch nhảy xuống ao."],
      ["We walked along the beach.", "Chúng tôi đi bộ dọc bãi biển."],
      ["The train went through a long tunnel.", "Tàu hỏa chạy xuyên qua một đường hầm dài."]
    ],
    forms: [
      ["into", "<e>into</e> → đi vào trong", "The cat ran into the house."],
      ["out of", "<e>out of</e> → ra khỏi", "Take the books out of your bag."],
      ["across", "<e>across</e> → băng qua (bên này sang bên kia)", "Walk across the road."],
      ["through", "<e>through</e> → xuyên qua", "The bird flew through the window."],
      ["up / down", "<e>up</e> → lên · <e>down</e> → xuống", "The monkey climbed up the tree."],
      ["along", "<e>along</e> → dọc theo", "We walked along the river."]
    ],
    questions: [
      { q: "The cat ran ___ the house and hid under the bed.", answers: ["into", "out of", "between"], why: "Chạy vào bên trong nhà rồi trốn → into" },
      { q: "Look both ways before you walk ___ the road.", answers: ["across", "through", "into"], why: "Đi băng qua đường → across the road" },
      { q: "The monkey climbed ___ the tree to get the bananas.", answers: ["up", "down", "out of"], why: "Leo lên cây để lấy chuối → up" },
      { q: "The bird flew in ___ the open window.", answers: ["through", "across", "along"], why: "Bay xuyên qua cửa sổ đang mở → through" },
      { q: "We took the books ___ our bags and opened them.", answers: ["out of", "into", "across"], why: "Lấy sách ra khỏi cặp → out of" }
    ]
  },
  {
    level: "A2", category: "Prepositions", topic: "by / with / for", topicVi: "Giới từ by / with / for",
    explain: [
      "Use by for transport (by bus), with for people or tools (with my friend, with a pen), and for to show purpose or who gets something (for you).",
      "Dùng by với phương tiện (by bus), with với người đi cùng hoặc dụng cụ (with a pen), for để chỉ mục đích hoặc người nhận (for you)."
    ],
    formula: "by bus / by car / by train · with my friend / with a knife · a present for you · go for a walk",
    examples: [
      ["I go to school by bike.", "Tôi đi học bằng xe đạp."],
      ["She cut the paper with scissors.", "Cô ấy cắt giấy bằng kéo."],
      ["This cake is for my grandma.", "Cái bánh này dành cho bà tôi."]
    ],
    forms: [
      ["by", "<e>by</e> + phương tiện (bus, car, boat)", "We go to school by bus."],
      ["with", "<e>with</e> + người (cùng với) / đồ dùng (bằng)", "I write with a pen."],
      ["for", "<e>for</e> + người nhận · go <e>for</e> a walk", "This present is for you."]
    ],
    questions: [
      { q: "We travelled to the island ___ boat.", answers: ["by", "with", "for"], why: "Đi bằng phương tiện → by boat" },
      { q: "I played in the park ___ my cousins.", answers: ["with", "by", "for"], why: "Chơi cùng với người → with my cousins" },
      { q: "This present is ___ you. Happy birthday!", answers: ["for", "with", "by"], why: "Món quà dành cho bạn → for you" },
      { q: "He wrote his name ___ a blue pen.", answers: ["with", "by", "for"], why: "Viết bằng dụng cụ (cây bút) → with" },
      { q: "Let's go ___ a walk after lunch.", answers: ["for", "by", "with"], why: "Cụm cố định: go for a walk" }
    ]
  },
  {
    level: "A2", category: "Modals", topic: "could, should, might, may", topicVi: "Động từ khuyết thiếu could, should, might, may",
    explain: [
      "Could is the past of can and is also used for polite requests. Should gives advice. Might and may mean something is possible.",
      "Could là quá khứ của can và còn dùng để nhờ vả lịch sự. Should dùng để khuyên. Might và may nghĩa là có thể sẽ xảy ra."
    ],
    formula: "could (past ability / polite request) · should (advice) · might / may (maybe) + base verb",
    examples: [
      ["I could swim when I was five.", "Tôi đã biết bơi khi lên năm tuổi."],
      ["You should drink more water.", "Bạn nên uống nhiều nước hơn."],
      ["Take an umbrella. It might rain.", "Mang theo ô đi. Trời có thể mưa đấy."]
    ],
    forms: [
      ["+", "<s>I / You / She</s> <v>could / should / might / may</v> + động từ nguyên mẫu", "You should rest."],
      ["−", "<s>I</s> <v>couldn't</v> · <s>You</s> <v>shouldn't</v> · <s>It</s> <v>might not</v> + động từ", "I couldn't read."],
      ["?", "<v>Could</v> <s>you</s> <v>help</v> me? · <v>Should</v> <s>I</s> <v>go</v>?", "Could you help me? – Sure!"],
      ["could", "<v>could</v> → đã có thể (quá khứ) / nhờ lịch sự", "I could swim when I was five."],
      ["should", "<v>should</v> → nên (lời khuyên)", "You should see a doctor."],
      ["might / may", "<v>might</v> / <v>may</v> → có lẽ", "It may rain later."]
    ],
    questions: [
      { q: "When I was three, I ___ read.", answers: ["couldn't", "shouldn't", "mightn't"], why: "Lúc 3 tuổi chưa biết đọc (quá khứ) → couldn't" },
      { q: "You've got a bad cold. You ___ stay at home and rest.", answers: ["should", "shouldn't", "couldn't"], why: "Bị cảm → lời khuyên nên ở nhà → should" },
      { q: "I'm not sure, but I ___ go to the party. I'll tell you tomorrow.", answers: ["might", "must", "can't"], why: "'I'm not sure' → có lẽ sẽ đi → might" },
      { q: "___ you help me with this heavy box, please?", answers: ["Could", "Should", "Might"], why: "Nhờ giúp lịch sự → Could you…?" },
      { q: "Take your coat. It ___ be cold later.", answers: ["may", "mustn't", "shouldn't"], why: "Có lẽ trời sẽ lạnh → may" }
    ]
  },
  {
    level: "A2", category: "Nouns & Determiners", topic: "Countable and uncountable nouns", topicVi: "Danh từ đếm được và không đếm được",
    explain: [
      "Countable nouns can be counted (one apple, two apples). Uncountable nouns cannot be counted and have no plural (water, bread, money).",
      "Danh từ đếm được có thể đếm (one apple, two apples). Danh từ không đếm được thì không đếm trực tiếp và không có số nhiều (water, bread, money)."
    ],
    formula: "countable: an egg · two eggs · How many eggs? · uncountable: some bread · How much bread? · a glass of milk",
    examples: [
      ["There are three eggs in the fridge.", "Có ba quả trứng trong tủ lạnh."],
      ["Can I have some bread, please?", "Cho tôi xin một ít bánh mì nhé?"],
      ["I drink a glass of milk every day.", "Tôi uống một cốc sữa mỗi ngày."]
    ],
    forms: [
      ["đếm được", "<e>a / an</e> + 1 vật · số nhiều thêm <e>-s</e>", "I have an egg and two apples."],
      ["không đếm được", "water · bread · milk · cheese → không có <e>a</e>, không thêm <e>-s</e>", "Can I have some water?"],
      ["How…?", "<e>How many</e> + đếm được · <e>How much</e> + không đếm được", "How much bread do we need?"],
      ["đơn vị", "a <e>glass</e> of milk · two <e>bottles</e> of juice", "I bought two bottles of juice."]
    ],
    questions: [
      { q: "Can I have some ___, please?", answers: ["water", "waters", "a water"], why: "water không đếm được → không thêm -s, không có a" },
      { q: "There ___ some cheese on the plate.", answers: ["is", "are", "be"], why: "cheese không đếm được → dùng is" },
      { q: "I bought two ___ of orange juice.", answers: ["bottles", "bottle", "glass"], why: "Có 'two' → số nhiều: bottles" },
      { q: "My grandma gave me ___ money for my birthday.", answers: ["some", "a", "many"], why: "money không đếm được → some (không dùng a, many)" },
      { q: "We need some ___ for the sandwiches.", answers: ["bread", "breads", "a bread"], why: "bread không đếm được → không thêm -s, không có a" }
    ]
  },
  {
    level: "A2", category: "Nouns & Determiners", topic: "much / many / a lot of / a few / a little", topicVi: "Lượng từ: much / many / a lot of / a few / a little",
    explain: [
      "Use many and a few with countable nouns, and much and a little with uncountable nouns. A lot of works with both.",
      "Dùng many và a few với danh từ đếm được, much và a little với danh từ không đếm được. A lot of dùng được với cả hai."
    ],
    formula: "many / a few + books · much / a little + milk · a lot of + books / milk · How many…? · How much…?",
    examples: [
      ["How many cousins have you got?", "Bạn có bao nhiêu anh chị em họ?"],
      ["There isn't much sugar in my tea.", "Trà của tôi không có nhiều đường."],
      ["I've got a few friends in this town.", "Tôi có vài người bạn ở thị trấn này."]
    ],
    forms: [
      ["many", "<e>many</e> / <e>a few</e> + danh từ đếm được số nhiều", "She has a few friends."],
      ["much", "<e>much</e> / <e>a little</e> + danh từ không đếm được", "There isn't much milk."],
      ["a lot of", "<e>a lot of</e> + cả hai loại", "We saw a lot of animals."],
      ["How…?", "<e>How many</e> + đếm được · <e>How much</e> + không đếm được", "How many apples did you eat?"]
    ],
    questions: [
      { q: "How ___ apples did you eat?", answers: ["many", "much", "a lot of"], why: "apples đếm được → How many" },
      { q: "There isn't ___ milk in the fridge.", answers: ["much", "many", "a few"], why: "milk không đếm được, câu phủ định → much" },
      { q: "I put ___ salt in the soup. Just a bit.", answers: ["a little", "a few", "many"], why: "salt không đếm được, 'just a bit' → a little" },
      { q: "She has ___ friends at school. About three.", answers: ["a few", "a little", "much"], why: "friends đếm được, khoảng 3 → a few" },
      { q: "We saw ___ animals at the zoo. More than fifty!", answers: ["a lot of", "a little", "much"], why: "Hơn 50 con, câu khẳng định → a lot of" }
    ]
  },
  {
    level: "A2", category: "Adjectives & Adverbs", topic: "Long and irregular comparatives / superlatives", topicVi: "So sánh với tính từ dài và bất quy tắc",
    explain: [
      "With long adjectives, use more and the most. Some adjectives are irregular: good → better → best, bad → worse → worst.",
      "Với tính từ dài, dùng more và the most. Một số tính từ bất quy tắc: good → better → best, bad → worse → worst."
    ],
    formula: "beautiful → more beautiful → the most beautiful · good → better → the best · bad → worse → the worst",
    examples: [
      ["This book is more interesting than that one.", "Cuốn sách này thú vị hơn cuốn kia."],
      ["She is the best singer in our school.", "Cô ấy là người hát hay nhất trường tôi."],
      ["My cold is worse today.", "Hôm nay tôi bị cảm nặng hơn."]
    ],
    forms: [
      ["tính từ dài", "<e>more</e> beautiful · <e>the most</e> beautiful", "This puzzle is more difficult."],
      ["good", "good → <e>better</e> → <e>the best</e>", "Your English is better than mine."],
      ["bad", "bad → <e>worse</e> → <e>the worst</e>", "Today is worse than yesterday."]
    ],
    questions: [
      { q: "This puzzle is ___ than the last one.", answers: ["more difficult", "difficulter", "most difficult"], why: "difficult là tính từ dài + 'than' → more difficult" },
      { q: "Maths is my ___ subject. I always get top marks.", answers: ["best", "goodest", "better"], why: "Môn giỏi nhất → good → best (bất quy tắc)" },
      { q: "The weather today is ___ than yesterday. It's raining and very cold.", answers: ["worse", "badder", "worst"], why: "Có 'than' → so sánh hơn của bad là worse" },
      { q: "It's the ___ beautiful garden in the town.", answers: ["most", "more", "much"], why: "Có 'the … in the town' + tính từ dài → most beautiful" },
      { q: "Your English is ___ than mine.", answers: ["better", "gooder", "more good"], why: "Có 'than' → so sánh hơn của good là better" }
    ]
  },
  {
    level: "A2", category: "Adjectives & Adverbs", topic: "too / enough", topicVi: "too / enough (quá / đủ)",
    explain: [
      "Too means more than we want or need. Enough means as much as we need. Too goes before the adjective; enough goes after it.",
      "Too nghĩa là quá (nhiều hơn mức cần). Enough nghĩa là đủ. Too đứng trước tính từ; enough đứng sau tính từ."
    ],
    formula: "too + adjective (too hot) · adjective + enough (big enough) · not + adjective + enough · enough + noun",
    examples: [
      ["This tea is too hot to drink.", "Trà này nóng quá, không uống được."],
      ["He isn't tall enough to reach the shelf.", "Cậu ấy không đủ cao để với tới cái kệ."],
      ["We have enough chairs for everyone.", "Chúng ta có đủ ghế cho mọi người."]
    ],
    forms: [
      ["too", "<e>too</e> + tính từ → quá (nên không được)", "It's too heavy."],
      ["enough", "tính từ + <e>enough</e> → đủ", "She is old enough."],
      ["not … enough", "<e>not</e> + tính từ + <e>enough</e> → không đủ", "The water isn't warm enough."],
      ["enough + N", "<e>enough</e> + danh từ", "Have we got enough money?"]
    ],
    questions: [
      { q: "I can't carry this box. It's ___ heavy.", answers: ["too", "enough", "very enough"], why: "Nặng quá nên không mang được → too heavy" },
      { q: "She is old ___ to go to school alone.", answers: ["enough", "too", "so"], why: "Tính từ + enough: old enough (đủ lớn)" },
      { q: "These shoes are ___. I need a bigger size.", answers: ["too small", "small enough", "enough small"], why: "Cần cỡ lớn hơn → giày quá nhỏ: too small" },
      { q: "Have we got ___ money for the tickets?", answers: ["enough", "too", "very"], why: "Trước danh từ (money) → enough" },
      { q: "The water isn't ___ to swim in. It's very cold.", answers: ["warm enough", "enough warm", "too warm"], why: "Nước lạnh → không đủ ấm: warm enough (enough đứng sau)" }
    ]
  },
  {
    level: "A2", category: "Adjectives & Adverbs", topic: "Adverbs of manner", topicVi: "Trạng từ chỉ cách thức",
    explain: [
      "Adverbs of manner tell us how we do something. We usually add -ly to the adjective. Some are irregular: good → well, fast → fast, hard → hard.",
      "Trạng từ chỉ cách thức cho biết ta làm việc gì như thế nào. Thường thêm -ly vào tính từ. Một số bất quy tắc: good → well, fast → fast, hard → hard."
    ],
    formula: "quick → quickly · slow → slowly · happy → happily · good → well · fast → fast · hard → hard",
    examples: [
      ["The tortoise walks slowly.", "Con rùa đi chậm chạp."],
      ["She sings very well.", "Cô ấy hát rất hay."],
      ["Please speak quietly in the library.", "Hãy nói nhỏ trong thư viện."]
    ],
    forms: [
      ["-ly", "quick → quick<e>ly</e> · slow → slow<e>ly</e> · careful → careful<e>ly</e>", "The rabbit ran quickly."],
      ["-y", "happy → happ<e>ily</e> · easy → eas<e>ily</e>", "The children played happily."],
      ["bất quy tắc", "good → <e>well</e> · fast → <e>fast</e> · hard → <e>hard</e>", "He plays very well."]
    ],
    questions: [
      { q: "The rabbit ran ___ across the field.", answers: ["quickly", "quick", "quickely"], why: "Bổ nghĩa cho động từ ran → trạng từ quickly" },
      { q: "My brother plays the guitar very ___.", answers: ["well", "good", "goodly"], why: "good → trạng từ bất quy tắc là well" },
      { q: "Please write ___. I can't read your words.", answers: ["carefully", "careful", "carefuly"], why: "careful + ly = carefully (2 chữ l)" },
      { q: "The children played ___ in the garden.", answers: ["happily", "happy", "happyly"], why: "happy đổi y → i rồi thêm -ly: happily" },
      { q: "Cheetahs can run very ___.", answers: ["fast", "fastly", "faster"], why: "fast làm trạng từ vẫn là fast (không có fastly)" }
    ]
  },
  {
    level: "A2", category: "Sentences & Questions", topic: "Relative clauses (who, which, where)", topicVi: "Mệnh đề quan hệ (who, which, where)",
    explain: [
      "Use who for people, which for things and animals, and where for places.",
      "Dùng who cho người, which cho đồ vật và con vật, where cho nơi chốn."
    ],
    formula: "person + who · thing / animal + which · place + where · the girl who… · the book which… · the park where…",
    examples: [
      ["That's the boy who won the race.", "Đó là cậu bé đã thắng cuộc đua."],
      ["I like the dress which has red flowers.", "Tôi thích chiếc váy có hoa màu đỏ."],
      ["This is the café where we have lunch.", "Đây là quán cà phê nơi chúng tôi ăn trưa."]
    ],
    forms: [
      ["who", "người + <e>who</e>", "She is the girl who sings."],
      ["which", "vật / con vật + <e>which</e>", "I've got a robot which can dance."],
      ["where", "nơi chốn + <e>where</e>", "This is the park where we play."]
    ],
    questions: [
      { q: "A doctor is a person ___ helps sick people.", answers: ["who", "which", "where"], why: "person là người → who" },
      { q: "This is the house ___ my grandma lives.", answers: ["where", "who", "which"], why: "house là nơi chốn (bà sống ở đó) → where" },
      { q: "I've got a robot ___ can dance.", answers: ["which", "who", "where"], why: "robot là đồ vật → which" },
      { q: "The man ___ sells ice cream is very friendly.", answers: ["who", "which", "where"], why: "The man là người → who" },
      { q: "A library is a place ___ you can borrow books.", answers: ["where", "which", "who"], why: "place là nơi chốn → where" }
    ]
  },
  {
    level: "A2", category: "Sentences & Questions", topic: "Question tags", topicVi: "Câu hỏi đuôi",
    explain: [
      "A question tag is a short question at the end of a sentence. A positive sentence has a negative tag, and a negative sentence has a positive tag.",
      "Câu hỏi đuôi là câu hỏi ngắn ở cuối câu. Câu khẳng định dùng đuôi phủ định, câu phủ định dùng đuôi khẳng định."
    ],
    formula: "It's cold, isn't it? · You like pizza, don't you? · She can't swim, can she? · You went, didn't you?",
    examples: [
      ["It's a lovely day, isn't it?", "Hôm nay trời đẹp nhỉ?"],
      ["You didn't see my keys, did you?", "Bạn không thấy chìa khóa của tôi, phải không?"],
      ["Tom can play chess, can't he?", "Tom biết chơi cờ vua, đúng không?"]
    ],
    forms: [
      ["be", "<s>It</s> <v>is</v> cold, <v>isn't</v> <s>it</s>?", "This is your bag, isn't it?"],
      ["do", "<s>You</s> <v>like</v> pizza, <v>don't</v> <s>you</s>?", "You like pizza, don't you?"],
      ["can", "<s>He</s> <v>can</v> cook, <v>can't</v> <s>he</s>?", "Your dad can cook, can't he?"],
      ["quá khứ", "<s>You</s> <v>went</v>, <v>didn't</v> <s>you</s>?", "You went to the party, didn't you?"],
      ["− → +", "<s>She</s> <v>doesn't like</v> …, <v>does</v> <s>she</s>?", "She doesn't like spiders, does she?"]
    ],
    questions: [
      { q: "This is your bag, ___?", answers: ["isn't it", "is it", "doesn't it"], why: "Câu khẳng định với is → đuôi phủ định: isn't it?" },
      { q: "You went to the party, ___?", answers: ["didn't you", "did you", "weren't you"], why: "went (quá khứ, khẳng định) → đuôi didn't you?" },
      { q: "She doesn't like spiders, ___?", answers: ["does she", "doesn't she", "is she"], why: "Câu phủ định (doesn't) → đuôi khẳng định: does she?" },
      { q: "They are your cousins, ___?", answers: ["aren't they", "are they", "don't they"], why: "They are (khẳng định) → đuôi aren't they?" },
      { q: "Your dad can cook, ___?", answers: ["can't he", "can he", "doesn't he"], why: "can (khẳng định), your dad = he → đuôi can't he?" }
    ]
  },
  {
    level: "A2", category: "Sentences & Questions", topic: "Zero conditional (if + present)", topicVi: "Câu điều kiện loại 0 (if + hiện tại đơn)",
    explain: [
      "Use if + present simple, present simple for things that are always true.",
      "Dùng if + hiện tại đơn, hiện tại đơn để nói về những điều luôn luôn đúng."
    ],
    formula: "If + present simple, present simple · If you heat ice, it melts.",
    examples: [
      ["If you heat ice, it melts.", "Nếu làm nóng đá, nó sẽ tan."],
      ["If it rains, the grass gets wet.", "Nếu trời mưa, cỏ sẽ bị ướt."],
      ["Plants die if they don't get water.", "Cây sẽ chết nếu không có nước."]
    ],
    forms: [
      ["+", "<e>If</e> <s>you</s> <v>mix</v> red and yellow, <s>you</s> <v>get</v> orange", "If you mix red and yellow, you get orange."],
      ["it", "<e>If</e> <s>water</s> <v>reach</v><e>es</e> 100°C, <s>it</s> <v>boil</v><e>s</e>", "If water reaches 100°C, it boils."],
      ["−", "<e>If</e> <s>you</s> <v>don't eat</v>, <s>you</s> <v>get</v> hungry", "If you don't eat, you get hungry."],
      ["?", "What <v>happen</v><e>s</e> <e>if</e> <s>you</s> <v>heat</v> ice?", "What happens if you heat ice? – It melts."],
      ["đảo vế", "<s>Ice</s> <v>melt</v><e>s</e> <e>if</e> …", "Ice melts if you put it in the sun."]
    ],
    questions: [
      { q: "If you mix red and yellow, you ___ orange.", answers: ["get", "got", "getting"], why: "Sự thật luôn đúng → hiện tại đơn; you → get" },
      { q: "If water ___ 100 degrees, it boils.", answers: ["reaches", "reach", "reached"], why: "water = it → thêm -es: reaches" },
      { q: "If my cat is hungry, it ___ loudly.", answers: ["miaows", "miaow", "miaowed"], why: "my cat = it, hiện tại đơn → miaows" },
      { q: "Ice ___ if you put it in the sun.", answers: ["melts", "melted", "melting"], why: "Sự thật luôn đúng; ice = it → melts" },
      { q: "If you ___ eat, you get hungry.", answers: ["don't", "doesn't", "didn't"], why: "you → phủ định hiện tại đơn: don't" }
    ]
  },
  {
    level: "A2", category: "Sentences & Questions", topic: "so / because", topicVi: "Liên từ so / because",
    explain: [
      "Use because to give a reason. Use so to give a result.",
      "Dùng because để nêu lý do. Dùng so để nêu kết quả."
    ],
    formula: "result + because + reason · reason + so + result · I was hungry, so I ate. · I ate because I was hungry.",
    examples: [
      ["I'm wearing a coat because it's cold.", "Tôi mặc áo khoác vì trời lạnh."],
      ["It was late, so we went home.", "Trời đã muộn nên chúng tôi về nhà."],
      ["She was happy because she won the game.", "Cô ấy vui vì đã thắng trò chơi."]
    ],
    forms: [
      ["because", "kết quả + <e>because</e> + lý do", "I ate because I was hungry."],
      ["so", "lý do, <e>so</e> + kết quả", "I was hungry, so I ate."]
    ],
    questions: [
      { q: "I'm tired ___ I went to bed late.", answers: ["because", "so", "but"], why: "Đi ngủ muộn là lý do mệt → because" },
      { q: "It was raining, ___ we stayed inside.", answers: ["so", "because", "or"], why: "Trời mưa → kết quả là ở trong nhà → so" },
      { q: "He was hungry, ___ he made a sandwich.", answers: ["so", "because", "or"], why: "Đói → kết quả là làm bánh mì → so" },
      { q: "We can't play outside ___ it's snowing.", answers: ["because", "so", "or"], why: "Tuyết rơi là lý do không chơi ngoài trời → because" },
      { q: "The film was funny, ___ we laughed a lot.", answers: ["so", "because", "or"], why: "Phim vui → kết quả là cười nhiều → so" }
    ]
  },
  {
    level: "A2", category: "Sentences & Questions", topic: "Verb + to / verb + -ing", topicVi: "Động từ + to / động từ + -ing",
    explain: [
      "Some verbs are followed by to + verb (want, hope, decide). Others are followed by verb-ing (enjoy, finish, stop).",
      "Một số động từ đi với to + động từ (want, hope, decide). Một số khác đi với động từ thêm -ing (enjoy, finish, stop)."
    ],
    formula: "want / hope / decide / learn + to do · enjoy / finish / stop + doing",
    examples: [
      ["I want to be a pilot.", "Tôi muốn trở thành phi công."],
      ["She enjoys painting pictures.", "Cô ấy thích vẽ tranh."],
      ["We decided to go to the beach.", "Chúng tôi quyết định đi biển."]
    ],
    forms: [
      ["+ to", "<v>want / hope / decide / learn</v> + <e>to</e> + động từ", "I want to buy a new game."],
      ["+ -ing", "<v>enjoy / finish / stop</v> + động từ <e>-ing</e>", "He enjoys working in the garden."]
    ],
    questions: [
      { q: "I want ___ a new game.", answers: ["to buy", "buying", "buy"], why: "Sau want dùng to + động từ: to buy" },
      { q: "My grandpa enjoys ___ in the garden.", answers: ["working", "to work", "work"], why: "Sau enjoy dùng động từ -ing: working" },
      { q: "Have you finished ___ your book?", answers: ["reading", "to read", "read"], why: "Sau finish dùng động từ -ing: reading" },
      { q: "We hope ___ you again soon.", answers: ["to see", "seeing", "see"], why: "Sau hope dùng to + động từ: to see" },
      { q: "Stop ___ noise! The baby is sleeping.", answers: ["making", "to make", "make"], why: "Sau stop (ngừng làm) dùng -ing: making" }
    ]
  },
  {
    level: "A2+", category: "Tenses", topic: "Present perfect vs past simple", topicVi: "Thì hiện tại hoàn thành vs quá khứ đơn",
    explain: [
      "Use the past simple when we say when something happened (yesterday, last year). Use the present perfect for experiences or results now, without a finished time.",
      "Dùng quá khứ đơn khi nói rõ thời điểm (yesterday, last year). Dùng hiện tại hoàn thành cho trải nghiệm hoặc kết quả còn liên quan đến hiện tại, không nói rõ thời điểm."
    ],
    formula: "past simple: I visited London last year. · present perfect: I've visited London twice. · Have you ever…?",
    examples: [
      ["I've lost my keys. I can't open the door.", "Tôi làm mất chìa khóa rồi. Tôi không mở cửa được."],
      ["I lost my keys yesterday, but I found them later.", "Hôm qua tôi làm mất chìa khóa, nhưng sau đó đã tìm thấy."],
      ["Have you ever been to a concert? – Yes, I went to one last month.", "Bạn đã bao giờ đi xem hòa nhạc chưa? – Rồi, tháng trước tôi đã đi một buổi."]
    ],
    forms: [
      ["quá khứ đơn", "<s>I</s> <v>visited</v> + lúc đã qua (yesterday, last…, ago)", "I saw that film last weekend."],
      ["HT hoàn thành", "<s>I</s> <v>have visited</v> · <s>She</s> <v>has visited</v> (không nói khi nào)", "I've visited London twice."],
      ["−", "<s>I</s> <v>haven't seen</v> it · <s>I</s> <v>didn't see</v> it yesterday", "I didn't see him yesterday."],
      ["?", "<v>Have</v> <s>you</s> ever <v>tried</v>…? · When <v>did</v> <s>you</s> <v>go</v>…?", "Have you ever tried sushi? – Yes, I have."]
    ],
    questions: [
      { q: "I ___ that film last weekend.", answers: ["saw", "have seen", "have saw"], why: "Có 'last weekend' (lúc đã qua) → quá khứ đơn: saw" },
      { q: "___ you ever tried sushi?", answers: ["Have", "Did", "Were"], why: "Có 'ever' + tried (V3) → Have you ever…?" },
      { q: "We ___ to the zoo two days ago.", answers: ["went", "have gone", "have been"], why: "Có 'two days ago' → quá khứ đơn: went" },
      { q: "Oh no! I ___ my homework at home. I don't have it with me.", answers: ["have left", "leaved", "was leaving"], why: "Kết quả còn ở hiện tại (không mang bài theo) → have left" },
      { q: "When ___ you start learning English?", answers: ["did", "have", "has"], why: "Hỏi 'When' (khi nào) → quá khứ đơn: did" }
    ]
  },
  {
    level: "A2+", category: "Tenses", topic: "for / since", topicVi: "for / since với thì hiện tại hoàn thành",
    explain: [
      "Use for with a period of time (for two years). Use since with a starting point (since 2020, since Monday).",
      "Dùng for với một khoảng thời gian (for two years). Dùng since với mốc thời gian bắt đầu (since 2020, since Monday)."
    ],
    formula: "have / has + past participle + for (three days, a long time) / since (Monday, 2019, I was six)",
    examples: [
      ["I've lived here for five years.", "Tôi đã sống ở đây được năm năm."],
      ["She has played the piano since she was six.", "Cô ấy chơi piano từ khi lên sáu tuổi."],
      ["We haven't seen our cousins since Christmas.", "Chúng tôi đã không gặp các anh chị em họ từ dịp Giáng sinh."]
    ],
    forms: [
      ["for", "<v>have / has</v> + V3 + <e>for</e> + khoảng thời gian", "I've lived here for three years."],
      ["since", "<v>have / has</v> + V3 + <e>since</e> + mốc thời gian", "They have lived here since 2019."],
      ["?", "How long <v>have</v> <s>you</s> <v>had</v>…?", "How long have you had your dog? – For two years."]
    ],
    questions: [
      { q: "I've known my best friend ___ six years.", answers: ["for", "since", "from"], why: "six years là khoảng thời gian → for" },
      { q: "They have lived in this flat ___ 2019.", answers: ["since", "for", "from"], why: "2019 là mốc thời gian → since" },
      { q: "He has been ill ___ last Tuesday.", answers: ["since", "for", "ago"], why: "last Tuesday là mốc thời gian → since" },
      { q: "We've waited here ___ an hour!", answers: ["for", "since", "ago"], why: "an hour là khoảng thời gian → for" },
      { q: "How long ___ you had your dog? – For two years.", answers: ["have", "did", "are"], why: "had là V3 → hiện tại hoàn thành: How long have you…?" }
    ]
  },
  {
    level: "A2+", category: "Tenses", topic: "Past continuous vs past simple (when / while)", topicVi: "Quá khứ tiếp diễn vs quá khứ đơn (when / while)",
    explain: [
      "Use the past continuous for a longer action and the past simple for a short action that interrupted it. While goes with the longer action, when with the short one.",
      "Dùng quá khứ tiếp diễn cho hành động dài đang diễn ra và quá khứ đơn cho hành động ngắn xen vào. While đi với hành động dài, when đi với hành động ngắn."
    ],
    formula: "I was walking home when it started to rain. · While I was walking home, it started to rain.",
    examples: [
      ["I was having a shower when the phone rang.", "Tôi đang tắm thì điện thoại reo."],
      ["While we were playing football, it started to rain.", "Trong lúc chúng tôi đang chơi bóng đá thì trời bắt đầu mưa."],
      ["She saw a fox while she was walking in the forest.", "Cô ấy nhìn thấy một con cáo khi đang đi dạo trong rừng."]
    ],
    forms: [
      ["when", "<s>I</s> <v>was walking</v> … <e>when</e> <s>it</s> <v>started</v>", "I was watching TV when my friend called."],
      ["while", "<e>While</e> <s>I</s> <v>was walking</v>, <s>it</s> <v>started</v> …", "While she was cooking, she cut her finger."],
      ["dài / ngắn", "việc đang làm: <v>was / were</v> + <e>-ing</e> · việc chen vào: quá khứ đơn", "I was sleeping when the alarm rang."]
    ],
    questions: [
      { q: "I ___ TV when my friend called.", answers: ["was watching", "were watching", "watching"], why: "Đang xem TV (việc dài); I → was watching" },
      { q: "While she was cooking, she ___ her finger.", answers: ["cut", "was cutting", "cuts"], why: "Việc ngắn chen vào (bị đứt tay) → quá khứ đơn: cut" },
      { q: "___ we were walking in the park, we saw a squirrel.", answers: ["While", "During", "Then"], why: "While + việc đang diễn ra (were walking)" },
      { q: "I was sleeping ___ the alarm clock rang.", answers: ["when", "since", "during"], why: "Việc ngắn chen vào (chuông reo) → when" },
      { q: "It ___ to rain while we were having our picnic.", answers: ["started", "was start", "starts"], why: "Việc ngắn xảy ra (trời bắt đầu mưa) → quá khứ đơn: started" }
    ]
  },
  {
    level: "A2+", category: "Tenses", topic: "Future forms (will, going to, present continuous)", topicVi: "Thì tương lai: will, going to, hiện tại tiếp diễn",
    explain: [
      "Use will for quick decisions and predictions, going to for plans, and the present continuous for fixed arrangements with a time or place.",
      "Dùng will cho quyết định tức thời và dự đoán, going to cho dự định, và hiện tại tiếp diễn cho kế hoạch đã sắp xếp cụ thể."
    ],
    formula: "will: I'll help you! · going to: I'm going to learn the guitar. · present continuous: I'm meeting Sam at 4 pm.",
    examples: [
      ["It's cold. I'll close the window.", "Trời lạnh quá. Để tôi đóng cửa sổ."],
      ["We're going to paint our bedroom this summer.", "Hè này chúng tôi định sơn lại phòng ngủ."],
      ["I'm seeing the dentist on Friday at 10.", "Tôi có hẹn với nha sĩ lúc 10 giờ thứ Sáu."]
    ],
    forms: [
      ["will", "<s>I</s> <v>will</v> ('ll) + động từ → quyết định ngay / dự đoán", "I'll help you!"],
      ["going to", "<s>I</s> <v>am going to</v> + động từ → dự định / thấy dấu hiệu", "Look at the sky! It's going to rain."],
      ["HT tiếp diễn", "<s>I</s> <v>am meet</v><e>ing</e> + giờ hẹn → kế hoạch đã sắp xếp", "I'm meeting Sam at 4 pm."]
    ],
    questions: [
      { q: "The phone is ringing. – OK, I ___ answer it.", answers: ["will", "am", "going"], why: "Quyết định ngay lúc nói (điện thoại reo) → will" },
      { q: "Look at that black sky! It ___ rain.", answers: ["is going to", "is", "does"], why: "Thấy trời đen (dấu hiệu) → is going to rain" },
      { q: "I ___ my grandparents tomorrow. We booked the train tickets last week.", answers: ["am visiting", "visit", "visited"], why: "Đã đặt vé (kế hoạch chắc chắn) → am visiting" },
      { q: "I think robots ___ do all the housework in the future.", answers: ["will", "are", "are doing"], why: "Dự đoán với 'I think' → will" },
      { q: "We ___ going to have a barbecue this weekend.", answers: ["are", "will", "do"], why: "Cấu trúc be going to; we → are" }
    ]
  },
  {
    level: "A2+", category: "Tenses", topic: "used to", topicVi: "used to (đã từng)",
    explain: [
      "Use used to + verb for habits or states in the past that are not true now.",
      "Dùng used to + động từ cho thói quen hoặc trạng thái trong quá khứ mà bây giờ không còn nữa."
    ],
    formula: "+ I used to play · − I didn't use to play · ? Did you use to play?",
    examples: [
      ["I used to be afraid of the dark.", "Tôi từng sợ bóng tối."],
      ["My dad used to have long hair.", "Bố tôi từng để tóc dài."],
      ["Did you use to live in the countryside?", "Trước đây bạn có sống ở nông thôn không?"]
    ],
    forms: [
      ["+", "<s>I / She / They</s> <v>used to</v> + động từ", "I used to watch cartoons."],
      ["−", "<s>I / She / They</s> <v>didn't use to</v> + động từ", "We didn't use to have a computer."],
      ["?", "<v>Did</v> <s>you</s> <v>use to</v> + động từ…?", "Did you use to ride a scooter? – Yes, I did."]
    ],
    questions: [
      { q: "When I was little, I used ___ cartoons every day.", answers: ["to watch", "watching", "watch"], why: "used to + động từ nguyên mẫu: used to watch" },
      { q: "My grandpa ___ to work on a farm.", answers: ["used", "use", "uses"], why: "Thói quen trong quá khứ → used to (không dùng use)" },
      { q: "We didn't ___ to have a computer at home.", answers: ["use", "used", "using"], why: "Sau didn't → use to (bỏ -d)" },
      { q: "___ you use to ride a scooter?", answers: ["Did", "Do", "Were"], why: "Câu hỏi: Did you use to…?" },
      { q: "There ___ to be a cinema here, but now it's a supermarket.", answers: ["used", "use", "was"], why: "There used to be = trước đây từng có" }
    ]
  },
  {
    level: "A2+", category: "Prepositions", topic: "Prepositions after adjectives", topicVi: "Giới từ đi sau tính từ",
    explain: [
      "Some adjectives are followed by a special preposition. Learn them together.",
      "Một số tính từ luôn đi kèm một giới từ nhất định. Hãy học chúng cùng nhau."
    ],
    formula: "good at · interested in · afraid of · bored with · proud of · different from · famous for",
    examples: [
      ["My sister is good at drawing.", "Chị gái tôi vẽ giỏi."],
      ["Are you interested in science?", "Bạn có thích môn khoa học không?"],
      ["I'm afraid of big dogs.", "Tôi sợ những con chó to."]
    ],
    forms: [
      ["at", "good <e>at</e>", "Lan is good at maths."],
      ["in", "interested <e>in</e>", "I'm interested in history."],
      ["of", "afraid <e>of</e> · proud <e>of</e>", "He is afraid of spiders."],
      ["with", "bored <e>with</e>", "I'm bored with this game."],
      ["from", "different <e>from</e>", "My bag is different from yours."],
      ["for", "famous <e>for</e>", "Hoi An is famous for its lanterns."]
    ],
    questions: [
      { q: "Lan is very good ___ maths.", answers: ["at", "in", "on"], why: "Cụm cố định: good at (giỏi về)" },
      { q: "My brother is afraid ___ spiders.", answers: ["of", "from", "with"], why: "Cụm cố định: afraid of (sợ)" },
      { q: "Are you interested ___ history?", answers: ["in", "on", "at"], why: "Cụm cố định: interested in (thích, quan tâm)" },
      { q: "I'm bored ___ this game. Let's play something else.", answers: ["with", "at", "in"], why: "Cụm cố định: bored with (chán)" },
      { q: "Our town is famous ___ its beautiful beaches.", answers: ["for", "of", "with"], why: "Cụm cố định: famous for (nổi tiếng vì)" }
    ]
  },
  {
    level: "A2+", category: "Prepositions", topic: "Prepositions after verbs", topicVi: "Giới từ đi sau động từ",
    explain: [
      "Some verbs need a preposition before the object. Learn the verb and the preposition together.",
      "Một số động từ cần giới từ đi kèm trước tân ngữ. Hãy học động từ và giới từ cùng nhau."
    ],
    formula: "listen to · wait for · look at · look for · belong to · talk to / about · think about",
    examples: [
      ["I like listening to music.", "Tôi thích nghe nhạc."],
      ["We're waiting for the bus.", "Chúng tôi đang đợi xe buýt."],
      ["This book belongs to my teacher.", "Cuốn sách này là của cô giáo tôi."]
    ],
    forms: [
      ["to", "listen <e>to</e> · belong <e>to</e> · talk <e>to</e>", "Listen to the teacher."],
      ["at", "look <e>at</e> → nhìn", "Look at this photo!"],
      ["for", "wait <e>for</e> (chờ) · look <e>for</e> (tìm)", "I'm waiting for my friend."],
      ["about", "think <e>about</e> · talk <e>about</e>", "We talk about our holiday."]
    ],
    questions: [
      { q: "Please listen ___ the teacher.", answers: ["to", "at", "for"], why: "Cụm cố định: listen to (lắng nghe)" },
      { q: "Look ___ this photo! It's so funny.", answers: ["at", "to", "on"], why: "Cụm cố định: look at (nhìn)" },
      { q: "Who does this jacket belong ___?", answers: ["to", "for", "with"], why: "Cụm cố định: belong to (thuộc về)" },
      { q: "I'm waiting ___ my friend outside the cinema.", answers: ["for", "to", "at"], why: "Cụm cố định: wait for (chờ đợi)" },
      { q: "I can't find my glasses. Can you help me look ___ them?", answers: ["for", "at", "to"], why: "Tìm kính → look for (look at = nhìn)" }
    ]
  },
  {
    level: "A2+", category: "Prepositions", topic: "in / on / at for places", topicVi: "Giới từ chỉ nơi chốn: in / on / at",
    explain: [
      "Use at for a point or usual places (at home, at school), in for inside an area (in the city, in the kitchen), and on for surfaces and public transport (on the bus, on the wall).",
      "Dùng at cho một điểm hoặc nơi quen thuộc (at home, at school), in cho bên trong một khu vực (in the city, in the kitchen), on cho bề mặt và phương tiện công cộng (on the bus, on the wall)."
    ],
    formula: "at home · at school · at the bus stop · in the city · in the park · on the bus · on the train · on the wall",
    examples: [
      ["My mum is at work.", "Mẹ tôi đang ở chỗ làm."],
      ["They live in a big city.", "Họ sống ở một thành phố lớn."],
      ["I read a book on the bus.", "Tôi đọc sách trên xe buýt."]
    ],
    forms: [
      ["at", "<e>at</e> + một điểm: home · school · the bus stop", "I stayed at home."],
      ["in", "<e>in</e> + bên trong khu vực: the city · the park", "My aunt lives in the city."],
      ["on", "<e>on</e> + bề mặt / xe lớn: the wall · the bus · the train", "There is a poster on the wall."]
    ],
    questions: [
      { q: "I stayed ___ home all weekend.", answers: ["at", "in", "on"], why: "Cụm cố định: at home" },
      { q: "My aunt lives ___ the city centre.", answers: ["in", "on", "at"], why: "Bên trong khu vực thành phố → in the city centre" },
      { q: "I saw my teacher ___ the bus this morning.", answers: ["on", "in", "at"], why: "Đi trên xe buýt → on the bus" },
      { q: "There is a poster ___ the wall.", answers: ["on", "in", "at"], why: "Trên mặt tường → on the wall" },
      { q: "Let's meet ___ the bus stop at 5.", answers: ["at", "on", "in"], why: "Một điểm cụ thể (trạm xe buýt) → at the bus stop" }
    ]
  },
  {
    level: "A2+", category: "Modals", topic: "must / mustn't / have to / don't have to", topicVi: "Sự bắt buộc: must / mustn't / have to / don't have to",
    explain: [
      "Must and have to mean it is necessary. Mustn't means it is not allowed. Don't have to means it is not necessary, but you can if you want.",
      "Must và have to nghĩa là cần phải làm. Mustn't nghĩa là không được phép. Don't have to nghĩa là không cần thiết, nhưng muốn thì vẫn có thể làm."
    ],
    formula: "must / have to = necessary · mustn't = not allowed · don't have to = not necessary",
    examples: [
      ["You mustn't use your phone in the exam.", "Bạn không được dùng điện thoại trong giờ thi."],
      ["We don't have to wear a uniform on Fridays.", "Thứ Sáu chúng tôi không cần mặc đồng phục."],
      ["I have to be home by 6 o'clock.", "Tôi phải về nhà trước 6 giờ."]
    ],
    forms: [
      ["+", "<s>You</s> <v>must</v> · <s>You</s> <v>have to</v> · <s>She</s> <v>has to</v> → phải", "Students must arrive before 8."],
      ["mustn't", "<s>You</s> <v>mustn't</v> + động từ → cấm", "You mustn't swim here."],
      ["don't have to", "<s>You</s> <v>don't have to</v> · <s>He</s> <v>doesn't have to</v> → không cần", "I don't have to get up early."],
      ["?", "<v>Do</v> <s>you</s> <v>have to</v>…? · <v>Does</v> <s>she</s> <v>have to</v>…?", "Do you have to wear a uniform? – Yes, I do."]
    ],
    questions: [
      { q: "You ___ swim here. It's dangerous.", answers: ["mustn't", "don't have to", "have to"], why: "Nguy hiểm → cấm bơi → mustn't" },
      { q: "It's Sunday tomorrow, so I ___ get up early. I can sleep late.", answers: ["don't have to", "mustn't", "have to"], why: "Chủ nhật được ngủ muộn → không cần dậy sớm → don't have to" },
      { q: "Students ___ arrive at school before 8 o'clock. It's a rule.", answers: ["must", "mustn't", "don't have to"], why: "Là nội quy (rule) → phải → must" },
      { q: "You ___ bring food. There will be lots of food at the party.", answers: ["don't have to", "must", "have to"], why: "Có sẵn nhiều đồ ăn → không cần mang → don't have to" },
      { q: "My sister ___ to wear glasses for reading.", answers: ["has", "have", "must"], why: "My sister = she → has to" }
    ]
  },
  {
    level: "A2+", category: "Modals", topic: "should / shouldn't for advice", topicVi: "should / shouldn't (lời khuyên)",
    explain: [
      "Use should to say something is a good idea and shouldn't to say it is a bad idea.",
      "Dùng should để khuyên nên làm gì và shouldn't để khuyên không nên làm gì."
    ],
    formula: "should / shouldn't + base verb · You should rest. · You shouldn't eat so many sweets. · Should I…?",
    examples: [
      ["You should wear a helmet when you ride a bike.", "Bạn nên đội mũ bảo hiểm khi đi xe đạp."],
      ["You shouldn't stay up so late.", "Bạn không nên thức khuya như vậy."],
      ["What should I buy for Mum's birthday?", "Tôi nên mua gì cho sinh nhật mẹ?"]
    ],
    forms: [
      ["+", "<s>You / He</s> <v>should</v> + động từ nguyên mẫu", "You should rest."],
      ["−", "<s>You / He</s> <v>shouldn't</v> + động từ nguyên mẫu", "You shouldn't eat so many sweets."],
      ["?", "<v>Should</v> <s>I / we</s> + động từ…?", "Should I take an umbrella? – Yes, you should."]
    ],
    questions: [
      { q: "You've got a toothache. You ___ see a dentist.", answers: ["should", "shouldn't", "should to"], why: "Đau răng → lời khuyên nên đi nha sĩ → should" },
      { q: "You ___ eat so much chocolate. It's bad for your teeth.", answers: ["shouldn't", "should", "don't should"], why: "Có hại cho răng → không nên → shouldn't" },
      { q: "You should ___ more vegetables.", answers: ["eat", "to eat", "eating"], why: "Sau should dùng nguyên mẫu, không có to: eat" },
      { q: "___ I take an umbrella today?", answers: ["Should", "Does", "Am"], why: "Xin lời khuyên → Should I…?" },
      { q: "We shouldn't ___ in the classroom.", answers: ["run", "running", "to run"], why: "Sau shouldn't dùng nguyên mẫu: run" }
    ]
  },
  {
    level: "A2+", category: "Conditionals", topic: "Zero and first conditional", topicVi: "Câu điều kiện loại 0 và loại 1",
    explain: [
      "Zero conditional (if + present, present) is for things that are always true. First conditional (if + present, will + verb) is for possible future situations.",
      "Câu điều kiện loại 0 (if + hiện tại, hiện tại) dùng cho sự thật luôn đúng. Câu điều kiện loại 1 (if + hiện tại, will + động từ) dùng cho tình huống có thể xảy ra trong tương lai."
    ],
    formula: "Zero: If you heat water, it boils. · First: If it rains tomorrow, we'll stay at home.",
    examples: [
      ["If you don't water plants, they die.", "Nếu không tưới nước, cây sẽ chết."],
      ["If it's sunny on Saturday, we'll go to the beach.", "Nếu thứ Bảy trời nắng, chúng tôi sẽ đi biển."],
      ["If you study hard, you will pass the exam.", "Nếu bạn học chăm chỉ, bạn sẽ thi đỗ."]
    ],
    forms: [
      ["loại 0", "<e>If</e> <s>you</s> <v>heat</v> water, <s>it</s> <v>boil</v><e>s</e>", "If you heat water, it boils."],
      ["loại 1", "<e>If</e> <s>it</s> <v>rain</v><e>s</e>, <s>we</s> <v>will stay</v> …", "If it rains, we'll stay at home."],
      ["−", "<e>If</e> <s>she</s> <v>doesn't hurry</v>, <s>she</s> <v>won't catch</v> …", "If she doesn't hurry, she won't catch the bus."],
      ["?", "What <v>will</v> <s>you</s> <v>do</v> <e>if</e> <s>it</s> <v>rain</v><e>s</e>?", "What will you do if it rains? – I'll read."]
    ],
    questions: [
      { q: "If it ___ tomorrow, we'll play inside.", answers: ["rains", "will rain", "rained"], why: "Sau If dùng hiện tại đơn (không dùng will): rains" },
      { q: "If you study hard, you ___ the test.", answers: ["will pass", "passed", "would pass"], why: "Loại 1: vế kết quả dùng will + động từ: will pass" },
      { q: "If you freeze water, it ___ ice.", answers: ["becomes", "became", "would become"], why: "Sự thật luôn đúng (loại 0) → hiện tại đơn: becomes" },
      { q: "I ___ you a postcard if I go to the seaside.", answers: ["will send", "sent", "would send"], why: "Loại 1: vế kết quả dùng will: will send" },
      { q: "If she ___ the bus, she'll be late for school.", answers: ["misses", "will miss", "missed"], why: "Sau If dùng hiện tại đơn; she → misses" }
    ]
  },
  {
    level: "A2+", category: "Passive", topic: "Present simple and past simple passive", topicVi: "Câu bị động thì hiện tại đơn và quá khứ đơn",
    explain: [
      "Use the passive when the action is more important than who does it: be + past participle. Use by to say who did it.",
      "Dùng câu bị động khi hành động quan trọng hơn người làm: be + quá khứ phân từ. Dùng by để nói ai làm việc đó."
    ],
    formula: "present: is / are + past participle · past: was / were + past participle · (+ by …)",
    examples: [
      ["English is spoken in many countries.", "Tiếng Anh được nói ở nhiều quốc gia."],
      ["This bridge was built in 1900.", "Cây cầu này được xây vào năm 1900."],
      ["The windows are cleaned every week.", "Các cửa sổ được lau mỗi tuần."]
    ],
    forms: [
      ["hiện tại", "<s>Rice</s> <v>is grown</v> · <s>Cars</s> <v>are made</v> (is / are + V3)", "Cheese is made from milk."],
      ["quá khứ", "<s>The letter</s> <v>was sent</v> · <s>The cakes</s> <v>were made</v> (was / were + V3)", "The letter was sent yesterday."],
      ["−", "<s>It</s> <v>isn't made</v> · <s>It</s> <v>wasn't sent</v>", "The letter wasn't sent."],
      ["?", "<v>Is</v> <s>it</s> <v>made</v>…? · <v>Was</v> <s>it</s> <v>sent</v>…?", "Was it made by hand? – Yes, it was."],
      ["by", "… <v>were taken</v> <e>by</e> + người làm", "These photos were taken by my uncle."]
    ],
    questions: [
      { q: "Rice ___ in many parts of Asia.", answers: ["is grown", "is grow", "are grown"], why: "Rice không đếm được (số ít) → is + V3: is grown" },
      { q: "The letter ___ yesterday.", answers: ["was sent", "is sent", "sent"], why: "Có 'yesterday' → bị động quá khứ: was sent" },
      { q: "These photos were ___ by my uncle.", answers: ["taken", "took", "take"], why: "Bị động: were + V3; V3 của take là taken" },
      { q: "The cakes ___ by my grandma last night.", answers: ["were made", "was made", "are made"], why: "The cakes số nhiều + 'last night' → were made" },
      { q: "Cheese ___ from milk.", answers: ["is made", "made", "is make"], why: "Cheese số ít, sự thật → is made" }
    ]
  },
  {
    level: "A2+", category: "Nouns & Determiners", topic: "Quantifiers (all, both, each, every, none)", topicVi: "Lượng từ (all, both, each, every, none)",
    explain: [
      "All means everything in a group. Both means the two of them. Each and every go with a singular noun. None means not one.",
      "All = tất cả. Both = cả hai. Each và every đi với danh từ số ít. None = không ai / không cái nào."
    ],
    formula: "all (the) students · both (of) my parents · each / every + singular noun · none of + them / the cakes",
    examples: [
      ["All the children are in the classroom.", "Tất cả bọn trẻ đều ở trong lớp."],
      ["Both my sisters play the violin.", "Cả hai chị gái tôi đều chơi đàn violin."],
      ["Every student has a book.", "Học sinh nào cũng có một cuốn sách."]
    ],
    forms: [
      ["all", "<e>all</e> (the) + danh từ số nhiều", "All the books are about animals."],
      ["both", "<e>both</e> (of) + 2 người / vật", "Both of my parents are teachers."],
      ["each / every", "<e>each</e> / <e>every</e> + danh từ số ít", "Every student got a prize."],
      ["each of", "<e>each of</e> us / them (không nói every of)", "The teacher gave each of us a sticker."],
      ["none", "<e>none of</e> + them / the… → không ai, không cái nào", "None of them came."]
    ],
    questions: [
      { q: "___ of my parents are teachers.", answers: ["Both", "Every", "Each"], why: "Bố mẹ = 2 người → Both of" },
      { q: "___ student in the class got a prize.", answers: ["Every", "All", "Both"], why: "student số ít → Every (All cần danh từ số nhiều)" },
      { q: "I invited five friends, but ___ of them came. I was sad.", answers: ["none", "all", "both"], why: "'I was sad' → không ai đến → none" },
      { q: "___ the books on this shelf are about animals.", answers: ["All", "Every", "Each"], why: "books số nhiều + 'the' → All the books" },
      { q: "The teacher gave ___ of us a sticker.", answers: ["each", "every", "everyone"], why: "Có 'of us' → each of (không nói every of)" }
    ]
  },
  {
    level: "A2+", category: "Nouns & Determiners", topic: "Reflexive pronouns (myself, yourself…)", topicVi: "Đại từ phản thân (myself, yourself…)",
    explain: [
      "Use reflexive pronouns when the subject and the object are the same person. They end in -self or -selves.",
      "Dùng đại từ phản thân khi chủ ngữ và tân ngữ là cùng một người. Chúng kết thúc bằng -self hoặc -selves."
    ],
    formula: "myself · yourself · himself · herself · itself · ourselves · yourselves · themselves",
    examples: [
      ["I hurt myself when I fell off my bike.", "Tôi bị thương khi ngã xe đạp."],
      ["She made the cake herself.", "Cô ấy tự làm cái bánh."],
      ["Enjoy yourselves at the party!", "Chúc các bạn vui vẻ ở bữa tiệc!"]
    ],
    forms: [
      ["số ít", "<e>myself</e> · <e>yourself</e> · <e>himself</e> · <e>herself</e> · <e>itself</e>", "He cut himself."],
      ["số nhiều", "<e>ourselves</e> · <e>yourselves</e> · <e>themselves</e>", "We taught ourselves to swim."]
    ],
    questions: [
      { q: "He cut ___ with the knife.", answers: ["himself", "hisself", "herself"], why: "He → himself (không có hisself)" },
      { q: "We taught ___ to swim.", answers: ["ourselves", "ourself", "us"], why: "We → ourselves (số nhiều dùng -selves)" },
      { q: "The cat is washing ___.", answers: ["itself", "itsself", "themselves"], why: "The cat = it → itself" },
      { q: "Be careful, Tom! Don't hurt ___.", answers: ["yourself", "yourselves", "you"], why: "Nói với 1 người (Tom) → yourself" },
      { q: "My grandparents built the house ___.", answers: ["themselves", "theirselves", "himself"], why: "My grandparents = they → themselves" }
    ]
  },
  {
    level: "A2+", category: "Sentences", topic: "Gerund vs infinitive", topicVi: "Danh động từ và động từ nguyên mẫu",
    explain: [
      "Some verbs are followed by -ing (enjoy, avoid, mind), and some by to + verb (decide, hope, promise). After prepositions, always use -ing.",
      "Một số động từ theo sau là -ing (enjoy, avoid, mind), một số khác là to + động từ (decide, hope, promise). Sau giới từ luôn dùng -ing."
    ],
    formula: "enjoy / avoid / mind / finish + -ing · decide / hope / promise / want + to · good at / before / after + -ing",
    examples: [
      ["I enjoy reading comics.", "Tôi thích đọc truyện tranh."],
      ["He promised to call me.", "Anh ấy hứa sẽ gọi cho tôi."],
      ["She's good at playing chess.", "Cô ấy chơi cờ vua giỏi."]
    ],
    forms: [
      ["+ -ing", "<v>enjoy / avoid / mind / finish</v> + động từ <e>-ing</e>", "Would you mind opening the window?"],
      ["+ to", "<v>decide / hope / promise / want</v> + <e>to</e> + động từ", "We decided to start a new hobby."],
      ["giới từ", "for / at / before / after + động từ <e>-ing</e>", "Thank you for helping me."],
      ["not to", "<v>promise</v> <e>not to</e> + động từ", "She promised not to be late."]
    ],
    questions: [
      { q: "Would you mind ___ the window?", answers: ["opening", "to open", "open"], why: "Sau mind dùng động từ -ing: opening" },
      { q: "We decided ___ a new hobby.", answers: ["to start", "starting", "start"], why: "Sau decide dùng to + động từ: to start" },
      { q: "Thank you for ___ me.", answers: ["helping", "to help", "help"], why: "Sau giới từ for dùng -ing: helping" },
      { q: "She promised ___ late again.", answers: ["not to be", "not being", "not be"], why: "promise + not to + động từ: not to be" },
      { q: "Brush your teeth before ___ to bed.", answers: ["going", "to go", "go"], why: "Sau giới từ before dùng -ing: going" }
    ]
  },
  {
    level: "A2+", category: "Sentences", topic: "Relative clauses (who, which, that, where)", topicVi: "Mệnh đề quan hệ (who, which, that, where)",
    explain: [
      "Use who or that for people, which or that for things, and where for places.",
      "Dùng who hoặc that cho người, which hoặc that cho đồ vật, và where cho nơi chốn."
    ],
    formula: "person + who / that · thing + which / that · place + where",
    examples: [
      ["The girl who lives next door is my friend.", "Cô bé sống ở nhà bên cạnh là bạn tôi."],
      ["The bike that I bought is blue.", "Chiếc xe đạp mà tôi mua có màu xanh dương."],
      ["This is the school where my mum works.", "Đây là ngôi trường nơi mẹ tôi làm việc."]
    ],
    forms: [
      ["who / that", "người + <e>who</e> / <e>that</e>", "The boy who won the race is my cousin."],
      ["which / that", "vật + <e>which</e> / <e>that</e>", "I lost the watch that my grandpa gave me."],
      ["where", "nơi chốn + <e>where</e>", "That's the restaurant where we ate."]
    ],
    questions: [
      { q: "The boy ___ won the race is my cousin.", answers: ["who", "which", "where"], why: "The boy là người → who" },
      { q: "I lost the watch ___ my grandpa gave me.", answers: ["that", "who", "where"], why: "watch là đồ vật → that (giống which)" },
      { q: "That's the restaurant ___ we had my birthday dinner.", answers: ["where", "which", "who"], why: "restaurant là nơi chốn (ăn ở đó) → where" },
      { q: "Do you know the woman ___ is talking to our teacher?", answers: ["who", "which", "where"], why: "the woman là người → who" },
      { q: "This is the film ___ everyone is talking about.", answers: ["which", "who", "where"], why: "film là đồ vật → which" }
    ]
  },
  {
    level: "A2+", category: "Sentences", topic: "Connectors (although, however, so, then, after that)", topicVi: "Từ nối (although, however, so, then, after that)",
    explain: [
      "Connectors join ideas: although and however show a contrast, so shows a result, and then / after that show order.",
      "Từ nối giúp liên kết các ý: although và however chỉ sự tương phản, so chỉ kết quả, then / after that chỉ thứ tự."
    ],
    formula: "Although it was cold, we swam. · It was cold. However, we swam. · It was cold, so we stayed in. · First… then… after that…",
    examples: [
      ["Although he was tired, he finished his homework.", "Mặc dù mệt, cậu ấy vẫn làm xong bài tập."],
      ["The test was hard. However, I passed.", "Bài kiểm tra khó. Tuy nhiên, tôi vẫn đạt."],
      ["First we had lunch. After that, we went to the park.", "Đầu tiên chúng tôi ăn trưa. Sau đó, chúng tôi đi công viên."]
    ],
    forms: [
      ["although", "<e>Although</e> + câu, câu (trái ý)", "Although it was cold, we swam."],
      ["however", "Câu. <e>However</e>, câu (trái ý)", "It was cold. However, we swam."],
      ["so", "lý do, <e>so</e> + kết quả", "It was cold, so we stayed in."],
      ["then", "First … <e>Then</e> … <e>After that</e> …", "First, wash your hands. Then, eat."]
    ],
    questions: [
      { q: "___ it was raining, we played football.", answers: ["Although", "However", "So"], why: "Mưa nhưng vẫn chơi (trái ý), nối 2 vế trong 1 câu → Although" },
      { q: "I wanted to go out. ___, my mum said no.", answers: ["However", "Although", "So"], why: "Đứng đầu câu mới, sau nó là dấu phẩy, trái ý → However" },
      { q: "The shop was closed, ___ we went home.", answers: ["so", "although", "however"], why: "Cửa hàng đóng → kết quả là về nhà → so" },
      { q: "First, wash your hands. ___, sit down and eat.", answers: ["Then", "Although", "However"], why: "Kể thứ tự sau First → Then" },
      { q: "She studied hard, ___ she got a good mark.", answers: ["so", "although", "however"], why: "Học chăm → kết quả là điểm tốt → so" }
    ]
  },
  {
    level: "A2+", category: "Sentences", topic: "Reported speech with said / told (basic)", topicVi: "Câu tường thuật với said / told (cơ bản)",
    explain: [
      "Use said (that) with no person after it. Use told + person (told me, told us). The tense usually moves back: is → was, like → liked.",
      "Dùng said (that) không có người nghe đi sau. Dùng told + người nghe (told me, told us). Thì thường lùi lại: is → was, like → liked."
    ],
    formula: "'I'm tired.' → She said (that) she was tired. · He told me (that) he liked pizza.",
    examples: [
      ["'I'm hungry,' said Tom. → Tom said he was hungry.", "'Tớ đói,' Tom nói. → Tom nói rằng cậu ấy đói."],
      ["My teacher told us that the test was easy.", "Cô giáo bảo chúng tôi rằng bài kiểm tra dễ."],
      ["Anna said she liked my drawing.", "Anna nói rằng bạn ấy thích bức vẽ của tôi."]
    ],
    forms: [
      ["said", "<s>She</s> <v>said</v> (that) …", "He said that he was tired."],
      ["told", "<s>She</s> <v>told</v> <e>me</e> (that) …", "She told me that she was busy."],
      ["lùi thì", "am / is → <v>was</v> · like → <v>liked</v>", "'I like cats.' → Lucy said she liked cats."]
    ],
    questions: [
      { q: "She ___ me that she was busy.", answers: ["told", "said", "say"], why: "Có người nghe (me) ngay phía sau → told" },
      { q: "He ___ that he was tired.", answers: ["said", "told", "tell"], why: "Không có người nghe phía sau → said" },
      { q: "My friend told ___ that the film was great.", answers: ["me", "to me", "that"], why: "told + người nghe (không có to): told me" },
      { q: "'I like cats.' → Lucy said that she ___ cats.", answers: ["liked", "like", "liking"], why: "Câu tường thuật lùi thì: like → liked" },
      { q: "'I am happy.' → Ben said he ___ happy.", answers: ["was", "am", "were"], why: "Lùi thì: am → was" }
    ]
  },
  {
    level: "B1", category: "Tenses", topic: "Past perfect", topicVi: "Thì quá khứ hoàn thành",
    explain: [
      "We use the past perfect to show that one past action happened before another past action or a past time.",
      "Thì quá khứ hoàn thành diễn tả một hành động đã xảy ra trước một hành động khác hoặc trước một thời điểm trong quá khứ."
    ],
    formula: "had + past participle · had not (hadn't) + past participle · Had + subject + past participle?",
    examples: [
      ["When we arrived, the film had already started.", "Khi chúng tôi đến, bộ phim đã bắt đầu rồi."],
      ["She hadn't seen snow before she moved to Sweden.", "Cô ấy chưa từng thấy tuyết trước khi chuyển đến Thụy Điển."],
      ["Had you finished your homework before dinner?", "Con đã làm xong bài tập trước bữa tối chưa?"]
    ],
    forms: [
      ["+", "<s>Subject</s> <v>had</v> + <v>past participle</v>", "She had left before I arrived."],
      ["−", "<s>Subject</s> <v>hadn't</v> + <v>past participle</v>", "We hadn't eaten yet."],
      ["?", "<v>Had</v> <s>subject</s> + <v>past participle</v>…?", "Had you finished? – Yes, I had."]
    ],
    questions: [
      { q: "By the time I got home, my sister ___ dinner.", answers: ["had cooked", "has cooked", "cooks"], why: "'By the time' + past → the earlier action uses past perfect: had cooked", whyVi: "'By the time' + quá khứ → việc xảy ra trước dùng quá khứ hoàn thành: had cooked" },
      { q: "I couldn't get into the house because I ___ my keys.", answers: ["had lost", "have lost", "lose"], why: "Losing the keys happened before 'couldn't get in' → past perfect: had lost", whyVi: "Việc mất chìa khóa xảy ra trước 'couldn't get in' → quá khứ hoàn thành: had lost" },
      { q: "The train ___ when we reached the platform, so we waited for the next one.", answers: ["had already left", "has already left", "already leaves"], why: "The train left before we reached the platform → past perfect: had already left", whyVi: "Tàu chạy trước khi chúng tôi tới sân ga → quá khứ hoàn thành: had already left" },
      { q: "He was nervous because he ___ on a plane before.", answers: ["had never flown", "has never flown", "never flies"], why: "Experience up to a past moment ('was nervous') → past perfect: had never flown", whyVi: "Trải nghiệm tính đến một lúc trong quá khứ ('was nervous') → quá khứ hoàn thành: had never flown" },
      { q: "After she ___ the email, she turned off the computer.", answers: ["had sent", "has sent", "sends"], why: "'After' + the earlier of two past actions → past perfect: had sent", whyVi: "'After' + việc xảy ra trước trong hai việc quá khứ → quá khứ hoàn thành: had sent" }
    ]
  },
  {
    level: "B1", category: "Tenses", topic: "Present perfect continuous", topicVi: "Thì hiện tại hoàn thành tiếp diễn",
    explain: [
      "We use the present perfect continuous for an activity that started in the past and is still going on, or has just stopped and we can see the result. We often use it with for and since.",
      "Thì hiện tại hoàn thành tiếp diễn diễn tả một hoạt động bắt đầu trong quá khứ và vẫn đang tiếp diễn, hoặc vừa kết thúc và còn để lại kết quả. Thường đi với for và since."
    ],
    formula: "have / has been + verb-ing · haven't / hasn't been + verb-ing · Have / Has + subject + been + verb-ing?",
    examples: [
      ["I've been learning English for three years.", "Tôi đã học tiếng Anh được ba năm rồi."],
      ["Your eyes are red. Have you been crying?", "Mắt bạn đỏ quá. Bạn vừa khóc à?"],
      ["It has been raining since this morning.", "Trời đã mưa từ sáng đến giờ."]
    ],
    forms: [
      ["+", "<s>Subject</s> <v>have / has been</v> + <v>verb</v><e>-ing</e>", "I have been studying all day."],
      ["−", "<s>Subject</s> <v>haven't / hasn't been</v> + <v>verb</v><e>-ing</e>", "She hasn't been sleeping well."],
      ["?", "<v>Have / Has</v> <s>subject</s> <v>been</v> + <v>verb</v><e>-ing</e>…?", "How long have you been waiting?"]
    ],
    questions: [
      { q: "We ___ for the bus for forty minutes and it still hasn't come.", answers: ["have been waiting", "were waiting", "are waiting"], why: "Started in the past and still going on ('for forty minutes') → have been waiting", whyVi: "Bắt đầu trong quá khứ và vẫn đang tiếp diễn ('for forty minutes') → have been waiting" },
      { q: "She's tired because she ___ in the garden all afternoon.", answers: ["has been working", "works", "will work"], why: "A long recent activity explains a present result (tired) → has been working", whyVi: "Hoạt động kéo dài vừa xảy ra giải thích kết quả hiện tại (mệt) → has been working" },
      { q: "How long ___ the guitar? – Since I was ten.", answers: ["have you been playing", "are you playing", "do you play"], why: "'How long' + 'since' asks about an activity up to now → have you been playing", whyVi: "'How long' + 'since' hỏi về hoạt động kéo dài đến bây giờ → have you been playing" },
      { q: "My hands are dirty because I ___ the car.", answers: ["have been repairing", "repair", "will repair"], why: "Dirty hands now are the result of a recent activity → have been repairing", whyVi: "Tay bẩn bây giờ là kết quả của hoạt động vừa diễn ra → have been repairing" },
      { q: "He ___ at this company since 2019.", answers: ["has been working", "is working", "works"], why: "'Since 2019' = from a past point until now → has been working, not present tenses", whyVi: "'Since 2019' = từ một mốc quá khứ đến nay → has been working, không dùng thì hiện tại" }
    ]
  },
  {
    level: "B1", category: "Tenses", topic: "Past perfect vs past simple", topicVi: "Quá khứ hoàn thành vs quá khứ đơn",
    explain: [
      "Use the past simple for finished past actions, especially when they happen one after another. Use the past perfect when you need to show that one action happened earlier than another past action.",
      "Dùng quá khứ đơn cho các hành động đã kết thúc, nhất là khi chúng xảy ra nối tiếp nhau. Dùng quá khứ hoàn thành khi cần cho thấy một hành động xảy ra sớm hơn một hành động khác trong quá khứ."
    ],
    formula: "past simple: verb-ed / irregular form · past perfect: had + past participle (the earlier action)",
    examples: [
      ["I woke up, had a shower and went to work.", "Tôi thức dậy, tắm rồi đi làm."],
      ["When I opened the fridge, I saw that someone had eaten my cake.", "Khi mở tủ lạnh, tôi thấy ai đó đã ăn mất bánh của tôi."],
      ["The shop had closed, so we went home.", "Cửa hàng đã đóng cửa, nên chúng tôi về nhà."]
    ],
    forms: [
      ["past simple", "<s>Subject</s> <v>verb</v><e>-ed</e> / irregular form", "I visited my grandparents last weekend."],
      ["past perfect", "<s>Subject</s> <v>had</v> + <v>past participle</v>", "The film had started when we arrived."],
      ["−", "<s>Subject</s> <v>didn't</v> + <v>verb</v> / <v>hadn't</v> + <v>past participle</v>", "I didn't know that she hadn't heard the news."],
      ["?", "<v>Did</v> <s>subject</s> + <v>verb</v>…? / <v>Had</v> <s>subject</s> + <v>past participle</v>…?", "Had they met before the party?"]
    ],
    questions: [
      { q: "Last Saturday I ___ up early, made breakfast and went for a run.", answers: ["got", "had got", "have got"], why: "A list of actions in order (got, made, went) → past simple: got", whyVi: "Một chuỗi hành động theo thứ tự (got, made, went) → quá khứ đơn: got" },
      { q: "When the teacher came in, the students ___ the classroom, so it looked very clean.", answers: ["had already tidied", "have already tidied", "already tidy"], why: "The tidying happened before the teacher came in → past perfect: had already tidied", whyVi: "Việc dọn dẹp xảy ra trước khi giáo viên vào → quá khứ hoàn thành: had already tidied" },
      { q: "I ___ my grandparents last weekend.", answers: ["visited", "had visited", "have visited"], why: "'Last weekend' is a finished time, one simple event → past simple: visited", whyVi: "'Last weekend' là thời gian đã kết thúc, một sự việc đơn giản → quá khứ đơn: visited" },
      { q: "She didn't recognise him because he ___ a lot since school.", answers: ["had changed", "changes", "has changed"], why: "He changed before the moment she saw him → past perfect: had changed", whyVi: "Anh ấy đã thay đổi trước lúc cô ấy gặp lại → quá khứ hoàn thành: had changed" },
      { q: "Yesterday the phone ___ three times while I was cooking.", answers: ["rang", "had rung", "has rung"], why: "'Yesterday' + an event during another action → past simple: rang", whyVi: "'Yesterday' + sự việc xảy ra trong lúc việc khác đang diễn ra → quá khứ đơn: rang" }
    ]
  },
  {
    level: "B1", category: "Tenses", topic: "used to vs be used to", topicVi: "used to và be used to",
    explain: [
      "Used to + infinitive talks about past habits or states that are not true now. Be used to + noun or -ing means that something is normal and familiar for you.",
      "Used to + động từ nguyên mẫu nói về thói quen hoặc trạng thái trong quá khứ mà nay không còn. Be used to + danh từ hoặc V-ing nghĩa là đã quen với điều gì đó."
    ],
    formula: "used to + infinitive (past habit) · didn't use to + infinitive · be used to + noun / verb-ing (familiar)",
    examples: [
      ["I used to walk to school, but now I take the bus.", "Tôi từng đi bộ đến trường, nhưng giờ tôi đi xe buýt."],
      ["She's used to getting up at 5 a.m. because she's a baker.", "Cô ấy đã quen dậy lúc 5 giờ sáng vì cô ấy là thợ làm bánh."],
      ["We didn't use to have a car.", "Trước đây chúng tôi không có ô tô."]
    ],
    forms: [
      ["past habit +", "<s>Subject</s> <v>used to</v> + <v>infinitive</v>", "I used to play football every day."],
      ["past habit −", "<s>Subject</s> <v>didn't use to</v> + <v>infinitive</v>", "She didn't use to like coffee."],
      ["past habit ?", "<v>Did</v> <s>subject</s> <v>use to</v> + <v>infinitive</v>…?", "Did you use to live here?"],
      ["familiar", "<s>Subject</s> <v>be used to</v> + noun / <v>verb</v><e>-ing</e>", "I'm used to getting up early."]
    ],
    questions: [
      { q: "When I was a child, I ___ in the countryside.", answers: ["used to live", "am used to living", "was used to live"], why: "A past situation that is no longer true → used to + infinitive: used to live", whyVi: "Tình huống trong quá khứ nay không còn → used to + nguyên mẫu: used to live" },
      { q: "Don't worry about the noise. I ___ it.", answers: ["am used to", "used to", "use to"], why: "'Familiar with it' now → be used to + noun/it: am used to", whyVi: "Đã quen với điều gì ở hiện tại → be used to + danh từ/it: am used to" },
      { q: "My dad ___ smoke, but he stopped ten years ago.", answers: ["used to", "is used to", "was used to"], why: "A past habit that stopped → used to + infinitive (smoke)", whyVi: "Thói quen trong quá khứ đã bỏ → used to + nguyên mẫu (smoke)" },
      { q: "Nurses ___ working at night, so they don't mind night shifts.", answers: ["are used to", "used to", "use to"], why: "Followed by -ing (working) and means 'familiar' → are used to", whyVi: "Theo sau là -ing (working) và mang nghĩa 'đã quen' → are used to" },
      { q: "I found the cold weather difficult at first because I wasn't ___ it.", answers: ["used to", "use to", "using to"], why: "After 'wasn't' we need 'used to' + noun (be used to = familiar with)", whyVi: "Sau 'wasn't' cần 'used to' + danh từ (be used to = quen với)" }
    ]
  },
  {
    level: "B1", category: "Prepositions", topic: "Dependent prepositions with nouns", topicVi: "Giới từ đi kèm danh từ",
    explain: [
      "Some nouns are always followed by the same preposition, for example a reason for, an advantage of, an increase in. Learn the noun and its preposition together.",
      "Một số danh từ luôn đi kèm một giới từ cố định, ví dụ a reason for, an advantage of, an increase in. Hãy học danh từ cùng với giới từ của nó."
    ],
    formula: "reason for · advantage / disadvantage of · increase / decrease in · cause of · interest in · solution to",
    examples: [
      ["What was the reason for the delay?", "Lý do của sự chậm trễ là gì?"],
      ["One advantage of living in the city is the good public transport.", "Một lợi thế của việc sống ở thành phố là giao thông công cộng tốt."],
      ["There has been an increase in the number of tourists.", "Số lượng khách du lịch đã tăng lên."]
    ],
    forms: [
      ["noun + for", "reason <e>for</e> + noun", "What's the reason for the delay?"],
      ["noun + of", "advantage / disadvantage / cause <e>of</e> + noun", "The cause of the fire is unknown."],
      ["noun + in", "increase / decrease / interest <e>in</e> + noun", "She has an interest in art."],
      ["noun + to", "solution <e>to</e> + noun", "We found a solution to the problem."]
    ],
    questions: [
      { q: "Nobody knows the reason ___ his sudden decision.", answers: ["for", "of", "to"], why: "We say 'the reason for something', not 'reason of'", whyVi: "Ta nói 'the reason for something', không nói 'reason of'" },
      { q: "There has been a big increase ___ prices this year.", answers: ["in", "of", "at"], why: "A change in amount uses 'in': an increase in prices", whyVi: "Sự thay đổi về số lượng dùng 'in': an increase in prices" },
      { q: "The main advantage ___ this phone is its long battery life.", answers: ["of", "for", "in"], why: "'Advantage' takes 'of': the advantage of this phone", whyVi: "'Advantage' đi với 'of': the advantage of this phone" },
      { q: "She has a great interest ___ history.", answers: ["in", "on", "about"], why: "'Interest' takes 'in': an interest in history", whyVi: "'Interest' đi với 'in': an interest in history" },
      { q: "Smoking is the main cause ___ this disease.", answers: ["of", "for", "to"], why: "'Cause' takes 'of': the cause of this disease", whyVi: "'Cause' đi với 'of': the cause of this disease" }
    ]
  },
  {
    level: "B1", category: "Prepositions", topic: "Prepositional phrases (by mistake, on purpose, in time vs on time)", topicVi: "Cụm giới từ (by mistake, on purpose, in time vs on time)",
    explain: [
      "Some fixed phrases begin with a preposition. On time means at the planned time; in time means early enough. By mistake means accidentally; on purpose means deliberately.",
      "Một số cụm cố định bắt đầu bằng giới từ. On time là đúng giờ; in time là kịp lúc. By mistake là do nhầm lẫn; on purpose là cố ý."
    ],
    formula: "on time (punctual) · in time (early enough) · by mistake · by chance · on purpose · in a hurry · on foot",
    examples: [
      ["Sorry, I took your umbrella by mistake.", "Xin lỗi, tôi cầm nhầm ô của bạn."],
      ["He broke the window on purpose.", "Cậu ấy cố tình làm vỡ cửa sổ."],
      ["We got to the station just in time to catch the train.", "Chúng tôi đến ga vừa kịp để bắt chuyến tàu."]
    ],
    forms: [
      ["on", "<e>on</e> time / purpose / foot", "The bus came on time."],
      ["in", "<e>in</e> time / a hurry", "We got there just in time."],
      ["by", "<e>by</e> mistake / chance", "I took your pen by mistake."]
    ],
    questions: [
      { q: "The trains in this country always leave exactly ___ time.", answers: ["on", "in", "at"], why: "Exactly at the planned time = on time (punctual)", whyVi: "Đúng giờ theo kế hoạch = on time" },
      { q: "I didn't do it ___ purpose – it was an accident!", answers: ["on", "by", "for"], why: "The fixed phrase is 'on purpose' (= deliberately)", whyVi: "Cụm cố định là 'on purpose' (= cố ý)" },
      { q: "She sent the email to the wrong person ___ mistake.", answers: ["by", "on", "in"], why: "The fixed phrase is 'by mistake' (= not on purpose)", whyVi: "Cụm cố định là 'by mistake' (= do nhầm lẫn)" },
      { q: "If we hurry, we'll arrive ___ time to see the start of the match.", answers: ["in", "for", "at"], why: "Early enough to see the start = in time", whyVi: "Đủ sớm để kịp xem phần mở đầu = in time" },
      { q: "We met our old teacher at the airport completely ___ chance.", answers: ["by", "on", "in"], why: "The fixed phrase is 'by chance' (= not planned)", whyVi: "Cụm cố định là 'by chance' (= tình cờ)" }
    ]
  },
  {
    level: "B1", category: "Modals", topic: "Modals of deduction (must / might / can't be)", topicVi: "Suy đoán với must / might / can't be",
    explain: [
      "Use must when you are sure something is true, can't when you are sure it is not true, and might, may or could when it is possibly true.",
      "Dùng must khi chắc chắn điều gì đó đúng, can't khi chắc chắn điều đó không đúng, và might, may hoặc could khi điều đó có thể đúng."
    ],
    formula: "must + infinitive (sure: yes) · can't + infinitive (sure: no) · might / may / could + infinitive (possible)",
    examples: [
      ["She's been working all day. She must be tired.", "Cô ấy làm việc cả ngày. Chắc chắn cô ấy mệt."],
      ["That can't be Tom – he's on holiday in Spain.", "Đó không thể là Tom được – anh ấy đang đi nghỉ ở Tây Ban Nha."],
      ["Take an umbrella. It might rain later.", "Mang theo ô đi. Lát nữa có thể trời mưa."]
    ],
    forms: [
      ["sure: yes", "<s>Subject</s> <v>must</v> + <v>infinitive</v>", "He must be tired."],
      ["sure: no", "<s>Subject</s> <v>can't</v> + <v>infinitive</v>", "That can't be true."],
      ["possible", "<s>Subject</s> <v>might / may / could</v> + <v>infinitive</v>", "She might be at home."]
    ],
    questions: [
      { q: "He has three cars and a huge house. He ___ be very rich.", answers: ["must", "can't", "might not"], why: "Strong evidence (cars, big house) → we are sure it's true: must", whyVi: "Có bằng chứng rõ (xe, nhà to) → chắc chắn đúng: must" },
      { q: "That ___ be the right answer. It doesn't make sense.", answers: ["can't", "must", "should"], why: "It doesn't make sense → sure it is NOT true: can't", whyVi: "Không hợp lý → chắc chắn KHÔNG đúng: can't" },
      { q: "I'm not sure where Anna is. She ___ be in the library, but I don't know.", answers: ["might", "must", "can't"], why: "'I'm not sure… I don't know' → only possible: might", whyVi: "'I'm not sure… I don't know' → chỉ là có thể: might" },
      { q: "You've just eaten a big lunch. You ___ be hungry already!", answers: ["can't", "must", "mustn't"], why: "You've just eaten, so it's impossible → can't. 'Mustn't' means not allowed", whyVi: "Vừa ăn xong nên không thể đói → can't. 'Mustn't' nghĩa là không được phép" },
      { q: "The lights are on, so somebody ___ be at home.", answers: ["must", "can't", "mustn't"], why: "The lights are on – clear evidence → sure: must", whyVi: "Đèn đang sáng – bằng chứng rõ → chắc chắn: must" }
    ]
  },
  {
    level: "B1", category: "Modals", topic: "had to", topicVi: "had to (đã phải)",
    explain: [
      "Had to is the past form of must and have to. We use it for things that were necessary in the past. Didn't have to means it was not necessary.",
      "Had to là dạng quá khứ của must và have to, dùng cho những việc cần phải làm trong quá khứ. Didn't have to nghĩa là không cần thiết."
    ],
    formula: "had to + infinitive · didn't have to + infinitive · Did + subject + have to + infinitive?",
    examples: [
      ["I had to wear a uniform at my old school.", "Ở trường cũ, tôi phải mặc đồng phục."],
      ["We didn't have to pay for the tickets – they were free.", "Chúng tôi không phải trả tiền vé – vé miễn phí."],
      ["Did you have to wait long?", "Bạn có phải đợi lâu không?"]
    ],
    forms: [
      ["+", "<s>Subject</s> <v>had to</v> + <v>infinitive</v>", "We had to wait an hour."],
      ["−", "<s>Subject</s> <v>didn't have to</v> + <v>infinitive</v>", "I didn't have to pay."],
      ["?", "<v>Did</v> <s>subject</s> <v>have to</v> + <v>infinitive</v>…?", "Did you have to wear a uniform?"]
    ],
    questions: [
      { q: "The bus didn't come, so we ___ walk home.", answers: ["had to", "must", "have to"], why: "Past obligation → had to; 'must' has no past form", whyVi: "Bắt buộc trong quá khứ → had to; 'must' không có dạng quá khứ" },
      { q: "Yesterday was a holiday, so I ___ get up early.", answers: ["didn't have to", "mustn't", "hadn't to"], why: "Not necessary in the past → didn't have to. 'Mustn't' = not allowed", whyVi: "Không cần làm trong quá khứ → didn't have to. 'Mustn't' = không được phép" },
      { q: "When you travelled to Thailand last year, ___ you have to show your passport at the border?", answers: ["did", "had", "were"], why: "Past questions with 'have to' use 'did': did you have to…?", whyVi: "Câu hỏi quá khứ với 'have to' dùng 'did': did you have to…?" },
      { q: "She ___ stay in hospital for a week after the accident.", answers: ["had to", "must", "musted"], why: "Past obligation → had to; 'musted' does not exist", whyVi: "Bắt buộc trong quá khứ → had to; không có từ 'musted'" },
      { q: "The test was easy, so I ___ study very hard for it.", answers: ["didn't have to", "mustn't", "hadn't to"], why: "It wasn't necessary in the past → didn't have to", whyVi: "Không cần thiết trong quá khứ → didn't have to" }
    ]
  },
  {
    level: "B1", category: "Modals", topic: "was able to", topicVi: "was able to (đã có thể)",
    explain: [
      "Was / were able to describes a specific success on one occasion in the past (like managed to). Could is used for general ability in the past, but not for one specific success in positive sentences.",
      "Was / were able to diễn tả việc đã làm được một việc cụ thể trong quá khứ (giống managed to). Could dùng cho khả năng chung trong quá khứ, không dùng cho một lần thành công cụ thể trong câu khẳng định."
    ],
    formula: "was / were able to + infinitive (one success) · wasn't / weren't able to = couldn't · could + infinitive (general ability)",
    examples: [
      ["The fire spread quickly, but everyone was able to escape.", "Ngọn lửa lan nhanh, nhưng mọi người đều thoát ra được."],
      ["I could swim when I was five.", "Tôi biết bơi từ khi lên năm."],
      ["We weren't able to find a hotel, so we slept in the car.", "Chúng tôi không tìm được khách sạn, nên đã ngủ trong xe."]
    ],
    forms: [
      ["+", "<s>Subject</s> <v>was / were able to</v> + <v>infinitive</v>", "We were able to fix it."],
      ["−", "<s>Subject</s> <v>wasn't / weren't able to</v> + <v>infinitive</v>", "She wasn't able to come."],
      ["?", "<v>Was / Were</v> <s>subject</s> <v>able to</v> + <v>infinitive</v>…?", "Were you able to find it?"],
      ["general ability", "<s>Subject</s> <v>could</v> + <v>infinitive</v>", "I could swim when I was five."]
    ],
    questions: [
      { q: "The exam was difficult, but in the end I ___ answer all the questions.", answers: ["was able to", "could", "can"], why: "One success on one occasion in the past → was able to, not 'could'", whyVi: "Thành công một lần cụ thể trong quá khứ → was able to, không dùng 'could'" },
      { q: "After hours of climbing, the team ___ reach the top of the mountain.", answers: ["were able to", "could", "can"], why: "One specific achievement (reached the top) → were able to", whyVi: "Một thành tựu cụ thể (lên tới đỉnh) → were able to" },
      { q: "When she was a child, she ___ speak three languages.", answers: ["could", "can", "is able to"], why: "General ability over a past period (as a child) → could", whyVi: "Khả năng chung trong một giai đoạn quá khứ (hồi nhỏ) → could" },
      { q: "The road was closed, so we ___ get to the village.", answers: ["weren't able to", "didn't able to", "aren't able to"], why: "Past negative → weren't able to; 'didn't able' is wrong ('able' is not a verb)", whyVi: "Phủ định quá khứ → weren't able to; 'didn't able' sai ('able' không phải động từ)" },
      { q: "Luckily, the doctor ___ save the man's life.", answers: ["was able to", "could", "able to"], why: "One successful action → was able to; 'able to' needs the verb 'be'", whyVi: "Một hành động thành công → was able to; 'able to' cần có động từ 'be'" }
    ]
  },
  {
    level: "B1", category: "Conditionals", topic: "Second conditional", topicVi: "Câu điều kiện loại 2",
    explain: [
      "Use the second conditional for imaginary or unlikely situations in the present or future: If + past simple, would + infinitive.",
      "Câu điều kiện loại 2 dùng cho tình huống tưởng tượng hoặc khó xảy ra ở hiện tại hay tương lai: If + quá khứ đơn, would + động từ nguyên mẫu."
    ],
    formula: "If + past simple, would / could / might + infinitive · If I were you, I'd + infinitive",
    examples: [
      ["If I had more time, I would learn to play the piano.", "Nếu có nhiều thời gian hơn, tôi sẽ học chơi piano."],
      ["If I were you, I'd talk to the teacher.", "Nếu tôi là bạn, tôi sẽ nói chuyện với giáo viên."],
      ["What would you do if you won a lot of money?", "Bạn sẽ làm gì nếu trúng được nhiều tiền?"]
    ],
    forms: [
      ["If-clause", "<e>If</e> + <s>subject</s> + <v>past simple</v>", "If I had more time,"],
      ["main clause", "<s>subject</s> <v>would / could / might</v> + <v>infinitive</v>", "I would learn Japanese."],
      ["advice", "<e>If I were you</e>, <s>I</s><v>'d</v> + <v>infinitive</v>", "If I were you, I'd call her."],
      ["?", "What <v>would</v> <s>you</s> <v>do</v> <e>if</e> + <s>subject</s> + <v>past simple</v>?", "What would you do if you lost your phone?"]
    ],
    questions: [
      { q: "If I ___ your phone number, I would call you.", answers: ["knew", "know", "would know"], why: "Unreal present → if + past simple: knew", whyVi: "Điều không có thật ở hiện tại → if + quá khứ đơn: knew" },
      { q: "If she lived closer, we ___ each other more often.", answers: ["would see", "will see", "saw"], why: "The main clause of the 2nd conditional uses would + infinitive: would see", whyVi: "Mệnh đề chính của câu điều kiện loại 2 dùng would + nguyên mẫu: would see" },
      { q: "If I ___ you, I'd apologise to her.", answers: ["were", "am", "would be"], why: "Advice: 'If I were you' – use 'were' for every subject", whyVi: "Lời khuyên: 'If I were you' – dùng 'were' cho mọi chủ ngữ" },
      { q: "What would you do if you ___ a ghost?", answers: ["saw", "see", "would see"], why: "Imaginary situation after 'if' → past simple: saw (no 'would' after if)", whyVi: "Tình huống tưởng tượng sau 'if' → quá khứ đơn: saw (không dùng 'would' sau if)" },
      { q: "We ___ buy a bigger house if we had enough money.", answers: ["could", "can", "will"], why: "'If we had' (past) → main clause needs could/would, not 'can' or 'will'", whyVi: "'If we had' (quá khứ) → mệnh đề chính cần could/would, không dùng 'can' hay 'will'" }
    ]
  },
  {
    level: "B1", category: "Conditionals", topic: "unless", topicVi: "unless (trừ khi)",
    explain: [
      "Unless means 'if … not'. It is used in conditional sentences and is followed by a positive verb.",
      "Unless nghĩa là 'nếu … không' (trừ khi). Nó dùng trong câu điều kiện và theo sau là động từ ở dạng khẳng định."
    ],
    formula: "unless + present simple, will + infinitive · unless = if … not · You won't pass unless you study.",
    examples: [
      ["You won't pass the exam unless you study.", "Bạn sẽ không đỗ kỳ thi trừ khi bạn học."],
      ["I'll go to the beach tomorrow unless it rains.", "Ngày mai tôi sẽ đi biển trừ khi trời mưa."],
      ["Unless you hurry, you'll miss the bus.", "Nếu bạn không nhanh lên, bạn sẽ lỡ xe buýt."]
    ],
    forms: [
      ["unless-clause", "<e>Unless</e> + <s>subject</s> + <v>present simple</v>", "Unless you hurry,"],
      ["main clause", "<s>subject</s> <v>will / won't / can't</v> + <v>infinitive</v>", "you'll miss the bus."],
      ["meaning", "<e>unless</e> = <e>if … not</e>", "You won't pass unless you study."]
    ],
    questions: [
      { q: "You can't enter the building ___ you have an ID card.", answers: ["unless", "if", "when"], why: "'Unless' = if not: you can't enter if you don't have an ID card", whyVi: "'Unless' = if not: không được vào nếu không có thẻ ID" },
      { q: "We'll have the picnic in the park ___ it rains.", answers: ["unless", "if", "when"], why: "The picnic happens if it does NOT rain → unless", whyVi: "Đi dã ngoại nếu trời KHÔNG mưa → unless" },
      { q: "Unless you ___ the instructions carefully, you'll make mistakes.", answers: ["read", "don't read", "will read"], why: "'Unless' already means 'if not', so the verb stays positive: read", whyVi: "'Unless' đã có nghĩa 'if not' nên động từ giữ dạng khẳng định: read" },
      { q: "I won't go to the party ___ you come with me.", answers: ["unless", "if", "so"], why: "I won't go if you don't come with me → unless", whyVi: "Tôi sẽ không đi nếu bạn không đi cùng → unless" },
      { q: "___ you feel ill, call the doctor straight away.", answers: ["If", "Unless", "Except"], why: "Call the doctor if you DO feel ill → If; 'Unless' would mean the opposite", whyVi: "Gọi bác sĩ nếu bạn CÓ thấy mệt → If; 'Unless' sẽ thành nghĩa ngược lại" }
    ]
  },
  {
    level: "B1", category: "Passive", topic: "Present perfect, future and modal passives", topicVi: "Bị động: hiện tại hoàn thành, tương lai, khuyết thiếu",
    explain: [
      "We use the passive when the action is more important than who does it. Present perfect: has / have been + past participle; future: will be + past participle; modals: can / must / should be + past participle.",
      "Dùng câu bị động khi hành động quan trọng hơn người thực hiện. Hiện tại hoàn thành: has / have been + V3; tương lai: will be + V3; động từ khuyết thiếu: can / must / should be + V3."
    ],
    formula: "has / have been + past participle · will be + past participle · can / must / should + be + past participle",
    examples: [
      ["A new bridge has been built across the river.", "Một cây cầu mới đã được xây qua sông."],
      ["Your parcel will be sent tomorrow.", "Bưu kiện của bạn sẽ được gửi vào ngày mai."],
      ["This problem can be solved easily.", "Vấn đề này có thể được giải quyết dễ dàng."]
    ],
    forms: [
      ["present perfect", "<s>Subject</s> <v>has / have been</v> + <v>past participle</v>", "The window has been broken."],
      ["future", "<s>Subject</s> <v>will be</v> + <v>past participle</v>", "The results will be announced."],
      ["modal", "<s>Subject</s> <v>can / must / should be</v> + <v>past participle</v>", "This must be done today."],
      ["−", "<s>Subject</s> <v>hasn't been / won't be / can't be</v> + <v>past participle</v>", "The parcel hasn't been delivered."],
      ["?", "<v>Has / Will</v> <s>subject</s> <v>been / be</v> + <v>past participle</v>…?", "Has the room been cleaned?"]
    ],
    questions: [
      { q: "Your exam results ___ to you next week.", answers: ["will be sent", "will send", "will be send"], why: "Results are sent by someone → future passive (will be + past participle): will be sent", whyVi: "Kết quả được ai đó gửi → bị động tương lai (will be + V3): will be sent" },
      { q: "All the tickets for tonight's concert ___, so we can't go.", answers: ["have been sold", "have sold", "has been sold"], why: "The tickets were sold (passive), plural subject → have been sold", whyVi: "Vé được bán (bị động), chủ ngữ số nhiều → have been sold" },
      { q: "Mobile phones must ___ off during the exam.", answers: ["be switched", "switched", "be switching"], why: "Modal passive: must + be + past participle → be switched", whyVi: "Bị động với modal: must + be + V3 → be switched" },
      { q: "The homework can ___ in pencil or pen.", answers: ["be done", "do", "been done"], why: "Modal passive: can + be + past participle → be done", whyVi: "Bị động với modal: can + be + V3 → be done" },
      { q: "Three new hospitals ___ in our city since 2020.", answers: ["have been built", "have built", "will be built"], why: "Hospitals are built by people + 'since 2020' → have been built", whyVi: "Bệnh viện được xây + có 'since 2020' → have been built" }
    ]
  },
  {
    level: "B1", category: "Reported Speech", topic: "Reported statements, questions and commands", topicVi: "Câu tường thuật: câu kể, câu hỏi, câu mệnh lệnh",
    explain: [
      "In reported speech we usually move the tense back (is → was, will → would). Reported questions use statement word order (She asked where I lived). Commands use tell / ask + person + (not) to + infinitive.",
      "Trong câu tường thuật, ta thường lùi thì (is → was, will → would). Câu hỏi tường thuật dùng trật tự câu khẳng định (She asked where I lived). Câu mệnh lệnh dùng tell / ask + người + (not) to + động từ."
    ],
    formula: "said (that) + tense back · asked if / where + subject + verb · told / asked + person + (not) to + infinitive",
    examples: [
      ["'I'm tired,' she said. → She said (that) she was tired.", "'Tôi mệt,' cô ấy nói. → Cô ấy nói rằng cô ấy mệt."],
      ["'Where do you live?' he asked. → He asked me where I lived.", "'Bạn sống ở đâu?' anh ấy hỏi. → Anh ấy hỏi tôi sống ở đâu."],
      ["'Don't be late,' the teacher said. → The teacher told us not to be late.", "'Đừng đến muộn,' giáo viên nói. → Giáo viên dặn chúng tôi không được đến muộn."]
    ],
    forms: [
      ["statement", "<s>He</s> <v>said</v> (<e>that</e>) + <s>subject</s> + <v>verb (tense back)</v>", "She said that she was tired."],
      ["yes/no question", "<s>He</s> <v>asked</v> <e>if / whether</e> + <s>subject</s> + <v>verb</v>", "He asked if I was ready."],
      ["wh- question", "<s>He</s> <v>asked</v> <e>where / what</e> + <s>subject</s> + <v>verb</v>", "She asked where I lived."],
      ["command", "<s>He</s> <v>told / asked</v> + person + (<e>not</e>) <e>to</e> + <v>infinitive</v>", "He told me not to shout."]
    ],
    questions: [
      { q: "Tom said that he ___ the film the next day.", answers: ["would watch", "will watch", "watches"], why: "In reported speech 'will' moves back to 'would': would watch", whyVi: "Trong câu tường thuật 'will' lùi thành 'would': would watch" },
      { q: "She asked me where ___.", answers: ["I lived", "did I live", "do I live"], why: "Reported questions use statement order: subject + verb (I lived)", whyVi: "Câu hỏi tường thuật dùng trật tự câu kể: chủ ngữ + động từ (I lived)" },
      { q: "The doctor told me ___ so much coffee.", answers: ["not to drink", "don't drink", "to not drinking"], why: "Negative command → told + person + not to + infinitive: not to drink", whyVi: "Mệnh lệnh phủ định → told + người + not to + nguyên mẫu: not to drink" },
      { q: "He asked ___ I could help him with his homework.", answers: ["if", "that", "what"], why: "Reported yes/no questions use 'if' (or 'whether')", whyVi: "Câu hỏi Yes/No tường thuật dùng 'if' (hoặc 'whether')" },
      { q: "My mum ___ me to tidy my room.", answers: ["told", "said", "spoke"], why: "'Tell' takes a person directly (told me to…); 'said me' is wrong", whyVi: "'Tell' đi trực tiếp với người (told me to…); 'said me' là sai" }
    ]
  },
  {
    level: "B1", category: "Sentences", topic: "Defining vs non-defining relative clauses", topicVi: "Mệnh đề quan hệ xác định và không xác định",
    explain: [
      "A defining relative clause tells us which person or thing we mean, and has no commas. A non-defining clause adds extra information, needs commas and cannot use that.",
      "Mệnh đề quan hệ xác định cho biết ta đang nói về người hay vật nào, và không có dấu phẩy. Mệnh đề không xác định bổ sung thông tin thêm, phải có dấu phẩy và không dùng that."
    ],
    formula: "defining: who / which / that (no commas) · non-defining: , who / which / whose … , (never that)",
    examples: [
      ["The woman who lives next door is a doctor.", "Người phụ nữ sống ở nhà bên cạnh là bác sĩ."],
      ["My brother, who lives in Hanoi, is a doctor.", "Anh trai tôi, người sống ở Hà Nội, là bác sĩ."],
      ["This is the book that I told you about.", "Đây là cuốn sách mà tôi đã kể với bạn."]
    ],
    forms: [
      ["defining", "noun + <e>who / which / that</e> + clause (no commas)", "The girl who lives next door is a singer."],
      ["non-defining", "noun, <e>who / which</e> + clause, …", "My dad, who is a doctor, works at night."],
      ["possession", "noun, <e>whose</e> + noun + clause, …", "Lan, whose brother is a pilot, loves planes."]
    ],
    questions: [
      { q: "My grandmother, ___ is 85, still goes swimming every day.", answers: ["who", "that", "which"], why: "Extra info about a person, with commas → who ('that' is never used with commas)", whyVi: "Thông tin thêm về người, có dấu phẩy → who (không dùng 'that' với dấu phẩy)" },
      { q: "The laptop ___ I bought last week has stopped working.", answers: ["that", "who", "what"], why: "Defining clause about a thing, no commas → that", whyVi: "Mệnh đề xác định chỉ vật, không có dấu phẩy → that" },
      { q: "Hanoi, ___ is the capital of Vietnam, has many lakes.", answers: ["which", "that", "who"], why: "Extra info about a place, with commas → which (never 'that')", whyVi: "Thông tin thêm về nơi chốn, có dấu phẩy → which (không bao giờ dùng 'that')" },
      { q: "Students ___ arrive late will not be allowed into the exam.", answers: ["who", "which", "whose"], why: "Defining clause about people → who", whyVi: "Mệnh đề xác định chỉ người → who" },
      { q: "Our new teacher, ___ name is Mr Green, is very friendly.", answers: ["whose", "who", "that"], why: "'___ name' shows possession → whose", whyVi: "'___ name' chỉ sự sở hữu → whose" }
    ]
  },
  {
    level: "B1", category: "Sentences", topic: "wish + past simple", topicVi: "Câu ước: wish + quá khứ đơn",
    explain: [
      "We use wish + past simple to talk about present situations that we would like to be different. With be, we can use were for all persons.",
      "Dùng wish + quá khứ đơn để nói về tình huống hiện tại mà ta mong nó khác đi. Với động từ be, có thể dùng were cho mọi ngôi."
    ],
    formula: "subject + wish + subject + past simple · I wish I were / was … · I wish I could + infinitive",
    examples: [
      ["I wish I had a bigger bedroom.", "Ước gì tôi có một phòng ngủ rộng hơn."],
      ["She wishes she lived near the sea.", "Cô ấy ước mình sống gần biển."],
      ["I wish I could speak French.", "Ước gì tôi nói được tiếng Pháp."]
    ],
    forms: [
      ["present wish", "<s>Subject</s> <v>wish</v> + <s>subject</s> + <v>past simple</v>", "I wish I had a dog."],
      ["be", "<s>Subject</s> <v>wish</v> + <s>subject</s> + <v>were / was</v> …", "I wish I were taller."],
      ["ability", "<s>Subject</s> <v>wish</v> + <s>subject</s> + <v>could</v> + <v>infinitive</v>", "I wish I could sing."],
      ["−", "<s>Subject</s> <v>wish</v> + <s>subject</s> + <v>didn't / weren't</v> …", "I wish it weren't so cold."]
    ],
    questions: [
      { q: "I wish I ___ more free time, but I work every weekend.", answers: ["had", "have", "will have"], why: "Wish about the present → past simple: had", whyVi: "Ước về hiện tại → quá khứ đơn: had" },
      { q: "My brother wishes he ___ taller so he could play basketball.", answers: ["were", "is", "be"], why: "Wish + 'be' about now → were", whyVi: "Wish + 'be' ở hiện tại → were" },
      { q: "I wish I ___ drive. Then I wouldn't need to take the bus.", answers: ["could", "can", "will"], why: "Wishing for an ability now → could + infinitive", whyVi: "Ước có khả năng ở hiện tại → could + nguyên mẫu" },
      { q: "Do you ever wish you ___ in a different country?", answers: ["lived", "live", "are living"], why: "Wish about the present → past simple: lived", whyVi: "Ước về hiện tại → quá khứ đơn: lived" },
      { q: "We wish our flat ___ so small.", answers: ["weren't", "isn't", "won't be"], why: "Wish + negative 'be' about now → weren't", whyVi: "Wish + 'be' phủ định ở hiện tại → weren't" }
    ]
  },
  {
    level: "B1", category: "Sentences", topic: "so / such … that", topicVi: "Cấu trúc so / such … that",
    explain: [
      "Use so + adjective / adverb and such (a / an) + (adjective) + noun, followed by that, to show a result.",
      "Dùng so + tính từ / trạng từ và such (a / an) + (tính từ) + danh từ, theo sau là that, để diễn tả kết quả (quá … đến nỗi)."
    ],
    formula: "so + adjective / adverb + that · such + a / an + adjective + noun + that · such + adjective + plural / uncountable noun",
    examples: [
      ["The film was so boring that I fell asleep.", "Bộ phim chán đến mức tôi ngủ gật."],
      ["It was such a nice day that we went to the beach.", "Hôm đó trời đẹp đến nỗi chúng tôi đi biển."],
      ["They are such kind people that everyone loves them.", "Họ là những người tốt bụng đến mức ai cũng quý họ."]
    ],
    forms: [
      ["so", "<e>so</e> + adjective / adverb + <e>that</e> …", "It was so cold that we stayed in."],
      ["such a", "<e>such a / an</e> + adjective + singular noun + <e>that</e> …", "It was such a good film that I saw it twice."],
      ["such", "<e>such</e> + adjective + plural / uncountable noun + <e>that</e> …", "They were such kind people that we stayed."]
    ],
    questions: [
      { q: "The soup was ___ hot that I couldn't eat it.", answers: ["so", "such", "such a"], why: "Adjective alone (hot), no noun → so", whyVi: "Chỉ có tính từ (hot), không có danh từ → so" },
      { q: "It was ___ difficult exam that nobody finished it.", answers: ["such a", "so", "such"], why: "Adjective + singular countable noun (exam) → such a", whyVi: "Tính từ + danh từ đếm được số ít (exam) → such a" },
      { q: "She speaks ___ quickly that I can't understand her.", answers: ["so", "such", "such a"], why: "Adverb alone (quickly) → so", whyVi: "Chỉ có trạng từ (quickly) → so" },
      { q: "We had ___ terrible weather that we stayed inside all week.", answers: ["such", "such a", "so"], why: "'Weather' is uncountable → such (no 'a')", whyVi: "'Weather' không đếm được → such (không có 'a')" },
      { q: "They were ___ good friends that they never argued.", answers: ["such", "so", "such a"], why: "Plural noun (friends) → such (no 'a')", whyVi: "Danh từ số nhiều (friends) → such (không có 'a')" }
    ]
  },
  {
    level: "B1", category: "Sentences", topic: "Verbs that change meaning (stop, remember, forget, try)", topicVi: "Động từ đổi nghĩa (stop, remember, forget, try)",
    explain: [
      "Some verbs change meaning with -ing or to-infinitive. Stop doing = not do any more; stop to do = stop in order to do. Remember / forget doing = a memory; remember / forget to do = a task. Try to do = make an effort; try doing = test something.",
      "Một số động từ đổi nghĩa khi đi với V-ing hoặc to V. Stop doing = thôi làm; stop to do = dừng lại để làm. Remember / forget doing = nhớ / quên việc đã làm; remember / forget to do = nhớ / quên phải làm. Try to do = cố gắng; try doing = thử làm."
    ],
    formula: "stop + -ing / stop + to-inf · remember / forget + -ing (past) / + to-inf (task) · try + to-inf (effort) / + -ing (test)",
    examples: [
      ["He stopped smoking last year.", "Anh ấy đã bỏ thuốc lá từ năm ngoái."],
      ["We stopped to buy some water.", "Chúng tôi dừng lại để mua nước."],
      ["Remember to lock the door when you leave.", "Nhớ khóa cửa khi bạn ra ngoài nhé."]
    ],
    forms: [
      ["stop", "<v>stop</v> + <v>verb</v><e>-ing</e> (quit) / <v>stop</v> + <e>to</e> + <v>verb</v> (in order to)", "He stopped smoking. / He stopped to rest."],
      ["remember (past)", "<v>remember / forget</v> + <v>verb</v><e>-ing</e> (a memory)", "I remember meeting her."],
      ["remember (task)", "<v>remember / forget</v> + <e>to</e> + <v>verb</v> (a job to do)", "Remember to lock the door."],
      ["try", "<v>try</v> + <e>to</e> + <v>verb</v> (effort) / <v>try</v> + <v>verb</v><e>-ing</e> (test)", "Try to relax. / Try adding salt."]
    ],
    questions: [
      { q: "I'll never forget ___ the sea for the first time when I was six.", answers: ["seeing", "to see", "see"], why: "'Never forget' + a memory of the past → forget + -ing: seeing", whyVi: "'Never forget' + ký ức trong quá khứ → forget + -ing: seeing" },
      { q: "On the way home, we stopped ___ some bread at the bakery.", answers: ["to buy", "buying", "buy"], why: "We stopped in order to buy bread → stop + to-infinitive", whyVi: "Dừng lại để mua bánh mì → stop + to-infinitive" },
      { q: "Please remember ___ the lights off before you go to bed.", answers: ["to turn", "turning", "turn"], why: "A task you must do → remember + to-infinitive: to turn", whyVi: "Việc cần làm → remember + to-infinitive: to turn" },
      { q: "The children stopped ___ when the teacher walked in.", answers: ["talking", "to talk", "talk"], why: "They ended the talking → stop + -ing: talking", whyVi: "Họ thôi nói chuyện → stop + -ing: talking" },
      { q: "She tried very hard ___ the exam, but she failed by two marks.", answers: ["to pass", "passing", "pass"], why: "She made an effort → try + to-infinitive: to pass", whyVi: "Cô ấy cố gắng → try + to-infinitive: to pass" }
    ]
  },
  {
    level: "B1", category: "Sentences", topic: "too / enough + to-infinitive", topicVi: "Cấu trúc too / enough + to V",
    explain: [
      "Too + adjective means more than is good or possible. Adjective + enough means as much as is needed. Enough goes after an adjective but before a noun.",
      "Too + tính từ nghĩa là quá mức (nên không thể). Tính từ + enough nghĩa là đủ. Enough đứng sau tính từ nhưng đứng trước danh từ."
    ],
    formula: "too + adjective + (for someone) + to-infinitive · adjective + enough + to-infinitive · enough + noun + to-infinitive",
    examples: [
      ["This coffee is too hot to drink.", "Cà phê này nóng quá, không uống được."],
      ["He isn't old enough to drive.", "Cậu ấy chưa đủ tuổi để lái xe."],
      ["We don't have enough money to buy a new car.", "Chúng tôi không có đủ tiền để mua xe mới."]
    ],
    forms: [
      ["too", "<e>too</e> + adjective + (for someone) + <e>to</e> + <v>infinitive</v>", "The tea is too hot to drink."],
      ["adj + enough", "adjective + <e>enough</e> + <e>to</e> + <v>infinitive</v>", "He is tall enough to reach it."],
      ["enough + noun", "<e>enough</e> + noun + <e>to</e> + <v>infinitive</v>", "We have enough time to finish."],
      ["−", "<s>Subject</s> <v>isn't</v> + adjective + <e>enough</e> + <e>to</e> + <v>infinitive</v>", "She isn't strong enough to lift it."]
    ],
    questions: [
      { q: "The box was ___ for me to carry.", answers: ["too heavy", "heavy enough", "enough heavy"], why: "More than I can manage → too + adjective: too heavy", whyVi: "Quá mức tôi mang được → too + tính từ: too heavy" },
      { q: "She's only twelve, so she isn't ___ to watch that film.", answers: ["old enough", "enough old", "old too"], why: "'Enough' goes after an adjective: old enough", whyVi: "'Enough' đứng sau tính từ: old enough" },
      { q: "There weren't ___ for everyone, so some people stood.", answers: ["enough chairs", "chairs enough", "too chairs"], why: "'Enough' goes before a noun: enough chairs", whyVi: "'Enough' đứng trước danh từ: enough chairs" },
      { q: "It's ___ to go swimming today – the water is freezing.", answers: ["too cold", "cold enough", "enough cold"], why: "Freezing water = more cold than is OK → too cold", whyVi: "Nước lạnh cóng = lạnh quá mức → too cold" },
      { q: "Is the room ___ for twenty students?", answers: ["big enough", "enough big", "big too"], why: "'Enough' goes after an adjective: big enough", whyVi: "'Enough' đứng sau tính từ: big enough" }
    ]
  },
  {
    level: "B1", category: "Sentences", topic: "Indirect questions (Could you tell me where…?)", topicVi: "Câu hỏi gián tiếp (Could you tell me where…?)",
    explain: [
      "Indirect questions sound more polite. After phrases like Could you tell me…? or Do you know…?, we use statement word order (subject + verb) and no do / does / did.",
      "Câu hỏi gián tiếp nghe lịch sự hơn. Sau các cụm như Could you tell me…? hay Do you know…?, ta dùng trật tự câu khẳng định (chủ ngữ + động từ) và không dùng do / does / did."
    ],
    formula: "Could you tell me / Do you know + wh-word + subject + verb? · … + if / whether + subject + verb?",
    examples: [
      ["Could you tell me where the station is?", "Bạn có thể cho tôi biết nhà ga ở đâu không?"],
      ["Do you know what time the museum opens?", "Bạn có biết mấy giờ bảo tàng mở cửa không?"],
      ["I wonder if she will come to the party.", "Tôi tự hỏi liệu cô ấy có đến bữa tiệc không."]
    ],
    forms: [
      ["wh-", "Could you tell me / Do you know + <e>wh-word</e> + <s>subject</s> + <v>verb</v>?", "Do you know where the station is?"],
      ["yes/no", "Could you tell me / Do you know + <e>if / whether</e> + <s>subject</s> + <v>verb</v>?", "Do you know if the shop is open?"],
      ["statement", "I'd like to know / I wonder + <e>wh-word / if</e> + <s>subject</s> + <v>verb</v>.", "I wonder what time it starts."]
    ],
    questions: [
      { q: "Could you tell me where ___?", answers: ["the bank is", "is the bank", "does the bank is"], why: "Indirect question → statement order: the bank is", whyVi: "Câu hỏi gián tiếp → trật tự câu kể: the bank is" },
      { q: "Do you know what time ___?", answers: ["the film starts", "does the film start", "starts the film"], why: "No 'does' in indirect questions → the film starts", whyVi: "Câu hỏi gián tiếp không dùng 'does' → the film starts" },
      { q: "I'd like to know ___ breakfast is included in the price.", answers: ["if", "that", "what"], why: "An indirect yes/no question → if", whyVi: "Câu hỏi Yes/No gián tiếp → if" },
      { q: "Can you tell me how much ___?", answers: ["this jacket costs", "does this jacket cost", "costs this jacket"], why: "Statement order, no 'does' → this jacket costs", whyVi: "Trật tự câu kể, không dùng 'does' → this jacket costs" },
      { q: "Do you know ___ yesterday?", answers: ["where she went", "where did she go", "where she did go"], why: "No 'did' in indirect questions; use the past verb → where she went", whyVi: "Câu hỏi gián tiếp không dùng 'did'; dùng động từ quá khứ → where she went" }
    ]
  },
  {
    level: "B2", category: "Tenses", topic: "Future continuous", topicVi: "Thì tương lai tiếp diễn",
    explain: [
      "The future continuous describes an action that will be in progress at a particular time in the future. It is also used to ask politely about someone's plans.",
      "Thì tương lai tiếp diễn diễn tả một hành động sẽ đang diễn ra tại một thời điểm cụ thể trong tương lai. Nó cũng dùng để hỏi lịch sự về kế hoạch của ai đó."
    ],
    formula: "will be + verb-ing · won't be + verb-ing · Will + subject + be + verb-ing?",
    examples: [
      ["This time tomorrow, I'll be flying to Paris.", "Giờ này ngày mai, tôi sẽ đang bay đến Paris."],
      ["Don't call at eight – we'll be having dinner.", "Đừng gọi lúc tám giờ – lúc đó chúng tôi sẽ đang ăn tối."],
      ["Will you be using the car this evening?", "Tối nay bạn có định dùng xe không?"]
    ],
    forms: [
      ["+", "<s>Subject</s> <v>will be</v> + <v>verb</v><e>-ing</e>", "I'll be working at 9 tomorrow."],
      ["−", "<s>Subject</s> <v>won't be</v> + <v>verb</v><e>-ing</e>", "She won't be coming tonight."],
      ["?", "<v>Will</v> <s>subject</s> <v>be</v> + <v>verb</v><e>-ing</e>…?", "Will you be using the car?"]
    ],
    questions: [
      { q: "At 10 a.m. tomorrow, I ___ my driving test, so wish me luck!", answers: ["will be taking", "will have taken", "took"], why: "In progress at a future time (10 a.m. tomorrow) → will be taking", whyVi: "Đang diễn ra tại một thời điểm tương lai (10 giờ sáng mai) → will be taking" },
      { q: "Don't phone me between 2 and 4 – I ___ my presentation then.", answers: ["will be giving", "will have given", "gave"], why: "In progress during a future period (2 to 4) → will be giving", whyVi: "Đang diễn ra trong một khoảng thời gian tương lai (2–4 giờ) → will be giving" },
      { q: "This time next week, we ___ on a beach in Thailand.", answers: ["will be lying", "will have lain", "lie"], why: "'This time next week' → in progress then: will be lying", whyVi: "'This time next week' → đang diễn ra lúc đó: will be lying" },
      { q: "___ past the post office on your way home? I need some stamps.", answers: ["Will you be going", "Will you have gone", "Did you go"], why: "Polite question about someone's plans → Will you be going…?", whyVi: "Hỏi lịch sự về dự định của ai đó → Will you be going…?" },
      { q: "When you arrive at the airport, I ___ for you at the exit.", answers: ["will be waiting", "will have waited", "wait"], why: "In progress when you arrive → will be waiting", whyVi: "Đang diễn ra lúc bạn đến → will be waiting" }
    ]
  },
  {
    level: "B2", category: "Tenses", topic: "Future perfect", topicVi: "Thì tương lai hoàn thành",
    explain: [
      "The future perfect describes an action that will be completed before a certain time in the future. It is often used with by (by then, by Friday, by the time…).",
      "Thì tương lai hoàn thành diễn tả một hành động sẽ hoàn tất trước một thời điểm trong tương lai. Thường đi với by (by then, by Friday, by the time…)."
    ],
    formula: "will have + past participle · won't have + past participle · by + time / by the time + present simple",
    examples: [
      ["By the end of this year, I'll have saved enough money for a new laptop.", "Đến cuối năm nay, tôi sẽ tiết kiệm đủ tiền để mua máy tính xách tay mới."],
      ["The film will have started by the time we get there.", "Khi chúng ta đến nơi thì bộ phim đã bắt đầu rồi."],
      ["She won't have finished the report by Monday.", "Đến thứ Hai cô ấy vẫn chưa làm xong bản báo cáo."]
    ],
    forms: [
      ["+", "<s>Subject</s> <v>will have</v> + <v>past participle</v>", "I will have finished by six."],
      ["−", "<s>Subject</s> <v>won't have</v> + <v>past participle</v>", "They won't have arrived yet."],
      ["?", "<v>Will</v> <s>subject</s> <v>have</v> + <v>past participle</v>…?", "Will you have finished by Friday?"],
      ["time", "<e>by</e> + time / <e>by the time</e> + <s>subject</s> + <v>present simple</v>", "By the time you come, I'll have left."]
    ],
    questions: [
      { q: "By the time you get home, I ___ dinner, so we can eat straight away.", answers: ["will have cooked", "will be cooking", "cook"], why: "Finished before you get home (so we eat at once) → will have cooked", whyVi: "Xong trước khi bạn về (nên ăn được ngay) → will have cooked" },
      { q: "By 2030, scientists ___ a cure for this disease, I hope.", answers: ["will have found", "will be finding", "have found"], why: "'By 2030' = completed before then → will have found", whyVi: "'By 2030' = hoàn thành trước mốc đó → will have found" },
      { q: "Hurry up! By the time we arrive, everyone ___.", answers: ["will have left", "has left", "will leave"], why: "'By the time' + present → finished before then: will have left", whyVi: "'By the time' + hiện tại → đã xong trước lúc đó: will have left" },
      { q: "In two months' time, I ___ here for exactly ten years.", answers: ["will have worked", "will work", "am working"], why: "A period completed at a future point → will have worked", whyVi: "Khoảng thời gian tính đến một mốc tương lai → will have worked" },
      { q: "Don't worry – I ___ the report by Friday.", answers: ["will have written", "will be written", "have written"], why: "Done before a future deadline (by Friday), active → will have written", whyVi: "Hoàn thành trước hạn tương lai (by Friday), chủ động → will have written" }
    ]
  },
  {
    level: "B2", category: "Tenses", topic: "Narrative tenses together", topicVi: "Kết hợp các thì khi kể chuyện",
    explain: [
      "In stories we use the past simple for the main events, the past continuous for background actions, the past perfect for earlier events, and the past perfect continuous for longer actions that continued up to a past moment.",
      "Khi kể chuyện, ta dùng quá khứ đơn cho các sự kiện chính, quá khứ tiếp diễn cho bối cảnh, quá khứ hoàn thành cho việc xảy ra trước đó, và quá khứ hoàn thành tiếp diễn cho hành động kéo dài đến một thời điểm trong quá khứ."
    ],
    formula: "past simple (events) · was / were + -ing (background) · had + past participle (earlier) · had been + -ing (longer, earlier)",
    examples: [
      ["It was raining and people were hurrying home when the lights suddenly went out.", "Trời đang mưa và mọi người đang vội về nhà thì đèn đột nhiên tắt."],
      ["She was exhausted because she had been studying all night.", "Cô ấy kiệt sức vì đã học suốt cả đêm."],
      ["When I reached the station, I realised I had left my ticket at home.", "Khi đến ga, tôi nhận ra mình đã để quên vé ở nhà."]
    ],
    forms: [
      ["main events", "<s>Subject</s> + <v>past simple</v>", "He opened the door and ran out."],
      ["background", "<s>Subject</s> <v>was / were</v> + <v>verb</v><e>-ing</e>", "It was raining."],
      ["earlier", "<s>Subject</s> <v>had</v> + <v>past participle</v>", "She had forgotten her keys."],
      ["longer, earlier", "<s>Subject</s> <v>had been</v> + <v>verb</v><e>-ing</e>", "They had been walking for hours."]
    ],
    questions: [
      { q: "While I ___ along the beach, I found a strange old bottle.", answers: ["was walking", "had walked", "walk"], why: "Background action in progress when something happened → was walking", whyVi: "Hành động nền đang diễn ra khi việc khác xảy ra → was walking" },
      { q: "We ___ for two hours when the bus finally arrived.", answers: ["had been waiting", "were waiting", "have been waiting"], why: "Long action continuing up to a past moment ('for two hours') → had been waiting", whyVi: "Hành động kéo dài đến một lúc trong quá khứ ('for two hours') → had been waiting" },
      { q: "When I got to the cinema, I discovered that I ___ my ticket at home.", answers: ["had left", "was leaving", "have left"], why: "Leaving the ticket happened before I discovered it → had left", whyVi: "Việc để quên vé xảy ra trước lúc phát hiện → had left" },
      { q: "Suddenly, the door ___ open and a man ran in.", answers: ["flew", "had flown", "was flying"], why: "A sudden main event in the story → past simple: flew", whyVi: "Sự kiện chính xảy ra đột ngột → quá khứ đơn: flew" },
      { q: "Her clothes were wet because she ___ in the rain for ages.", answers: ["had been standing", "has been standing", "stands"], why: "A long earlier activity explains a past result (wet) → had been standing", whyVi: "Hoạt động kéo dài trước đó giải thích kết quả quá khứ (ướt) → had been standing" }
    ]
  },
  {
    level: "B2", category: "Tenses", topic: "get used to", topicVi: "get used to (dần quen với)",
    explain: [
      "Get used to + noun / -ing describes the process of something becoming normal or familiar. Unlike used to, it can be used in any tense.",
      "Get used to + danh từ / V-ing diễn tả quá trình dần quen với điều gì đó. Khác với used to, cấu trúc này dùng được ở mọi thì."
    ],
    formula: "get used to + noun / verb-ing · got used to · will get used to · am getting used to",
    examples: [
      ["At first the noise bothered me, but I soon got used to it.", "Lúc đầu tiếng ồn làm tôi khó chịu, nhưng tôi nhanh chóng quen với nó."],
      ["You'll get used to driving on the left.", "Bạn sẽ quen với việc lái xe bên trái thôi."],
      ["She's still getting used to her new job.", "Cô ấy vẫn đang dần quen với công việc mới."]
    ],
    forms: [
      ["+", "<s>Subject</s> <v>get used to</v> + noun / <v>verb</v><e>-ing</e>", "You'll get used to it."],
      ["past", "<s>Subject</s> <v>got used to</v> + noun / <v>verb</v><e>-ing</e>", "I got used to the food."],
      ["in progress", "<s>Subject</s> <v>am / is / are getting used to</v> + noun / <v>verb</v><e>-ing</e>", "I'm getting used to my new job."],
      ["−", "<s>Subject</s> <v>never got / can't get used to</v> + noun / <v>verb</v><e>-ing</e>", "He never got used to the noise."],
      ["?", "<v>Have</v> <s>you</s> <v>got used to</v> + noun…?", "Have you got used to the weather?"]
    ],
    questions: [
      { q: "It took me months to get used to ___ in such a cold climate.", answers: ["living", "live", "lived"], why: "'To' in 'get used to' is a preposition → verb + -ing: living", whyVi: "'To' trong 'get used to' là giới từ → động từ thêm -ing: living" },
      { q: "Don't worry about the new software. You'll soon ___ used to it.", answers: ["get", "used", "getting"], why: "After 'will' use the base form → will get used to", whyVi: "Sau 'will' dùng nguyên mẫu → will get used to" },
      { q: "I'm slowly ___ used to working at night.", answers: ["getting", "get", "got"], why: "'I'm …' + a change happening now → getting used to", whyVi: "'I'm …' + quá trình đang diễn ra → getting used to" },
      { q: "Have you ___ used to your new school yet?", answers: ["got", "get", "getting"], why: "Present perfect: have + past participle → have got used to", whyVi: "Hiện tại hoàn thành: have + V3 → have got used to" },
      { q: "My grandparents tried for years but never ___ used to using smartphones.", answers: ["got", "getting", "gets"], why: "Finished past ('tried for years') → past simple: never got used to", whyVi: "Quá khứ đã kết thúc ('tried for years') → quá khứ đơn: never got used to" }
    ]
  },
  {
    level: "B2", category: "Prepositions", topic: "Phrasal verbs with prepositions (look forward to, put up with, come up with)", topicVi: "Cụm động từ (look forward to, put up with, come up with)",
    explain: [
      "Some phrasal verbs have three parts: verb + particle + preposition. The preposition is followed by a noun, pronoun or -ing form, never an infinitive.",
      "Một số cụm động từ có ba phần: động từ + tiểu từ + giới từ. Sau giới từ là danh từ, đại từ hoặc V-ing, không bao giờ là động từ nguyên mẫu."
    ],
    formula: "look forward to + noun / -ing · put up with · come up with · run out of · catch up with · get on with",
    examples: [
      ["I'm looking forward to meeting you.", "Tôi rất mong được gặp bạn."],
      ["I can't put up with this noise any longer.", "Tôi không thể chịu đựng tiếng ồn này thêm nữa."],
      ["She came up with a brilliant idea for the project.", "Cô ấy nghĩ ra một ý tưởng tuyệt vời cho dự án."]
    ],
    forms: [
      ["+ -ing", "<v>look forward</v> <e>to</e> + noun / <v>verb</v><e>-ing</e>", "I look forward to seeing you."],
      ["tolerate", "<v>put up</v> <e>with</e> + noun", "I can't put up with the noise."],
      ["think of", "<v>come up</v> <e>with</e> + noun", "She came up with a great idea."],
      ["have none left", "<v>run out</v> <e>of</e> + noun", "We've run out of sugar."],
      ["reach the same level", "<v>catch up</v> <e>with</e> + person", "I'll catch up with you later."]
    ],
    questions: [
      { q: "We are looking forward ___ from you soon.", answers: ["to hearing", "to hear", "hearing"], why: "'To' in 'look forward to' is a preposition → -ing: to hearing", whyVi: "'To' trong 'look forward to' là giới từ → -ing: to hearing" },
      { q: "How do you put up ___ such noisy neighbours?", answers: ["with", "to", "for"], why: "'Put up with' (= tolerate) always takes 'with'", whyVi: "'Put up with' (= chịu đựng) luôn đi với 'with'" },
      { q: "The team came up ___ a clever solution to the problem.", answers: ["with", "to", "for"], why: "'Come up with' (= think of an idea) takes 'with'", whyVi: "'Come up with' (= nghĩ ra) đi với 'with'" },
      { q: "We've run ___ milk, so could you buy some on your way home?", answers: ["out of", "out with", "off"], why: "'Run out of' = have none left", whyVi: "'Run out of' = dùng hết sạch" },
      { q: "I missed two weeks of school, so I need to catch ___ with my classmates.", answers: ["up", "on", "out"], why: "'Catch up with' = reach the same level as others", whyVi: "'Catch up with' = theo kịp người khác" }
    ]
  },
  {
    level: "B2", category: "Prepositions", topic: "Prepositions in fixed expressions (in charge of, on behalf of, at risk of)", topicVi: "Cụm giới từ cố định (in charge of, on behalf of, at risk of)",
    explain: [
      "Many fixed expressions follow the pattern preposition + noun + preposition. They should be learned as whole chunks.",
      "Nhiều cụm cố định có dạng giới từ + danh từ + giới từ. Nên học cả cụm như một khối."
    ],
    formula: "in charge of · on behalf of · at risk of · in favour of · in addition to · on account of",
    examples: [
      ["Ms Lan is in charge of the marketing department.", "Chị Lan phụ trách phòng marketing."],
      ["I'm writing on behalf of my class.", "Tôi viết thư thay mặt cho lớp mình."],
      ["Many coastal towns are at risk of flooding.", "Nhiều thị trấn ven biển có nguy cơ bị ngập lụt."]
    ],
    forms: [
      ["in", "<e>in</e> charge of / favour of / addition to", "She is in charge of the team."],
      ["on", "<e>on</e> behalf of / account of", "I'm writing on behalf of my class."],
      ["at", "<e>at</e> risk of", "These animals are at risk of dying out."]
    ],
    questions: [
      { q: "Who is ___ charge of organising the school trip?", answers: ["in", "on", "at"], why: "The fixed phrase is 'in charge of' (= responsible for)", whyVi: "Cụm cố định là 'in charge of' (= phụ trách)" },
      { q: "She accepted the award ___ behalf of the whole team.", answers: ["on", "in", "by"], why: "The fixed phrase is 'on behalf of' (= representing)", whyVi: "Cụm cố định là 'on behalf of' (= thay mặt cho)" },
      { q: "Children who don't get enough sleep are ___ risk of health problems.", answers: ["at", "in", "on"], why: "The fixed phrase is 'at risk of' (= in danger of)", whyVi: "Cụm cố định là 'at risk of' (= có nguy cơ)" },
      { q: "Most students voted ___ favour of a longer lunch break.", answers: ["in", "on", "for"], why: "The fixed phrase is 'in favour of' (= supporting)", whyVi: "Cụm cố định là 'in favour of' (= ủng hộ)" },
      { q: "___ addition to English, she speaks Japanese and Korean.", answers: ["In", "On", "By"], why: "The fixed phrase is 'in addition to' (= as well as)", whyVi: "Cụm cố định là 'in addition to' (= ngoài … ra)" }
    ]
  },
  {
    level: "B2", category: "Modals", topic: "Modal perfects (should have, could have, must have, might have, needn't have)", topicVi: "should / could / must / might / needn't have + V3",
    explain: [
      "Modal + have + past participle talks about the past. Should have = a past mistake; could have = a possibility that didn't happen; must / might / can't have = deductions; needn't have = something done that wasn't necessary.",
      "Động từ khuyết thiếu + have + V3 nói về quá khứ. Should have = lẽ ra nên; could have = lẽ ra có thể; must / might / can't have = suy đoán; needn't have = đã làm nhưng không cần thiết."
    ],
    formula: "should / could / must / might / can't + have + past participle · needn't have + past participle",
    examples: [
      ["You should have told me you were ill.", "Lẽ ra bạn nên nói với tôi là bạn bị ốm."],
      ["The ground is wet. It must have rained last night.", "Mặt đất ướt. Chắc hẳn đêm qua trời đã mưa."],
      ["You needn't have bought flowers, but thank you!", "Bạn không cần phải mua hoa đâu, nhưng cảm ơn nhé!"]
    ],
    forms: [
      ["criticism", "<s>Subject</s> <v>should have</v> + <v>past participle</v>", "You should have told me."],
      ["sure: yes", "<s>Subject</s> <v>must have</v> + <v>past participle</v>", "She must have forgotten."],
      ["sure: no", "<s>Subject</s> <v>can't have</v> + <v>past participle</v>", "He can't have seen us."],
      ["possible", "<s>Subject</s> <v>might / could have</v> + <v>past participle</v>", "They might have got lost."],
      ["unnecessary", "<s>Subject</s> <v>needn't have</v> + <v>past participle</v>", "You needn't have brought a gift."]
    ],
    questions: [
      { q: "I failed the test. I ___ harder.", answers: ["should have studied", "must have studied", "needn't have studied"], why: "Regret or criticism about the past → should have studied", whyVi: "Hối tiếc/phê bình về quá khứ → should have studied" },
      { q: "She ___ the message – she replied to it an hour ago.", answers: ["must have read", "can't have read", "should have read"], why: "She replied, so we're sure she read it → must have read", whyVi: "Cô ấy đã trả lời nên chắc chắn đã đọc → must have read" },
      { q: "He ___ the money – he was with me all evening.", answers: ["can't have taken", "must have taken", "should have taken"], why: "He was with me, so it's impossible → can't have taken", whyVi: "Anh ấy ở cùng tôi nên không thể nào → can't have taken" },
      { q: "We ___ so much food. Only half the guests came.", answers: ["needn't have cooked", "mustn't have cooked", "can't have cooked"], why: "We cooked, but it wasn't necessary → needn't have cooked", whyVi: "Đã nấu nhưng hóa ra không cần → needn't have cooked" },
      { q: "I'm not sure why she's late. She ___ missed the bus.", answers: ["might have", "must have", "should have"], why: "'I'm not sure' → only a possibility: might have", whyVi: "'I'm not sure' → chỉ là khả năng: might have" }
    ]
  },
  {
    level: "B2", category: "Conditionals", topic: "Third and mixed conditionals", topicVi: "Câu điều kiện loại 3 và hỗn hợp",
    explain: [
      "The third conditional imagines a different past: If + past perfect, would have + past participle. Mixed conditionals link a past condition to a present result (If + past perfect, would + infinitive), or a present situation to a past result.",
      "Câu điều kiện loại 3 tưởng tượng một quá khứ khác: If + quá khứ hoàn thành, would have + V3. Câu điều kiện hỗn hợp nối điều kiện quá khứ với kết quả hiện tại (If + quá khứ hoàn thành, would + V), hoặc tình huống hiện tại với kết quả quá khứ."
    ],
    formula: "If + had + pp, would have + pp · If + had + pp, would + infinitive (now) · If + past simple, would have + pp",
    examples: [
      ["If you had left earlier, you wouldn't have missed the train.", "Nếu bạn đi sớm hơn, bạn đã không lỡ chuyến tàu."],
      ["If I had studied medicine, I would be a doctor now.", "Nếu ngày trước tôi học y, bây giờ tôi đã là bác sĩ."],
      ["If she weren't so shy, she would have spoken to him at the party.", "Nếu cô ấy không nhút nhát như vậy, cô ấy đã nói chuyện với anh ấy ở bữa tiệc."]
    ],
    forms: [
      ["3rd: If-clause", "<e>If</e> + <s>subject</s> <v>had + past participle</v>", "If we had left earlier,"],
      ["3rd: main clause", "<s>subject</s> <v>would / could have + past participle</v>", "we would have caught the train."],
      ["mixed: past → now", "<e>If</e> + <s>subject</s> <v>had + past participle</v>, <s>subject</s> <v>would + infinitive</v>", "If I had slept, I wouldn't be tired now."],
      ["mixed: now → past", "<e>If</e> + <s>subject</s> <v>past simple</v>, <s>subject</s> <v>would have + past participle</v>", "If I were braver, I would have said something."]
    ],
    questions: [
      { q: "If we ___ the map, we wouldn't have got lost.", answers: ["had taken", "took", "would take"], why: "Unreal past → if + had + past participle: had taken", whyVi: "Điều không có thật trong quá khứ → if + had + V3: had taken" },
      { q: "If I had gone to bed earlier last night, I ___ so tired now.", answers: ["wouldn't be", "wouldn't have been", "won't be"], why: "Past cause, present result ('now') → mixed: wouldn't be", whyVi: "Nguyên nhân quá khứ, kết quả hiện tại ('now') → câu hỗn hợp: wouldn't be" },
      { q: "She would have passed the exam if she ___ more revision.", answers: ["had done", "did", "would have done"], why: "'Would have passed' → 3rd conditional, so the if-clause is: had done", whyVi: "'Would have passed' → điều kiện loại 3, nên mệnh đề if là: had done" },
      { q: "If I ___ the lottery last year, I would be living in a mansion now.", answers: ["had won", "won", "would win"], why: "Past condition ('last year') with a present result → had won", whyVi: "Điều kiện quá khứ ('last year'), kết quả hiện tại → had won" },
      { q: "If you had told me about the problem yesterday, I ___ you then.", answers: ["could have helped", "could help", "can help"], why: "Unreal past result ('then') → could have helped", whyVi: "Kết quả không có thật trong quá khứ ('then') → could have helped" }
    ]
  },
  {
    level: "B2", category: "Conditionals", topic: "as long as / provided that / in case", topicVi: "Liên từ điều kiện: as long as / provided that / in case",
    explain: [
      "As long as and provided (that) mean 'only if' – they introduce a condition. In case means 'because something might happen' – it is about being prepared, not a condition.",
      "As long as và provided (that) nghĩa là 'miễn là / chỉ khi' – chúng nêu điều kiện. In case nghĩa là 'phòng khi' – nói về sự phòng bị, không phải điều kiện."
    ],
    formula: "as long as / provided (that) + present simple = only if · in case + present simple = because … might happen",
    examples: [
      ["You can borrow my bike as long as you bring it back by six.", "Bạn có thể mượn xe đạp của tôi miễn là bạn trả lại trước sáu giờ."],
      ["Provided that the weather is good, we'll eat outside.", "Miễn là thời tiết đẹp, chúng ta sẽ ăn ngoài trời."],
      ["Take an umbrella in case it rains.", "Mang theo ô phòng khi trời mưa."]
    ],
    forms: [
      ["only if", "<e>as long as / provided (that)</e> + <s>subject</s> + <v>present simple</v>", "You can go as long as you're back by ten."],
      ["just in case", "<e>in case</e> + <s>subject</s> + <v>present simple</v>", "Take an umbrella in case it rains."],
      ["main clause", "<s>subject</s> <v>will / can</v> + <v>infinitive</v> / imperative", "I'll lend it to you provided you return it."]
    ],
    questions: [
      { q: "I'll write down your number ___ I forget it.", answers: ["in case", "as long as", "provided"], why: "I write it down because I might forget → in case", whyVi: "Ghi lại phòng khi tôi quên → in case" },
      { q: "You can stay out late ___ you call us to say where you are.", answers: ["as long as", "in case", "unless"], why: "You can stay out only if you call → as long as", whyVi: "Được về muộn chỉ khi gọi điện → as long as" },
      { q: "Bring some extra money ___ you need to take a taxi.", answers: ["in case", "provided that", "as long as"], why: "Extra money because you might need a taxi → in case", whyVi: "Mang thêm tiền phòng khi cần đi taxi → in case" },
      { q: "The company will hire you ___ you pass the medical test.", answers: ["provided that", "in case", "unless"], why: "They hire you only if you pass → provided that", whyVi: "Họ tuyển bạn chỉ khi bạn qua bài kiểm tra → provided that" },
      { q: "Save your work regularly ___ the computer crashes.", answers: ["in case", "as long as", "provided"], why: "Save your work because the computer might crash → in case", whyVi: "Lưu bài phòng khi máy tính bị sập → in case" }
    ]
  },
  {
    level: "B2", category: "Passive", topic: "Advanced passive (It is said that… / He is believed to…)", topicVi: "Bị động đặc biệt (It is said that… / He is believed to…)",
    explain: [
      "With reporting verbs (say, believe, think, expect, report) there are two passive patterns: It is said that + clause, or Subject + is said + to-infinitive. Use to have + past participle for earlier actions.",
      "Với các động từ tường thuật (say, believe, think, expect, report) có hai dạng bị động: It is said that + mệnh đề, hoặc Chủ ngữ + is said + to V. Dùng to have + V3 cho hành động xảy ra trước đó."
    ],
    formula: "It is said / believed / thought that + clause · Subject + is said / believed + to-infinitive · … + to have + pp",
    examples: [
      ["It is said that the castle is haunted.", "Người ta nói rằng lâu đài bị ma ám."],
      ["The new museum is expected to open next year.", "Bảo tàng mới dự kiến sẽ mở cửa vào năm sau."],
      ["The thief is believed to have escaped through the window.", "Tên trộm được cho là đã trốn thoát qua cửa sổ."]
    ],
    forms: [
      ["It + that-clause", "<e>It</e> <v>is said / believed / thought</v> <e>that</e> + clause", "It is said that he is rich."],
      ["subject + now", "<s>Subject</s> <v>is said / believed</v> + <e>to</e> + <v>infinitive</v>", "He is said to be rich."],
      ["subject + in progress", "<s>Subject</s> <v>is thought</v> + <e>to be</e> + <v>verb</v><e>-ing</e>", "She is thought to be living abroad."],
      ["subject + earlier", "<s>Subject</s> <v>is believed</v> + <e>to have</e> + <v>past participle</v>", "He is believed to have escaped."]
    ],
    questions: [
      { q: "It ___ that the old factory will be turned into flats.", answers: ["is said", "says", "is saying"], why: "The pattern 'It is said that…' needs the passive: is said", whyVi: "Cấu trúc 'It is said that…' cần dạng bị động: is said" },
      { q: "The singer is thought ___ in London at the moment.", answers: ["to be living", "be living", "that she lives"], why: "Subject + is thought + to-infinitive; happening now → to be living", whyVi: "Chủ ngữ + is thought + to-infinitive; đang diễn ra → to be living" },
      { q: "The ship is believed ___ in a storm in 1850.", answers: ["to have sunk", "to sink", "that it sank"], why: "The sinking happened in the past (1850) → to have sunk", whyVi: "Việc chìm tàu xảy ra trong quá khứ (1850) → to have sunk" },
      { q: "___ is reported that thousands of people attended the festival.", answers: ["It", "There", "They"], why: "The pattern is 'It is reported that…' → It", whyVi: "Cấu trúc là 'It is reported that…' → It" },
      { q: "Prices are expected ___ again next year.", answers: ["to rise", "rising", "that they rise"], why: "Subject + is expected + to-infinitive → to rise", whyVi: "Chủ ngữ + is expected + to-infinitive → to rise" }
    ]
  },
  {
    level: "B2", category: "Passive", topic: "Causative (have / get something done)", topicVi: "Câu nhờ vả (have / get something done)",
    explain: [
      "We use have / get + object + past participle when someone else does a job for us, usually because we pay them. Get is slightly more informal.",
      "Dùng have / get + tân ngữ + V3 khi người khác làm một việc cho ta, thường là ta trả tiền để họ làm. Get mang tính thân mật hơn một chút."
    ],
    formula: "have + object + past participle · get + object + past participle · had my hair cut · am getting my car repaired",
    examples: [
      ["I'm having my hair cut tomorrow.", "Ngày mai tôi sẽ đi cắt tóc."],
      ["We got our kitchen painted last month.", "Tháng trước chúng tôi đã thuê người sơn lại nhà bếp."],
      ["You should have your eyes tested.", "Bạn nên đi kiểm tra mắt."]
    ],
    forms: [
      ["have", "<s>Subject</s> <v>have</v> + object + <v>past participle</v>", "I had my hair cut."],
      ["get", "<s>Subject</s> <v>get</v> + object + <v>past participle</v>", "We got the TV repaired."],
      ["in progress", "<s>Subject</s> <v>am / is / are having</v> + object + <v>past participle</v>", "I'm having my car serviced."],
      ["−", "<s>Subject</s> <v>didn't have / get</v> + object + <v>past participle</v>", "She didn't get her bike repaired."],
      ["?", "<v>Did</v> <s>you</s> <v>have / get</v> + object + <v>past participle</v>?", "Where did you get your phone fixed?"]
    ],
    questions: [
      { q: "I can't drive to work this week because I'm having my car ___.", answers: ["repaired", "repair", "repairing"], why: "Someone else repairs it → having + object + past participle: repaired", whyVi: "Người khác sửa → having + tân ngữ + V3: repaired" },
      { q: "Where did you ___ your nails done? They look great!", answers: ["have", "make", "do"], why: "Causative uses 'have' (or 'get') + object + past participle, not 'make' or 'do'", whyVi: "Thể nhờ bảo dùng 'have' (hoặc 'get') + tân ngữ + V3, không dùng 'make' hay 'do'" },
      { q: "We need to ___ the roof fixed before winter.", answers: ["get", "make", "let"], why: "Get + object + past participle = arrange for someone to do it", whyVi: "Get + tân ngữ + V3 = nhờ/thuê người khác làm" },
      { q: "She had her bag ___ while she was on the train.", answers: ["stolen", "steal", "stole"], why: "Something bad happened to her → had + object + past participle: stolen", whyVi: "Điều không may xảy ra với cô ấy → had + tân ngữ + V3: stolen" },
      { q: "My dad ___ his suit cleaned every month.", answers: ["has", "is", "does"], why: "A regular service, 3rd person → has + object + past participle", whyVi: "Việc thuê làm thường xuyên, ngôi thứ 3 → has + tân ngữ + V3" }
    ]
  },
  {
    level: "B2", category: "Sentences", topic: "wish / if only (past and would)", topicVi: "Câu ước với wish / if only (quá khứ và would)",
    explain: [
      "Use wish / if only + past perfect to express regret about the past. Use wish / if only + would to complain about someone's annoying behaviour or to show you want something to change.",
      "Dùng wish / if only + quá khứ hoàn thành để bày tỏ sự hối tiếc về quá khứ. Dùng wish / if only + would để phàn nàn về hành vi gây khó chịu của người khác hoặc mong điều gì đó thay đổi."
    ],
    formula: "wish / if only + past perfect (past regret) · wish / if only + someone + would + infinitive (annoyance, wanting change)",
    examples: [
      ["I wish I had studied harder at school.", "Ước gì hồi đi học tôi đã chăm chỉ hơn."],
      ["If only you would stop interrupting me!", "Giá mà bạn thôi ngắt lời tôi!"],
      ["She wishes she hadn't sold her old guitar.", "Cô ấy ước mình đã không bán cây đàn ghi-ta cũ."]
    ],
    forms: [
      ["past regret", "<s>Subject</s> <v>wish</v> / <e>If only</e> + <s>subject</s> <v>had + past participle</v>", "I wish I had studied more."],
      ["past regret −", "<s>Subject</s> <v>wish</v> / <e>If only</e> + <s>subject</s> <v>hadn't + past participle</v>", "If only I hadn't said that."],
      ["annoyance", "<s>Subject</s> <v>wish</v> / <e>If only</e> + <s>someone</s> <v>would</v> + <v>infinitive</v>", "I wish you would listen!"]
    ],
    questions: [
      { q: "I wish I ___ to the concert last night. Everyone said it was amazing.", answers: ["had gone", "went", "would go"], why: "Regret about the past (last night) → wish + past perfect: had gone", whyVi: "Hối tiếc về quá khứ (last night) → wish + quá khứ hoàn thành: had gone" },
      { q: "I wish you ___ leaving your dirty socks on the floor! It drives me mad.", answers: ["would stop", "will stop", "had stopped"], why: "Annoyed, wanting someone to change → wish + would: would stop", whyVi: "Bực mình, muốn người khác thay đổi → wish + would: would stop" },
      { q: "If only he ___ to me! Then I wouldn't have made this mistake.", answers: ["had listened", "listened", "would listen"], why: "Regret about a past mistake → If only + past perfect: had listened", whyVi: "Hối tiếc về lỗi trong quá khứ → If only + quá khứ hoàn thành: had listened" },
      { q: "She wishes she ___ that rude comment yesterday.", answers: ["hadn't made", "didn't make", "wouldn't make"], why: "Regret about yesterday → wish + negative past perfect: hadn't made", whyVi: "Hối tiếc về hôm qua → wish + quá khứ hoàn thành phủ định: hadn't made" },
      { q: "If only I ___ my passport! Now I can't get on the plane.", answers: ["hadn't lost", "didn't lose", "wouldn't lose"], why: "The loss already happened → If only + past perfect: hadn't lost", whyVi: "Việc làm mất đã xảy ra → If only + quá khứ hoàn thành: hadn't lost" }
    ]
  },
  {
    level: "B2", category: "Sentences", topic: "Inversion basics (Never have I…)", topicVi: "Đảo ngữ cơ bản (Never have I…)",
    explain: [
      "When a negative adverb such as never, rarely, seldom or little begins a sentence, the auxiliary comes before the subject, as in a question. This sounds formal or dramatic.",
      "Khi câu bắt đầu bằng trạng từ phủ định như never, rarely, seldom hay little, trợ động từ đứng trước chủ ngữ giống như câu hỏi. Cách nói này trang trọng hoặc nhấn mạnh."
    ],
    formula: "Never / Rarely / Seldom / Little + auxiliary + subject + verb · Never have I seen … · Rarely does she …",
    examples: [
      ["Never have I seen such a beautiful sunset.", "Chưa bao giờ tôi thấy cảnh hoàng hôn đẹp như vậy."],
      ["Rarely does he arrive on time.", "Hiếm khi anh ấy đến đúng giờ."],
      ["Seldom do we get snow in this part of the country.", "Hiếm khi vùng này của đất nước có tuyết."]
    ],
    forms: [
      ["present perfect", "<e>Never / Seldom</e> + <v>have</v> + <s>subject</s> + <v>past participle</v>", "Never have I seen such a mess."],
      ["present simple", "<e>Rarely / Seldom</e> + <v>does / do</v> + <s>subject</s> + <v>infinitive</v>", "Rarely does she complain."],
      ["past simple", "<e>Little</e> + <v>did</v> + <s>subject</s> + <v>infinitive</v>", "Little did they know the truth."],
      ["past perfect", "<e>Never before</e> + <v>had</v> + <s>subject</s> + <v>past participle</v>", "Never before had I felt so happy."]
    ],
    questions: [
      { q: "Never ___ such a delicious meal.", answers: ["have I eaten", "I have eaten", "I ate"], why: "Negative word first → swap: auxiliary + subject → have I eaten", whyVi: "Từ phủ định đứng đầu → đảo: trợ động từ + chủ ngữ → have I eaten" },
      { q: "Rarely ___ late for class.", answers: ["does she arrive", "she arrives", "she does arrive"], why: "Present simple inversion adds 'does' before the subject → does she arrive", whyVi: "Đảo ngữ hiện tại đơn thêm 'does' trước chủ ngữ → does she arrive" },
      { q: "Seldom ___ such a talented young player.", answers: ["have we seen", "we have seen", "we saw"], why: "'Seldom' first → inversion: have we seen", whyVi: "'Seldom' đứng đầu → đảo ngữ: have we seen" },
      { q: "Little ___ that the surprise party was for him.", answers: ["did he know", "he knew", "he did know"], why: "'Little' first, past simple → did + subject + infinitive: did he know", whyVi: "'Little' đứng đầu, quá khứ đơn → did + chủ ngữ + nguyên mẫu: did he know" },
      { q: "Never before ___ so many people at the festival.", answers: ["had there been", "there had been", "there were"], why: "'Never before' → inversion, so 'there' comes after 'had': had there been", whyVi: "'Never before' → đảo ngữ, nên 'there' đứng sau 'had': had there been" }
    ]
  },
  {
    level: "B2", category: "Sentences", topic: "Participle clauses (Having finished…, Written in 1990…)", topicVi: "Mệnh đề phân từ (Having finished…, Written in 1990…)",
    explain: [
      "Participle clauses make sentences shorter. A present participle (-ing) has an active meaning, a past participle has a passive meaning, and Having + past participle shows that one action finished before another.",
      "Mệnh đề phân từ giúp câu ngắn gọn hơn. Phân từ hiện tại (-ing) mang nghĩa chủ động, phân từ quá khứ mang nghĩa bị động, và Having + V3 cho thấy một hành động đã xong trước hành động khác."
    ],
    formula: "Verb-ing …, (active, same time) · Having + past participle …, (earlier action) · Past participle …, (passive meaning)",
    examples: [
      ["Having finished her homework, she went out with friends.", "Làm xong bài tập, cô ấy ra ngoài với bạn bè."],
      ["Written in 1990, the novel is still popular today.", "Được viết năm 1990, cuốn tiểu thuyết vẫn còn được yêu thích đến ngày nay."],
      ["Walking along the street, I saw an old friend.", "Đang đi bộ trên phố, tôi thấy một người bạn cũ."]
    ],
    forms: [
      ["active, same time", "<v>Verb</v><e>-ing</e> …, <s>subject</s> + <v>verb</v>", "Walking home, I met Tom."],
      ["earlier action", "<e>Having</e> + <v>past participle</v> …, <s>subject</s> + <v>verb</v>", "Having eaten, we left."],
      ["passive", "<v>Past participle</v> …, <s>subject</s> + <v>verb</v>", "Written in 1990, the book is still popular."]
    ],
    questions: [
      { q: "___ the report, he sent it to his manager.", answers: ["Having written", "Written", "Being written"], why: "He wrote the report first, then sent it → Having written (earlier, active)", whyVi: "Anh ấy viết báo cáo trước rồi mới gửi → Having written (xảy ra trước, chủ động)" },
      { q: "___ in 1889, the tower attracts millions of visitors every year.", answers: ["Built", "Building", "Having built"], why: "The tower was built (passive) → past participle: Built", whyVi: "Tháp được xây (bị động) → V3: Built" },
      { q: "___ the street, she was almost hit by a cyclist.", answers: ["Crossing", "Crossed", "Having been crossed"], why: "She was crossing at that same time (active) → Crossing", whyVi: "Cô ấy đang băng qua đường cùng lúc đó (chủ động) → Crossing" },
      { q: "___ by the noise, the baby started to cry.", answers: ["Frightened", "Frightening", "Having frightened"], why: "The baby was frightened by the noise (passive) → Frightened", whyVi: "Em bé bị tiếng ồn làm sợ (bị động) → Frightened" },
      { q: "___ all his money, he had to borrow some from a friend.", answers: ["Having spent", "Spent", "Being spent"], why: "He spent the money first, then had to borrow → Having spent", whyVi: "Anh ấy tiêu hết tiền trước rồi mới phải vay → Having spent" }
    ]
  },
  {
    level: "B2", category: "Sentences", topic: "Linking words (despite, in spite of, whereas, while, even though)", topicVi: "Từ nối (despite, in spite of, whereas, while, even though)",
    explain: [
      "Despite and in spite of are followed by a noun or -ing form. Although and even though are followed by a clause. Whereas and while compare two different facts.",
      "Despite và in spite of đi với danh từ hoặc V-ing. Although và even though đi với mệnh đề. Whereas và while dùng để so sánh hai sự việc trái ngược."
    ],
    formula: "despite / in spite of + noun / -ing · although / even though + subject + verb · whereas / while + clause (contrast)",
    examples: [
      ["Despite the rain, we enjoyed the trip.", "Mặc dù trời mưa, chúng tôi vẫn tận hưởng chuyến đi."],
      ["Even though he was tired, he kept working.", "Mặc dù mệt, anh ấy vẫn tiếp tục làm việc."],
      ["My sister loves sport, whereas I prefer reading.", "Chị tôi thích thể thao, trong khi tôi thích đọc sách hơn."]
    ],
    forms: [
      ["+ noun / -ing", "<e>despite / in spite of</e> + noun / <v>verb</v><e>-ing</e>", "Despite the rain, we went out."],
      ["+ clause", "<e>although / even though</e> + <s>subject</s> + <v>verb</v>", "Even though it rained, we went out."],
      ["contrast", "clause, <e>whereas / while</e> + <s>subject</s> + <v>verb</v>", "I like tea, whereas my sister likes coffee."]
    ],
    questions: [
      { q: "___ the heavy traffic, we arrived on time.", answers: ["Despite", "Even though", "Whereas"], why: "Followed by a noun phrase (the heavy traffic) → Despite", whyVi: "Theo sau là cụm danh từ (the heavy traffic) → Despite" },
      { q: "___ she had studied hard, she didn't pass the exam.", answers: ["Even though", "Despite", "In spite of"], why: "Followed by a clause (she had studied) → Even though", whyVi: "Theo sau là mệnh đề (she had studied) → Even though" },
      { q: "In spite ___ tired, she finished the race.", answers: ["of being", "being", "of she was"], why: "'In spite of' + -ing → of being", whyVi: "'In spite of' + -ing → of being" },
      { q: "Some people love city life, ___ others prefer the peace of the countryside.", answers: ["whereas", "despite", "in spite of"], why: "Contrast between two groups + clause → whereas", whyVi: "Đối lập giữa hai nhóm + mệnh đề → whereas" },
      { q: "He went to work ___ feeling ill.", answers: ["despite", "however", "even though"], why: "Followed by -ing (feeling) → despite; 'even though' needs a clause", whyVi: "Theo sau là -ing (feeling) → despite; 'even though' cần mệnh đề" }
    ]
  },
  {
    level: "B2", category: "Sentences", topic: "Reporting verbs (suggest, deny, admit, warn)", topicVi: "Động từ tường thuật (suggest, deny, admit, warn)",
    explain: [
      "Each reporting verb has its own pattern: suggest + -ing or that-clause; deny / admit + -ing; warn / advise + person + (not) to + infinitive; refuse / agree / offer + to-infinitive.",
      "Mỗi động từ tường thuật có cấu trúc riêng: suggest + V-ing hoặc mệnh đề that; deny / admit + V-ing; warn / advise + người + (not) to V; refuse / agree / offer + to V."
    ],
    formula: "suggest + -ing / that … · deny / admit + -ing · warn / advise + object + (not) to-inf · refuse / offer + to-inf",
    examples: [
      ["She suggested going to the cinema.", "Cô ấy gợi ý đi xem phim."],
      ["He denied breaking the window.", "Cậu ấy phủ nhận việc làm vỡ cửa sổ."],
      ["The guide warned us not to touch the plants.", "Hướng dẫn viên cảnh báo chúng tôi không được chạm vào cây."]
    ],
    forms: [
      ["+ -ing", "<v>suggest / deny / admit</v> + <v>verb</v><e>-ing</e>", "She admitted breaking the window."],
      ["+ that", "<v>suggest</v> + <e>that</e> + <s>subject</s> + <v>verb</v>", "He suggested that we leave early."],
      ["+ object + to", "<v>warn / advise</v> + object + (<e>not</e>) <e>to</e> + <v>infinitive</v>", "She warned me not to go."],
      ["+ to", "<v>refuse / offer</v> + <e>to</e> + <v>infinitive</v>", "He offered to help."]
    ],
    questions: [
      { q: "Tom suggested ___ a taxi to the airport.", answers: ["taking", "to take", "us to take"], why: "'Suggest' + -ing (or 'that…'), never 'suggest us to' → taking", whyVi: "'Suggest' + -ing (hoặc 'that…'), không dùng 'suggest us to' → taking" },
      { q: "The student denied ___ in the exam.", answers: ["cheating", "to cheat", "that cheat"], why: "'Deny' + -ing → cheating", whyVi: "'Deny' + -ing → cheating" },
      { q: "My teacher warned me ___ late again.", answers: ["not to be", "not being", "to not being"], why: "'Warn' + person + not to + infinitive → not to be", whyVi: "'Warn' + người + not to + nguyên mẫu → not to be" },
      { q: "She finally admitted ___ my phone.", answers: ["taking", "to take", "take"], why: "'Admit' + -ing → taking", whyVi: "'Admit' + -ing → taking" },
      { q: "He refused ___ for the broken vase.", answers: ["to pay", "paying", "pay"], why: "'Refuse' + to-infinitive → to pay", whyVi: "'Refuse' + to-infinitive → to pay" }
    ]
  },
  {
    level: "B2", category: "Sentences", topic: "Emphasis with do / did (I did tell you)", topicVi: "Nhấn mạnh với do / did (I did tell you)",
    explain: [
      "We can add do / does / did before the main verb in a positive sentence to add emphasis, to contradict someone or to show strong feeling. The main verb stays in the base form.",
      "Có thể thêm do / does / did trước động từ chính trong câu khẳng định để nhấn mạnh, phản bác ai đó hoặc thể hiện cảm xúc mạnh. Động từ chính giữ nguyên dạng."
    ],
    formula: "do / does / did (stressed) + base form · I did tell you! · She does look tired.",
    examples: [
      ["I did tell you about the meeting – you just forgot!", "Tôi đã nói với bạn về cuộc họp rồi mà – chỉ là bạn quên thôi!"],
      ["He does look tired today.", "Hôm nay trông anh ấy đúng là mệt thật."],
      ["We do hope you can come to the wedding.", "Chúng tôi thực sự mong bạn có thể đến dự đám cưới."]
    ],
    forms: [
      ["present", "<s>Subject</s> <v>do / does</v> + <v>base form</v>", "She does look tired."],
      ["past", "<s>Subject</s> <v>did</v> + <v>base form</v>", "I did tell you!"],
      ["imperative", "<v>Do</v> + <v>base form</v>", "Do come in!"]
    ],
    questions: [
      { q: "'You didn't lock the door.' 'I ___ lock it! I'm sure.'", answers: ["did", "do", "was"], why: "Emphasis about the past (answering 'didn't') → did + base form", whyVi: "Nhấn mạnh về quá khứ (phản bác 'didn't') → did + nguyên mẫu" },
      { q: "She ___ like her new job, even though she complains a lot.", answers: ["does", "do", "is"], why: "Present emphasis with 'she' → does + base form (like)", whyVi: "Nhấn mạnh hiện tại với 'she' → does + nguyên mẫu (like)" },
      { q: "I ___ hope you feel better soon.", answers: ["do", "am", "does"], why: "Present emphasis with 'I' → do + base form (hope)", whyVi: "Nhấn mạnh hiện tại với 'I' → do + nguyên mẫu (hope)" },
      { q: "He did ___ his homework – look, it's in his bag.", answers: ["finish", "finished", "finishing"], why: "After emphatic 'did' use the base form: finish", whyVi: "Sau 'did' nhấn mạnh dùng nguyên mẫu: finish" },
      { q: "You ___ look nice in that dress!", answers: ["do", "are", "does"], why: "Present emphasis with 'you' → do + base form (look)", whyVi: "Nhấn mạnh hiện tại với 'you' → do + nguyên mẫu (look)" }
    ]
  },
  {
    level: "C1", category: "Tenses", topic: "Future in the past (was going to, was about to, would)", topicVi: "Tương lai trong quá khứ (was going to, was about to, would)",
    explain: [
      "Future in the past describes what someone planned or expected at a moment in the past: was / were going to, was / were about to, would, was / were to. Often the plan did not happen.",
      "Tương lai trong quá khứ diễn tả điều ai đó dự định hoặc dự đoán tại một thời điểm trong quá khứ: was / were going to, was / were about to, would, was / were to. Thường thì dự định ấy đã không xảy ra."
    ],
    formula: "was / were going to + inf · was / were about to + inf · would + inf · was / were to + inf (formal arrangement)",
    examples: [
      ["I was going to call you, but my phone died.", "Tôi đã định gọi cho bạn, nhưng điện thoại hết pin."],
      ["We were about to leave when it started to pour.", "Chúng tôi vừa định đi thì trời đổ mưa."],
      ["She knew she would never forget that day.", "Cô ấy biết mình sẽ không bao giờ quên ngày hôm đó."]
    ],
    forms: [
      ["plan", "<s>Subject</s> <v>was / were going to</v> + <v>infinitive</v>", "I was going to call you."],
      ["very near", "<s>Subject</s> <v>was / were about to</v> + <v>infinitive</v>", "We were about to leave."],
      ["later result", "<s>Subject</s> <v>would</v> + <v>infinitive</v>", "He knew he would win."],
      ["arrangement", "<s>Subject</s> <v>was / were to</v> + <v>infinitive</v>", "The match was to start at six."]
    ],
    questions: [
      { q: "I ___ email you yesterday, but I completely forgot.", answers: ["was going to", "am going to", "would"], why: "A past plan that didn't happen → was going to", whyVi: "Dự định trong quá khứ nhưng không thực hiện → was going to" },
      { q: "We were just ___ give up when someone finally answered the phone.", answers: ["about to", "going", "would"], why: "Just about to happen at that moment → were just about to", whyVi: "Sắp xảy ra ngay lúc đó → were just about to" },
      { q: "At the time, nobody realised that this small discovery ___ change the world.", answers: ["would", "will", "was about"], why: "Future seen from the past → would (will → would)", whyVi: "Tương lai nhìn từ quá khứ → would (will → would)" },
      { q: "The meeting ___ take place on Friday, but it was postponed.", answers: ["was to", "is to", "will"], why: "A formal past arrangement that was changed → was to", whyVi: "Sắp xếp chính thức trong quá khứ nhưng bị thay đổi → was to" },
      { q: "He promised he ___ be home by midnight, but he didn't arrive until two.", answers: ["would", "will", "was about to"], why: "A promise reported in the past → would", whyVi: "Lời hứa được thuật lại ở quá khứ → would" }
    ]
  },
  {
    level: "C1", category: "Tenses", topic: "Continuous forms for politeness and tentativeness (I was wondering if…)", topicVi: "Thể tiếp diễn để lịch sự (I was wondering if…)",
    explain: [
      "Past and continuous forms make requests, offers and suggestions softer and more polite because they create distance: I was wondering if…, I was hoping…, We were thinking of…, Will you be…?",
      "Dạng quá khứ và tiếp diễn làm cho lời đề nghị, yêu cầu nghe nhẹ nhàng và lịch sự hơn vì tạo khoảng cách: I was wondering if…, I was hoping…, We were thinking of…, Will you be…?"
    ],
    formula: "I was wondering if + could / would … · I was hoping (that) … · We were thinking of + -ing · Will you be + -ing …?",
    examples: [
      ["I was wondering if you could help me with my CV.", "Không biết bạn có thể giúp tôi sửa CV được không."],
      ["We were hoping you might join us for dinner.", "Chúng tôi rất mong bạn có thể cùng ăn tối với chúng tôi."],
      ["Will you be needing a taxi to the airport?", "Quý khách có cần taxi ra sân bay không ạ?"]
    ],
    forms: [
      ["request", "<s>I</s> <v>was wondering</v> <e>if</e> + <s>you</s> <v>could / would</v> …", "I was wondering if you could help me."],
      ["hope", "<s>I</s> <v>was hoping</v> (<e>that</e>) …", "I was hoping you'd come."],
      ["suggestion", "<s>We</s> <v>were thinking</v> <e>of</e> + <v>verb</v><e>-ing</e>", "We were thinking of leaving early."],
      ["?", "<v>Will</v> <s>you</s> <v>be</v> + <v>verb</v><e>-ing</e> …?", "Will you be needing a taxi?"]
    ],
    questions: [
      { q: "We ___ of moving the meeting to Thursday, if that suits everyone.", answers: ["were thinking", "are think", "was thinking"], why: "Polite suggestion with 'we' → were thinking (of + -ing)", whyVi: "Gợi ý lịch sự với 'we' → were thinking (of + -ing)" },
      { q: "Will you ___ the projector this afternoon, or can I borrow it?", answers: ["be using", "have used", "using"], why: "Polite question about plans → Will you be + -ing: be using", whyVi: "Câu hỏi lịch sự về dự định → Will you be + -ing: be using" },
      { q: "I ___ you might be able to lend me your notes from yesterday's lecture.", answers: ["was hoping", "hoping", "am hope"], why: "Soft, polite request → I was hoping (past continuous)", whyVi: "Đề nghị nhẹ nhàng, lịch sự → I was hoping (quá khứ tiếp diễn)" },
      { q: "Excuse me, sir. ___ you be staying with us for more than one night?", answers: ["Will", "Are", "Do"], why: "Polite question about plans → Will you be staying…?", whyVi: "Câu hỏi lịch sự về dự định → Will you be staying…?" },
      { q: "I was ___ whether you'd had a chance to look at my proposal.", answers: ["wondering", "wonder", "wondered"], why: "After 'I was' → -ing form: wondering", whyVi: "Sau 'I was' → dạng -ing: wondering" }
    ]
  },
  {
    level: "C1", category: "Prepositions", topic: "Prepositional phrases in formal English (in accordance with, with regard to, by virtue of)", topicVi: "Cụm giới từ trang trọng (in accordance with, by virtue of…)",
    explain: [
      "Formal writing often uses complex prepositional phrases instead of simple words: in accordance with (= following), with regard to (= about), by virtue of (= because of), in the light of (= considering).",
      "Văn phong trang trọng thường dùng cụm giới từ phức thay cho từ đơn giản: in accordance with (= theo đúng), with regard to (= về việc), by virtue of (= nhờ vào), in the light of (= xét đến)."
    ],
    formula: "in accordance with · with regard to · by virtue of · in (the) light of · in the event of · on the grounds of",
    examples: [
      ["All waste must be disposed of in accordance with local regulations.", "Mọi chất thải phải được xử lý theo đúng quy định của địa phương."],
      ["With regard to your recent enquiry, I am pleased to inform you that the course is still open.", "Về yêu cầu gần đây của anh/chị, tôi vui mừng thông báo rằng khóa học vẫn còn nhận học viên."],
      ["In the light of new evidence, the case has been reopened.", "Dựa trên bằng chứng mới, vụ án đã được mở lại."]
    ],
    forms: [
      ["following rules", "<e>in accordance with</e> + noun", "Payment is made in accordance with the contract."],
      ["about", "<e>with regard to</e> + noun", "With regard to your letter, we will reply soon."],
      ["because of", "<e>by virtue of / in the light of / on the grounds of</e> + noun", "In the light of new evidence, the case was reopened."],
      ["if it happens", "<e>in the event of</e> + noun", "In the event of rain, the party moves indoors."]
    ],
    questions: [
      { q: "The exam will be conducted in accordance ___ the official guidelines.", answers: ["with", "to", "of"], why: "The fixed phrase is 'in accordance with' (= following)", whyVi: "Cụm cố định là 'in accordance with' (= theo đúng)" },
      { q: "She was given the role by virtue ___ her extensive experience.", answers: ["of", "to", "for"], why: "The fixed phrase is 'by virtue of' (= because of)", whyVi: "Cụm cố định là 'by virtue of' (= nhờ vào)" },
      { q: "___ regard to your complaint, we have issued a full refund.", answers: ["With", "By", "On"], why: "The fixed phrase is 'with regard to' (= about)", whyVi: "Cụm cố định là 'with regard to' (= liên quan đến)" },
      { q: "In the ___ of recent events, the concert has been cancelled.", answers: ["light", "side", "sight"], why: "The fixed phrase is 'in the light of' (= because of new facts)", whyVi: "Cụm cố định là 'in the light of' (= xét đến, do)" },
      { q: "In the event ___ fire, do not use the lifts.", answers: ["of", "for", "in"], why: "The fixed phrase is 'in the event of' (= if something happens)", whyVi: "Cụm cố định là 'in the event of' (= trong trường hợp)" }
    ]
  },
  {
    level: "C1", category: "Modals", topic: "Hedging and speculation (would appear to, is likely to, may well, is bound to)", topicVi: "Rào đón và suy đoán (would appear to, is likely to…)",
    explain: [
      "Formal and academic English uses hedging to sound cautious and speculation phrases to show degrees of certainty: would appear to (cautious), is likely to (probable), may well (quite possible), is bound to (almost certain).",
      "Tiếng Anh trang trọng và học thuật dùng cách nói rào đón để thận trọng và các cụm suy đoán để thể hiện mức độ chắc chắn: would appear to (có vẻ), is likely to (có khả năng), may well (rất có thể), is bound to (gần như chắc chắn)."
    ],
    formula: "would appear / seem to + inf · is (un)likely to + inf · may / might / could well + inf · is bound / certain to + inf",
    examples: [
      ["The results would appear to support the theory.", "Kết quả có vẻ ủng hộ giả thuyết này."],
      ["Prices are likely to rise further next year.", "Giá cả có khả năng sẽ tăng thêm vào năm sau."],
      ["Don't worry – she's bound to pass. She's the best student in the class.", "Đừng lo – chắc chắn cô ấy sẽ đỗ. Cô ấy là học sinh giỏi nhất lớp."]
    ],
    forms: [
      ["appearance", "<s>Subject</s> <v>would appear / seem</v> + <e>to</e> + <v>infinitive</v>", "There would appear to be an error."],
      ["probability", "<s>Subject</s> <v>is (un)likely</v> + <e>to</e> + <v>infinitive</v>", "Prices are likely to rise."],
      ["strong possibility", "<s>Subject</s> <v>may / might / could</v> <e>well</e> + <v>infinitive</v>", "It may well snow tonight."],
      ["near certainty", "<s>Subject</s> <v>is bound / certain</v> + <e>to</e> + <v>infinitive</v>", "She's bound to win."]
    ],
    questions: [
      { q: "He's trained every day for a year, so he's ___ to do well in the race.", answers: ["bound", "may well", "would appear"], why: "Almost certain because of all the training → is bound to", whyVi: "Gần như chắc chắn nhờ tập luyện → is bound to" },
      { q: "The data would ___ to suggest a link between sleep and memory.", answers: ["appear", "likely", "bound"], why: "Careful academic tone: would appear + to-infinitive", whyVi: "Văn phong học thuật thận trọng: would appear + to-infinitive" },
      { q: "It may ___ rain later, so take a coat.", answers: ["well", "likely", "bound"], why: "'May well' + infinitive = quite possibly", whyVi: "'May well' + nguyên mẫu = rất có thể" },
      { q: "The new policy is ___ to be popular with young voters; very few of them support it.", answers: ["unlikely", "bound", "well"], why: "Very few support it → not probable: unlikely", whyVi: "Rất ít người ủng hộ → khó xảy ra: unlikely" },
      { q: "There ___ to be a problem with the server – nobody can log in.", answers: ["would appear", "may well", "is well"], why: "'There would appear to be' = it seems there is", whyVi: "'There would appear to be' = có vẻ như có" }
    ]
  },
  {
    level: "C1", category: "Passive", topic: "Passive with perfect infinitives (is thought to have been…)", topicVi: "Bị động với to have + V3 (is thought to have been…)",
    explain: [
      "With reporting verbs we use to have + past participle for an earlier action, and to have been + past participle when that earlier action is passive.",
      "Với động từ tường thuật, ta dùng to have + V3 cho hành động xảy ra trước đó, và to have been + V3 khi hành động đó ở dạng bị động."
    ],
    formula: "Subject + is / was + thought / said / believed + to have + pp · … + to have been + pp (passive)",
    examples: [
      ["The painting is thought to have been stolen in the 1970s.", "Bức tranh được cho là đã bị đánh cắp vào những năm 1970."],
      ["The company is said to have lost millions last year.", "Công ty được cho là đã thua lỗ hàng triệu vào năm ngoái."],
      ["The bridge is believed to have been designed by a local engineer.", "Cây cầu được cho là do một kỹ sư địa phương thiết kế."]
    ],
    forms: [
      ["active, earlier", "<s>Subject</s> <v>is / was thought</v> + <e>to have</e> + <v>past participle</v>", "He is said to have left."],
      ["passive, earlier", "<s>Subject</s> <v>is / was believed</v> + <e>to have been</e> + <v>past participle</v>", "It is believed to have been stolen."],
      ["−", "<s>Subject</s> <v>is not thought</v> + <e>to have</e> + <v>past participle</v>", "She is not thought to have known."]
    ],
    questions: [
      { q: "The temple is thought ___ in the 12th century.", answers: ["to have been built", "to have built", "to be built"], why: "The temple was built (passive) in the past → to have been built", whyVi: "Ngôi đền được xây (bị động) trong quá khứ → to have been built" },
      { q: "The suspect is believed ___ the country last night.", answers: ["to have left", "to have been left", "to leave"], why: "The suspect left (active) in the past → to have left", whyVi: "Nghi phạm đã rời đi (chủ động) trong quá khứ → to have left" },
      { q: "Several documents are reported ___ from the office over the weekend.", answers: ["to have been stolen", "to have stolen", "to be stealing"], why: "Documents were stolen (passive) in the past → to have been stolen", whyVi: "Tài liệu bị đánh cắp (bị động) trong quá khứ → to have been stolen" },
      { q: "The explorer is said ___ more than forty countries before he was thirty.", answers: ["to have visited", "to have been visited", "to visit"], why: "The explorer visited (active) in the past → to have visited", whyVi: "Nhà thám hiểm đã đi (chủ động) trong quá khứ → to have visited" },
      { q: "The original manuscript was thought ___ in the fire, until it was found in 2015.", answers: ["to have been destroyed", "to have destroyed", "to be destroying"], why: "The manuscript was destroyed (passive) earlier → to have been destroyed", whyVi: "Bản thảo bị phá hủy (bị động) trước đó → to have been destroyed" }
    ]
  },
  {
    level: "C1", category: "Sentences", topic: "Advanced inversion (Not only…, Hardly… when, No sooner… than, Under no circumstances…)", topicVi: "Đảo ngữ nâng cao (Not only…, Hardly… when, No sooner…)",
    explain: [
      "After certain negative or limiting expressions at the start of a sentence, the auxiliary comes before the subject. Note the fixed pairs Hardly / Scarcely … when and No sooner … than.",
      "Sau một số cụm phủ định hoặc giới hạn ở đầu câu, trợ động từ đứng trước chủ ngữ. Lưu ý các cặp cố định Hardly / Scarcely … when và No sooner … than."
    ],
    formula: "Not only + aux + S … · Hardly had + S + pp … when · No sooner had + S + pp … than · Under no circumstances + aux + S",
    examples: [
      ["Not only did she win the race, but she also broke the record.", "Cô ấy không chỉ thắng cuộc đua mà còn phá kỷ lục."],
      ["No sooner had we sat down than the phone rang.", "Chúng tôi vừa ngồi xuống thì điện thoại reo."],
      ["Under no circumstances should you open this door.", "Trong bất kỳ trường hợp nào bạn cũng không được mở cánh cửa này."]
    ],
    forms: [
      ["Not only", "<e>Not only</e> + <v>aux</v> + <s>subject</s> …, but … also", "Not only is she clever, but she is also kind."],
      ["Hardly … when", "<e>Hardly</e> <v>had</v> <s>subject</s> + <v>past participle</v> … <e>when</e> …", "Hardly had I sat down when the phone rang."],
      ["No sooner … than", "<e>No sooner</e> <v>had</v> <s>subject</s> + <v>past participle</v> … <e>than</e> …", "No sooner had we left than it rained."],
      ["Under no circumstances", "<e>Under no circumstances</e> + <v>aux</v> + <s>subject</s> + <v>verb</v>", "Under no circumstances should you open it."],
      ["Only when", "<e>Only when</e> + clause, <v>aux</v> + <s>subject</s> + <v>verb</v>", "Only when I left did I understand."]
    ],
    questions: [
      { q: "No sooner had the film started ___ the power went off.", answers: ["than", "when", "that"], why: "'No sooner' always pairs with 'than'", whyVi: "'No sooner' luôn đi với 'than'" },
      { q: "Hardly had I closed my eyes ___ the alarm went off.", answers: ["when", "than", "that"], why: "'Hardly' pairs with 'when' (not 'than')", whyVi: "'Hardly' đi với 'when' (không dùng 'than')" },
      { q: "Under no circumstances ___ to leave the room during the test.", answers: ["are candidates allowed", "candidates are allowed", "candidates allowed"], why: "After 'Under no circumstances' → inversion: are candidates allowed", whyVi: "Sau 'Under no circumstances' → đảo ngữ: are candidates allowed" },
      { q: "Not only ___ late, but he also forgot his notes.", answers: ["was he", "he was", "he did"], why: "'Not only' first → inversion: was he", whyVi: "'Not only' đứng đầu → đảo ngữ: was he" },
      { q: "Only when the results were published ___ how serious the problem was.", answers: ["did we realise", "we realised", "we did realise"], why: "'Only when…' → inversion in the main clause: did we realise", whyVi: "'Only when…' → đảo ngữ ở mệnh đề chính: did we realise" }
    ]
  },
  {
    level: "C1", category: "Sentences", topic: "Cleft sentences (What I need is…, It was… that…)", topicVi: "Câu chẻ (What I need is…, It was… that…)",
    explain: [
      "Cleft sentences split information into two parts to emphasise one element. What … is / was … focuses on an action or thing; It is / was … that / who … focuses on a person, thing, time or place.",
      "Câu chẻ tách thông tin thành hai phần để nhấn mạnh một yếu tố. What … is / was … nhấn mạnh hành động hoặc sự vật; It is / was … that / who … nhấn mạnh người, vật, thời gian hoặc nơi chốn."
    ],
    formula: "What + clause + is / was + focus · It is / was + focus + that / who + clause · All (that) I want is …",
    examples: [
      ["What I need is a long holiday.", "Thứ tôi cần là một kỳ nghỉ dài."],
      ["It was my sister who told me the news, not my brother.", "Chính chị gái tôi đã kể cho tôi tin đó, không phải anh trai tôi."],
      ["What happened was that the train broke down.", "Chuyện xảy ra là tàu bị hỏng."]
    ],
    forms: [
      ["what-cleft", "<e>What</e> + <s>subject</s> + <v>verb</v> + <v>is / was</v> + focus", "What I need is a holiday."],
      ["it-cleft", "<e>It</e> <v>is / was</v> + focus + <e>that / who</e> + clause", "It was Tom who called."],
      ["all-cleft", "<e>All</e> (that) + <s>subject</s> + <v>verb</v> + <v>is / was</v> + focus", "All I want is sleep."]
    ],
    questions: [
      { q: "___ I really want is a chance to explain.", answers: ["What", "That", "Which"], why: "'What' = 'the thing that': What I really want is…", whyVi: "'What' = 'điều mà': What I really want is…" },
      { q: "It was the noise from the street ___ kept me awake, not the heat.", answers: ["that", "what", "where"], why: "It-cleft with a thing as the focus → that", whyVi: "Câu chẻ It với tiêu điểm là vật → that" },
      { q: "What she did ___ phone the police immediately.", answers: ["was", "did", "were"], why: "After 'What she did' use singular 'was' + base verb: was phone", whyVi: "Sau 'What she did' dùng 'was' số ít + động từ nguyên mẫu: was phone" },
      { q: "All I want ___ some peace and quiet.", answers: ["is", "are", "that"], why: "'All I want' is singular → is", whyVi: "'All I want' là số ít → is" },
      { q: "It was the manager ___ made the final decision.", answers: ["who", "which", "what"], why: "It-cleft with a person as the focus → who", whyVi: "Câu chẻ It với tiêu điểm là người → who" }
    ]
  },
  {
    level: "C1", category: "Sentences", topic: "Subjunctive in formal suggestions (I suggest he be…)", topicVi: "Thể giả định trong lời đề nghị (I suggest he be…)",
    explain: [
      "After verbs such as suggest, recommend, insist, demand and propose, formal English can use the base form of the verb (the subjunctive) for every person – no -s and no tense change. British English also uses should + infinitive.",
      "Sau các động từ như suggest, recommend, insist, demand và propose, tiếng Anh trang trọng dùng động từ nguyên mẫu (thể giả định) cho mọi ngôi – không thêm -s, không lùi thì. Tiếng Anh Anh cũng dùng should + động từ."
    ],
    formula: "suggest / recommend / demand + that + subject + base form · … that he be + pp · … that she not + base form",
    examples: [
      ["I suggest that he be given more time.", "Tôi đề nghị cậu ấy được cho thêm thời gian."],
      ["The doctor recommended that she rest for a week.", "Bác sĩ khuyên cô ấy nên nghỉ ngơi một tuần."],
      ["They insisted that he not leave until the work was finished.", "Họ yêu cầu anh ấy không được rời đi cho đến khi công việc hoàn thành."]
    ],
    forms: [
      ["+", "<s>Subject</s> <v>suggest / recommend / demand</v> + <e>that</e> + <s>subject</s> + <v>base form</v>", "I suggest that he leave now."],
      ["passive", "… <e>that</e> + <s>subject</s> + <v>be</v> + <v>past participle</v>", "They demanded that it be fixed."],
      ["−", "… <e>that</e> + <s>subject</s> + <v>not</v> + <v>base form</v>", "She asked that we not wait."]
    ],
    questions: [
      { q: "The committee recommended that the plan ___ postponed.", answers: ["be", "is", "was"], why: "'Recommend that' + subjunctive; passive → be (postponed)", whyVi: "'Recommend that' + giả định; bị động → be (postponed)" },
      { q: "I suggest that she ___ for the job as soon as possible.", answers: ["apply", "applies", "applied"], why: "'Suggest that' + base form, even with 'she' → apply (no -s)", whyVi: "'Suggest that' + nguyên mẫu, kể cả với 'she' → apply (không thêm -s)" },
      { q: "The examiner demanded that every candidate ___ their phone at the door.", answers: ["leave", "leaves", "left"], why: "'Demanded that' + base form, no tense change → leave", whyVi: "'Demanded that' + nguyên mẫu, không lùi thì → leave" },
      { q: "It was proposed that the meeting ___ held online.", answers: ["be", "been", "being"], why: "'Proposed that' + passive subjunctive → be held", whyVi: "'Proposed that' + giả định bị động → be held" },
      { q: "My lawyer advised that I ___ anything until the contract had been checked.", answers: ["not sign", "don't sign", "not signing"], why: "Negative subjunctive = not + base form (no 'don't') → not sign", whyVi: "Giả định phủ định = not + nguyên mẫu (không dùng 'don't') → not sign" }
    ]
  },
  {
    level: "C1", category: "Sentences", topic: "Ellipsis and substitution (so do I, I hope so, I'd like to)", topicVi: "Tỉnh lược và thay thế (so do I, I hope so, I'd like to)",
    explain: [
      "To avoid repetition, we leave words out (ellipsis) or replace them with so, not, do, one or an auxiliary (substitution): So do I, I hope so, I'm afraid not, I'd like to.",
      "Để tránh lặp từ, ta lược bỏ từ (tỉnh lược) hoặc thay thế bằng so, not, do, one hoặc trợ động từ: So do I, I hope so, I'm afraid not, I'd like to."
    ],
    formula: "So / Neither + aux + subject · I hope / think so · I hope / I'm afraid not · I'd like to / I'd love to · one / ones",
    examples: [
      ["'I love jazz.' 'So do I.'", "'Tôi thích nhạc jazz.' 'Tôi cũng vậy.'"],
      ["'Will it rain tomorrow?' 'I hope not.'", "'Mai trời có mưa không?' 'Tôi mong là không.'"],
      ["'Would you like to come with us?' 'I'd love to.'", "'Bạn có muốn đi cùng chúng tôi không?' 'Tôi rất muốn.'"]
    ],
    forms: [
      ["agree (+)", "<e>So</e> + <v>aux</v> + <s>subject</s>", "'I'm tired.' 'So am I.'"],
      ["agree (−)", "<e>Neither</e> + <v>aux</v> + <s>subject</s>", "'I can't swim.' 'Neither can I.'"],
      ["replace a clause", "<s>I</s> <v>think / hope</v> <e>so</e> / <s>I</s><v>'m afraid</v> <e>not</e>", "'Will it rain?' 'I hope not.'"],
      ["replace a verb", "<s>I</s><v>'d like / love</v> <e>to</e>", "'Come with us!' 'I'd love to.'"],
      ["replace a noun", "a / the … <e>one</e> / <e>ones</e>", "I like the red one."]
    ],
    questions: [
      { q: "'I haven't finished the project yet.' '___ have I.'", answers: ["Neither", "So", "Either"], why: "Agreeing with a negative ('haven't') → Neither have I", whyVi: "Đồng ý với câu phủ định ('haven't') → Neither have I" },
      { q: "'Is the library open on Sundays?' 'I think ___.'", answers: ["so", "it", "yes"], why: "'I think so' replaces the whole answer (it is open)", whyVi: "'I think so' thay cho cả câu trả lời (thư viện có mở)" },
      { q: "'Did you get the job?' 'I'm afraid ___. They chose someone with more experience.'", answers: ["not", "no", "don't"], why: "A negative short answer after 'I'm afraid' → not", whyVi: "Câu trả lời ngắn phủ định sau 'I'm afraid' → not" },
      { q: "'Can you come to the meeting?' 'I'd like ___, but I'm busy.'", answers: ["to", "it", "so"], why: "'I'd like to' – keep 'to', drop the repeated verb (come)", whyVi: "'I'd like to' – giữ 'to', bỏ động từ lặp lại (come)" },
      { q: "My old laptop was slow, so I bought a new ___.", answers: ["one", "it", "ones"], why: "Replacing a singular countable noun (laptop) → one", whyVi: "Thay cho danh từ đếm được số ít (laptop) → one" }
    ]
  },
  {
    level: "C1", category: "Sentences", topic: "Nominalisation (decide → the decision to…)", topicVi: "Danh từ hoá (decide → the decision to…)",
    explain: [
      "Nominalisation means turning verbs or adjectives into nouns (decide → decision, fail → failure). It makes writing more formal and academic, and changes the grammar around the word.",
      "Danh từ hóa là biến động từ hoặc tính từ thành danh từ (decide → decision, fail → failure). Cách này làm văn viết trang trọng, học thuật hơn và thay đổi cấu trúc ngữ pháp xung quanh."
    ],
    formula: "decide → the decision to … · fail → the failure of / to … · increase → an increase in … · important → the importance of",
    examples: [
      ["The government's decision to raise taxes surprised many people.", "Quyết định tăng thuế của chính phủ khiến nhiều người bất ngờ."],
      ["There was a sharp rise in prices last year.", "Năm ngoái giá cả đã tăng mạnh."],
      ["The importance of sleep is often underestimated.", "Tầm quan trọng của giấc ngủ thường bị đánh giá thấp."]
    ],
    forms: [
      ["decide", "<v>decide</v> → the <e>decision</e> + to + infinitive", "The decision to leave was hard."],
      ["fail", "<v>fail</v> → the <e>failure</e> + of / to …", "The failure of the plan surprised us."],
      ["increase", "<v>increase</v> → an <e>increase</e> + in …", "There was an increase in sales."],
      ["refuse", "<v>refuse</v> → the <e>refusal</e> + to …", "His refusal to help was surprising."],
      ["adjective → noun", "important → the <e>importance</e> + of …", "Never forget the importance of sleep."]
    ],
    questions: [
      { q: "The ___ to close the factory was announced on Monday.", answers: ["decision", "decide", "deciding"], why: "After 'The' we need a noun: decision (to…)", whyVi: "Sau 'The' cần danh từ: decision (to…)" },
      { q: "There has been a significant ___ in the number of online students.", answers: ["increase", "increasing", "increased"], why: "After 'a significant' we need a noun: increase (in…)", whyVi: "Sau 'a significant' cần danh từ: increase (in…)" },
      { q: "The ___ of the project was mainly due to poor planning.", answers: ["failure", "fail", "failed"], why: "Between 'The' and 'of' we need a noun: failure", whyVi: "Giữa 'The' và 'of' cần danh từ: failure" },
      { q: "Researchers stressed the ___ of regular exercise.", answers: ["importance", "important", "importantly"], why: "Between 'the' and 'of' we need a noun: importance", whyVi: "Giữa 'the' và 'of' cần danh từ: importance" },
      { q: "Their ___ to cooperate delayed the investigation.", answers: ["refusal", "refuse", "refused"], why: "After 'Their' we need a noun: refusal (to…)", whyVi: "Sau 'Their' cần danh từ: refusal (to…)" }
    ]
  },
  {
    level: "C1", category: "Sentences", topic: "Complex linking (notwithstanding, insofar as, given that)", topicVi: "Từ nối nâng cao (notwithstanding, insofar as, given that)",
    explain: [
      "Formal linking expressions show precise logical relations: notwithstanding (= despite, + noun), insofar as (= to the extent that, + clause), given that (= considering that, + clause).",
      "Các từ nối trang trọng thể hiện quan hệ logic chính xác: notwithstanding (= bất chấp, + danh từ), insofar as (= trong chừng mực mà, + mệnh đề), given that (= xét đến việc, + mệnh đề)."
    ],
    formula: "notwithstanding + noun (or noun + notwithstanding) · insofar as + clause · given that + clause · given + noun",
    examples: [
      ["Notwithstanding the bad weather, the event was a success.", "Bất chấp thời tiết xấu, sự kiện vẫn thành công."],
      ["Given that she had no experience, she did remarkably well.", "Xét đến việc cô ấy không có kinh nghiệm, cô ấy đã làm rất tốt."],
      ["The plan is useful insofar as it identifies the main risks.", "Kế hoạch này hữu ích ở chỗ nó chỉ ra được các rủi ro chính."]
    ],
    forms: [
      ["despite", "<e>notwithstanding</e> + noun / noun + <e>notwithstanding</e>", "Notwithstanding the cost, they went ahead."],
      ["to the extent that", "<e>insofar as</e> + <s>subject</s> + <v>verb</v>", "It is useful insofar as it saves time."],
      ["considering + clause", "<e>given that</e> + <s>subject</s> + <v>verb</v>", "Given that it's late, let's stop."],
      ["considering + noun", "<e>given</e> + noun", "Given the weather, we stayed in."]
    ],
    questions: [
      { q: "___ the lack of funding, the project was completed on schedule.", answers: ["Notwithstanding", "Given that", "Insofar as"], why: "'Despite' + noun phrase (the lack of funding) → Notwithstanding", whyVi: "'Mặc dù' + cụm danh từ (the lack of funding) → Notwithstanding" },
      { q: "___ he had only lived there a month, his knowledge of the city was impressive.", answers: ["Given that", "Notwithstanding", "Insofar as"], why: "'Considering the fact that' + clause → Given that", whyVi: "'Xét đến việc' + mệnh đề → Given that" },
      { q: "The theory is correct ___ it applies to small particles, but not to larger objects.", answers: ["insofar as", "given that", "notwithstanding"], why: "'To the extent that' it applies → insofar as", whyVi: "'Trong chừng mực' nó được áp dụng → insofar as" },
      { q: "The results, ___ their limitations, provide useful insights.", answers: ["notwithstanding", "given that", "insofar as"], why: "'Despite' + noun phrase (their limitations) → notwithstanding", whyVi: "'Mặc dù' + cụm danh từ (their limitations) → notwithstanding" },
      { q: "___ the limited time available, we decided to focus on the most urgent issues.", answers: ["Given", "Notwithstanding", "Insofar as"], why: "'Considering' + noun phrase (no clause) → Given", whyVi: "'Xét đến' + cụm danh từ (không có mệnh đề) → Given" }
    ]
  },
  {
    level: "C1", category: "Sentences", topic: "whatever / whoever / however", topicVi: "whatever / whoever / however (bất cứ… nào)",
    explain: [
      "Whatever, whoever, wherever, whenever and however mean 'it doesn't matter what / who / where / when / how'. However + adjective / adverb means 'no matter how'.",
      "Whatever, whoever, wherever, whenever và however nghĩa là 'dù cái gì / ai / ở đâu / khi nào / thế nào'. However + tính từ / trạng từ nghĩa là 'dù … đến đâu'."
    ],
    formula: "whatever / whoever / wherever / whenever + clause · however + adjective / adverb + subject + verb",
    examples: [
      ["Whatever you decide, I'll support you.", "Dù bạn quyết định thế nào, tôi cũng sẽ ủng hộ bạn."],
      ["However hard I try, I can't remember her name.", "Dù cố gắng thế nào, tôi cũng không nhớ nổi tên cô ấy."],
      ["Whoever finishes first will get a prize.", "Ai hoàn thành đầu tiên sẽ nhận được giải thưởng."]
    ],
    forms: [
      ["any thing", "<e>whatever</e> + clause", "Whatever you do, don't panic."],
      ["any person", "<e>whoever</e> + clause", "Whoever comes first wins."],
      ["any place / time", "<e>wherever / whenever</e> + clause", "Sit wherever you like."],
      ["no matter how", "<e>however</e> + adjective / adverb + <s>subject</s> + <v>verb</v>", "However hard I try, I can't do it."]
    ],
    questions: [
      { q: "___ hard she works, her boss is never satisfied.", answers: ["However", "Whatever", "Whenever"], why: "'However' + adjective/adverb (hard) = no matter how", whyVi: "'However' + tính từ/trạng từ (hard) = dù … đến đâu" },
      { q: "___ wins the election will face serious economic problems.", answers: ["Whoever", "Whatever", "However"], why: "Any person who wins → Whoever", whyVi: "Bất kỳ ai thắng → Whoever" },
      { q: "You can sit ___ you like – there are plenty of empty seats.", answers: ["wherever", "whatever", "whoever"], why: "Any place you like → wherever", whyVi: "Bất kỳ chỗ nào bạn thích → wherever" },
      { q: "___ happens, don't open the door.", answers: ["Whatever", "However", "Whoever"], why: "Anything that happens → Whatever", whyVi: "Bất cứ chuyện gì xảy ra → Whatever" },
      { q: "Call me ___ you need help, day or night.", answers: ["whenever", "whatever", "however"], why: "Any time you need help → whenever", whyVi: "Bất cứ lúc nào bạn cần giúp → whenever" }
    ]
  },
  {
    level: "C2", category: "Tenses", topic: "Subtle tense choices for distance and attitude (I was hoping…, I'd have thought…)", topicVi: "Thì thể hiện sắc thái (I was hoping…, I'd have thought…)",
    explain: [
      "Past and perfect forms can express distance, politeness or a tentative opinion rather than past time: I was hoping… (polite), I'd have thought… (mild surprise), I'd hoped… (a hope that was not fulfilled), I'd rather you + past.",
      "Dạng quá khứ và hoàn thành có thể thể hiện khoảng cách, sự lịch sự hoặc ý kiến dè dặt chứ không chỉ thời gian quá khứ: I was hoping… (lịch sự), I'd have thought… (hơi ngạc nhiên), I'd hoped… (hy vọng không thành), I'd rather you + quá khứ."
    ],
    formula: "I was hoping / thinking … (polite) · I'd have thought … · I'd hoped to … (unfulfilled) · I'd rather you + past",
    examples: [
      ["I'd have thought you'd be pleased with the result.", "Tôi cứ tưởng bạn sẽ hài lòng với kết quả này chứ."],
      ["I was hoping we could discuss my contract.", "Tôi mong là chúng ta có thể bàn về hợp đồng của tôi."],
      ["We had hoped to finish by June, but there were delays.", "Chúng tôi đã hy vọng hoàn thành trước tháng Sáu, nhưng đã có sự chậm trễ."]
    ],
    forms: [
      ["polite", "<s>I</s> <v>was hoping / thinking</v> …", "I was hoping you could help."],
      ["soft opinion", "<s>I</s><v>'d have thought</v> (that) …", "I'd have thought he'd be pleased."],
      ["unfulfilled", "<s>I</s><v>'d hoped</v> + <e>to</e> + <v>infinitive</v>", "I'd hoped to finish by now."],
      ["preference", "<s>I</s><v>'d rather</v> + <s>you</s> + <v>past simple</v>", "I'd rather you didn't smoke."]
    ],
    questions: [
      { q: "I'd have ___ that someone with your experience would find this task easy.", answers: ["thought", "think", "thinking"], why: "'I'd have thought' = a soft, surprised opinion → thought (past participle)", whyVi: "'I'd have thought' = ý kiến nhẹ nhàng, ngạc nhiên → thought (V3)" },
      { q: "We had ___ to open the new branch in May, but the plans fell through.", answers: ["hoped", "hope", "hoping"], why: "Past perfect 'had hoped' = a hope that didn't come true", whyVi: "Quá khứ hoàn thành 'had hoped' = mong muốn không thành" },
      { q: "I was ___ you might be able to give me some advice.", answers: ["hoping", "hope", "hoped"], why: "Polite past continuous after 'I was' → hoping", whyVi: "Quá khứ tiếp diễn lịch sự sau 'I was' → hoping" },
      { q: "I'd rather you ___ tell anyone about this yet.", answers: ["didn't", "don't", "won't"], why: "'I'd rather you' + past simple for now → didn't", whyVi: "'I'd rather you' + quá khứ đơn cho hiện tại → didn't" },
      { q: "'Shall I book the restaurant for eight?' 'Actually, I ___ we might eat a bit earlier.'", answers: ["was thinking", "am think", "had think"], why: "Soft suggestion → past continuous: was thinking", whyVi: "Gợi ý nhẹ nhàng → quá khứ tiếp diễn: was thinking" }
    ]
  },
  {
    level: "C2", category: "Tenses", topic: "would for past habits vs used to", topicVi: "would và used to (thói quen trong quá khứ)",
    explain: [
      "Both would and used to describe repeated past actions, but only used to can describe past states (with verbs like be, have, live, know). Would needs a clear past time context.",
      "Cả would và used to đều diễn tả hành động lặp lại trong quá khứ, nhưng chỉ used to dùng được cho trạng thái trong quá khứ (với các động từ như be, have, live, know). Would cần ngữ cảnh quá khứ rõ ràng."
    ],
    formula: "used to + infinitive (habits and states) · would + infinitive (repeated actions, not states) · didn't use to + inf",
    examples: [
      ["Every summer we would go fishing with our grandfather.", "Mùa hè nào chúng tôi cũng đi câu cá với ông."],
      ["I used to have long hair.", "Tôi từng để tóc dài."],
      ["There used to be a cinema on this street.", "Trước đây trên con phố này có một rạp chiếu phim."]
    ],
    forms: [
      ["habits + states", "<s>Subject</s> <v>used to</v> + <v>infinitive</v>", "I used to have long hair."],
      ["repeated actions", "<s>Subject</s> <v>would</v> + <v>infinitive</v>", "We would play outside every day."],
      ["−", "<s>Subject</s> <v>didn't use to</v> + <v>infinitive</v>", "He didn't use to be shy."],
      ["?", "<v>Did</v> <s>subject</s> <v>use to</v> + <v>infinitive</v>…?", "Did you use to walk to school?"]
    ],
    questions: [
      { q: "There ___ be a bakery on the corner, but it closed years ago.", answers: ["used to", "would", "was used to"], why: "A past state (there was a bakery) → used to; 'would' is not for states", whyVi: "Trạng thái trong quá khứ (có tiệm bánh) → used to; 'would' không dùng cho trạng thái" },
      { q: "When we were children, my father ___ read us a story every night before bed.", answers: ["would", "was used to", "is used to"], why: "A repeated past action (every night) → would", whyVi: "Hành động lặp lại trong quá khứ (every night) → would" },
      { q: "She ___ know everyone in the village, but now most of her friends have moved away.", answers: ["used to", "would", "was used to"], why: "'Know' is a state verb → used to, not 'would'", whyVi: "'Know' là động từ chỉ trạng thái → used to, không dùng 'would'" },
      { q: "Every Sunday, my grandmother ___ cook a huge lunch for the whole family.", answers: ["would", "was using to", "is used to"], why: "A repeated past action (every Sunday) → would", whyVi: "Hành động lặp lại trong quá khứ (every Sunday) → would" },
      { q: "I ___ to like coffee, but now I drink it every day.", answers: ["didn't use", "wouldn't", "wasn't using"], why: "Negative past state → didn't use to + infinitive (like)", whyVi: "Trạng thái quá khứ phủ định → didn't use to + nguyên mẫu (like)" }
    ]
  },
  {
    level: "C2", category: "Prepositions", topic: "Rare dependent prepositions and collocations (oblivious to, adhere to, in lieu of)", topicVi: "Giới từ đi kèm hiếm (oblivious to, adhere to, in lieu of)",
    explain: [
      "At C2 level, many adjectives, verbs and fixed phrases take less common prepositions that must be learned as chunks: oblivious to, adhere to, conducive to, in lieu of, at odds with.",
      "Ở trình độ C2, nhiều tính từ, động từ và cụm cố định đi với giới từ ít gặp và cần học theo cụm: oblivious to, adhere to, conducive to, in lieu of, at odds with."
    ],
    formula: "oblivious to / of · adhere to · conducive to · in lieu of · at odds with · averse to · tantamount to · in keeping with",
    examples: [
      ["He seemed oblivious to the danger.", "Anh ấy dường như không hề nhận ra mối nguy hiểm."],
      ["A quiet room is conducive to concentration.", "Một căn phòng yên tĩnh giúp ích cho sự tập trung."],
      ["Her views are at odds with those of her colleagues.", "Quan điểm của cô ấy trái ngược với quan điểm của các đồng nghiệp."]
    ],
    forms: [
      ["+ to", "adhere / conducive / averse / tantamount / oblivious <e>to</e> + noun", "Please adhere to the rules."],
      ["+ with", "at odds <e>with</e> / in keeping <e>with</e> + noun", "His words are at odds with his actions."],
      ["+ of", "in lieu <e>of</e> + noun", "We got a voucher in lieu of cash."]
    ],
    questions: [
      { q: "All employees must adhere ___ the company's safety code.", answers: ["to", "with", "on"], why: "'Adhere' (= follow rules) takes 'to'", whyVi: "'Adhere' (= tuân thủ) đi với 'to'" },
      { q: "Noise and constant interruptions are hardly conducive ___ effective study.", answers: ["to", "for", "with"], why: "'Conducive' (= helping something happen) takes 'to'", whyVi: "'Conducive' (= có lợi cho) đi với 'to'" },
      { q: "The official figures are at odds ___ what local residents have reported.", answers: ["with", "to", "against"], why: "'At odds' (= disagreeing) takes 'with'", whyVi: "'At odds' (= mâu thuẫn) đi với 'with'" },
      { q: "Staff may take extra days off in lieu ___ overtime pay.", answers: ["of", "for", "to"], why: "'In lieu of' = instead of", whyVi: "'In lieu of' = thay cho" },
      { q: "She remained completely oblivious ___ the chaos around her.", answers: ["to", "with", "at"], why: "'Oblivious' (= not aware) takes 'to' (or 'of')", whyVi: "'Oblivious' (= không hề hay biết) đi với 'to' (hoặc 'of')" }
    ]
  },
  {
    level: "C2", category: "Modals", topic: "Nuanced modality (might have been expected to, should it be necessary, needn't have vs didn't need to)", topicVi: "Khuyết thiếu nâng cao (needn't have vs didn't need to)",
    explain: [
      "Advanced modal structures express fine shades of meaning: might have been expected to (a reasonable expectation that was not met), Should + subject (a formal 'if'), needn't have + pp (it was done, but was unnecessary) and didn't need to (it was not necessary, so usually not done).",
      "Các cấu trúc khuyết thiếu nâng cao thể hiện sắc thái tinh tế: might have been expected to (lẽ ra được kỳ vọng nhưng không đạt), Should + chủ ngữ (= 'nếu' trang trọng), needn't have + V3 (đã làm nhưng không cần thiết) và didn't need to (không cần nên thường đã không làm)."
    ],
    formula: "might have been expected to + inf · Should + S + inf …, · needn't have + pp (done, unnecessary) · didn't need to + inf",
    examples: [
      ["You needn't have brought a gift – but it's lovely!", "Bạn không cần phải mang quà đâu – nhưng món quà đẹp quá!"],
      ["We didn't need to queue, so we went straight in.", "Chúng tôi không cần phải xếp hàng, nên đã đi thẳng vào trong."],
      ["Should it be necessary, we will extend the deadline.", "Nếu cần thiết, chúng tôi sẽ gia hạn thời hạn."]
    ],
    forms: [
      ["done, unnecessary", "<s>Subject</s> <v>needn't have</v> + <v>past participle</v>", "You needn't have waited."],
      ["not done, unnecessary", "<s>Subject</s> <v>didn't need to</v> + <v>infinitive</v>", "We didn't need to buy tickets."],
      ["formal if", "<e>Should</e> + <s>subject</s> + <v>infinitive</v> …, …", "Should you need help, call us."],
      ["expected, not done", "<s>Subject</s> <v>might have been expected</v> + <e>to</e> + <v>infinitive</v>", "He might have been expected to win."]
    ],
    questions: [
      { q: "I ___ my umbrella after all – it didn't rain, and I carried it around all day.", answers: ["needn't have taken", "didn't need taking", "mustn't have taken"], why: "I took it, but it wasn't necessary → needn't have taken", whyVi: "Đã mang theo nhưng hóa ra không cần → needn't have taken" },
      { q: "The taxi was waiting outside the station, so we ___ walk home in the rain.", answers: ["didn't need to", "needn't have", "mustn't"], why: "We didn't walk because it wasn't necessary → didn't need to", whyVi: "Không phải đi bộ vì không cần → didn't need to" },
      { q: "___ you require any further information, please do not hesitate to contact us.", answers: ["Should", "Would", "Could"], why: "Formal 'If you require…' → inverted Should", whyVi: "'If you require…' trang trọng → đảo ngữ Should" },
      { q: "Given his experience, he ___ to handle the situation far better than he did.", answers: ["might have been expected", "might be expected", "must have expected"], why: "People expected more, but it didn't happen → might have been expected", whyVi: "Người ta kỳ vọng hơn nhưng không xảy ra → might have been expected" },
      { q: "She ___ worried about the interview – she was offered the job immediately.", answers: ["needn't have been", "needn't be", "mustn't have been"], why: "She worried, but it was unnecessary → needn't have been", whyVi: "Cô ấy đã lo nhưng không cần thiết → needn't have been" }
    ]
  },
  {
    level: "C2", category: "Conditionals", topic: "Inverted conditionals (Had I known…, Should you need…, Were it not for…)", topicVi: "Đảo ngữ câu điều kiện (Had I known…, Should you need…)",
    explain: [
      "In formal English we can omit if and invert the subject and auxiliary: Had + subject + pp (third conditional), Should + subject + infinitive (first conditional), Were + subject + to-infinitive / Were it not for (second conditional).",
      "Trong tiếng Anh trang trọng, có thể bỏ if và đảo trợ động từ lên trước chủ ngữ: Had + S + V3 (loại 3), Should + S + V (loại 1), Were + S + to V / Were it not for (loại 2)."
    ],
    formula: "Had + S + pp …, would have + pp · Should + S + inf …, will / imperative · Were + S + to-inf / Were it not for …, would …",
    examples: [
      ["Had I known about the problem, I would have helped.", "Nếu tôi biết về vấn đề đó, tôi đã giúp rồi."],
      ["Should you need any help, just call me.", "Nếu bạn cần giúp đỡ, cứ gọi cho tôi."],
      ["Were it not for her support, I would have given up long ago.", "Nếu không có sự ủng hộ của cô ấy, tôi đã bỏ cuộc từ lâu rồi."]
    ],
    forms: [
      ["3rd conditional", "<v>Had</v> + <s>subject</s> + <v>past participle</v> …, <s>subject</s> <v>would have</v> + <v>past participle</v>", "Had I known, I would have come."],
      ["1st conditional", "<v>Should</v> + <s>subject</s> + <v>infinitive</v> …, <v>will</v> / imperative", "Should you need help, ask me."],
      ["2nd conditional", "<v>Were</v> + <s>subject</s> + <e>to</e> + <v>infinitive</v> …, <s>subject</s> <v>would</v> + <v>infinitive</v>", "Were he to call, I would answer."],
      ["Were it not for", "<e>Were it not for</e> + noun, <s>subject</s> <v>would</v> + <v>infinitive</v>", "Were it not for you, I would be lost."],
      ["−", "<v>Had</v> + <s>subject</s> + <e>not</e> + <v>past participle</v> …", "Had we not left, we would have missed it."]
    ],
    questions: [
      { q: "___ I known the road was closed, I would have taken a different route.", answers: ["Had", "Should", "Were"], why: "Unreal past 'If I had known' → Had I known", whyVi: "Điều không có thật trong quá khứ 'If I had known' → Had I known" },
      { q: "___ you have any questions, please ask a member of staff.", answers: ["Should", "Had", "Were"], why: "Formal 'If you have any questions' → Should you have", whyVi: "'If you have any questions' trang trọng → Should you have" },
      { q: "___ it not for the rain, we would be having the barbecue outside.", answers: ["Were", "Had", "Should"], why: "'If it were not for' (present) → Were it not for", whyVi: "'If it were not for' (hiện tại) → Were it not for" },
      { q: "Had the doctors not acted so quickly, the patient ___.", answers: ["would have died", "would die", "will die"], why: "'Had … acted' = 3rd conditional → would have died", whyVi: "'Had … acted' = điều kiện loại 3 → would have died" },
      { q: "___ the government to raise taxes, there would be widespread protests.", answers: ["Were", "Should", "Had"], why: "'If the government were to…' → Were the government to", whyVi: "'If the government were to…' → Were the government to" }
    ]
  },
  {
    level: "C2", category: "Conditionals", topic: "were to / if it hadn't been for", topicVi: "Câu điều kiện: were to / if it hadn't been for",
    explain: [
      "If + subject + were to + infinitive makes a future condition sound more hypothetical or formal. If it hadn't been for + noun means 'without this, in the past'; if it weren't for + noun refers to the present.",
      "If + S + were to + V làm điều kiện ở tương lai nghe giả định hoặc trang trọng hơn. If it hadn't been for + danh từ nghĩa là 'nếu không có điều này (trong quá khứ)'; if it weren't for + danh từ nói về hiện tại."
    ],
    formula: "If + S + were to + inf, would + inf · If it hadn't been for + noun, would have + pp · If it weren't for + noun, would + inf",
    examples: [
      ["If you were to win the competition, what would you do with the prize?", "Nếu bạn thắng cuộc thi, bạn sẽ làm gì với giải thưởng?"],
      ["If it hadn't been for the map, we would have got lost.", "Nếu không có tấm bản đồ, chúng tôi đã bị lạc rồi."],
      ["If it weren't for my job, I'd move to the countryside.", "Nếu không vì công việc, tôi đã chuyển về nông thôn."]
    ],
    forms: [
      ["imaginary future", "<e>If</e> + <s>subject</s> <v>were to</v> + <v>infinitive</v>, <s>subject</s> <v>would</v> + <v>infinitive</v>", "If it were to rain, we'd stay in."],
      ["without (past)", "<e>If it hadn't been for</e> + noun, <s>subject</s> <v>would have</v> + <v>past participle</v>", "If it hadn't been for you, I would have failed."],
      ["without (now)", "<e>If it weren't for</e> + noun, <s>subject</s> <v>would</v> + <v>infinitive</v>", "If it weren't for the map, we'd be lost."]
    ],
    questions: [
      { q: "If it ___ for the lifeguard, the boy would have drowned.", answers: ["hadn't been", "weren't", "wouldn't be"], why: "Past result 'would have drowned' → If it hadn't been for", whyVi: "Kết quả quá khứ 'would have drowned' → If it hadn't been for" },
      { q: "If the company ___ to close, hundreds of jobs would be lost.", answers: ["were", "would", "is"], why: "Unlikely future situation → If + were to + infinitive: were", whyVi: "Tình huống tương lai khó xảy ra → If + were to + nguyên mẫu: were" },
      { q: "If it ___ not for my glasses, I wouldn't be able to read this sign right now.", answers: ["were", "had", "would"], why: "Present situation ('right now') → If it were not for", whyVi: "Tình huống hiện tại ('right now') → If it were not for" },
      { q: "If you were ___ the president, what would you say to her?", answers: ["to meet", "meet", "met"], why: "'Were to' + infinitive → to meet", whyVi: "'Were to' + nguyên mẫu → to meet" },
      { q: "If it hadn't been ___ his quick thinking, the fire would have spread.", answers: ["for", "of", "by"], why: "The fixed phrase is 'if it hadn't been for' + noun", whyVi: "Cụm cố định là 'if it hadn't been for' + danh từ" }
    ]
  },
  {
    level: "C2", category: "Conditionals", topic: "but for", topicVi: "but for (nếu không có)",
    explain: [
      "But for + noun phrase is a formal way of saying 'if it were not for' or 'if it had not been for'. It is followed by a noun phrase, not a clause.",
      "But for + cụm danh từ là cách nói trang trọng của 'if it were not for' hoặc 'if it had not been for' (nếu không có / nếu không nhờ). Theo sau là cụm danh từ, không phải mệnh đề."
    ],
    formula: "But for + noun phrase, would + infinitive (present) · But for + noun phrase, would have + past participle (past)",
    examples: [
      ["But for your help, I would have failed.", "Nếu không có sự giúp đỡ của bạn, tôi đã thất bại rồi."],
      ["But for the traffic, we'd be there by now.", "Nếu không vì kẹt xe, giờ này chúng ta đã đến nơi rồi."],
      ["But for the generosity of local people, the shelter would have closed.", "Nếu không nhờ lòng hảo tâm của người dân địa phương, trại tạm trú đã phải đóng cửa."]
    ],
    forms: [
      ["present", "<e>But for</e> + noun phrase, <s>subject</s> <v>would</v> + <v>infinitive</v>", "But for the noise, I would sleep well."],
      ["past", "<e>But for</e> + noun phrase, <s>subject</s> <v>would have</v> + <v>past participle</v>", "But for your help, I would have failed."],
      ["−", "<e>But for</e> + noun phrase, <s>subject</s> <v>couldn't have</v> + <v>past participle</v>", "But for her, we couldn't have won."]
    ],
    questions: [
      { q: "But ___ the storm, the ship would have arrived on time.", answers: ["for", "of", "with"], why: "'But for' (= without) is a fixed phrase → for", whyVi: "'But for' (= nếu không có) là cụm cố định → for" },
      { q: "But for your advice last week, I ___ the wrong decision.", answers: ["would have made", "would make", "had made"], why: "Past situation (last week) → would have made", whyVi: "Tình huống quá khứ (last week) → would have made" },
      { q: "But for ___, the project would never have been completed.", answers: ["the volunteers' hard work", "the volunteers worked hard", "the volunteers had worked hard"], why: "'But for' + noun phrase, not a clause → the volunteers' hard work", whyVi: "'But for' + cụm danh từ, không phải mệnh đề → the volunteers' hard work" },
      { q: "But for the noise from the motorway, this ___ a perfect place to live.", answers: ["would be", "will be", "is"], why: "Present situation → would be", whyVi: "Tình huống hiện tại → would be" },
      { q: "___ the support of my family, I couldn't have finished my degree.", answers: ["But for", "Except", "Without of"], why: "'Without' + noun = But for; 'Without of' is wrong", whyVi: "'Without' + danh từ = But for; 'Without of' là sai" }
    ]
  },
  {
    level: "C2", category: "Sentences", topic: "Fronting for emphasis (Strange as it may seem…, Much as I like…)", topicVi: "Nhấn mạnh với cấu trúc đảo (Strange as it may seem…)",
    explain: [
      "Fronting moves an adjective, adverb or verb to the start of a clause for emphasis or concession: Strange as it may seem…, Much as I like…, Try as he might… (all meaning 'although').",
      "Đảo lên đầu (fronting) đưa tính từ, trạng từ hoặc động từ lên đầu mệnh đề để nhấn mạnh hoặc nhượng bộ: Strange as it may seem…, Much as I like…, Try as he might… (đều mang nghĩa 'mặc dù')."
    ],
    formula: "Adjective / Adverb + as / though + subject + verb, … · Much as + S + verb, … · Try as + S + might, …",
    examples: [
      ["Strange as it may seem, I actually enjoy exams.", "Nghe có vẻ lạ, nhưng tôi thực sự thích các kỳ thi."],
      ["Much as I like him, I can't agree with his decision.", "Dù tôi quý anh ấy đến mấy, tôi cũng không thể đồng ý với quyết định của anh ấy."],
      ["Try as she might, she couldn't open the jar.", "Dù cố gắng đến mấy, cô ấy cũng không mở được cái lọ."]
    ],
    forms: [
      ["adjective / adverb", "Adjective / Adverb + <e>as / though</e> + <s>subject</s> + <v>verb</v>, …", "Strange as it seems, it's true."],
      ["Much as", "<e>Much as</e> + <s>subject</s> + <v>verb</v>, …", "Much as I love her, I can't agree."],
      ["Try as", "<e>Try as</e> + <s>subject</s> + <v>might</v>, …", "Try as I might, I couldn't open it."]
    ],
    questions: [
      { q: "___ as it may sound, the plan actually worked.", answers: ["Strange", "Strangely", "How strange"], why: "Pattern: adjective + as + subject + verb → Strange as it may sound", whyVi: "Cấu trúc: tính từ + as + chủ ngữ + động từ → Strange as it may sound" },
      { q: "Much ___ I admire her work, I think this novel is disappointing.", answers: ["as", "that", "so"], why: "'Much as' = although … very much", whyVi: "'Much as' = mặc dù … rất nhiều" },
      { q: "Try as he ___, he couldn't persuade them to change their minds.", answers: ["might", "can", "will"], why: "Fixed pattern: Try as + subject + might", whyVi: "Cấu trúc cố định: Try as + chủ ngữ + might" },
      { q: "Tired ___ she was, she continued working until midnight.", answers: ["as", "so", "such"], why: "Adjective + as + subject + verb → Tired as she was", whyVi: "Tính từ + as + chủ ngữ + động từ → Tired as she was" },
      { q: "Hard as ___, they couldn't finish the job on time.", answers: ["they tried", "did they try", "tried they"], why: "After 'Hard as' use normal order: subject + verb → they tried", whyVi: "Sau 'Hard as' dùng trật tự thường: chủ ngữ + động từ → they tried" }
    ]
  },
  {
    level: "C2", category: "Sentences", topic: "Absolute constructions (The work done, we left.)", topicVi: "Cấu trúc độc lập (The work done, we left.)",
    explain: [
      "An absolute construction has its own subject and a participle, and is attached to the main clause without a conjunction. It is formal and mostly used in writing.",
      "Cấu trúc tuyệt đối có chủ ngữ riêng và một phân từ, gắn vào mệnh đề chính mà không cần liên từ. Cấu trúc này trang trọng và chủ yếu dùng trong văn viết."
    ],
    formula: "Noun + past participle, main clause · Noun + -ing, main clause · There being + noun, … · With + noun + participle, …",
    examples: [
      ["The work done, we went home.", "Công việc xong xuôi, chúng tôi về nhà."],
      ["Weather permitting, the match will be played tomorrow.", "Nếu thời tiết cho phép, trận đấu sẽ diễn ra vào ngày mai."],
      ["Her hands shaking, she opened the letter.", "Tay run run, cô ấy mở lá thư."]
    ],
    forms: [
      ["passive", "noun + <v>past participle</v>, <s>subject</s> + <v>verb</v>", "The work done, we left."],
      ["active", "noun + <v>verb</v><e>-ing</e>, <s>subject</s> + <v>verb</v>", "Weather permitting, we'll go."],
      ["There being", "<e>There being</e> + noun, …", "There being no bus, we walked."],
      ["With", "<e>With</e> + noun + participle, …", "With the exams finished, we relaxed."]
    ],
    questions: [
      { q: "The decision ___, there was no point in arguing any further.", answers: ["made", "making", "was made"], why: "The decision was made (passive) → past participle: made", whyVi: "Quyết định đã được đưa ra (bị động) → V3: made" },
      { q: "Weather ___, we'll have the ceremony in the garden.", answers: ["permitting", "permitted", "permits"], why: "Fixed expression 'weather permitting' (= if the weather allows)", whyVi: "Cụm cố định 'weather permitting' (= nếu thời tiết cho phép)" },
      { q: "All things ___, the project was a success.", answers: ["considered", "considering", "consider"], why: "Fixed expression 'all things considered' (passive meaning)", whyVi: "Cụm cố định 'all things considered' (nghĩa bị động)" },
      { q: "Her voice ___ with emotion, she thanked the audience.", answers: ["trembling", "trembled", "trembles"], why: "Her voice was trembling (active, ongoing) → trembling", whyVi: "Giọng cô ấy đang run (chủ động, đang diễn ra) → trembling" },
      { q: "There ___ no further questions, the chairman closed the meeting.", answers: ["being", "was", "been"], why: "No full verb in an absolute clause → There being", whyVi: "Mệnh đề độc lập không có động từ chia → There being" }
    ]
  },
  {
    level: "C2", category: "Sentences", topic: "the more… the more", topicVi: "So sánh kép: the more… the more",
    explain: [
      "Use the + comparative …, the + comparative … to show that two things change together. Short fixed forms often leave out the verb, as in The sooner, the better.",
      "Dùng the + so sánh hơn …, the + so sánh hơn … để diễn tả hai sự việc thay đổi song song (càng … càng …). Dạng ngắn cố định thường lược bỏ động từ, như The sooner, the better."
    ],
    formula: "The + comparative + S + V, the + comparative + S + V · The more …, the less … · The sooner, the better.",
    examples: [
      ["The more you practise, the more fluent you become.", "Bạn càng luyện tập nhiều, bạn càng nói trôi chảy."],
      ["The older he gets, the wiser he becomes.", "Ông ấy càng lớn tuổi càng trở nên khôn ngoan."],
      ["The sooner we leave, the better.", "Chúng ta đi càng sớm càng tốt."]
    ],
    forms: [
      ["pattern", "<e>The</e> + comparative + <s>subject</s> + <v>verb</v>, <e>the</e> + comparative + <s>subject</s> + <v>verb</v>", "The more you read, the more you learn."],
      ["more / less", "<e>The more</e> …, <e>the less</e> …", "The more I eat, the less I want."],
      ["short form", "<e>The</e> + comparative, <e>the</e> + comparative.", "The sooner, the better."]
    ],
    questions: [
      { q: "The harder you work, ___ you'll be.", answers: ["the more successful", "more successful", "the most successful"], why: "Both halves need 'the' + comparative → the more successful", whyVi: "Cả hai vế cần 'the' + so sánh hơn → the more successful" },
      { q: "The ___ I hear about the plan, the less I like it.", answers: ["more", "most", "much"], why: "'The' + comparative (more), not superlative", whyVi: "'The' + so sánh hơn (more), không dùng so sánh nhất" },
      { q: "The more people there are, ___ it is to hear the speaker.", answers: ["the harder", "harder", "the hardest"], why: "The second half also needs 'the' + comparative → the harder", whyVi: "Vế sau cũng cần 'the' + so sánh hơn → the harder" },
      { q: "The ___ the better – we need an answer by Friday.", answers: ["sooner", "soon", "soonest"], why: "Fixed phrase 'the sooner the better' (comparative)", whyVi: "Cụm cố định 'the sooner the better' (so sánh hơn)" },
      { q: "The less you spend now, ___ money you'll have for your holiday.", answers: ["the more", "the most", "more"], why: "The second half needs 'the' + comparative → the more (money)", whyVi: "Vế sau cần 'the' + so sánh hơn → the more (money)" }
    ]
  },
  {
    level: "C2", category: "Sentences", topic: "it's high time / it's about time + past", topicVi: "Đã đến lúc: it's high time / it's about time + quá khứ",
    explain: [
      "It's (high / about) time + subject + past simple means something should already have happened; it often sounds critical. It's time + to-infinitive is a neutral statement.",
      "It's (high / about) time + chủ ngữ + quá khứ đơn nghĩa là việc gì đó lẽ ra đã phải xảy ra rồi; thường mang ý phê phán. It's time + to V là câu nói trung tính."
    ],
    formula: "It's (high / about) time + subject + past simple · It's time + (for someone) + to-infinitive",
    examples: [
      ["It's high time you found a job.", "Đã đến lúc bạn phải tìm một công việc rồi."],
      ["It's about time they fixed this road.", "Đáng lẽ họ phải sửa con đường này từ lâu rồi."],
      ["It's time to go home.", "Đến giờ về nhà rồi."]
    ],
    forms: [
      ["+ past", "<e>It's (high / about) time</e> + <s>subject</s> + <v>past simple</v>", "It's time we went home."],
      ["+ to", "<e>It's time</e> + (for someone) + <e>to</e> + <v>infinitive</v>", "It's time for us to go."],
      ["?", "<v>Isn't</v> <e>it about time</e> + <s>subject</s> + <v>past simple</v>?", "Isn't it about time you got a job?"]
    ],
    questions: [
      { q: "It's high time the government ___ action on air pollution.", answers: ["took", "takes", "has taken"], why: "'It's high time' + subject + past simple (it should happen now) → took", whyVi: "'It's high time' + chủ ngữ + quá khứ đơn (lẽ ra phải làm rồi) → took" },
      { q: "It's about time you ___ your room – it's a mess!", answers: ["tidied", "tidy", "will tidy"], why: "'It's about time' + subject + past simple → tidied", whyVi: "'It's about time' + chủ ngữ + quá khứ đơn → tidied" },
      { q: "It's time ___ the meeting; everyone is here.", answers: ["to start", "for start", "started"], why: "'It's time' with no subject → to-infinitive: to start", whyVi: "'It's time' không có chủ ngữ → to-infinitive: to start" },
      { q: "It's high time we ___ thinking seriously about our future.", answers: ["started", "start", "are starting"], why: "'It's high time we' + past simple → started", whyVi: "'It's high time we' + quá khứ đơn → started" },
      { q: "Isn't it about time you ___ to drive?", answers: ["learnt", "learn", "have learnt"], why: "'About time you' + past simple, even in a question → learnt", whyVi: "'About time you' + quá khứ đơn, kể cả trong câu hỏi → learnt" }
    ]
  },
  {
    level: "C2", category: "Sentences", topic: "Mandative subjunctive (It is essential that she attend…)", topicVi: "Thể giả định (It is essential that she attend…)",
    explain: [
      "After adjectives such as essential, vital, crucial, important and imperative in 'It is … that' structures, formal English uses the base form of the verb for every person, with no -s and no tense change.",
      "Sau các tính từ như essential, vital, crucial, important và imperative trong cấu trúc 'It is … that', tiếng Anh trang trọng dùng động từ nguyên mẫu cho mọi ngôi, không thêm -s và không lùi thì."
    ],
    formula: "It is essential / vital / imperative + that + subject + base form · … that he not + base form · … that it be + pp",
    examples: [
      ["It is essential that she attend the meeting.", "Điều cốt yếu là cô ấy phải tham dự cuộc họp."],
      ["It is vital that every passenger wear a seatbelt.", "Điều tối quan trọng là mọi hành khách phải thắt dây an toàn."],
      ["It is imperative that the data be kept confidential.", "Bắt buộc dữ liệu phải được giữ bí mật."]
    ],
    forms: [
      ["+", "<e>It is essential / vital / imperative that</e> + <s>subject</s> + <v>base form</v>", "It is vital that he be on time."],
      ["−", "<e>It is … that</e> + <s>subject</s> + <v>not</v> + <v>base form</v>", "It is important that she not know."],
      ["passive", "<e>It is … that</e> + <s>subject</s> + <v>be</v> + <v>past participle</v>", "It is essential that it be done today."]
    ],
    questions: [
      { q: "It is essential that every candidate ___ photo identification.", answers: ["bring", "brought", "bringing"], why: "'It is essential that' + base form (no -s) → bring", whyVi: "'It is essential that' + nguyên mẫu (không thêm -s) → bring" },
      { q: "It is vital that the patient ___ disturbed.", answers: ["not be", "not being", "won't be"], why: "Negative passive subjunctive = not be + past participle", whyVi: "Giả định bị động phủ định = not be + V3" },
      { q: "It is imperative that the report ___ submitted by noon.", answers: ["be", "been", "being"], why: "Passive subjunctive = be + past participle → be submitted", whyVi: "Giả định bị động = be + V3 → be submitted" },
      { q: "The doctor said it was crucial that he ___ smoking immediately.", answers: ["stop", "stopping", "to stop"], why: "'Crucial that' + base form, even in a past sentence → stop", whyVi: "'Crucial that' + nguyên mẫu, kể cả trong câu quá khứ → stop" },
      { q: "It is vital that everyone ___ the safety instructions carefully.", answers: ["read", "reading", "to read"], why: "Subjunctive uses the base form, even with 'everyone' → read (no -s)", whyVi: "Thể giả định dùng nguyên mẫu, kể cả với 'everyone' → read (không thêm -s)" }
    ]
  },
  {
    level: "C2", category: "Sentences", topic: "Complex noun phrases", topicVi: "Cụm danh từ phức",
    explain: [
      "Academic and formal English packs a lot of information into noun phrases, using pre-modifiers (adjectives, nouns) and post-modifiers (prepositional phrases, participle clauses, to-infinitives). The verb agrees with the head noun.",
      "Tiếng Anh học thuật và trang trọng gói nhiều thông tin vào cụm danh từ, dùng bổ ngữ đứng trước (tính từ, danh từ) và bổ ngữ đứng sau (cụm giới từ, mệnh đề phân từ, to V). Động từ chia theo danh từ chính."
    ],
    formula: "determiner + adjective(s) + noun modifier + HEAD NOUN + prepositional phrase / participle clause / to-infinitive",
    examples: [
      ["A recent government report on rising energy costs has caused concern.", "Một báo cáo gần đây của chính phủ về chi phí năng lượng tăng cao đã gây lo ngại."],
      ["The number of students applying for university places has fallen.", "Số lượng sinh viên nộp đơn vào đại học đã giảm."],
      ["Her decision to leave the company surprised everyone.", "Quyết định rời công ty của cô ấy khiến mọi người bất ngờ."]
    ],
    forms: [
      ["before the noun", "determiner + adjective + noun modifier + <e>HEAD NOUN</e>", "a long ten-minute bus ride"],
      ["+ prep phrase", "<e>HEAD NOUN</e> + preposition + noun", "the quality of the food"],
      ["+ -ing (active)", "<e>HEAD NOUN</e> + <v>verb</v><e>-ing</e> …", "people living in cities"],
      ["+ past participle (passive)", "<e>HEAD NOUN</e> + <v>past participle</v> …", "the results published last year"],
      ["+ to-infinitive", "<e>HEAD NOUN</e> + <e>to</e> + <v>infinitive</v>", "the decision to leave"],
      ["verb agreement", "<e>HEAD NOUN</e> + … + <v>verb</v> (agrees with the head)", "The quality of the materials was poor."]
    ],
    questions: [
      { q: "The number of people ___ in cities is expected to double.", answers: ["living", "lived", "live"], why: "People who live → active participle: living", whyVi: "Những người đang sống → phân từ chủ động: living" },
      { q: "A ten-___ walk took us to the beach.", answers: ["minute", "minutes", "minute's"], why: "Number + noun as an adjective stays singular → ten-minute", whyVi: "Số + danh từ làm tính từ luôn ở số ít → ten-minute" },
      { q: "The results of the study ___ last year have been questioned.", answers: ["published", "publishing", "were published"], why: "Results that were published → passive participle: published", whyVi: "Kết quả đã được công bố → phân từ bị động: published" },
      { q: "The government's failure ___ the problem has angered voters.", answers: ["to address", "of address", "addressing"], why: "'Failure' + to-infinitive → to address", whyVi: "'Failure' + to-infinitive → to address" },
      { q: "The quality of the materials used in these buildings ___ very poor.", answers: ["was", "were", "have been"], why: "The head noun is 'quality' (singular) → was", whyVi: "Danh từ chính là 'quality' (số ít) → was" }
    ]
  },
  {
    level: "C2", category: "Sentences", topic: "Discourse markers for argument (admittedly, by the same token, be that as it may)", topicVi: "Từ nối lập luận (admittedly, by the same token…)",
    explain: [
      "Discourse markers organise an argument: admittedly (conceding a point), by the same token (applying the same reasoning), be that as it may (= even so), conversely (the opposite), consequently (result).",
      "Từ nối diễn ngôn giúp tổ chức lập luận: admittedly (phải thừa nhận), by the same token (tương tự như vậy), be that as it may (= dù vậy), conversely (ngược lại), consequently (do đó)."
    ],
    formula: "Admittedly, … (concession) · By the same token, … (same logic) · Be that as it may, … (= even so) · Conversely, …",
    examples: [
      ["Admittedly, the plan is expensive, but it will save money in the long run.", "Phải thừa nhận rằng kế hoạch này tốn kém, nhưng về lâu dài nó sẽ tiết kiệm tiền."],
      ["The rules may seem unfair. Be that as it may, we have to follow them.", "Các quy định có vẻ không công bằng. Dù vậy, chúng ta vẫn phải tuân theo."],
      ["Employees should respect their managers. By the same token, managers should listen to their staff.", "Nhân viên nên tôn trọng quản lý. Tương tự như vậy, quản lý cũng nên lắng nghe nhân viên."]
    ],
    forms: [
      ["concession", "<e>Admittedly</e>, + clause …", "Admittedly, it's expensive, but it's worth it."],
      ["same logic", "<e>By the same token</e>, + clause", "By the same token, we must help others."],
      ["even so", "<e>Be that as it may</e>, + clause", "Be that as it may, we must try."],
      ["opposite", "<e>Conversely</e>, + clause", "Conversely, some people prefer winter."],
      ["result", "<e>Consequently</e>, + clause", "Consequently, the match was cancelled."]
    ],
    questions: [
      { q: "___, the new system has a few problems, but overall it is a big improvement.", answers: ["Admittedly", "Conversely", "By the same token"], why: "Admitting a weak point before 'but' → Admittedly", whyVi: "Thừa nhận điểm yếu trước 'but' → Admittedly" },
      { q: "Parents expect teachers to respect their children. ___, teachers expect parents to support the school's rules.", answers: ["By the same token", "Admittedly", "Be that as it may"], why: "The same idea applied the other way round → By the same token", whyVi: "Cùng một lý lẽ áp dụng theo chiều ngược lại → By the same token" },
      { q: "The weather forecast is terrible. ___, the match will go ahead as planned.", answers: ["Be that as it may", "By the same token", "Conversely"], why: "Bad forecast, yet the match goes ahead = even so → Be that as it may", whyVi: "Dự báo xấu nhưng trận đấu vẫn diễn ra = dù vậy → Be that as it may" },
      { q: "In warm climates, the plant grows quickly. ___, in colder regions it may take years to mature.", answers: ["Conversely", "Admittedly", "By the same token"], why: "The opposite situation (warm vs cold) → Conversely", whyVi: "Tình huống ngược lại (ấm vs lạnh) → Conversely" },
      { q: "The factory closed last year. ___, hundreds of local people lost their jobs.", answers: ["Consequently", "Conversely", "Admittedly"], why: "Job losses are the result of the closure → Consequently", whyVi: "Mất việc là kết quả của việc đóng cửa nhà máy → Consequently" }
    ]
  }
];
