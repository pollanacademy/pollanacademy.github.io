/* Pixel-art UI icons for the farm game (16x16 grid, crisp edges).
   Each icon is an ASCII grid: one character per pixel, '.' = empty.
   At load time every grid becomes an SVG string made of merged rectangles,
   one <path> per colour. Colours sit in an inline style so page CSS
   (fill:none / stroke:currentColor on button svgs) cannot repaint them.
   Use: element.innerHTML = PX_ICON.coin */
(function () {
  'use strict';

  var PAL = {
    k: '#3B2A1A', // outline (warm dark brown)
    w: '#FFFFFF', // white glint
    c: '#FFF8EC', // cream
    e: '#F3DDB0', // parchment
    y: '#FFC531', // gold
    Y: '#FFE58A', // light gold
    o: '#D98E04', // dark gold
    O: '#FF8A3D', // orange
    r: '#E2483D', // red
    R: '#A8322A', // dark red
    g: '#3FA34D', // green
    G: '#1A7D3D', // dark green
    l: '#8EDB6A', // light green
    b: '#4FA3FF', // blue
    B: '#1F6FB2', // dark blue
    L: '#A9DBFF', // light blue
    n: '#8B5A3C', // brown
    N: '#5E3A22', // dark brown
    t: '#C98B5B', // tan
    z: '#D7DDE3', // light grey
    s: '#9AA3AD', // grey
    S: '#6B7480', // dark grey
    p: '#FF9EBB', // pink
    P: '#E0708F', // dark pink
    v: '#9B6BD6', // purple
    V: '#6A3FA8', // dark purple
    q: '#C9A8F2'  // light purple
  };

  var _ = '................';

  var GRID = {
    gear: [
      '......kkkk......',
      '..kk..kzzk..kk..',
      '.kzzkkkzzkkkzsk.',
      '.kwzzzzzzzzzzsk.',
      '..kzzzzzzzzzsk..',
      'kkkzzzkkkkzzzkkk',
      'kzzzzk....kzzssk',
      'kzzzzk....kzzssk',
      'kzzzzk....kzzssk',
      'kzzzzk....kzzssk',
      'kkkzzzkkkkzzskkk',
      '..kzzzzzzzzssk..',
      '.kzzzzzzzsssssk.',
      '.kzzkkkzskkkssk.',
      '..kk..kssk..kk..',
      '......kkkk......'
    ],
    close: [
      _, _,
      '..kk........kk..',
      '.krrk......krrk.',
      '.krrrk....krrrk.',
      '..krrrk..krrrk..',
      '...krrrkkrrrk...',
      '....krrrrrrk....',
      '....kRRRRRRk....',
      '...kRRRkkRRRk...',
      '..kRRRk..kRRRk..',
      '.kRRRk....kRRRk.',
      '.kRRk......kRRk.',
      '..kk........kk..',
      _, _
    ],
    mic: [
      '......kkkk......',
      '.....kwzzzk.....',
      '.....kwzzsk.....',
      '.....kzzzsk.....',
      '..kk.kzzzsk.kk..',
      '.kzk.kzzzsk.kzk.',
      '.kzk.kzzssk.kzk.',
      '.kzk..kkkk..kzk.',
      '.kzzk......kzzk.',
      '..kzzkkkkkkzzk..',
      '...kkzzzzzzkk...',
      '.....kkzzkk.....',
      '......kzzk......',
      '....kkkzzkkk....',
      '...kzzzzzzzzk...',
      '...kkkkkkkkkk...'
    ],
    speak: [
      _,
      '......kk...k....',
      '.....kbk...kk...',
      '....kLbk....kk..',
      'kkkkLbbk.k...kk.',
      'kBBbbbbk.kk..kk.',
      'kBBbbbbk..kk.kk.',
      'kBBbbbbk..kk.kk.',
      'kBBbbbbk..kk.kk.',
      'kBBbbbbk..kk.kk.',
      'kBBbbbbk.kk..kk.',
      'kkkkbbbk.k...kk.',
      '....kbbk....kk..',
      '.....kbk...kk...',
      '......kk...k....',
      _
    ],
    coin: [
      '.....kkkkkk.....',
      '...kkyyyyyykk...',
      '..kyywwyyyyyyk..',
      '.kywwyyyyyyyyok.',
      '.kywyyyYoyyyyok.',
      'kyyyyyyYoyyyyyok',
      'kyyyyyyYoyyyyyok',
      'kyyyyyyYoyyyyyok',
      'kyyyyyyYoyyyyyok',
      'kyyyyyyYoyyyyyok',
      'kyyyyyyYoyyyyyok',
      '.kyyyyyYoyyyyok.',
      '.kyyyyyyyyyyook.',
      '..kyyyyyyyyook..',
      '...kkooooookk...',
      '.....kkkkkk.....'
    ],
    // word book: open book, cream pages on a green cover
    book: [
      _, _,
      '.kkkkkk..kkkkkk.',
      'kcccccckkcccccck',
      'kcttttckkcttttck',
      'kcccccckkcccccck',
      'kcttttckkctttcck',
      'kcccccckkcccccck',
      'kctttcckkcttttck',
      'kcccccckkcccccck',
      'kcccccckkcccccck',
      'kgkkkkkkkkkkkkgk',
      'kggggggkkggggggk',
      '.kkkkkkkkkkkkkk.',
      _, _
    ],
    // words count: closed blue book with a label
    bookC: [
      _,
      '..kkkkkkkkkkkk..',
      '..kBLbbbbbbbbk..',
      '..kBLbbbbbbbbk..',
      '..kBbccccccbbk..',
      '..kBbcttttcbbk..',
      '..kBbccccccbbk..',
      '..kBbbbbbbbbbk..',
      '..kBbbbbbbbbbk..',
      '..kBbbbbbbbbbk..',
      '..kBbbbbbbbbbk..',
      '..kBkkkkkkkkkk..',
      '..kBccccccccck..',
      '..kBbbbbbbbbbk..',
      '..kkkkkkkkkkkk..',
      _
    ],
    flame: [
      '......k.........',
      '.....kOk........',
      '.....kOOk.......',
      '....kOOOk...k...',
      '....kOOOOk.kOk..',
      '...kOOOOOOkkOk..',
      '..kOOOOyOOOOOOk.',
      '..kOOOyyOOOOOOk.',
      '.kOOOyyYyOOOOOOk',
      '.kOOyyYYyyOOOOOk',
      '.kOOyYYYYyyOOOrk',
      '.kOOyYYYYYyOOrrk',
      '.kOOyyYYYyyOOrrk',
      '..kOOyyyyyOOrrk.',
      '...kkOOOOOOrkk..',
      '.....kkkkkkk....'
    ],
    trophy: [
      _,
      '..kkkkkkkkkkkk..',
      '..kYwyyyyyyyok..',
      'kkkYyyyyyyyyokkk',
      'k.kYyyyyyyyyok.k',
      'k.kYyyyyyyyyok.k',
      '.kkYyyyyyyyyokk.',
      '...kyyyyyyyok...',
      '....kyyyyyok....',
      '.....kkyokk.....',
      '......kyok......',
      '......kyok......',
      '....kkkkkkkk....',
      '....knnnnnnk....',
      '...knnnnnnnNk...',
      '...kkkkkkkkkk...'
    ],
    bag: [
      _,
      '......kkkk......',
      '.....k....k.....',
      '...kkkkkkkkkk...',
      '..knttttttttnk..',
      '..knttttttttnk..',
      '..knnnnyynnnnk..',
      '..kNkkkyykkkNk..',
      '..knnnnnnnnnnk..',
      '..knkkkkkkkknk..',
      '..knkttttttknk..',
      '..knkttttttknk..',
      '..knkkkkkkkknk..',
      '..kNnnnnnnnnNk..',
      '...kkkkkkkkkk...',
      _
    ],
    menu: [
      _,
      '.kkkkkkkkkkkkkk.',
      'ktttttttttttttnk',
      'knnnnnnnnnnnnnnk',
      '.kkkkkkkkkkkkkk.',
      _,
      '.kkkkkkkkkkkkkk.',
      'ktttttttttttttnk',
      'knnnnnnnnnnnnnnk',
      '.kkkkkkkkkkkkkk.',
      _,
      '.kkkkkkkkkkkkkk.',
      'ktttttttttttttnk',
      'knnnnnnnnnnnnnnk',
      '.kkkkkkkkkkkkkk.',
      _
    ],
    map: [
      _,
      'kkkkkk.....kkkkk',
      'kccccckkkkkcccck',
      'kcllcctttttrcrck',
      'kclllctttttcrcck',
      'kccllctttttrcrck',
      'kccccctttttcccck',
      'kccccctttttrccck',
      'kccccctttttcccck',
      'kccccctttrtcccck',
      'kccccctrtttcllck',
      'kccccrtttttclllk',
      'kcrccctttttcccck',
      'kkkkkktttttkkkkk',
      '.....kkkkkkk....',
      _
    ],
    expand: [
      'kkkkkkk..kkkkkkk',
      'klllllk..klllllk',
      'kgggggk..kgggggk',
      'kggkkkk..kkkkggk',
      'kggk........kggk',
      'kggk........kggk',
      'kkkk........kkkk',
      _, _,
      'kkkk........kkkk',
      'kggk........kggk',
      'kggk........kggk',
      'kggkkkk..kkkkggk',
      'kgggggk..kgggggk',
      'kGGGGGk..kGGGGGk',
      'kkkkkkk..kkkkkkk'
    ],
    shrink: [
      '...kkkk..kkkk...',
      '...kggk..kggk...',
      '...kggk..kggk...',
      'kkkkggk..kggkkkk',
      'klllllk..klllllk',
      'kGGGGGk..kGGGGGk',
      'kkkkkkk..kkkkkkk',
      _, _,
      'kkkkkkk..kkkkkkk',
      'klllllk..klllllk',
      'kGGGGGk..kGGGGGk',
      'kkkkggk..kggkkkk',
      '...kggk..kggk...',
      '...kggk..kggk...',
      '...kkkk..kkkk...'
    ],
    sun: [
      '.......oo.......',
      '.o.....oo.....o.',
      '..o..........o..',
      '.....kkkkkk.....',
      '....kYYyyyyk....',
      '...kYwYyyyyyk...',
      '...kYYyyyyyyk...',
      'oo.kyyyyyyyyk.oo',
      'oo.kyyyyyyyok.oo',
      '...kyyyyyyyok...',
      '...kyyyyyyook...',
      '....kyyyoook....',
      '.....kkkkkk.....',
      '..o..........o..',
      '.o.....oo.....o.',
      '.......oo.......'
    ],
    moon: [
      _,
      '.....kkkk...y...',
      '...kkYYk...yYy..',
      '..kYYYk.....y...',
      '.kYwYk..........',
      '.kYYk...........',
      'kYYYk.......y...',
      'kYYYk...........',
      'kYYYk...........',
      'kYYYYk.......kk.',
      '.kYYYYkk...kkYk.',
      '.kyYYYYYkkkYYyk.',
      '..kyyYYYYYYYyk..',
      '...kkyyyyyyykk..',
      '.....kkkkkkk....',
      _
    ],
    // grammar book: purple book with a gold "A"
    grammar: [
      _,
      '..kkkkkkkkkkkk..',
      '..kVqvvvvvvvvk..',
      '..kVqvvvyvvvvk..',
      '..kVqvvyvyvvvk..',
      '..kVvvyvvvyvvk..',
      '..kVvvyyyyyvvk..',
      '..kVvvyvvvyvvk..',
      '..kVvvyvvvyvvk..',
      '..kVvvvvvvvvvk..',
      '..kVvvvvvvvvvk..',
      '..kVkkkkkkkkkk..',
      '..kVccccccccck..',
      '..kVvvvvvvvvvk..',
      '..kkkkkkkkkkkk..',
      _
    ],
    clock: [
      '.....kkkkkk.....',
      '...kkyyyyyykk...',
      '..kyyccccccyyk..',
      '.kycccckcccccyk.',
      '.kycccckcccccyk.',
      'kyccccckccccccyk',
      'kyccccckccccccyk',
      'kyccccckccccccyk',
      'kyccccckkkkkccyk',
      'kyccccccccccccyk',
      'kyccccccccccccyk',
      '.kyccccccccccyk.',
      '.kyccccccccccyk.',
      '..kyyccccccyyk..',
      '...kkyyyyyykk...',
      '.....kkkkkk.....'
    ],
    sprout: [
      _,
      '.........kkkk...',
      '........kllllk..',
      '..kkk..klllgggk.',
      '.kllgk.kllgggk..',
      '.klgggkkgggGk...',
      '..kkgggGGkk.....',
      '....kkkGGk......',
      '......kGGk......',
      '......kGGk......',
      '......kGGk......',
      '..kkkkkGGkkkkk..',
      '.knnnnnnnnnnnnk.',
      '.kNnnnnnnnnnnNk.',
      '..kkkkkkkkkkkk..',
      _
    ],
    // report card: clipboard with a bar chart
    report: [
      '.....kkkkkk.....',
      '..kkkkzzzzkkkk..',
      '.knnkkkkkkkknnk.',
      '.knccccccccccnk.',
      '.knccccccccccnk.',
      '.kncccccccbbcnk.',
      '.kncccccccbbcnk.',
      '.knccccOOcbbcnk.',
      '.knccccOOcbbcnk.',
      '.kncggcOOcbbcnk.',
      '.kncggcOOcbbcnk.',
      '.kncggcOOcbbcnk.',
      '.knckkkkkkkkcnk.',
      '.knccccccccccnk.',
      '.knnnnnnnnnnnnk.',
      '..kkkkkkkkkkkk..'
    ],
    // watering can (Review button)
    can: [
      _,
      '...kkkkk........',
      '..k.....k....kkk',
      '..k.....k...kbbk',
      '.kkkkkkkkkk.kbk.',
      '.kLbbbbbbbk.kbk.',
      '.kLbbbbbbbkkbk..',
      '.kLbbbbbbbbbk...',
      '.kLbbbbbbbbk....',
      '.kLbbbbbbbk.....',
      '.kLbbbbbbbk.....',
      '.kbbbbbbbBk.....',
      '.kBBBBBBBBk.....',
      '..kkkkkkkk......',
      _, _
    ],
    // level star (a number is drawn on top of it)
    star: [
      '.......kk.......',
      '......kYyk......',
      '......kYyk......',
      '.....kYyyyk.....',
      'kkkkkYYyyyykkkkk',
      'kYYYYYyyyyyyyyok',
      '.kYyyyyyyyyyyok.',
      '..kyyyyyyyyyyk..',
      '...kyyyyyyyyk...',
      '...kyyyyyyyok...',
      '..kyyyyyyyyyok..',
      '..kyyyokkoyyok..',
      '.kyyyok..kyyyok.',
      '.kyokk....kkyok.',
      '.kkk........kkk.',
      _
    ],
    mail: [
      _, _,
      'kkkkkkkkkkkkkkkk',
      'kkwwwwwwwwwwwwkk',
      'kzkwwwwwwwwwwkzk',
      'kwzkwwwwwwwwkzwk',
      'kwwzkwwwwwwkzwwk',
      'kwwwzkwwwwkzwwwk',
      'kwwwwzkrrkzwwwwk',
      'kwwwwwzkkzwwwwwk',
      'kwwwwwwzzwwwwwwk',
      'kwwwwwwwwwwwwwwk',
      'kzzzzzzzzzzzzzzk',
      'kkkkkkkkkkkkkkkk',
      _, _
    ],
    // quest: parchment notice with a red "!"
    quest: [
      '.kkkkkkkkkkkkkk.',
      'kttttttttttttttk',
      'knnnnnnnnnnnnnnk',
      '.kkkkkkkkkkkkkk.',
      '..keeeeeeeeeek..',
      '..keeeerreeeek..',
      '..keeeerreeeek..',
      '..keeeerreeeek..',
      '..keeeerreeeek..',
      '..keeeeeeeeeek..',
      '..keeeerreeeek..',
      '..keeeeeeeeeek..',
      '.kkkkkkkkkkkkkk.',
      'kttttttttttttttk',
      'knnnnnnnnnnnnnnk',
      '.kkkkkkkkkkkkkk.'
    ],
    // pet paw print
    paw: [
      _,
      '....kk....kk....',
      '...ktnk..ktnk...',
      '...knnk..knnk...',
      '....kk....kk....',
      '.kk..........kk.',
      'ktnk........ktnk',
      'knnk..kkkk..knnk',
      '.kk..ktnnnk..kk.',
      '....ktnnnnnk....',
      '...ktnnnnnnnk...',
      '...knnnnnnnnk...',
      '...knnnnnnnNk...',
      '....knnnnnNk....',
      '.....kkkkkk.....',
      _
    ],
    fish: [
      _, _, _,
      '...kkkkkk.......',
      '.kkLLLLLLkk...kk',
      'kbbbbbbbbbbk.kbk',
      'kbwkbbbbbbbbkbbk',
      'kbbbbbbbbbbbbbbk',
      'kbbbbbbbbbbbkbbk',
      'kBBbbbbbbbbk.kBk',
      '.kkBBBBBBkk...kk',
      '...kkkkkk.......',
      _, _, _, _
    ],
    camera: [
      _, _,
      '.....kkkk.......',
      '.kkkkzzzzkkkkkk.',
      'kzzzzzzzzzzzrrzk',
      'kssssskkkksssssk',
      'kssssk' + 'LBBB' + 'kssssk',
      'ksssk' + 'LwBBBB' + 'ksssk',
      'ksssk' + 'BBBBBB' + 'ksssk',
      'ksssk' + 'BBBBLB' + 'ksssk',
      'kssssk' + 'BBBB' + 'kssssk',
      'kssssskkkksssssk',
      'kSSSSSSSSSSSSSSk',
      'kkkkkkkkkkkkkkkk',
      _, _
    ],
    school: [
      '.......kk.......',
      '......krrk......',
      '.....krrrrk.....',
      '....krrccrrk....',
      '...krrrccrrrk...',
      '..krrrrrrrrrrk..',
      '.krrrrrrrrrrrrk.',
      'kkkkkkkkkkkkkkkk',
      '.kYYYYYYYYYYYYk.',
      '.kYLLYYYYYYLLYk.',
      '.kYLLYYYYYYLLYk.',
      '.kYYYYkkkkYYYYk.',
      '.kYYYYknnkYYYYk.',
      '.kYYYYknnkYYYYk.',
      'kggggggggggggggk',
      'kkkkkkkkkkkkkkkk'
    ],
    // library: a stack of books
    library: [
      _, _,
      '...kkkkkkkkkkk..',
      '...krryrrrryrk..',
      '...kRRyRRRRyRk..',
      '.kkkkkkkkkkkkk..',
      '.kgcgggggggcgk..',
      '.kgcgggggggcgk..',
      '.kGcGGGGGGGcGk..',
      '.kkkkkkkkkkkkkk.',
      '..kbbybbbbbbybk.',
      '..kbbybbbbbbybk.',
      '..kBByBBBBBByBk.',
      '..kkkkkkkkkkkkk.',
      _, _
    ],
    shirt: [
      _,
      '...kkkk..kkkk...',
      '..kbbbbkkbbbbk..',
      '.kLbbbbbbbbbbbk.',
      'kLLbbbbbbbbbbbbk',
      'kLbbbbbbbbbbbbBk',
      'kkkkbbbbbbbbkkkk',
      '...kLbbbbbbbk...',
      '...kLbbbbbbbk...',
      '...kbbbbbbbbk...',
      '...kbbbbbbbbk...',
      '...kbbbbbbbbk...',
      '...kbbbbbbbBk...',
      '...kBBBBBBBBk...',
      '...kkkkkkkkkk...',
      _
    ],
    basket: [
      _,
      '.....kkkkkk.....',
      '....kk....kk....',
      '...kk......kk...',
      '...k........k...',
      '...k........k...',
      '.kkkkkkkkkkkkkk.',
      '.kttttttttttttk.',
      '.kkkkkkkkkkkkkk.',
      '..kntnntnntnnk..',
      '..ktnntnntnntk..',
      '..kntnntnntnnk..',
      '...kNNNNNNNNk...',
      '....kkkkkkkk....',
      _, _
    ],
    bell: [
      _,
      '.......kk.......',
      '......kYyk......',
      '.....kYyyyk.....',
      '....kYyyyyok....',
      '....kYyyyyok....',
      '...kYyyyyyyok...',
      '...kYyyyyyyok...',
      '...kYyyyyyyok...',
      '..kYyyyyyyyyok..',
      '.kYyyyyyyyyyyok.',
      'kyyyyyyyyyyyyook',
      'kkkkkkkkkkkkkkkk',
      '......kook......',
      '.......kk.......',
      _
    ],
    lock: [
      _,
      '.....kkkkkk.....',
      '....kzzzzzzk....',
      '...kzzkkkkzzk...',
      '...kzk....kzk...',
      '...kzk....kzk...',
      '.kkkkkkkkkkkkkk.',
      '.kYyyyyyyyyyyok.',
      '.kYyyyykkyyyyok.',
      '.kYyyyykkyyyyok.',
      '.kYyyyykkyyyyok.',
      '.kYyyyyyyyyyyok.',
      '.kyyyyyyyyyyyok.',
      '.kooooooooooook.',
      '.kkkkkkkkkkkkkk.',
      _
    ],
    gift: [
      _,
      '....kk....kk....',
      '...kyyk..kyyk...',
      '...kyyykkyyyk...',
      '.kkkkkkkkkkkkkk.',
      '.kprrrryyrrrrrk.',
      '.krrrrryyrrrrrk.',
      '.kkkkkkkkkkkkkk.',
      '..krrrryyrrrrk..',
      '..krrrryyrrrrk..',
      '..krrrryyrrrrk..',
      '..krrrryyrrrrk..',
      '..kRRRRooRRRRk..',
      '..kkkkkkkkkkkk..',
      _, _
    ],
    // music: two beamed notes
    music: [
      _,
      '.....kkkkkkkkkk.',
      '.....kqvvvvvvvk.',
      '.....kvkkkkkkvk.',
      '.....kvk....kvk.',
      '.....kvk....kvk.',
      '.....kvk....kvk.',
      '.....kvk....kvk.',
      '.....kvk....kvk.',
      '.....kvk....kvk.',
      '..kkkkvk.kkkkvk.',
      '.kqvvvvk.kqvvvvk',
      '.kvvvvVk.kvvvvVk',
      '..kkkkk...kkkkk.',
      _, _
    ],
    check: [
      _, _,
      '............kkk.',
      '...........klggk',
      '..........klggk.',
      '.........klggk..',
      '..kk....klggk...',
      '.kllk..klggk....',
      '.kgggkklggk.....',
      '..kgggggggk.....',
      '...kGgggGk......',
      '....kGGGk.......',
      '.....kkk........',
      _, _, _
    ],
    /* the icons below stand in for emoji in texts, signs and labels */
    // party hat with confetti (celebrations)
    party: [
      '.......kk.......',
      '......kYyk......',
      '.b....kyok....r.',
      '.......kk.......',
      '......krrk..g...',
      '..r..kYrrrk.....',
      '.....kyyyyk...b.',
      '....kYyyyyok....',
      '.g..krrrrrRk....',
      '...kYrrrrrrRk.y.',
      '...kbbbbbbbbk...',
      '..kLbbbbbbbbBk..',
      '..kyyyyyyyyyok..',
      '.kYyyyyyyyyyyok.',
      '.kkkkkkkkkkkkkk.',
      _
    ],
    teddy: [
      _,
      '.kkk........kkk.',
      'kntnk......kntnk',
      'knnnkkkkkkkknnnk',
      '.kknnnnnnnnnnkk.',
      '..knnnnnnnnnnk..',
      '.knnnkknnkknnnk.',
      '.knnnkknnkknnnk.',
      '.knnnnnnnnnnnnk.',
      '.knnnnttttnnnnk.',
      '.knnnttkkttnnnk.',
      '..knnttttttnnk..',
      '..kNnnttttnnNk..',
      '...kNNnnnnNNk...',
      '....kkkkkkkk....',
      _
    ],
    bulb: [
      '.....kkkkkk.....',
      '....kYYyyyyk....',
      '...kYwwYyyyyk...',
      '...kYwYyyyyyk...',
      '...kYyyyyyyok...',
      '...kyyyyyyyok...',
      '...kyyyyyyook...',
      '....kyyyyyok....',
      '.....kyyyok.....',
      '.....kkkkkk.....',
      '.....kzzzsk.....',
      '.....kssssk.....',
      '.....kzzzsk.....',
      '......kSSk......',
      '.......kk.......',
      _
    ],
    // golden dragon head, facing right
    dragon: [
      '.kk.............',
      'kYok..kk........',
      '.kyok.kok.......',
      '..kyokkyok......',
      '...kyyyyyykkkk..',
      '..kYyyyyyyyyyykk',
      '.kYyykwkyyyyyyyk',
      '.kyyykkkyyyyykyk',
      '.kyyyyyyyyyyyyyk',
      '.kyyyyyyyykkkkk.',
      '.kyyyyyyykwkwk..',
      '.kyyyyyyyykkkkkk',
      '..kyyyyyyyyyyyok',
      '..kooyyyyyyyyok.',
      '...kkoooooookk..',
      '.....kkkkkkk....'
    ],
    // road works barrier
    barrier: [
      _,
      '..kk........kk..',
      '.kOOk......kOOk.',
      '.kyOk......kyOk.',
      '..kk........kk..',
      'kkkkkkkkkkkkkkkk',
      'kyyykkkyyykkkyyk',
      'kyykkkyyykkkyyyk',
      'kykkkyyykkkyyykk',
      'kkkkkkkkkkkkkkkk',
      '..kzk......kzk..',
      '..kzk......kzk..',
      '..kzk......kzk..',
      '.kzzsk....kzzsk.',
      '.kkkkk....kkkkk.',
      _
    ],
    bone: [
      _, _, _,
      '.kk..........kk.',
      'kwck........kcck',
      'kccckkkkkkkkcczk',
      '.kcccccccccccck.',
      '.kczzzzzzzzzzzk.',
      'kcczkkkkkkkkkzzk',
      'kczk........kzzk',
      '.kk..........kk.',
      _, _, _, _, _
    ],
    // cooking pot with soup
    pot: [
      '....s....s......',
      '.....s....s.....',
      '....s....s......',
      _,
      '..kkkkkkkkkkkk..',
      '.kOOgOOOOOtOOOk.',
      '.kOOOOOrOOOOgOk.',
      'kkkkkkkkkkkkkkkk',
      'kRkrrrrrrrrrrkRk',
      '.kkrwrrrrrrrrkk.',
      '..krwrrrrrrrrk..',
      '..krrrrrrrrrRk..',
      '..krrrrrrrrrRk..',
      '..kRRRRRRRRRRk..',
      '...kkkkkkkkkk...',
      _
    ],
    // price tag
    tag: [
      _,
      '.r..............',
      '..r..kkkkkkkkkk.',
      '...rkceeeeeeeetk',
      '...kreeeeeeeeetk',
      '..kcereeeeeeeetk',
      '.kceekkeeeeeeetk',
      '.keeekkeeeeeeetk',
      '..keeeeeeeeeeetk',
      '...keeeeeeeeeetk',
      '....kttttttttttk',
      '.....kkkkkkkkkk.',
      _, _, _, _
    ],
    // magic wand
    wand: [
      '...........k....',
      '..........kYk...',
      '........kkkYkkk.',
      '.......kYYYwYYYk',
      '........kkkykkk.',
      '.........kkyk...',
      '........kVkk....',
      '.......kVqk.....',
      '......kVqk......',
      '.....kVqk.......',
      '....kVqk........',
      '...kVqk.........',
      '..kVqk..........',
      '.kVVk...........',
      '.kkk............',
      _
    ],
    compass: [
      '.....kkkkkk.....',
      '...kkyyyyyykk...',
      '..kyyccccccyyk..',
      '.kyccccckkcccyk.',
      '.kycccckrrkccyk.',
      'kyccccckrrkcccyk',
      'kycccckrrrrkccyk',
      'kycccckrkkrkccyk',
      'kycccckzkkzkccyk',
      'kycccckzzzzkccyk',
      'kyccccckzzkcccyk',
      '.kycccckzzkccyk.',
      '.kyccccckkcccyk.',
      '..kyyccccccyyk..',
      '...kkyyyyyykk...',
      '.....kkkkkk.....'
    ],
    // map pin
    pin: [
      _,
      '.....kkkkkk.....',
      '....krrrrrrk....',
      '...krwrrrrrRk...',
      '...krrrkkrrRk...',
      '...krrkwwkrRk...',
      '...krrkwwkrRk...',
      '...krrrkkrrRk...',
      '...krrrrrrrRk...',
      '....krrrrrRk....',
      '.....krrrRk.....',
      '......krRk......',
      '......kRRk......',
      '.......kk.......',
      _, _
    ],
    flask: [
      _,
      '.....kkkkkk.....',
      '......kwsk......',
      '......kwsk......',
      '......kwsk......',
      '.....kwzzsk.....',
      '....kwzzzzsk....',
      '...kllllllllk...',
      '..klwllglllggk..',
      '..klllllllgggk..',
      '.klllgllllllggk.',
      '.kllllllllllggk.',
      '.kgggggggggggGk.',
      '..kkkkkkkkkkkk..',
      _, _
    ],
    // sneaker
    shoe: [
      _, _, _,
      '...kkkkk........',
      '..kbbbbbk.......',
      '..kbwbwbkk......',
      '..kbbwbwbbkk....',
      '..kbbbbbbbbbkkk.',
      '..kLbbbbbbbbbbbk',
      '.kLbbbbbbbbbbbbk',
      '.kbbbbbbbbbbbbBk',
      'kwwwwwwwwwwwwwwk',
      'kzzzzzzzzzzzzzsk',
      '.kkkkkkkkkkkkkk.',
      _, _
    ],
    shield: [
      _,
      '.kkkkkkkkkkkkkk.',
      '.kzzzzzzzzzzzsk.',
      '.kzbbbbyybbbbsk.',
      '.kzLbbbyybbbbsk.',
      '.kzbbbbyybbbbsk.',
      '.kzyyyyyyyyyysk.',
      '.kzbbbbyybbbBsk.',
      '.kzbbbbyybbbBsk.',
      '..kzbbbyybbBsk..',
      '..kzbbbyybbBsk..',
      '...kzbbyyBBsk...',
      '....kzbyyBsk....',
      '.....kzyysk.....',
      '......kssk......',
      '.......kk.......'
    ],
    rocket: [
      '.......kk.......',
      '......krrk......',
      '.....krrrRk.....',
      '.....kzzzsk.....',
      '.....kzkkzk.....',
      '.....kkLbkk.....',
      '.....kkbBkk.....',
      '.....kzkkzk.....',
      '....kkzzzskk....',
      '...krkzzzskrk...',
      '..krrkzzzskrRk..',
      '..krRkkkkkkrRk..',
      '..kkk.kOOk.kkk..',
      '......kyOk......',
      '.......kk.......',
      _
    ],
    crown: [
      _, _,
      '.kk....kk....kk.',
      'kYyk..kYyk..kYok',
      '.kk...kyok...kk.',
      '.kyk.kyyyyk.kyk.',
      '.kyykyyyyyykyyk.',
      '.kYyyyyyyyyyyyk.',
      '.kYyyyyyyyyyyok.',
      '.kyrryybbyyggok.',
      '.kyrryybbyyggok.',
      '.kooooooooooook.',
      '.kkkkkkkkkkkkkk.',
      _, _, _
    ],
    coffee: [
      '.....k..k.......',
      '....k..k........',
      '.....k..k.......',
      '....k..k........',
      _,
      '..kkkkkkkkkk....',
      '..kNNnnnnnnk....',
      '..kcccccccckkk..',
      '..kwcccccccck.k.',
      '..kwccccccczk.k.',
      '..kcccccccczkkk.',
      '...kcccccczk....',
      '...kcccccczk....',
      '.kkkkkkkkkkkkk..',
      '.kzzzzzzzzzzsk..',
      '..kkkkkkkkkkk...'
    ],
    drop: [
      _,
      '.......kk.......',
      '......kbbk......',
      '......kbbk......',
      '.....kLbbbk.....',
      '....kLbbbbbk....',
      '....kLbbbbbk....',
      '...kLbbbbbbbk...',
      '..kLbbbbbbbbbk..',
      '..kwLbbbbbbbbk..',
      '..kwLbbbbbbbBk..',
      '..kLbbbbbbbbBk..',
      '...kbbbbbbbBk...',
      '....kBBBBBBk....',
      '.....kkkkkk.....',
      _
    ],
    turtle: [
      _, _, _,
      '.....kkkkk......',
      '....kglglgk.....',
      '...kgGgggGgk.kk.',
      '..kgGlgggGlgkllk',
      '..kgGggggGggklkk',
      '.kgGGGGGGGGGkllk',
      '.kkkkkkkkkkkkllk',
      '..kllk...kllkkk.',
      '..kkkk...kkkk...',
      _, _, _, _
    ],
    // delivery truck
    truck: [
      _, _,
      'kkkkkkkkkk......',
      'kwcccccccckkkk..',
      'kcccccccckrLLLk.',
      'kcccccccckrLLLrk',
      'kcccccccckrrrrrk',
      'kcccccccckrrrrrk',
      'kzzzzzzzzkrrrrRk',
      'kkkkkkkkkkkkkkkk',
      '..kkkk....kkkk..',
      '.kSzzSk..kSzzSk.',
      '.kSzzSk..kSzzSk.',
      '..kkkk....kkkk..',
      _, _
    ],
    // two arrows going round (review again)
    repeat: [
      _,
      '..........k.....',
      '..........kk....',
      '..kkkkkkkkkgk...',
      '.kgggggggggggk..',
      '.kgkkkkkkkkgk...',
      '.kgk......kk....',
      '.kgk.......kgk..',
      '..kk.......kgk..',
      '....kk.....kgk..',
      '...kgkkkkkkkkgk.',
      '..kgggggggggggk.',
      '...kgkkkkkkkkk..',
      '....kk..........',
      '.....k..........',
      _
    ],
    house: [
      '.......kk...kk..',
      '......krrk..kNk.',
      '.....krrrrk.kNk.',
      '....krrrrrrkkNk.',
      '...krrrrrrrrkkk.',
      '..krrrrrrrrrrk..',
      '.kRRRRRRRRRRRRk.',
      '.kkkkkkkkkkkkkk.',
      '..kcccccccccck..',
      '..kckkkckkkkck..',
      '..kckLkcknnkck..',
      '..kckkkcknnkck..',
      '..kccccckntkck..',
      '..kccccckNnkck..',
      '..kkkkkkkkkkkk..',
      _
    ],
    cow: [
      _,
      '.kk..........kk.',
      '.kck........kck.',
      'kk.kkkkkkkkkk.kk',
      'kwkwwkkwwwwwwkwk',
      '.kkwwkkwwwwwwkk.',
      '..kwkkkwwwwkkk..',
      '..kwkwkwwwkwkk..',
      '..kwwwwwwwkkkk..',
      '..kwwwwwwwwwwk..',
      '.kppppppppppppk.',
      '.kppkppppppkppk.',
      '.kPppppppppppPk.',
      '..kkkkkkkkkkkk..',
      _, _
    ],
    sandwich: [
      _, _,
      '...kkkkkkkkkk...',
      '..keeeeeeeeeek..',
      '.keeeeeeeeeeeek.',
      '.knnnnnnnnnnnnk.',
      'kllglllgllglllgk',
      '.krrrrrrkrrrrrk.',
      '.kyyyyyyyyyyyyk.',
      '.keeeeeeeeeeeek.',
      '.knnnnnnnnnnnnk.',
      '..kkkkkkkkkkkk..',
      _, _, _, _
    ],
    wheat: [
      '.......kk.......',
      '......kYyk......',
      '...kk.kyok.kk...',
      '..kYyk.kk.kYok..',
      '..kyok.oo.kyok..',
      '...kk.kYyk.kk...',
      '..kYyk.yo.kYok..',
      '..kyok.oo.kyok..',
      '...kkk.oo.kkk...',
      '.....kkookk.....',
      '.......oo.......',
      '.......oo.......',
      '.......oo.......',
      '......kook......',
      '.......kk.......',
      _
    ],
    // street name sign on a post
    sign: [
      _,
      '.kkkkkkkkkkkkkk.',
      'kbbbbbbbbbbbbbbk',
      'kbwwwbwwwwbwwbbk',
      'kbbbbbbbbbbbbbbk',
      'kbwwbwwwwbwwwbbk',
      'kBBBBBBBBBBBBBBk',
      '.kkkkkkkkkkkkkk.',
      '......kzsk......',
      '......kzsk......',
      '......kzsk......',
      '......kzsk......',
      '......kzsk......',
      '....kkkkkkkk....',
      _, _
    ],
    // no entry
    ban: [
      '.....kkkkkk.....',
      '...kkrrrrrrkk...',
      '..krrrrrrrrrrk..',
      '.krrrrwwwwwwrrk.',
      '.krrrrrwwwwwwrk.',
      'krrwrrrrwwwwwrrk',
      'krrwwrrrrwwwwrrk',
      'krrwwwrrrrwwwrrk',
      'krrwwwwrrrrwwrrk',
      'krrwwwwwrrrrwrrk',
      'krrwwwwwwrrrrrrk',
      '.krwwwwwwrrrrrk.',
      '.krrwwwwwwrrrrk.',
      '..krrrrrrrrrrk..',
      '...kkrrrrrrkk...',
      '.....kkkkkk.....'
    ]
  };

  function build(name, rows) {
    var bad = rows.length !== 16;
    var rects = [], open = {}, y, x, row, next, ch, w, id, r;
    for (y = 0; y < rows.length; y++) {
      row = rows[y];
      if (row.length !== 16) bad = true;
      next = {};
      x = 0;
      while (x < row.length) {
        ch = row.charAt(x);
        if (ch === '.') { x++; continue; }
        if (!PAL[ch]) { bad = true; x++; continue; }
        w = 1;
        while (x + w < row.length && row.charAt(x + w) === ch) w++;
        id = x + ',' + w + ',' + ch;
        if (open[id]) { open[id].h++; next[id] = open[id]; }
        else { r = { x: x, y: y, w: w, h: 1, c: ch }; rects.push(r); next[id] = r; }
        x += w;
      }
      open = next;
    }
    if (bad && window.console) console.warn('pixel-icons: bad grid for "' + name + '"');
    var byCol = {}, order = [], i, k, out = '';
    for (i = 0; i < rects.length; i++) {
      r = rects[i];
      if (!byCol[r.c]) { byCol[r.c] = ''; order.push(r.c); }
      byCol[r.c] += 'M' + r.x + ' ' + r.y + 'h' + r.w + 'v' + r.h + 'h-' + r.w + 'z';
    }
    for (i = 0; i < order.length; i++) {
      k = order[i];
      out += '<path d="' + byCol[k] + '" style="fill:' + PAL[k] + ';stroke:none"/>';
    }
    return '<svg class="px-ic" viewBox="0 0 16 16" width="24" height="24" aria-hidden="true" focusable="false" shape-rendering="crispEdges">' + out + '</svg>';
  }

  var ICONS = {};
  for (var key in GRID) if (GRID.hasOwnProperty(key)) ICONS[key] = build(key, GRID[key]);
  window.PX_ICON = ICONS;

  /* the same icon as a 16x16 canvas, for drawing on the game canvas (draw it with imageSmoothingEnabled = false) */
  var CANVAS = {};
  window.PX_ICON_CANVAS = function (name) {
    if (CANVAS[name] !== undefined) return CANVAS[name];
    var rows = GRID[name], c = null, g, y, x, ch;
    if (rows && document.createElement) {
      c = document.createElement('canvas'); c.width = c.height = 16; g = c.getContext('2d');
      for (y = 0; y < rows.length; y++) for (x = 0; x < rows[y].length; x++) {
        ch = rows[y].charAt(x);
        if (PAL[ch]) { g.fillStyle = PAL[ch]; g.fillRect(x, y, 1, 1); }
      }
    }
    return (CANVAS[name] = c);
  };
})();
