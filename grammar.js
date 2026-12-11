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
   - questions: ["sentence with one ___ gap", "RIGHT ANSWER FIRST", "wrong answer", "wrong answer"]  (the game shuffles the answers) */
window.POLLAN_GRAMMAR = [
  {
    level: "A1", category: "Tenses", topic: "be (am / is / are)",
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
    questions: [
      ["She ___ my sister.", "is", "am", "are"],
      ["I ___ a student.", "am", "is", "are"],
      ["We ___ happy today.", "are", "is", "am"],
      ["The dog ___ under the table.", "is", "are", "am"],
      ["___ you ten years old?", "Are", "Is", "Am"]
    ]
  },
  {
    level: "A1", category: "Tenses", topic: "Present simple (+ / − / ?)",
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
    questions: [
      ["My sister ___ milk every morning.", "drinks", "drink", "drinking"],
      ["They ___ go to school on Sunday.", "don't", "doesn't", "isn't"],
      ["___ he like ice cream?", "Does", "Do", "Is"],
      ["Tom ___ his teeth after breakfast.", "brushes", "brush", "brushs"],
      ["We ___ English at school.", "learn", "learns", "learning"]
    ]
  },
  {
    level: "A1", category: "Tenses", topic: "Present continuous",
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
    questions: [
      ["Listen! The bird ___ in the tree.", "is singing", "sing", "are singing"],
      ["The children ___ a picture now.", "are drawing", "is drawing", "draws"],
      ["I ___ my homework at the moment.", "am doing", "is doing", "do"],
      ["She ___ running. She's walking.", "isn't", "aren't", "don't"],
      ["___ you eating an apple?", "Are", "Is", "Do"]
    ]
  },
  {
    level: "A1", category: "Tenses", topic: "was / were",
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
    questions: [
      ["I ___ tired last night.", "was", "were", "am"],
      ["My friends ___ at the zoo last Saturday.", "were", "was", "are"],
      ["The weather ___ cold yesterday.", "was", "were", "is"],
      ["___ you at school yesterday?", "Were", "Was", "Are"],
      ["The shop ___ open yesterday, so we went home.", "wasn't", "weren't", "isn't"]
    ]
  },
  {
    level: "A1", category: "Tenses", topic: "Past simple: regular verbs",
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
    questions: [
      ["Yesterday we ___ basketball after school.", "played", "play", "plaied"],
      ["My mum ___ a cake last Sunday.", "baked", "bakes", "bakeed"],
      ["The bus ___ at the zoo ten minutes ago.", "stopped", "stoped", "stopping"],
      ["I ___ watch the film last night.", "didn't", "don't", "wasn't"],
      ["Did you ___ your room yesterday?", "clean", "cleaned", "cleaning"]
    ]
  },
  {
    level: "A1", category: "Prepositions", topic: "Prepositions of place",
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
    questions: [
      ["The fish are ___ the water.", "in", "on", "between"],
      ["Sam is ___ Anna and Ben.", "between", "next", "under"],
      ["The picture is ___ the wall.", "on", "in", "under"],
      ["The car is ___ front of the house.", "in", "on", "at"],
      ["The cat is sitting next ___ the dog.", "to", "of", "at"]
    ]
  },
  {
    level: "A1", category: "Prepositions", topic: "Time: in / on / at (basics)",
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
    questions: [
      ["I have breakfast ___ the morning.", "in", "on", "at"],
      ["We go swimming ___ Saturday.", "on", "in", "at"],
      ["School starts ___ 8 o'clock.", "at", "in", "on"],
      ["The stars come out ___ night.", "at", "in", "on"],
      ["My birthday party is ___ Friday.", "on", "in", "at"]
    ]
  },
  {
    level: "A1", category: "Modals", topic: "can / can't",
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
    questions: [
      ["Fish ___ swim, but they can't walk.", "can", "can't", "cans"],
      ["My cat can ___ up the tree.", "climb", "climbs", "climbing"],
      ["___ your sister play the piano? Yes, she can.", "Can", "Does", "Is"],
      ["A baby ___ drive a car.", "can't", "can", "isn't"],
      ["He can ___ very fast.", "run", "runs", "to run"]
    ]
  },
  {
    level: "A1", category: "Modals", topic: "must / have to",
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
    questions: [
      ["You must ___ quiet in the library.", "be", "to be", "being"],
      ["My brother ___ to get up early on Monday.", "has", "have", "must"],
      ["We ___ to wear a uniform at school.", "have", "has", "must"],
      ["Children must ___ across the road with an adult.", "walk", "walks", "to walk"],
      ["She has to ___ her room every Saturday.", "tidy", "tidies", "tidying"]
    ]
  },
  {
    level: "A1", category: "Nouns & Determiners", topic: "a / an / the",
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
    questions: [
      ["My dad has got ___ umbrella.", "an", "a", "some"],
      ["It's ___ big red ball.", "a", "an", "some"],
      ["Look at ___ sun. It's very hot today.", "the", "a", "an"],
      ["I've got a cat. ___ cat's name is Kitty.", "The", "A", "An"],
      ["He is eating ___ orange.", "an", "a", "two"]
    ]
  },
  {
    level: "A1", category: "Nouns & Determiners", topic: "Plural nouns (regular and irregular)",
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
    questions: [
      ["I can see three ___ in the field.", "sheep", "sheeps", "sheepes"],
      ["We have got ten ___ on our feet.", "toes", "toe", "toees"],
      ["There are five ___ in my group.", "children", "childs", "childrens"],
      ["My mum bought two ___ of fruit.", "boxes", "boxs", "box"],
      ["The ___ are playing football.", "men", "mans", "mens"]
    ]
  },
  {
    level: "A1", category: "Nouns & Determiners", topic: "this / that / these / those",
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
    questions: [
      ["___ apples here are red.", "These", "This", "That"],
      ["Look at ___ plane up there!", "that", "these", "those"],
      ["Is ___ your bag here on my chair?", "this", "these", "those"],
      ["___ cows over there are brown.", "Those", "This", "These"],
      ["I like ___ shoes I'm wearing.", "these", "this", "that"]
    ]
  },
  {
    level: "A1", category: "Nouns & Determiners", topic: "some / any",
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
    questions: [
      ["There are ___ books on the desk.", "some", "any", "a"],
      ["I haven't got ___ pets.", "any", "some", "a"],
      ["Are there ___ bananas in the kitchen?", "any", "a", "an"],
      ["She wants ___ water.", "some", "any", "an"],
      ["There isn't ___ juice in the fridge.", "any", "some", "a"]
    ]
  },
  {
    level: "A1", category: "Nouns & Determiners", topic: "there is / there are",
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
    questions: [
      ["There ___ a dog in the garden.", "is", "are", "am"],
      ["There ___ six eggs in the box.", "are", "is", "be"],
      ["___ there any milk in the cup?", "Is", "Are", "Do"],
      ["There ___ any chairs in the room.", "aren't", "isn't", "not"],
      ["How many children ___ there in your class?", "are", "is", "be"]
    ]
  },
  {
    level: "A1", category: "Pronouns & Possessives", topic: "I / me / my / mine",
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
    questions: [
      ["___ am eight years old.", "I", "Me", "My"],
      ["Please give ___ the ball.", "me", "I", "my"],
      ["This is ___ teacher, Miss Lan.", "my", "mine", "me"],
      ["That pencil is not yours. It is ___.", "mine", "my", "me"],
      ["She is my friend. I play with ___ every day.", "her", "she", "hers"]
    ]
  },
  {
    level: "A1", category: "Pronouns & Possessives", topic: "Possessive 's",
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
    questions: [
      ["This is ___ book.", "Ben's", "Bens", "Ben"],
      ["The ___ tail is long.", "dog's", "dogs", "dog"],
      ["My ___ name is Mai.", "mother's", "mothers", "mother"],
      ["These are the ___ toys.", "children's", "childrens'", "childrens"],
      ["My two ___ bedroom is big.", "brothers'", "brother's", "brothers"]
    ]
  },
  {
    level: "A1", category: "Adjectives & Adverbs", topic: "Comparatives and superlatives (short adjectives)",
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
    questions: [
      ["A cat is ___ than a mouse.", "bigger", "biger", "big"],
      ["Lily is the ___ girl in our class.", "tallest", "taller", "tall"],
      ["My bag is ___ than your bag.", "heavier", "heavyer", "more heavy"],
      ["Today is ___ than yesterday.", "hotter", "hoter", "hottest"],
      ["The blue whale is the ___ animal in the world.", "biggest", "bigger", "bigest"]
    ]
  },
  {
    level: "A1", category: "Adjectives & Adverbs", topic: "Adverbs of frequency",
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
    questions: [
      ["I ___ eat fish. I don't like it!", "never", "always", "usually"],
      ["Tom is ___ late. He gets up early every day.", "never", "always", "sometimes"],
      ["She ___ goes to bed at nine. She goes at nine every night.", "always", "never", "sometimes"],
      ["I ___ to school by bus.", "usually go", "go usually", "usually goes"],
      ["Ben ___ happy. He smiles all the time.", "is always", "always is", "always are"]
    ]
  },
  {
    level: "A1", category: "Sentences & Questions", topic: "have got",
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
    questions: [
      ["She ___ got two brothers.", "has", "have", "is"],
      ["We have ___ a big garden.", "got", "get", "gots"],
      ["___ you got a pencil?", "Have", "Has", "Do"],
      ["My dog ___ got a long tail. It's short.", "hasn't", "haven't", "isn't"],
      ["They ___ got a red car.", "have", "has", "are"]
    ]
  },
  {
    level: "A1", category: "Sentences & Questions", topic: "Question words",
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
    questions: [
      ["___ is your name? – My name is Nam.", "What", "Who", "Where"],
      ["___ do you live? – In a small town.", "Where", "What", "Who"],
      ["___ legs has a spider got? – Eight.", "How many", "How old", "What"],
      ["___ is your brother? – He's twelve.", "How old", "How many", "Who"],
      ["___ bag is this? – It's Lucy's.", "Whose", "Who", "What"]
    ]
  },
  {
    level: "A1", category: "Sentences & Questions", topic: "Imperatives",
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
    questions: [
      ["___ your hands before lunch.", "Wash", "Washes", "Washing"],
      ["___ shout! The baby is sleeping.", "Don't", "Not", "No"],
      ["Please ___ down.", "sit", "sits", "sitting"],
      ["___ touch the cooker. It's hot!", "Don't", "Doesn't", "Not"],
      ["___ to page ten, please.", "Turn", "Turns", "To turn"]
    ]
  },
  {
    level: "A1", category: "Sentences & Questions", topic: "like / love + -ing",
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
    questions: [
      ["I like ___ my bike.", "riding", "ride", "rides"],
      ["She loves ___ to music.", "listening", "listen", "listens"],
      ["We don't like ___ the dishes.", "washing", "wash", "washes"],
      ["Does your brother like ___ football?", "playing", "plays", "played"],
      ["My cat loves ___ in the sun.", "sleeping", "sleep", "sleeps"]
    ]
  },
  {
    level: "A1", category: "Sentences & Questions", topic: "and / but / or",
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
    questions: [
      ["I like apples ___ bananas. They're my favourite fruits.", "and", "but", "or"],
      ["My house is small ___ very nice.", "but", "or", "so"],
      ["Is your cat black ___ white?", "or", "but", "so"],
      ["He can swim, ___ he can't ride a bike.", "but", "and", "or"],
      ["Do you want rice ___ noodles for dinner?", "or", "but", "so"]
    ]
  },
  {
    level: "A2", category: "Tenses", topic: "Past simple: irregular verbs",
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
    questions: [
      ["Last night I ___ a strange dream.", "had", "haved", "have"],
      ["We ___ to the museum last Saturday.", "went", "goed", "go"],
      ["My brother ___ his leg last week.", "broke", "breaked", "broken"],
      ["Did you ___ the pirate film?", "see", "saw", "seen"],
      ["She ___ me a postcard from the island.", "sent", "sended", "send"]
    ]
  },
  {
    level: "A2", category: "Tenses", topic: "Past continuous",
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
    questions: [
      ["At 7 o'clock yesterday, I ___ my homework.", "was doing", "were doing", "am doing"],
      ["The birds ___ when we woke up.", "were singing", "was singing", "are singing"],
      ["What ___ you doing at 10 o'clock last night?", "were", "was", "did"],
      ["She ___ sleeping at midnight. She was reading.", "wasn't", "weren't", "didn't"],
      ["It was ___ all day yesterday.", "raining", "rain", "rained"]
    ]
  },
  {
    level: "A2", category: "Tenses", topic: "Present perfect (ever, never, just, already, yet)",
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
    questions: [
      ["Have you ___ been to a castle?", "ever", "yet", "already"],
      ["I have ___ eaten snake. I don't want to try it!", "never", "ever", "yet"],
      ["She has ___ arrived. She's taking off her coat now.", "just", "yet", "ever"],
      ["Has Tom finished his homework ___?", "yet", "ever", "just"],
      ["We have ___ seen this film three times.", "already", "yet", "ever"]
    ]
  },
  {
    level: "A2", category: "Tenses", topic: "be going to",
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
    questions: [
      ["We ___ going to have a picnic on Sunday.", "are", "is", "will"],
      ["Be careful! You're going to ___!", "fall", "falling", "fell"],
      ["My dad is going ___ a new car.", "to buy", "buy", "buying"],
      ["___ she going to sing at the party?", "Is", "Does", "Will"],
      ["They ___ going to watch TV tonight. They're going to read.", "aren't", "isn't", "don't"]
    ]
  },
  {
    level: "A2", category: "Tenses", topic: "will for predictions",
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
    questions: [
      ["I think our team ___ win the match.", "will", "wills", "is"],
      ["In the future, robots will ___ the housework.", "do", "to do", "doing"],
      ["She ___ like this film. It's too scary for her.", "won't", "willn't", "doesn't will"],
      ["___ it snow tomorrow?", "Will", "Does", "Is"],
      ["Maybe we'll ___ a dinosaur egg one day!", "find", "found", "finding"]
    ]
  },
  {
    level: "A2", category: "Prepositions", topic: "Time: in, on, at, before, after, until, during",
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
    questions: [
      ["We went to the mountains ___ August.", "in", "on", "at"],
      ["I fell asleep ___ the film.", "during", "until", "at"],
      ["The shop is open ___ 9 o'clock in the evening. Then it closes.", "until", "during", "in"],
      ["Brush your teeth ___ you go to bed.", "before", "during", "until"],
      ["My cousin was born ___ 3rd March.", "on", "in", "at"]
    ]
  },
  {
    level: "A2", category: "Prepositions", topic: "Movement: into, out of, across, along, through, up, down",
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
    questions: [
      ["The cat ran ___ the house and hid under the bed.", "into", "out of", "across"],
      ["Look both ways before you walk ___ the road.", "across", "through", "into"],
      ["The monkey climbed ___ the tree to get the bananas.", "up", "down", "out of"],
      ["The bird flew in ___ the open window.", "through", "across", "along"],
      ["We took the books ___ our bags and opened them.", "out of", "into", "across"]
    ]
  },
  {
    level: "A2", category: "Prepositions", topic: "by / with / for",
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
    questions: [
      ["We travelled to the island ___ boat.", "by", "with", "for"],
      ["I played in the park ___ my cousins.", "with", "by", "for"],
      ["This present is ___ you. Happy birthday!", "for", "with", "by"],
      ["He wrote his name ___ a blue pen.", "with", "by", "for"],
      ["Let's go ___ a walk after lunch.", "for", "by", "with"]
    ]
  },
  {
    level: "A2", category: "Modals", topic: "could, should, might, may",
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
    questions: [
      ["When I was three, I ___ read.", "couldn't", "shouldn't", "mightn't"],
      ["You've got a bad cold. You ___ stay at home and rest.", "should", "shouldn't", "couldn't"],
      ["I'm not sure, but I ___ go to the party. I'll tell you tomorrow.", "might", "must", "can't"],
      ["___ you help me with this heavy box, please?", "Could", "Should", "Might"],
      ["Take your coat. It ___ be cold later.", "may", "mustn't", "shouldn't"]
    ]
  },
  {
    level: "A2", category: "Nouns & Determiners", topic: "Countable and uncountable nouns",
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
    questions: [
      ["Can I have some ___, please?", "water", "waters", "a water"],
      ["There ___ some cheese on the plate.", "is", "are", "be"],
      ["I bought two ___ of orange juice.", "bottles", "bottle", "glass"],
      ["My grandma gave me ___ money for my birthday.", "some", "a", "many"],
      ["We need some ___ for the sandwiches.", "bread", "breads", "a bread"]
    ]
  },
  {
    level: "A2", category: "Nouns & Determiners", topic: "much / many / a lot of / a few / a little",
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
    questions: [
      ["How ___ apples did you eat?", "many", "much", "a lot of"],
      ["There isn't ___ milk in the fridge.", "much", "many", "a few"],
      ["I put ___ salt in the soup. Just a bit.", "a little", "a few", "many"],
      ["She has ___ friends at school. About three.", "a few", "a little", "much"],
      ["We saw ___ animals at the zoo. More than fifty!", "a lot of", "a little", "much"]
    ]
  },
  {
    level: "A2", category: "Adjectives & Adverbs", topic: "Long and irregular comparatives / superlatives",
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
    questions: [
      ["This puzzle is ___ than the last one.", "more difficult", "difficulter", "most difficult"],
      ["Maths is my ___ subject. I always get top marks.", "best", "goodest", "better"],
      ["The weather today is ___ than yesterday. It's raining and very cold.", "worse", "badder", "worst"],
      ["It's the ___ beautiful garden in the town.", "most", "more", "much"],
      ["Your English is ___ than mine.", "better", "gooder", "more good"]
    ]
  },
  {
    level: "A2", category: "Adjectives & Adverbs", topic: "too / enough",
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
    questions: [
      ["I can't carry this box. It's ___ heavy.", "too", "enough", "very enough"],
      ["She is old ___ to go to school alone.", "enough", "too", "so"],
      ["These shoes are ___. I need a bigger size.", "too small", "small enough", "enough small"],
      ["Have we got ___ money for the tickets?", "enough", "too", "very"],
      ["The water isn't ___ to swim in. It's very cold.", "warm enough", "enough warm", "too warm"]
    ]
  },
  {
    level: "A2", category: "Adjectives & Adverbs", topic: "Adverbs of manner",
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
    questions: [
      ["The rabbit ran ___ across the field.", "quickly", "quick", "quickely"],
      ["My brother plays the guitar very ___.", "well", "good", "goodly"],
      ["Please write ___. I can't read your words.", "carefully", "careful", "carefuly"],
      ["The children played ___ in the garden.", "happily", "happy", "happyly"],
      ["Cheetahs can run very ___.", "fast", "fastly", "faster"]
    ]
  },
  {
    level: "A2", category: "Sentences & Questions", topic: "Relative clauses (who, which, where)",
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
    questions: [
      ["A doctor is a person ___ helps sick people.", "who", "which", "where"],
      ["This is the house ___ my grandma lives.", "where", "who", "which"],
      ["I've got a robot ___ can dance.", "which", "who", "where"],
      ["The man ___ sells ice cream is very friendly.", "who", "which", "where"],
      ["A library is a place ___ you can borrow books.", "where", "which", "who"]
    ]
  },
  {
    level: "A2", category: "Sentences & Questions", topic: "Question tags",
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
    questions: [
      ["This is your bag, ___?", "isn't it", "is it", "doesn't it"],
      ["You went to the party, ___?", "didn't you", "did you", "weren't you"],
      ["She doesn't like spiders, ___?", "does she", "doesn't she", "is she"],
      ["They are your cousins, ___?", "aren't they", "are they", "don't they"],
      ["Your dad can cook, ___?", "can't he", "can he", "doesn't he"]
    ]
  },
  {
    level: "A2", category: "Sentences & Questions", topic: "Zero conditional (if + present)",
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
    questions: [
      ["If you mix red and yellow, you ___ orange.", "get", "got", "getting"],
      ["If water ___ 100 degrees, it boils.", "reaches", "reach", "reached"],
      ["If my cat is hungry, it ___ loudly.", "miaows", "miaow", "miaowed"],
      ["Ice ___ if you put it in the sun.", "melts", "melted", "melting"],
      ["If you ___ eat, you get hungry.", "don't", "doesn't", "didn't"]
    ]
  },
  {
    level: "A2", category: "Sentences & Questions", topic: "so / because",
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
    questions: [
      ["I'm tired ___ I went to bed late.", "because", "so", "but"],
      ["It was raining, ___ we stayed inside.", "so", "because", "or"],
      ["He was hungry, ___ he made a sandwich.", "so", "because", "or"],
      ["We can't play outside ___ it's snowing.", "because", "so", "or"],
      ["The film was funny, ___ we laughed a lot.", "so", "because", "or"]
    ]
  },
  {
    level: "A2", category: "Sentences & Questions", topic: "Verb + to / verb + -ing",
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
    questions: [
      ["I want ___ a new game.", "to buy", "buying", "buy"],
      ["My grandpa enjoys ___ in the garden.", "working", "to work", "work"],
      ["Have you finished ___ your book?", "reading", "to read", "read"],
      ["We hope ___ you again soon.", "to see", "seeing", "see"],
      ["Stop ___ noise! The baby is sleeping.", "making", "to make", "make"]
    ]
  },
  {
    level: "A2+", category: "Tenses", topic: "Present perfect vs past simple",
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
    questions: [
      ["I ___ that film last weekend.", "saw", "have seen", "have saw"],
      ["___ you ever tried sushi?", "Have", "Did", "Were"],
      ["We ___ to the zoo two days ago.", "went", "have gone", "have been"],
      ["Oh no! I ___ my homework at home. I don't have it with me.", "have left", "leaved", "was leaving"],
      ["When ___ you start learning English?", "did", "have", "has"]
    ]
  },
  {
    level: "A2+", category: "Tenses", topic: "for / since",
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
    questions: [
      ["I've known my best friend ___ six years.", "for", "since", "from"],
      ["They have lived in this flat ___ 2019.", "since", "for", "from"],
      ["He has been ill ___ last Tuesday.", "since", "for", "ago"],
      ["We've waited here ___ an hour!", "for", "since", "ago"],
      ["How long ___ you had your dog? – For two years.", "have", "did", "are"]
    ]
  },
  {
    level: "A2+", category: "Tenses", topic: "Past continuous vs past simple (when / while)",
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
    questions: [
      ["I ___ TV when my friend called.", "was watching", "were watching", "watching"],
      ["While she was cooking, she ___ her finger.", "cut", "was cutting", "cuts"],
      ["___ we were walking in the park, we saw a squirrel.", "While", "During", "Then"],
      ["I was sleeping ___ the alarm clock rang.", "when", "while", "during"],
      ["It ___ to rain while we were having our picnic.", "started", "was starting", "starts"]
    ]
  },
  {
    level: "A2+", category: "Tenses", topic: "Future forms (will, going to, present continuous)",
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
    questions: [
      ["The phone is ringing. – OK, I ___ answer it.", "will", "am", "going"],
      ["Look at that black sky! It ___ rain.", "is going to", "is", "does"],
      ["I ___ my grandparents tomorrow. We booked the train tickets last week.", "am visiting", "visit", "visited"],
      ["I think robots ___ do all the housework in the future.", "will", "are", "are doing"],
      ["We ___ going to have a barbecue this weekend.", "are", "will", "do"]
    ]
  },
  {
    level: "A2+", category: "Tenses", topic: "used to",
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
    questions: [
      ["When I was little, I used ___ cartoons every day.", "to watch", "watching", "watch"],
      ["My grandpa ___ to work on a farm.", "used", "use", "uses"],
      ["We didn't ___ to have a computer at home.", "use", "used", "using"],
      ["___ you use to ride a scooter?", "Did", "Do", "Were"],
      ["There ___ to be a cinema here, but now it's a supermarket.", "used", "use", "was"]
    ]
  },
  {
    level: "A2+", category: "Prepositions", topic: "Prepositions after adjectives",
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
    questions: [
      ["Lan is very good ___ maths.", "at", "in", "on"],
      ["My brother is afraid ___ spiders.", "of", "from", "with"],
      ["Are you interested ___ history?", "in", "on", "at"],
      ["I'm bored ___ this game. Let's play something else.", "with", "at", "in"],
      ["Our town is famous ___ its beautiful beaches.", "for", "of", "with"]
    ]
  },
  {
    level: "A2+", category: "Prepositions", topic: "Prepositions after verbs",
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
    questions: [
      ["Please listen ___ the teacher.", "to", "at", "for"],
      ["Look ___ this photo! It's so funny.", "at", "to", "on"],
      ["Who does this jacket belong ___?", "to", "for", "with"],
      ["I'm waiting ___ my friend outside the cinema.", "for", "to", "at"],
      ["I can't find my glasses. Can you help me look ___ them?", "for", "at", "to"]
    ]
  },
  {
    level: "A2+", category: "Prepositions", topic: "in / on / at for places",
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
    questions: [
      ["I stayed ___ home all weekend.", "at", "in", "on"],
      ["My aunt lives ___ the city centre.", "in", "on", "at"],
      ["I saw my teacher ___ the bus this morning.", "on", "in", "at"],
      ["There is a poster ___ the wall.", "on", "in", "at"],
      ["Let's meet ___ the bus stop at 5.", "at", "on", "in"]
    ]
  },
  {
    level: "A2+", category: "Modals", topic: "must / mustn't / have to / don't have to",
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
    questions: [
      ["You ___ swim here. It's dangerous.", "mustn't", "don't have to", "have to"],
      ["It's Sunday tomorrow, so I ___ get up early. I can sleep late.", "don't have to", "mustn't", "have to"],
      ["Students ___ arrive at school before 8 o'clock. It's a rule.", "must", "mustn't", "don't have to"],
      ["You ___ bring food. There will be lots of food at the party.", "don't have to", "must", "have to"],
      ["My sister ___ to wear glasses for reading.", "has", "have", "must"]
    ]
  },
  {
    level: "A2+", category: "Modals", topic: "should / shouldn't for advice",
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
    questions: [
      ["You've got a toothache. You ___ see a dentist.", "should", "shouldn't", "should to"],
      ["You ___ eat so much chocolate. It's bad for your teeth.", "shouldn't", "should", "don't should"],
      ["You should ___ more vegetables.", "eat", "to eat", "eating"],
      ["___ I take an umbrella today?", "Should", "Does", "Am"],
      ["We shouldn't ___ in the classroom.", "run", "running", "to run"]
    ]
  },
  {
    level: "A2+", category: "Conditionals", topic: "Zero and first conditional",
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
    questions: [
      ["If it ___ tomorrow, we'll play inside.", "rains", "will rain", "rained"],
      ["If you study hard, you ___ the test.", "will pass", "passed", "would pass"],
      ["If you freeze water, it ___ ice.", "becomes", "became", "would become"],
      ["I ___ you a postcard if I go to the seaside.", "will send", "sent", "would send"],
      ["If she ___ the bus, she'll be late for school.", "misses", "will miss", "missed"]
    ]
  },
  {
    level: "A2+", category: "Passive", topic: "Present simple and past simple passive",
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
    questions: [
      ["Rice ___ in many parts of Asia.", "is grown", "is grow", "are grown"],
      ["The letter ___ yesterday.", "was sent", "is sent", "sent"],
      ["These photos were ___ by my uncle.", "taken", "took", "take"],
      ["The cakes ___ by my grandma last night.", "were made", "was made", "are made"],
      ["Cheese ___ from milk.", "is made", "made", "is make"]
    ]
  },
  {
    level: "A2+", category: "Nouns & Determiners", topic: "Quantifiers (all, both, each, every, none)",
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
    questions: [
      ["___ of my parents are teachers.", "Both", "Every", "Each"],
      ["___ student in the class got a prize.", "Every", "All", "Both"],
      ["I invited five friends, but ___ of them came. I was sad.", "none", "all", "both"],
      ["___ the books on this shelf are about animals.", "All", "Every", "Each"],
      ["The teacher gave ___ of us a sticker.", "each", "every", "everyone"]
    ]
  },
  {
    level: "A2+", category: "Nouns & Determiners", topic: "Reflexive pronouns (myself, yourself…)",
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
    questions: [
      ["He cut ___ with the knife.", "himself", "hisself", "herself"],
      ["We taught ___ to swim.", "ourselves", "ourself", "us"],
      ["The cat is washing ___.", "itself", "itsself", "themselves"],
      ["Be careful, Tom! Don't hurt ___.", "yourself", "yourselves", "you"],
      ["My grandparents built the house ___.", "themselves", "theirselves", "himself"]
    ]
  },
  {
    level: "A2+", category: "Sentences", topic: "Gerund vs infinitive",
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
    questions: [
      ["Would you mind ___ the window?", "opening", "to open", "open"],
      ["We decided ___ a new hobby.", "to start", "starting", "start"],
      ["Thank you for ___ me.", "helping", "to help", "help"],
      ["She promised ___ late again.", "not to be", "not being", "not be"],
      ["Brush your teeth before ___ to bed.", "going", "to go", "go"]
    ]
  },
  {
    level: "A2+", category: "Sentences", topic: "Relative clauses (who, which, that, where)",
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
    questions: [
      ["The boy ___ won the race is my cousin.", "who", "which", "where"],
      ["I lost the watch ___ my grandpa gave me.", "that", "who", "where"],
      ["That's the restaurant ___ we had my birthday dinner.", "where", "which", "who"],
      ["Do you know the woman ___ is talking to our teacher?", "who", "which", "where"],
      ["This is the film ___ everyone is talking about.", "which", "who", "where"]
    ]
  },
  {
    level: "A2+", category: "Sentences", topic: "Connectors (although, however, so, then, after that)",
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
    questions: [
      ["___ it was raining, we played football.", "Although", "However", "So"],
      ["I wanted to go out. ___, my mum said no.", "However", "Although", "So"],
      ["The shop was closed, ___ we went home.", "so", "although", "however"],
      ["First, wash your hands. ___, sit down and eat.", "Then", "Although", "However"],
      ["She studied hard, ___ she got a good mark.", "so", "although", "however"]
    ]
  },
  {
    level: "A2+", category: "Sentences", topic: "Reported speech with said / told (basic)",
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
    questions: [
      ["She ___ me that she was busy.", "told", "said", "say"],
      ["He ___ that he was tired.", "said", "told", "tell"],
      ["My friend told ___ that the film was great.", "me", "to me", "that"],
      ["'I like cats.' → Lucy said that she ___ cats.", "liked", "like", "liking"],
      ["'I am happy.' → Ben said he ___ happy.", "was", "am", "were"]
    ]
  },
  {
    level: "B1", category: "Tenses", topic: "Past perfect",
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
    questions: [
      ["By the time I got home, my sister ___ dinner.", "had cooked", "has cooked", "cooks"],
      ["I couldn't get into the house because I ___ my keys.", "had lost", "have lost", "lose"],
      ["The train ___ when we reached the platform, so we waited for the next one.", "had already left", "has already left", "already leaves"],
      ["He was nervous because he ___ on a plane before.", "had never flown", "has never flown", "never flies"],
      ["After she ___ the email, she turned off the computer.", "had sent", "has sent", "sends"]
    ]
  },
  {
    level: "B1", category: "Tenses", topic: "Present perfect continuous",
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
    questions: [
      ["We ___ for the bus for forty minutes and it still hasn't come.", "have been waiting", "were waiting", "are waiting"],
      ["She's tired because she ___ in the garden all afternoon.", "has been working", "works", "will work"],
      ["How long ___ the guitar? – Since I was ten.", "have you been playing", "are you playing", "do you play"],
      ["My hands are dirty because I ___ the car.", "have been repairing", "repair", "will repair"],
      ["He ___ at this company since 2019.", "has been working", "is working", "works"]
    ]
  },
  {
    level: "B1", category: "Tenses", topic: "Past perfect vs past simple",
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
    questions: [
      ["Last Saturday I ___ up early, made breakfast and went for a run.", "got", "had got", "have got"],
      ["When the teacher came in, the students ___ the classroom, so it looked very clean.", "had already tidied", "have already tidied", "already tidy"],
      ["I ___ my grandparents last weekend.", "visited", "had visited", "have visited"],
      ["She didn't recognise him because he ___ a lot since school.", "had changed", "changes", "has changed"],
      ["Yesterday the phone ___ three times while I was cooking.", "rang", "had rung", "has rung"]
    ]
  },
  {
    level: "B1", category: "Tenses", topic: "used to vs be used to",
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
    questions: [
      ["When I was a child, I ___ in the countryside.", "used to live", "am used to living", "was used to live"],
      ["Don't worry about the noise. I ___ it.", "am used to", "used to", "use to"],
      ["My dad ___ smoke, but he stopped ten years ago.", "used to", "is used to", "was used to"],
      ["Nurses ___ working at night, so they don't mind night shifts.", "are used to", "used to", "use to"],
      ["I found the cold weather difficult at first because I wasn't ___ it.", "used to", "use to", "using to"]
    ]
  },
  {
    level: "B1", category: "Prepositions", topic: "Dependent prepositions with nouns",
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
    questions: [
      ["Nobody knows the reason ___ his sudden decision.", "for", "of", "to"],
      ["There has been a big increase ___ prices this year.", "in", "of", "at"],
      ["The main advantage ___ this phone is its long battery life.", "of", "for", "in"],
      ["She has a great interest ___ history.", "in", "on", "about"],
      ["Smoking is the main cause ___ this disease.", "of", "for", "to"]
    ]
  },
  {
    level: "B1", category: "Prepositions", topic: "Prepositional phrases (by mistake, on purpose, in time vs on time)",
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
    questions: [
      ["The trains in this country always leave exactly ___ time.", "on", "in", "at"],
      ["I didn't do it ___ purpose – it was an accident!", "on", "by", "for"],
      ["She sent the email to the wrong person ___ mistake.", "by", "on", "in"],
      ["If we hurry, we'll arrive ___ time to see the start of the match.", "in", "on", "at"],
      ["We met our old teacher at the airport completely ___ chance.", "by", "on", "in"]
    ]
  },
  {
    level: "B1", category: "Modals", topic: "Modals of deduction (must / might / can't be)",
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
    questions: [
      ["He has three cars and a huge house. He ___ be very rich.", "must", "can't", "might not"],
      ["That ___ be the right answer. It doesn't make sense.", "can't", "must", "should"],
      ["I'm not sure where Anna is. She ___ be in the library, but I don't know.", "might", "must", "can't"],
      ["You've just eaten a big lunch. You ___ be hungry already!", "can't", "must", "mustn't"],
      ["The lights are on, so somebody ___ be at home.", "must", "can't", "mustn't"]
    ]
  },
  {
    level: "B1", category: "Modals", topic: "had to",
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
    questions: [
      ["The bus didn't come, so we ___ walk home.", "had to", "must", "have to"],
      ["Yesterday was a holiday, so I ___ get up early.", "didn't have to", "mustn't", "hadn't to"],
      ["When you travelled to Thailand last year, ___ you have to show your passport at the border?", "did", "had", "were"],
      ["She ___ stay in hospital for a week after the accident.", "had to", "must", "musted"],
      ["The test was easy, so I ___ study very hard for it.", "didn't have to", "mustn't", "hadn't to"]
    ]
  },
  {
    level: "B1", category: "Modals", topic: "was able to",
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
    questions: [
      ["The exam was difficult, but in the end I ___ answer all the questions.", "was able to", "could", "can"],
      ["After hours of climbing, the team ___ reach the top of the mountain.", "were able to", "could", "can"],
      ["When she was a child, she ___ speak three languages.", "could", "can", "is able to"],
      ["The road was closed, so we ___ get to the village.", "weren't able to", "didn't able to", "aren't able to"],
      ["Luckily, the doctor ___ save the man's life.", "was able to", "could", "able to"]
    ]
  },
  {
    level: "B1", category: "Conditionals", topic: "Second conditional",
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
    questions: [
      ["If I ___ your phone number, I would call you.", "knew", "know", "would know"],
      ["If she lived closer, we ___ each other more often.", "would see", "will see", "saw"],
      ["If I ___ you, I'd apologise to her.", "were", "am", "would be"],
      ["What would you do if you ___ a ghost?", "saw", "see", "would see"],
      ["We ___ buy a bigger house if we had enough money.", "could", "can", "will"]
    ]
  },
  {
    level: "B1", category: "Conditionals", topic: "unless",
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
    questions: [
      ["You can't enter the building ___ you have an ID card.", "unless", "if", "when"],
      ["We'll have the picnic in the park ___ it rains.", "unless", "if", "when"],
      ["Unless you ___ the instructions carefully, you'll make mistakes.", "read", "don't read", "will read"],
      ["I won't go to the party ___ you come with me.", "unless", "if", "so"],
      ["___ you feel ill, call the doctor straight away.", "If", "Unless", "Except"]
    ]
  },
  {
    level: "B1", category: "Passive", topic: "Present perfect, future and modal passives",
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
    questions: [
      ["Your exam results ___ to you next week.", "will be sent", "will send", "will be send"],
      ["All the tickets for tonight's concert ___, so we can't go.", "have been sold", "have sold", "has been sold"],
      ["Mobile phones must ___ off during the exam.", "be switched", "switched", "be switching"],
      ["The homework can ___ in pencil or pen.", "be done", "do", "been done"],
      ["Three new hospitals ___ in our city since 2020.", "have been built", "have built", "will be built"]
    ]
  },
  {
    level: "B1", category: "Reported Speech", topic: "Reported statements, questions and commands",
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
    questions: [
      ["Tom said that he ___ the film the next day.", "would watch", "will watch", "watches"],
      ["She asked me where ___.", "I lived", "did I live", "do I live"],
      ["The doctor told me ___ so much coffee.", "not to drink", "don't drink", "to not drinking"],
      ["He asked ___ I could help him with his homework.", "if", "that", "what"],
      ["My mum ___ me to tidy my room.", "told", "said", "spoke"]
    ]
  },
  {
    level: "B1", category: "Sentences", topic: "Defining vs non-defining relative clauses",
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
    questions: [
      ["My grandmother, ___ is 85, still goes swimming every day.", "who", "that", "which"],
      ["The laptop ___ I bought last week has stopped working.", "that", "who", "what"],
      ["Hanoi, ___ is the capital of Vietnam, has many lakes.", "which", "that", "who"],
      ["Students ___ arrive late will not be allowed into the exam.", "who", "which", "whose"],
      ["Our new teacher, ___ name is Mr Green, is very friendly.", "whose", "who", "that"]
    ]
  },
  {
    level: "B1", category: "Sentences", topic: "wish + past simple",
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
    questions: [
      ["I wish I ___ more free time, but I work every weekend.", "had", "have", "will have"],
      ["My brother wishes he ___ taller so he could play basketball.", "were", "is", "be"],
      ["I wish I ___ drive. Then I wouldn't need to take the bus.", "could", "can", "will"],
      ["Do you ever wish you ___ in a different country?", "lived", "live", "are living"],
      ["We wish our flat ___ so small.", "weren't", "isn't", "won't be"]
    ]
  },
  {
    level: "B1", category: "Sentences", topic: "so / such … that",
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
    questions: [
      ["The soup was ___ hot that I couldn't eat it.", "so", "such", "such a"],
      ["It was ___ difficult exam that nobody finished it.", "such a", "so", "such"],
      ["She speaks ___ quickly that I can't understand her.", "so", "such", "such a"],
      ["We had ___ terrible weather that we stayed inside all week.", "such", "such a", "so"],
      ["They were ___ good friends that they never argued.", "such", "so", "such a"]
    ]
  },
  {
    level: "B1", category: "Sentences", topic: "Verbs that change meaning (stop, remember, forget, try)",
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
    questions: [
      ["I'll never forget ___ the sea for the first time when I was six.", "seeing", "to see", "see"],
      ["On the way home, we stopped ___ some bread at the bakery.", "to buy", "buying", "buy"],
      ["Please remember ___ the lights off before you go to bed.", "to turn", "turning", "turn"],
      ["The children stopped ___ when the teacher walked in.", "talking", "to talk", "talk"],
      ["She tried very hard ___ the exam, but she failed by two marks.", "to pass", "passing", "pass"]
    ]
  },
  {
    level: "B1", category: "Sentences", topic: "too / enough + to-infinitive",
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
    questions: [
      ["The box was ___ for me to carry.", "too heavy", "heavy enough", "enough heavy"],
      ["She's only twelve, so she isn't ___ to watch that film.", "old enough", "enough old", "old too"],
      ["There weren't ___ for everyone, so some people stood.", "enough chairs", "chairs enough", "too chairs"],
      ["It's ___ to go swimming today – the water is freezing.", "too cold", "cold enough", "enough cold"],
      ["Is the room ___ for twenty students?", "big enough", "enough big", "big too"]
    ]
  },
  {
    level: "B1", category: "Sentences", topic: "Indirect questions (Could you tell me where…?)",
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
    questions: [
      ["Could you tell me where ___?", "the bank is", "is the bank", "does the bank is"],
      ["Do you know what time ___?", "the film starts", "does the film start", "starts the film"],
      ["I'd like to know ___ breakfast is included in the price.", "if", "that", "what"],
      ["Can you tell me how much ___?", "this jacket costs", "does this jacket cost", "costs this jacket"],
      ["Do you know ___ yesterday?", "where she went", "where did she go", "where she did go"]
    ]
  },
  {
    level: "B2", category: "Tenses", topic: "Future continuous",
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
    questions: [
      ["At 10 a.m. tomorrow, I ___ my driving test, so wish me luck!", "will be taking", "will have taken", "took"],
      ["Don't phone me between 2 and 4 – I ___ my presentation then.", "will be giving", "will have given", "gave"],
      ["This time next week, we ___ on a beach in Thailand.", "will be lying", "will have lain", "lie"],
      ["___ past the post office on your way home? I need some stamps.", "Will you be going", "Will you have gone", "Did you go"],
      ["When you arrive at the airport, I ___ for you at the exit.", "will be waiting", "will have waited", "wait"]
    ]
  },
  {
    level: "B2", category: "Tenses", topic: "Future perfect",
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
    questions: [
      ["By the time you get home, I ___ dinner, so we can eat straight away.", "will have cooked", "will be cooking", "cook"],
      ["By 2030, scientists ___ a cure for this disease, I hope.", "will have found", "will be finding", "have found"],
      ["Hurry up! By the time we arrive, everyone ___.", "will have left", "has left", "will leave"],
      ["In two months' time, I ___ here for exactly ten years.", "will have worked", "will work", "am working"],
      ["Don't worry – I ___ the report by Friday.", "will have written", "will be written", "have written"]
    ]
  },
  {
    level: "B2", category: "Tenses", topic: "Narrative tenses together",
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
    questions: [
      ["While I ___ along the beach, I found a strange old bottle.", "was walking", "had walked", "walk"],
      ["We ___ for two hours when the bus finally arrived.", "had been waiting", "were waiting", "have been waiting"],
      ["When I got to the cinema, I discovered that I ___ my ticket at home.", "had left", "was leaving", "have left"],
      ["Suddenly, the door ___ open and a man ran in.", "flew", "had flown", "was flying"],
      ["Her clothes were wet because she ___ in the rain for ages.", "had been standing", "has been standing", "stands"]
    ]
  },
  {
    level: "B2", category: "Tenses", topic: "get used to",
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
    questions: [
      ["It took me months to get used to ___ in such a cold climate.", "living", "live", "lived"],
      ["Don't worry about the new software. You'll soon ___ used to it.", "get", "used", "getting"],
      ["I'm slowly ___ used to working at night.", "getting", "get", "got"],
      ["Have you ___ used to your new school yet?", "got", "get", "getting"],
      ["My grandparents tried for years but never ___ used to using smartphones.", "got", "getting", "gets"]
    ]
  },
  {
    level: "B2", category: "Prepositions", topic: "Phrasal verbs with prepositions (look forward to, put up with, come up with)",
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
    questions: [
      ["We are looking forward ___ from you soon.", "to hearing", "to hear", "hearing"],
      ["How do you put up ___ such noisy neighbours?", "with", "to", "for"],
      ["The team came up ___ a clever solution to the problem.", "with", "to", "for"],
      ["We've run ___ milk, so could you buy some on your way home?", "out of", "out with", "off"],
      ["I missed two weeks of school, so I need to catch ___ with my classmates.", "up", "on", "out"]
    ]
  },
  {
    level: "B2", category: "Prepositions", topic: "Prepositions in fixed expressions (in charge of, on behalf of, at risk of)",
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
    questions: [
      ["Who is ___ charge of organising the school trip?", "in", "on", "at"],
      ["She accepted the award ___ behalf of the whole team.", "on", "in", "by"],
      ["Children who don't get enough sleep are ___ risk of health problems.", "at", "in", "on"],
      ["Most students voted ___ favour of a longer lunch break.", "in", "on", "for"],
      ["___ addition to English, she speaks Japanese and Korean.", "In", "On", "By"]
    ]
  },
  {
    level: "B2", category: "Modals", topic: "Modal perfects (should have, could have, must have, might have, needn't have)",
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
    questions: [
      ["I failed the test. I ___ harder.", "should have studied", "must have studied", "needn't have studied"],
      ["She ___ the message – she replied to it an hour ago.", "must have read", "can't have read", "should have read"],
      ["He ___ the money – he was with me all evening.", "can't have taken", "must have taken", "should have taken"],
      ["We ___ so much food. Only half the guests came.", "needn't have cooked", "mustn't have cooked", "can't have cooked"],
      ["I'm not sure why she's late. She ___ missed the bus.", "might have", "must have", "should have"]
    ]
  },
  {
    level: "B2", category: "Conditionals", topic: "Third and mixed conditionals",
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
    questions: [
      ["If we ___ the map, we wouldn't have got lost.", "had taken", "took", "would take"],
      ["If I had gone to bed earlier last night, I ___ so tired now.", "wouldn't be", "wouldn't have been", "won't be"],
      ["She would have passed the exam if she ___ more revision.", "had done", "did", "would have done"],
      ["If I ___ the lottery last year, I would be living in a mansion now.", "had won", "won", "would win"],
      ["If you had told me about the problem yesterday, I ___ you then.", "could have helped", "could help", "can help"]
    ]
  },
  {
    level: "B2", category: "Conditionals", topic: "as long as / provided that / in case",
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
    questions: [
      ["I'll write down your number ___ I forget it.", "in case", "as long as", "provided"],
      ["You can stay out late ___ you call us to say where you are.", "as long as", "in case", "unless"],
      ["Bring some extra money ___ you need to take a taxi.", "in case", "provided that", "as long as"],
      ["The company will hire you ___ you pass the medical test.", "provided that", "in case", "unless"],
      ["Save your work regularly ___ the computer crashes.", "in case", "as long as", "provided"]
    ]
  },
  {
    level: "B2", category: "Passive", topic: "Advanced passive (It is said that… / He is believed to…)",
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
    questions: [
      ["It ___ that the old factory will be turned into flats.", "is said", "says", "is saying"],
      ["The singer is thought ___ in London at the moment.", "to be living", "be living", "that she lives"],
      ["The ship is believed ___ in a storm in 1850.", "to have sunk", "to sink", "that it sank"],
      ["___ is reported that thousands of people attended the festival.", "It", "There", "They"],
      ["Prices are expected ___ again next year.", "to rise", "rising", "that they rise"]
    ]
  },
  {
    level: "B2", category: "Passive", topic: "Causative (have / get something done)",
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
    questions: [
      ["I can't drive to work this week because I'm having my car ___.", "repaired", "repair", "repairing"],
      ["Where did you ___ your nails done? They look great!", "have", "make", "do"],
      ["We need to ___ the roof fixed before winter.", "get", "make", "let"],
      ["She had her bag ___ while she was on the train.", "stolen", "steal", "stole"],
      ["My dad ___ his suit cleaned every month.", "has", "is", "does"]
    ]
  },
  {
    level: "B2", category: "Sentences", topic: "wish / if only (past and would)",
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
    questions: [
      ["I wish I ___ to the concert last night. Everyone said it was amazing.", "had gone", "went", "would go"],
      ["I wish you ___ leaving your dirty socks on the floor! It drives me mad.", "would stop", "will stop", "had stopped"],
      ["If only he ___ to me! Then I wouldn't have made this mistake.", "had listened", "listened", "would listen"],
      ["She wishes she ___ that rude comment yesterday.", "hadn't made", "didn't make", "wouldn't make"],
      ["If only I ___ my passport! Now I can't get on the plane.", "hadn't lost", "didn't lose", "wouldn't lose"]
    ]
  },
  {
    level: "B2", category: "Sentences", topic: "Inversion basics (Never have I…)",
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
    questions: [
      ["Never ___ such a delicious meal.", "have I eaten", "I have eaten", "I ate"],
      ["Rarely ___ late for class.", "does she arrive", "she arrives", "she does arrive"],
      ["Seldom ___ such a talented young player.", "have we seen", "we have seen", "we saw"],
      ["Little ___ that the surprise party was for him.", "did he know", "he knew", "he did know"],
      ["Never before ___ so many people at the festival.", "had there been", "there had been", "there were"]
    ]
  },
  {
    level: "B2", category: "Sentences", topic: "Participle clauses (Having finished…, Written in 1990…)",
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
    questions: [
      ["___ the report, he sent it to his manager.", "Having written", "Written", "Being written"],
      ["___ in 1889, the tower attracts millions of visitors every year.", "Built", "Building", "Having built"],
      ["___ the street, she was almost hit by a cyclist.", "Crossing", "Crossed", "Having been crossed"],
      ["___ by the noise, the baby started to cry.", "Frightened", "Frightening", "Having frightened"],
      ["___ all his money, he had to borrow some from a friend.", "Having spent", "Spent", "Being spent"]
    ]
  },
  {
    level: "B2", category: "Sentences", topic: "Linking words (despite, in spite of, whereas, while, even though)",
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
    questions: [
      ["___ the heavy traffic, we arrived on time.", "Despite", "Even though", "Whereas"],
      ["___ she had studied hard, she didn't pass the exam.", "Even though", "Despite", "In spite of"],
      ["In spite ___ tired, she finished the race.", "of being", "being", "of she was"],
      ["Some people love city life, ___ others prefer the peace of the countryside.", "whereas", "despite", "in spite of"],
      ["He went to work ___ feeling ill.", "despite", "however", "even though"]
    ]
  },
  {
    level: "B2", category: "Sentences", topic: "Reporting verbs (suggest, deny, admit, warn)",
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
    questions: [
      ["Tom suggested ___ a taxi to the airport.", "taking", "to take", "us to take"],
      ["The student denied ___ in the exam.", "cheating", "to cheat", "that cheat"],
      ["My teacher warned me ___ late again.", "not to be", "not being", "to not being"],
      ["She finally admitted ___ my phone.", "taking", "to take", "take"],
      ["He refused ___ for the broken vase.", "to pay", "paying", "pay"]
    ]
  },
  {
    level: "B2", category: "Sentences", topic: "Emphasis with do / did (I did tell you)",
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
    questions: [
      ["'You didn't lock the door.' 'I ___ lock it! I'm sure.'", "did", "do", "was"],
      ["She ___ like her new job, even though she complains a lot.", "does", "do", "is"],
      ["I ___ hope you feel better soon.", "do", "am", "does"],
      ["He did ___ his homework – look, it's in his bag.", "finish", "finished", "finishing"],
      ["You ___ look nice in that dress!", "do", "are", "does"]
    ]
  },
  {
    level: "C1", category: "Tenses", topic: "Future in the past (was going to, was about to, would)",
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
    questions: [
      ["I ___ email you yesterday, but I completely forgot.", "was going to", "am going to", "would"],
      ["We were just ___ give up when someone finally answered the phone.", "about to", "going", "would"],
      ["At the time, nobody realised that this small discovery ___ change the world.", "would", "will", "was about"],
      ["The meeting ___ take place on Friday, but it was postponed.", "was to", "is to", "will"],
      ["He promised he ___ be home by midnight, but he didn't arrive until two.", "would", "will", "was about to"]
    ]
  },
  {
    level: "C1", category: "Tenses", topic: "Continuous forms for politeness and tentativeness (I was wondering if…)",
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
    questions: [
      ["We ___ of moving the meeting to Thursday, if that suits everyone.", "were thinking", "are think", "was thinking"],
      ["Will you ___ the projector this afternoon, or can I borrow it?", "be using", "have used", "using"],
      ["I ___ you might be able to lend me your notes from yesterday's lecture.", "was hoping", "hoping", "am hope"],
      ["Excuse me, sir. ___ you be staying with us for more than one night?", "Will", "Are", "Do"],
      ["I was ___ whether you'd had a chance to look at my proposal.", "wondering", "wonder", "wondered"]
    ]
  },
  {
    level: "C1", category: "Prepositions", topic: "Prepositional phrases in formal English (in accordance with, with regard to, by virtue of)",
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
    questions: [
      ["The exam will be conducted in accordance ___ the official guidelines.", "with", "to", "of"],
      ["She was given the role by virtue ___ her extensive experience.", "of", "to", "for"],
      ["___ regard to your complaint, we have issued a full refund.", "With", "By", "On"],
      ["In the ___ of recent events, the concert has been cancelled.", "light", "side", "sight"],
      ["In the event ___ fire, do not use the lifts.", "of", "for", "in"]
    ]
  },
  {
    level: "C1", category: "Modals", topic: "Hedging and speculation (would appear to, is likely to, may well, is bound to)",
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
    questions: [
      ["He's trained every day for a year, so he's ___ to do well in the race.", "bound", "may well", "would appear"],
      ["The data would ___ to suggest a link between sleep and memory.", "appear", "likely", "bound"],
      ["It may ___ rain later, so take a coat.", "well", "likely", "bound"],
      ["The new policy is ___ to be popular with young voters; very few of them support it.", "unlikely", "bound", "well"],
      ["There ___ to be a problem with the server – nobody can log in.", "would appear", "may well", "is well"]
    ]
  },
  {
    level: "C1", category: "Passive", topic: "Passive with perfect infinitives (is thought to have been…)",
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
    questions: [
      ["The temple is thought ___ in the 12th century.", "to have been built", "to have built", "to be built"],
      ["The suspect is believed ___ the country last night.", "to have left", "to have been left", "to leave"],
      ["Several documents are reported ___ from the office over the weekend.", "to have been stolen", "to have stolen", "to be stealing"],
      ["The explorer is said ___ more than forty countries before he was thirty.", "to have visited", "to have been visited", "to visit"],
      ["The original manuscript was thought ___ in the fire, until it was found in 2015.", "to have been destroyed", "to have destroyed", "to be destroying"]
    ]
  },
  {
    level: "C1", category: "Sentences", topic: "Advanced inversion (Not only…, Hardly… when, No sooner… than, Under no circumstances…)",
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
    questions: [
      ["No sooner had the film started ___ the power went off.", "than", "when", "that"],
      ["Hardly had I closed my eyes ___ the alarm went off.", "when", "than", "that"],
      ["Under no circumstances ___ to leave the room during the test.", "are candidates allowed", "candidates are allowed", "candidates allowed"],
      ["Not only ___ late, but he also forgot his notes.", "was he", "he was", "he did"],
      ["Only when the results were published ___ how serious the problem was.", "did we realise", "we realised", "we did realise"]
    ]
  },
  {
    level: "C1", category: "Sentences", topic: "Cleft sentences (What I need is…, It was… that…)",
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
    questions: [
      ["___ I really want is a chance to explain.", "What", "That", "Which"],
      ["It was the noise from the street ___ kept me awake, not the heat.", "that", "what", "where"],
      ["What she did ___ phone the police immediately.", "was", "did", "were"],
      ["All I want ___ some peace and quiet.", "is", "are", "that"],
      ["It was the manager ___ made the final decision.", "who", "which", "what"]
    ]
  },
  {
    level: "C1", category: "Sentences", topic: "Subjunctive in formal suggestions (I suggest he be…)",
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
    questions: [
      ["The committee recommended that the plan ___ postponed.", "be", "is", "was"],
      ["I suggest that she ___ for the job as soon as possible.", "apply", "applies", "applied"],
      ["The examiner demanded that every candidate ___ their phone at the door.", "leave", "leaves", "left"],
      ["It was proposed that the meeting ___ held online.", "be", "been", "being"],
      ["My lawyer advised that I ___ anything until the contract had been checked.", "not sign", "don't sign", "not signing"]
    ]
  },
  {
    level: "C1", category: "Sentences", topic: "Ellipsis and substitution (so do I, I hope so, I'd like to)",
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
    questions: [
      ["'I haven't finished the project yet.' '___ have I.'", "Neither", "So", "Either"],
      ["'Is the library open on Sundays?' 'I think ___.'", "so", "it", "yes"],
      ["'Did you get the job?' 'I'm afraid ___. They chose someone with more experience.'", "not", "no", "don't"],
      ["'Can you come to the meeting?' 'I'd like ___, but I'm busy.'", "to", "it", "so"],
      ["My old laptop was slow, so I bought a new ___.", "one", "it", "ones"]
    ]
  },
  {
    level: "C1", category: "Sentences", topic: "Nominalisation (decide → the decision to…)",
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
    questions: [
      ["The ___ to close the factory was announced on Monday.", "decision", "decide", "deciding"],
      ["There has been a significant ___ in the number of online students.", "increase", "increasing", "increased"],
      ["The ___ of the project was mainly due to poor planning.", "failure", "fail", "failed"],
      ["Researchers stressed the ___ of regular exercise.", "importance", "important", "importantly"],
      ["Their ___ to cooperate delayed the investigation.", "refusal", "refuse", "refused"]
    ]
  },
  {
    level: "C1", category: "Sentences", topic: "Complex linking (notwithstanding, insofar as, given that)",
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
    questions: [
      ["___ the lack of funding, the project was completed on schedule.", "Notwithstanding", "Given that", "Insofar as"],
      ["___ he had only lived there a month, his knowledge of the city was impressive.", "Given that", "Notwithstanding", "Insofar as"],
      ["The theory is correct ___ it applies to small particles, but not to larger objects.", "insofar as", "given that", "notwithstanding"],
      ["The results, ___ their limitations, provide useful insights.", "notwithstanding", "given that", "insofar as"],
      ["___ the limited time available, we decided to focus on the most urgent issues.", "Given", "Notwithstanding", "Insofar as"]
    ]
  },
  {
    level: "C1", category: "Sentences", topic: "whatever / whoever / however",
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
    questions: [
      ["___ hard she works, her boss is never satisfied.", "However", "Whatever", "Whenever"],
      ["___ wins the election will face serious economic problems.", "Whoever", "Whatever", "However"],
      ["You can sit ___ you like – there are plenty of empty seats.", "wherever", "whatever", "whoever"],
      ["___ happens, don't open the door.", "Whatever", "However", "Whoever"],
      ["Call me ___ you need help, day or night.", "whenever", "whatever", "however"]
    ]
  },
  {
    level: "C2", category: "Tenses", topic: "Subtle tense choices for distance and attitude (I was hoping…, I'd have thought…)",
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
    questions: [
      ["I'd have ___ that someone with your experience would find this task easy.", "thought", "think", "thinking"],
      ["We had ___ to open the new branch in May, but the plans fell through.", "hoped", "hope", "hoping"],
      ["I was ___ you might be able to give me some advice.", "hoping", "hope", "hoped"],
      ["I'd rather you ___ tell anyone about this yet.", "didn't", "don't", "won't"],
      ["'Shall I book the restaurant for eight?' 'Actually, I ___ we might eat a bit earlier.'", "was thinking", "am think", "had think"]
    ]
  },
  {
    level: "C2", category: "Tenses", topic: "would for past habits vs used to",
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
    questions: [
      ["There ___ be a bakery on the corner, but it closed years ago.", "used to", "would", "was used to"],
      ["When we were children, my father ___ read us a story every night before bed.", "would", "was used to", "is used to"],
      ["She ___ know everyone in the village, but now most of her friends have moved away.", "used to", "would", "was used to"],
      ["Every Sunday, my grandmother ___ cook a huge lunch for the whole family.", "would", "was using to", "is used to"],
      ["I ___ to like coffee, but now I drink it every day.", "didn't use", "wouldn't", "wasn't using"]
    ]
  },
  {
    level: "C2", category: "Prepositions", topic: "Rare dependent prepositions and collocations (oblivious to, adhere to, in lieu of)",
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
    questions: [
      ["All employees must adhere ___ the company's safety code.", "to", "with", "on"],
      ["Noise and constant interruptions are hardly conducive ___ effective study.", "to", "for", "with"],
      ["The official figures are at odds ___ what local residents have reported.", "with", "to", "against"],
      ["Staff may take extra days off in lieu ___ overtime pay.", "of", "for", "to"],
      ["She remained completely oblivious ___ the chaos around her.", "to", "with", "at"]
    ]
  },
  {
    level: "C2", category: "Modals", topic: "Nuanced modality (might have been expected to, should it be necessary, needn't have vs didn't need to)",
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
    questions: [
      ["I ___ my umbrella after all – it didn't rain, and I carried it around all day.", "needn't have taken", "didn't need taking", "mustn't have taken"],
      ["The taxi was waiting outside the station, so we ___ walk home in the rain.", "didn't need to", "needn't have", "mustn't"],
      ["___ you require any further information, please do not hesitate to contact us.", "Should", "Would", "Could"],
      ["Given his experience, he ___ to handle the situation far better than he did.", "might have been expected", "might be expected", "must have expected"],
      ["She ___ worried about the interview – she was offered the job immediately.", "needn't have been", "needn't be", "mustn't have been"]
    ]
  },
  {
    level: "C2", category: "Conditionals", topic: "Inverted conditionals (Had I known…, Should you need…, Were it not for…)",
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
    questions: [
      ["___ I known the road was closed, I would have taken a different route.", "Had", "Should", "Were"],
      ["___ you have any questions, please ask a member of staff.", "Should", "Had", "Were"],
      ["___ it not for the rain, we would be having the barbecue outside.", "Were", "Had", "Should"],
      ["Had the doctors not acted so quickly, the patient ___.", "would have died", "would die", "will die"],
      ["___ the government to raise taxes, there would be widespread protests.", "Were", "Should", "Had"]
    ]
  },
  {
    level: "C2", category: "Conditionals", topic: "were to / if it hadn't been for",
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
    questions: [
      ["If it ___ for the lifeguard, the boy would have drowned.", "hadn't been", "weren't", "wouldn't be"],
      ["If the company ___ to close, hundreds of jobs would be lost.", "were", "would", "is"],
      ["If it ___ not for my glasses, I wouldn't be able to read this sign right now.", "were", "had", "would"],
      ["If you were ___ the president, what would you say to her?", "to meet", "meet", "met"],
      ["If it hadn't been ___ his quick thinking, the fire would have spread.", "for", "of", "by"]
    ]
  },
  {
    level: "C2", category: "Conditionals", topic: "but for",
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
    questions: [
      ["But ___ the storm, the ship would have arrived on time.", "for", "of", "with"],
      ["But for your advice last week, I ___ the wrong decision.", "would have made", "would make", "had made"],
      ["But for ___, the project would never have been completed.", "the volunteers' hard work", "the volunteers worked hard", "the volunteers had worked hard"],
      ["But for the noise from the motorway, this ___ a perfect place to live.", "would be", "will be", "is"],
      ["___ the support of my family, I couldn't have finished my degree.", "But for", "Except", "Without of"]
    ]
  },
  {
    level: "C2", category: "Sentences", topic: "Fronting for emphasis (Strange as it may seem…, Much as I like…)",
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
    questions: [
      ["___ as it may sound, the plan actually worked.", "Strange", "Strangely", "How strange"],
      ["Much ___ I admire her work, I think this novel is disappointing.", "as", "that", "so"],
      ["Try as he ___, he couldn't persuade them to change their minds.", "might", "can", "will"],
      ["Tired ___ she was, she continued working until midnight.", "as", "so", "such"],
      ["Hard as ___, they couldn't finish the job on time.", "they tried", "did they try", "tried they"]
    ]
  },
  {
    level: "C2", category: "Sentences", topic: "Absolute constructions (The work done, we left.)",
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
    questions: [
      ["The decision ___, there was no point in arguing any further.", "made", "making", "was made"],
      ["Weather ___, we'll have the ceremony in the garden.", "permitting", "permitted", "permits"],
      ["All things ___, the project was a success.", "considered", "considering", "consider"],
      ["Her voice ___ with emotion, she thanked the audience.", "trembling", "trembled", "trembles"],
      ["There ___ no further questions, the chairman closed the meeting.", "being", "was", "been"]
    ]
  },
  {
    level: "C2", category: "Sentences", topic: "the more… the more",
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
    questions: [
      ["The harder you work, ___ you'll be.", "the more successful", "more successful", "the most successful"],
      ["The ___ I hear about the plan, the less I like it.", "more", "most", "much"],
      ["The more people there are, ___ it is to hear the speaker.", "the harder", "harder", "the hardest"],
      ["The ___ the better – we need an answer by Friday.", "sooner", "soon", "soonest"],
      ["The less you spend now, ___ money you'll have for your holiday.", "the more", "the most", "more"]
    ]
  },
  {
    level: "C2", category: "Sentences", topic: "it's high time / it's about time + past",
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
    questions: [
      ["It's high time the government ___ action on air pollution.", "took", "takes", "has taken"],
      ["It's about time you ___ your room – it's a mess!", "tidied", "tidy", "will tidy"],
      ["It's time ___ the meeting; everyone is here.", "to start", "for start", "started"],
      ["It's high time we ___ thinking seriously about our future.", "started", "start", "are starting"],
      ["Isn't it about time you ___ to drive?", "learnt", "learn", "have learnt"]
    ]
  },
  {
    level: "C2", category: "Sentences", topic: "Mandative subjunctive (It is essential that she attend…)",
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
    questions: [
      ["It is essential that every candidate ___ photo identification.", "bring", "brought", "bringing"],
      ["It is vital that the patient ___ disturbed.", "not be", "not being", "won't be"],
      ["It is imperative that the report ___ submitted by noon.", "be", "been", "being"],
      ["The doctor said it was crucial that he ___ smoking immediately.", "stop", "stopping", "to stop"],
      ["It is vital that everyone ___ the safety instructions carefully.", "read", "reading", "to read"]
    ]
  },
  {
    level: "C2", category: "Sentences", topic: "Complex noun phrases",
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
    questions: [
      ["The number of people ___ in cities is expected to double.", "living", "lived", "live"],
      ["A ten-___ walk took us to the beach.", "minute", "minutes", "minute's"],
      ["The results of the study ___ last year have been questioned.", "published", "publishing", "were published"],
      ["The government's failure ___ the problem has angered voters.", "to address", "of address", "addressing"],
      ["The quality of the materials used in these buildings ___ very poor.", "was", "were", "have been"]
    ]
  },
  {
    level: "C2", category: "Sentences", topic: "Discourse markers for argument (admittedly, by the same token, be that as it may)",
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
    questions: [
      ["___, the new system has a few problems, but overall it is a big improvement.", "Admittedly", "Conversely", "By the same token"],
      ["Parents expect teachers to respect their children. ___, teachers expect parents to support the school's rules.", "By the same token", "Admittedly", "Be that as it may"],
      ["The weather forecast is terrible. ___, the match will go ahead as planned.", "Be that as it may", "By the same token", "Conversely"],
      ["In warm climates, the plant grows quickly. ___, in colder regions it may take years to mature.", "Conversely", "Admittedly", "By the same token"],
      ["The factory closed last year. ___, hundreds of local people lost their jobs.", "Consequently", "Conversely", "Admittedly"]
    ]
  }
];
