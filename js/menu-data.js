// ===== STATIC MENU DATA, IMAGES, DEFERRED IMAGE LOADING =====

// Фото хранятся в menu.json (поле img) как Cloudinary URL.
// Пустой объект оставлен для обратной совместимости кода.
const IMGS = {};



const MENU_DEFAULT = [
  { id:'nabory', name:'Наборы', emoji:'🥩', items:[
    { id:1,  name:'Мясные пленники', desc:'Стейки баранины, куриное филе, рибай, ролл из говядины, язык, овощи гриль, колбаска, картофель фри', price:27994, weight:'1800/450/140г' },
    { id:2,  name:'На троих', desc:'Рибай, стейк Тамагавк, Тибон, мозговая косточка, овощи гриль, картофельные дольки, соусы', price:22994, weight:'700/700/140г' },
    { id:3,  name:'4 Фарша', desc:'Колбаски из говядины, баранины, конины и курицы с картофелем и хрустящим салатом', price:14994, weight:'800/800/120/140г' },
    { id:4,  name:'Степное жаркое', desc:'Обжаренный картофель, тушёное мясо баранины, говядины с овощами', price:14494 },
    { id:5,  name:'Южане', desc:'Баранья рулька, колбаска из конины, стейк из говядины, чикен-стейки, луковые кольца, картофельные дольки', price:22294 },
    { id:6,  name:'Spice Birds', desc:'Аппетитные крылья в соусах: медовый барбекю, терияки, буффало и кочудян', price:10994, weight:'1800/80г' },
    { id:7,  name:'Hot Chart', desc:'Куриные наггетсы, луковые кольца, крылья дьяболо, сухарики к пиву, начос и картофельные шарики', price:8994 },
    { id:8,  name:'Хочу всё', desc:'Мини чебуреки с мясом, сырные наггетсы, луковые кольца, крылья BBQ, жареные колбаски', price:9994 },
    { id:9,  name:'Золото Маккены', desc:'Куриные наггетсы, мини-чебуреки с мясом, картофельные хэшбрауны, сырные наггетсы, луковые кольца', price:7994, weight:'800/200г' },
    { id:10, name:'Oktoberfest', desc:'Ассорти из жареных и копчёных колбасок к пиву', price:7494, weight:'600/100г' },
    { id:11, name:'Чегули', desc:'Жареный/копчёный сыр чечил, хрустящие картофельные чипсы, чешские гарлики и мини-чебуречки', price:5994, weight:'500/70г' },
    { id:12, name:'Креветки на Chili', desc:'Аппетитные тигровые креветки в хрустящей панировке и ароматных пряных соусах', price:14994, weight:'700/120г' },
    { id:13, name:'Много жареных креветок', desc:'Микс из жареных дальневосточных и азиатских креветок', price:14994, weight:'750/50г' },
    { id:14, name:'Рекамореокеан', desc:'Жареная мойва, кольца кальмара, жареные креветки, рыбные пальчики, рыба в кляре, соусы тар-тар, айоли, сладкий васаби', price:14994, weight:'1100/200г' },
    { id:15, name:'Утомлённый', desc:'Томлёное мясо говядины, конины, барашка, куриных ножек + овощи и картофель', price:27994 },
  ]},
  { id:'zakuski', name:'Закуски', emoji:'🍖', items:[
    { id:20, name:'Красница', desc:'Маринованная сёмга, нежный творожный крем, хрустящие огурцы и руккола с мягкой ржаной булочкой', price:3694, weight:'100/100/50г' },
    { id:21, name:'Каз Мяс', desc:'Аппетитные кусочки ростбифа, сочные казы и бекон из конины', price:5794, weight:'300/30г' },
    { id:22, name:'4 Сыра', desc:'Гауда, благородный блю чиз, мягкий молочный бри и молодой твёрдый сыр с грушей, виноградом и мёдом', price:4294, weight:'200/150/30г' },
    { id:23, name:'Соленья и маринады', desc:'Собрали всё самое вкусное к напиткам покрепче', price:4494, weight:'700г' },
    { id:24, name:'Роллы из овощей', desc:'Запечённые цукини, ароматные баклажаны и сладкий перец со сливочно-творожной начинкой', price:2794, weight:'420г' },
    { id:25, name:'Сельдь собственного посола', desc:'Сельдь с обжаренным картофелем, ароматным красным лучком, хрустящими корнишонами и горчичным маслом', price:2794, weight:'200/200/50г' },
    { id:26, name:'Строганина из конины', desc:'Ломтики малосольного копчёного бекона из конины с пикантной аджикой и кусочками ржаного хлеба', price:3294, weight:'200г' },
    { id:27, name:'Огород', desc:'Набор из свежих овощей и ароматной зелени', price:2794, weight:'400/50г' },
  ]},
  { id:'salaty', name:'Салаты', emoji:'🥗', items:[
    { id:30, name:'Салат Грильята', desc:'Кусочки запечённого ростбифа, микс-салат и овощи гриль под оливково-горчичным соусом', price:3294, weight:'340г' },
    { id:31, name:'Салат Detox', desc:'Отварная свекла, сочная груша и брынза, шпинат с кисло-сладкой заправкой', price:2294, weight:'370г' },
    { id:32, name:'Тёплый салат с мясом', desc:'Обжаренные в соевом соусе кусочки говядины с цукини, баклажанами, перцем, помидорами и сельдереем', price:3294, weight:'400г' },
    { id:33, name:'Салат с курицей, грибами и микс-салатом', desc:'В ореховом соусе', price:2594, weight:'230г' },
    { id:34, name:'Салат Нисуаз с тунцом', desc:'Насыщенный по вкусу и содержанию салат для ценителей классики', price:3294, weight:'370г' },
    { id:35, name:'Салат Седан Баклажан', desc:'Пикантный кисло-сладкий соус и ароматные томаты, обжаренный баклажан', price:2494 },
    { id:36, name:'Салат от Шефа', desc:'Сочный ростбиф, копёная куриная грудка, обжаренные шампиньоны, маринованные огурчики, хрустящий салат и сладкий перец под соусом провансаль', price:2994, weight:'380г' },
    { id:37, name:'Чезарио с хрустящими креветками', desc:'Хрустящие креветки, брокколи, зелень, перепелиные яйца, помидоры черри и фирменная заправка', price:3194, weight:'285г' },
    { id:38, name:'Чезарио с хрустящей курочкой', desc:'Хрустящая курочка, брокколи, зелень, перепелиные яйца, помидоры черри и фирменная заправка', price:2494, weight:'320г' },
    { id:39, name:'С курицей терияки и манго', desc:'Курица в соусе терияки, кусочки манго, шпинат, огурцы, брокколи', price:2494, weight:'250г' },
    { id:40, name:'Хориатики с фокаччо', desc:'Греческая классика: спелые помидоры и огурцы, перец, маслины, солоноватая фета, хрустящие листья, подаём на хлебной лепёшке', price:3494, weight:'600г' },
    { id:41, name:'Салат с сёмгой, авокадо и апельсином', desc:'С микс-салатом, томатами черри и слайсами огурца под медово-горчичной заправкой', price:3494, weight:'350г' },
  ]},
  { id:'supy', name:'Супы', emoji:'🍲', items:[
    { id:50, name:'Суп с говяжьим ребром', desc:'Нутом и овощами', price:3294, weight:'500г' },
    { id:51, name:'Том Ям', desc:'Суп с морепродуктами и рисом', price:3494, weight:'500г' },
    { id:52, name:'Суп Чикен Том Ям', desc:'Ароматный пикантный суп с куриной грудкой, шпинатом, шиитаке и тёплым рисом', price:2494, weight:'500г' },
    { id:53, name:'Крем суп Грибное Капучино', desc:'Ароматный, вкусный и согревающий, как утренний кофе', price:1994 },
    { id:54, name:'Рамен с курицей', desc:'Микс лапши, поджаренного мяса, грибов шиитаке, шпината и яйца', price:2794, weight:'500г' },
    { id:55, name:'Рамен с говядиной', desc:'Микс лапши, поджаренного мяса, грибов шиитаке, шпината и яйца', price:3294, weight:'500г' },
  ]},
  { id:'grill', name:'Гриль', emoji:'🥩', items:[
    { id:60, name:'Овечкин стейк', desc:'Идеально под бокал красного', price:5694 },
    { id:61, name:'Ковбой стейк', desc:'Рибай на кости с прожаркой по вашему желанию', price:5994, weight:'330/300/70г' },
    { id:62, name:'Пеппер стейк', desc:'Стейк из говядины в пряном перце с обжаренными грибами и картофелем фри', price:6294, weight:'400/100/30г' },
    { id:63, name:'Стейк Tamanawk', desc:'Большой стейк с овощами и пеппер соусом', price:9494, weight:'600/300/70г' },
    { id:64, name:'Рибай стейк', desc:'Классический стейк с обжаренной фасолью и сладкой хрустящей кукурузой', price:5794, weight:'250/300/70г' },
    { id:65, name:'Бургер', desc:'Крафтовый бургер на булочке бриошь с двойной котлетой из говядины, беконом из конины, на сырном соусе', price:3594, weight:'300/100/30г' },
    { id:66, name:'Азиаго стейк', desc:'С картофелем фри, обжаренными овощами, под пикантным соусом', price:4994, weight:'230/180/70г' },
  ]},
  { id:'skovorodki', name:'Сковородки', emoji:'🍳', items:[
    { id:70, name:'Тори терияки', desc:'Картофель фри с овощами и куриным филе в соусе терияки', price:2994, weight:'550г' },
    { id:71, name:'Томлёный язык', desc:'В сливочно-грибном соусе с цветной капустой в сухарях', price:4494, weight:'250/100г' },
    { id:72, name:'Цыплёнок XXL', desc:'Половина цыплёнка в хрустящей панировке с салатом Цезарь и томатным соусом', price:4294 },
    { id:73, name:'Говядина Ля Ру', desc:'Обжаренные кусочки говядины, запечённые в сливочном соусе с ароматным сыром, корнишонами, грибами и картофелем', price:3494, weight:'450г' },
    { id:74, name:'Курица Ля Ру', desc:'Обжаренные кусочки курицы, запечённые в сливочном соусе с ароматным сыром, брокколи, грибами и картофелем', price:3194, weight:'450г' },
    { id:75, name:'Beefштекс', desc:'Под сливочным соусом с грибами, беконом из конины и сочи с куркумой', price:4294 },
    { id:76, name:'Мясо жарких степей', desc:'Говядина обжаренная с полугорьким перцем, луком и картофелем', price:3994 },
    { id:77, name:'Итальянский пирог', desc:'Слоёная запеканка с начинкой из картофеля, мясного рагу болоньез, сливочного соуса со шпинатом, сыром моцарелла и колбасок Пепперони', price:3594 },
    { id:78, name:'Голубцы из Поднебесной', desc:'Фарш из говядины с овощами в листьях китайской капусты, с рисом и кисло-сладким соусом', price:2594, weight:'550г' },
    { id:79, name:'Колбаски ручной работы (говядина)', desc:'С картофелем и хрустящим салатом', price:3794, weight:'200/200/100/30г' },
    { id:80, name:'Колбаски ручной работы (баранина)', desc:'С картофелем и хрустящим салатом', price:3994, weight:'200/200/100/30г' },
    { id:81, name:'Колбаски ручной работы (конина)', desc:'С картофелем и хрустящим салатом', price:3994, weight:'200/200/100/30г' },
    { id:82, name:'Портобелло', desc:'Запечённые шампиньоны, фаршированные копчёной курицей с сыром и сливками в сливочно-шпинатном соусе', price:3194, weight:'350г' },
  ]},
  { id:'finger', name:'Finger Food', emoji:'🍗', items:[
    { id:90,  name:'Крылья Буффало', desc:'Жареные куриные крылья под соусом Буффало', price:3494, weight:'300г' },
    { id:91,  name:'Острая Пуизиана', desc:'Жареные куриные крылья в соусе кочудян', price:3494, weight:'300г' },
    { id:92,  name:'Медовый BBQ', price:3494, weight:'300г' },
    { id:93,  name:'Крылья Терияки', desc:'Жареные куриные крылья в соусе терияки', price:3494, weight:'300г' },
    { id:94,  name:'Мини-чебуречки со сметаной', price:2594, weight:'250/50г' },
    { id:95,  name:'Сырные наггетсы', price:2494, weight:'200/50г' },
    { id:96,  name:'Картофельные дольки', desc:'Дольки картофеля со сметаной', price:794, weight:'200/50г' },
    { id:97,  name:'Картофель фри', desc:'Ломтики картофеля с соусом на выбор', price:1194, weight:'150/50г' },
    { id:98,  name:'Крылья хрустящий CFC', price:3494, weight:'450/50г' },
    { id:99,  name:'Чечил копчёный', price:1694, weight:'125г' },
    { id:100, name:'Чешские гарлики', desc:'Самая пивная закуска', price:1494, weight:'100/50г' },
    { id:101, name:'Луковые кольца с соусом тартар', price:1094, weight:'200/30г' },
    { id:102, name:'Чечил жареный', desc:'Авторская подача', price:1894, weight:'100г' },
    { id:103, name:'Пивная тройка (курт, арахис, миндаль)', price:2794, weight:'100/80/80г' },
    { id:104, name:'Чипсы картофельные со сметаной', price:1494, weight:'120/50г' },
    { id:500, name:'Мини-булочки из печи', desc:'Подаём к любому блюду', price:994, weight:'100/50г', emoji:'🍞' },
    { id:501, name:'Арахис солёный', price:994, weight:'80г', emoji:'🥜' },
    { id:502, name:'Фисташки солёные', price:2194, weight:'135г', emoji:'🫘' },
    { id:503, name:'Чесночный хлеб', price:594, weight:'140г', emoji:'🥖' },
    { id:504, name:'Чесночный хлеб с сыром', price:1194, weight:'80г', emoji:'🥖' },
    { id:505, name:'Чесночный хлеб с грибами и сыром', price:1194, weight:'90г', emoji:'🥖' },
  ]},
  { id:'bruschetty', name:'Брускетты', emoji:'🥨', items:[
    { id:510, name:'Брускетт с ростбифом', price:4994, weight:'800г', emoji:'🥩' },
    { id:511, name:'Брускетт с пастой и фетой', desc:'Паста на оливковом масле, свежие черри, сыр фета и соус песто', price:894, weight:'150г', emoji:'🫙' },
    { id:512, name:'Брускетт с сёмгой', desc:'Творожный сыр, маринованная сёмга, редис и базилик', price:1794, weight:'150г', emoji:'🐟' },
    { id:513, name:'Брускетт с перцем', desc:'Творожный сыр, запечённый перец, маслины и вяленые томаты', price:894, weight:'160г', emoji:'🫑' },
  ]},
  { id:'mangal', name:'Мангал', emoji:'🔥', items:[
    { id:110, name:'Большой шашлычный набор (12 палочек)', desc:'Излюбленный способ наглядно показать гостю, как проходят наши семейные застолья', price:29994, weight:'2200/150/100/140г' },
    { id:111, name:'Шашлычный набор (8 палочек)', price:14994, weight:'1400/150/50/90г' },
    { id:112, name:'Набор Южный (6 палочек)', price:17794 },
    { id:113, name:'Шашлык из баранины', price:3294, weight:'120г' },
    { id:114, name:'Шашлык из корейки барашка', price:4294, weight:'200г' },
    { id:115, name:'Шашлык из бараньих рёбрышек', price:3294, weight:'200г' },
    { id:116, name:'Люля-кебаб из баранины', price:2494, weight:'180г' },
    { id:117, name:'Люля-кебаб из курицы', price:1994, weight:'160г' },
    { id:118, name:'Шашлык из печени', desc:'Маринованные кусочки печени в тонкой жировой оболочке', price:1794, weight:'200г' },
    { id:119, name:'Шашлык из шампиньонов', price:1794, weight:'110г' },
    { id:120, name:'Шашлык Наполеон', price:2494, weight:'180г' },
    { id:121, name:'Шашлык из курицы', price:1994, weight:'210г' },
    { id:122, name:'Шашлык из утиной грудки', price:1694, weight:'180г' },
    { id:123, name:'Шашлык из рыбы', price:2994, weight:'180г' },
  ]},
  { id:'fish', name:'Рыба & Море', emoji:'🐟', items:[
    { id:130, name:'Филе сёмги', desc:'В сливочном соусе из вяленых помидор со шпинатом и рисом', price:4994, weight:'400г' },
    { id:131, name:'Филе морского окуня', desc:'На рисе с брокколи, пармезаном и сливочным соусом со шпинатом', price:2994, weight:'330г' },
    { id:132, name:'Креветки Бьянко', desc:'Тигровые креветки в сливочном соусе с кусочками вяленых помидор на запечённом оладушке из цукини', price:4294, weight:'200/150г' },
    { id:133, name:'Лосось Philo', desc:'Филе лосося в сливочном соусе со шпинатом, запечённое в тесте Фило', price:4494 },
    { id:134, name:'Мидии блю чиз', desc:'Мидии в ароматном сливочном соусе с добавлением дор блю, подаём с ржаной булочкой', price:4994, weight:'400г' },
    { id:135, name:'Креветки Smak', desc:'Тигровые креветки в хрустящей панировке на миксе листьев салата с соусом на выбор: лайм чили, сладкий васаби, медовый чили, мятный чили', price:3994, weight:'200/100/30г' },
    { id:136, name:'Finger Fish & Potato', desc:'Рыбные палочки в хрустящей панировке с деревенским картофелем и соусом тар-тар', price:2694, weight:'150/200/30г' },
    { id:137, name:'Азиатские креветки Sweet Chili', desc:'Обжаренные в чесночном масле тигровые креветки с хрустящим картофелем фри', price:5794, weight:'300/100г' },
    { id:138, name:'Жареные креветки', price:4494, weight:'250/50г' },
    { id:139, name:'Rings & Chips', desc:'Кольца кальмара в хрустящей панировке и картофель фри с чесночным соусом', price:3494, weight:'200/100/30г' },
    { id:140, name:'Fish & Chips', desc:'Кусочки рыбы с хрустящей корочкой, картофель фри и соус', price:3594, weight:'300/100/50г' },
    { id:141, name:'Мойва CFC', desc:'Мойва в хрустящей панировке с соусом Айоли', price:3294, weight:'200/50г' },
  ]},
  { id:'pasta', name:'Паста', emoji:'🍝', items:[
    { id:150, name:'Паста с сёмгой', desc:'Шпинатные феттучини. Нежная рыба, шпинат и соус песто', price:3294, weight:'400г' },
    { id:151, name:'Паста Bolognese Al Formajjio', desc:'Паста с мясным рагу под сыром моцарелла', price:2694, weight:'400г' },
    { id:152, name:'Чикен Альфредо', desc:'Папарделли. Любимая паста с ароматным сливочно-грибным рагу и кусочками куриного филе', price:2694, weight:'500г' },
    { id:153, name:'Gambero', desc:'Фарфалле. Тигровые креветки, сливочно-чесночный соус со шпинатом и песто из ароматных вяленых томатов', price:3294, weight:'450г' },
    { id:154, name:'Карбонара с беконом из конины', desc:'Пингвини', price:3294, weight:'450г' },
  ]},
  { id:'pizza', name:'Пицца', emoji:'🍕', items:[
    { id:160, name:'Пицца Филадельфия', desc:'Охлаждённая сёмга, сливочный сыр, руккола', price:3494, weight:'450г' },
    { id:161, name:'Red Hot Chili Pizza', desc:'Для любителей погорячее. Мясной фарш, запечённый перец', price:3494, weight:'540г' },
    { id:162, name:'Salame & Mushrooms', desc:'Салями, шампиньоны, маслины и оливки', price:2794, weight:'450г' },
    { id:163, name:'Пицца Bonito', desc:'Кусочки сёмги, шпинат, помидоры и стружка тунца', price:3994, weight:'500г' },
    { id:164, name:'Chicken Pizza BBQ', desc:'Копчёная курица, копчёные колбаски, пеперони и грибы', price:3294, weight:'500г' },
    { id:165, name:'Пицца Формаджи', desc:'Самая сырная пицца', price:3294, weight:'350г' },
    { id:166, name:'Salame & Salame', desc:'Двойной вкус: пикантная салями пепперони и копчёная салями', price:2994, weight:'420г' },
    { id:167, name:'Грибоедов и шпинат', desc:'Пицца с грибами, сырным соусом и свежим шпинатом', price:2994, weight:'490г' },
    { id:168, name:'Пицца Грибы и Фарш', desc:'Пицца с обжаренными грибами и фаршем', price:3494, weight:'420г' },
    { id:169, name:'Pizza La Parma', desc:'Пицца с подкопчённой индейкой, ароматной рукколой, оливковым маслом, фисташками и пармезаном', price:2994, weight:'420г' },
    { id:170, name:'Фокаччо', desc:'Хрустящая итальянская лепёшка с соусом из свежего базилика с чесноком и оливковым маслом', price:794, weight:'250г' },
    { id:171, name:'Фокаччо с сыром', price:1794, weight:'200г', emoji:'🧀' },
  ]},
  { id:'deserty', name:'Десерты', emoji:'🍰', items:[
    { id:180, name:'Чизкейк', price:1994, weight:'200г' },
    { id:181, name:'Медовый торт Coco Jambo', desc:'Медовые коржи с пропиткой из кокосового молока, сливочно-творожным кремом, покрытые шоколадной глазурью и грецкими орехами', price:1994, weight:'250г' },
    { id:182, name:'Бельгийские вафли с бананом', desc:'С карамельным соусом + мороженое на выбор', price:2294, weight:'350г' },
    { id:183, name:'Тёплый шоколадный Mug Cake', desc:'Шарик мороженого на выбор', price:1994, weight:'300г' },
    { id:184, name:'Фруктовая нарезка', desc:'С вином — настоящее гастрономическое путешествие', price:3794, weight:'750/50г' },
    { id:185, name:'Шарик мороженого', desc:'Шоколад, ваниль, клубника или фисташка', price:494, weight:'50г' },
  ]},
];


function transparentImgSrc() {
  return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="108" height="115" viewBox="0 0 108 115"%3E%3C/svg%3E';
}

// Встроенные фото блюд лежат в cooks/, разбитой на 3 подпапки (1/2/3) —
// чтобы влезать в лимит GitHub в 100 файлов на одну веб-загрузку.
// COOKS_SETS задаёт, в какой подпапке какой файл.
const COOKS_SETS = {
  "1": ["0-copy.jpeg","10-bbq-1.jpeg","10-bbq-10.jpeg","10-bbq-11.jpeg","10-bbq-2.jpeg","10-bbq-3.jpeg","10-bbq-4.jpeg","10-bbq-5.jpeg","10-bbq-6.jpeg","10-bbq-7.jpeg","10-bbq-8.jpeg","10-bbq-9.jpeg","11-pasta-noodles-1.jpeg","11-pasta-noodles-2.jpeg","11-pasta-noodles-3.jpeg","11-pasta-noodles-4.jpeg","11-pasta-noodles-5.jpeg","11-pasta-noodles-6.jpeg","11-pasta-noodles-7.jpeg","12-pizza-1.jpeg","12-pizza-10.jpeg","12-pizza-11.jpeg","12-pizza-2.jpeg","12-pizza-3.jpeg","12-pizza-4.jpeg","12-pizza-5.jpeg","12-pizza-6.jpeg","12-pizza-7.jpeg","12-pizza-8.jpeg","12-pizza-9.jpeg","13-sweets-1.jpeg","13-sweets-2.jpeg","13-sweets-3.jpeg","13-sweets-4.jpeg","13-sweets-5.jpeg","13-sweets-6.jpeg","2-table-set-1.jpeg","2-table-set-3.jpeg","2-table-set-4-2.jpeg","2-table-set-4.jpeg","2-table-set-5.jpeg","2-table-set-6.jpeg","2-table-set-7.jpeg","2-table-set-8.jpeg","2-table-set-9.jpeg","3-starters-1.jpeg","3-starters-10.jpeg","3-starters-2.jpeg","3-starters-3.jpeg","3-starters-4.jpeg","3-starters-5.jpeg","3-starters-6.jpeg","3-starters-7.jpeg","3-starters-8.jpeg","3-starters-9.jpeg","4-cheese.jpeg","4-minced-meat.jpeg","4-salads-1.jpeg","4-salads-10.jpeg","4-salads-11.jpeg","4-salads-12.jpeg","4-salads-2.jpeg","4-salads-3.jpeg","4-salads-4.jpeg","4-salads-5.jpeg","4-salads-6.jpeg","4-salads-7.jpeg","4-salads-8.jpeg","4-salads-9.jpeg","5-finger-food-1.jpeg","5-finger-food-10.jpeg","5-finger-food-11.jpeg","5-finger-food-12.jpeg","5-finger-food-13.jpeg","5-finger-food-14.jpeg","5-finger-food-15.jpeg","5-finger-food-16.jpeg","5-finger-food-17.jpeg","5-finger-food-18.jpeg","5-finger-food-19.jpeg","5-finger-food-2.jpeg","5-finger-food-3.jpeg","5-finger-food-4.jpeg","5-finger-food-5.jpeg","5-finger-food-6.jpeg","5-finger-food-7.jpeg","5-finger-food-8.jpeg","5-finger-food-9.jpeg","6-soups-skillet-1.jpeg","6-soups-skillet-10.jpeg","6-soups-skillet-2.jpeg","6-soups-skillet-3.jpeg","6-soups-skillet-4.jpeg","6-soups-skillet-5.jpeg","6-soups-skillet-6.jpeg","6-soups-skillet-7.jpeg","6-soups-skillet-8.jpeg","6-soups-skillet-9.jpeg"],
  "2": ["7-canadian-potato-sauces-1.jpeg","7-canadian-potato-sauces-2.jpeg","7-canadian-potato-sauces-3.jpeg","7-canadian-potato-sauces-4.jpeg","7-canadian-potato-sauces-5.jpeg","7-canadian-potato-sauces-6.jpeg","7-canadian-potato-sauces-7.jpeg","8-the-grill-1.jpeg","8-the-grill-2.jpeg","8-the-grill-3.jpeg","8-the-grill-4.jpeg","8-the-grill-5.jpeg","8-the-grill-6.jpeg","8-the-grill-7.jpeg","8-the-grill-8.jpeg","9-fish-and-co-1.jpeg","9-fish-and-co-10.jpeg","9-fish-and-co-2.jpeg","9-fish-and-co-3.jpeg","9-fish-and-co-4.jpeg","9-fish-and-co-5.jpeg","9-fish-and-co-6.jpeg","9-fish-and-co-7.jpeg","9-fish-and-co-8.jpeg","9-fish-and-co-9.jpeg","alfredo.jpeg","almonds.jpeg","asian-shrimp-mango-chili.jpeg","balinese-chicken-mango.jpeg","bavarian-with-tongue.jpeg","bbq-chicken-roll.jpeg","bbq-set.jpeg","beer-trio.jpeg","belgian.jpeg","bon-fillet-blue-cheese.jpeg","bowl-chicken-teriyaki.jpeg","bowl-tutti-frutti-1.jpeg","bowl-tutti-frutti.jpeg","bowl-with-salmon.jpeg","bowl-with-shrimp.jpeg","bowl-with-tuna.jpeg","bravas-potatoes.jpeg","bread-basket.jpeg","broccoli-wasabi-nuts.jpeg","burger-copy.jpeg","burger.jpeg","caesario-crispy-chicken.jpeg","caesario-crispy-shrimp.jpeg","carbonara.jpeg","chebureki.jpeg","chechil.jpeg","cheese-donuts-2.jpeg","cheese-donuts.jpeg","cheese-nuggets.jpeg","chef-salad.jpeg","cheguli.jpeg","chicken-alfredo.jpeg","chicken-bbq.jpeg","chicken-fillet-nut-pan.jpeg","chicken.jpeg","chocolate.jpeg","cowboy.jpeg","detox.jpeg","extra.jpeg","finger-fish-with-potato.jpeg","for-three-2.jpeg","for-three.jpeg","formaggi.jpeg","fried-chechil.jpeg","fried-shrimp.jpeg","fries.jpeg","fruit-plate.jpeg","gambero.jpeg","garden.jpeg","garlic-bread.jpeg","garlic-mushrooms-cheese.jpeg","garlic-salami-cheese.jpeg","garlic-toast.jpeg","golden-mckennys.jpeg","gourmet.jpeg","grilled-tongue.jpeg","hashbrown-mushroom.jpeg","homemade-herring.jpeg","horse-stroganina.jpeg","horse-sweet-sour.jpeg","ice-cream-copy.jpeg","ice-cream.jpeg","imgl0125.jpeg","imgl0126.jpeg","imgl0152.jpeg","imgl0197.jpeg","imgl01977.jpeg","imgl0214.jpeg","imgl0216.jpeg","imgl0223.jpeg","imgl0235.jpeg","imgl0290.jpeg","imgl0363.jpeg"],
  "3": ["imgl0384.jpeg","imgl0451.jpeg","imgl0458.jpeg","imgl0477.jpeg","imgl8842.jpeg","imgl8850.jpeg","imgl9135-2.jpeg","imgl9138-2.jpeg","imgl9141-2.jpeg","imgl9150-2.jpeg","imgl9153-2.jpeg","imgl9183-2.jpeg","imgl9185-2.jpeg","imgl9211-2.jpeg","imgl9228.jpeg","imgl9701.jpeg","imgl9935.jpeg","irimshik-with-mango.jpeg","kaz-meat.jpeg","kazy-grill.jpeg","kozhe.jpeg","krasnitsa.jpeg","kuksi.jpeg","kurt.jpeg","large-bbq-set.jpeg","local-fish-and-chips.jpeg","lyaru.jpeg","many-fried.jpeg","meat-chips.jpeg","meat-prisoners.jpeg","meat.jpeg","mussels-blue-cheese.jpeg","mussels-in-tomato.jpeg","mussels-tom-yam.jpeg","my-fish.jpeg","napoleon.jpeg","nicoise-with-tuna-2.jpeg","nicoise-with-tuna.jpeg","okroshka.jpeg","onion-rings.jpeg","pasta-with-salmon.jpeg","pasta-with-tuna.jpeg","peanuts.jpeg","pepper-steak.jpeg","pepperoni-mix.jpeg","philadelphia.jpeg","pickles-and-marinades.jpeg","pistachio.jpeg","plombir.jpeg","portobello.jpeg","potato-wedges.jpeg","pumpkin-cream-soup.jpeg","ramen-with-horse-meat.jpeg","ramen-with-turkey.jpeg","ramen.jpeg","recamore.jpeg","red-hot-chili.jpeg","ribeye.jpeg","ribs-kz.jpeg","salad-grilliatta.jpeg","salad-magre.jpeg","salad-red-and-blue.jpeg","salami-mushrooms.jpeg","salmon-steak.jpeg","salmon-with-dried-tomatoes.jpeg","salted-caramel.jpeg","sausage.jpeg","section-0.jpeg","section-00.jpeg","section-1.jpeg","section-2.jpeg","section-3.jpeg","section-4.jpeg","section-5.jpeg","section-6.jpeg","section-7.jpeg","section-8.jpeg","sedan-eggplant.jpeg","shrimp-on-chile.jpeg","shrimp-smak-2.jpeg","shrimp-smak-3.jpeg","shrimp-smak-honey.jpeg","shrimp-smak.jpeg","smelt-sfs.jpeg","spice-birds.jpeg","stroganoff.jpeg","tataki-with-tuna.jpeg","tom-yam.jpeg","tomatoes-provencal.jpeg","tongue.jpeg","ugolok.jpeg","vegetable-rolls.jpeg","wings-1.jpeg","wings-2.jpeg","wings-3.jpeg","wings-4.jpeg","with-baked-pumpkin.jpeg","with-horse-meat.jpeg"],
};
// filename -> "cooks/<N>/" — строим один раз при загрузке
const COOKS_INDEX = (function() {
  const idx = {};
  for (const set in COOKS_SETS) {
    for (const name of COOKS_SETS[set]) idx[name] = 'cooks/' + set + '/';
  }
  return idx;
})();

// Встроенные фото (IMGS) хранятся как голые имена файлов ("meat.jpeg") — их
// ищем в нужной подпапке cooks/ по COOKS_INDEX. Фото из CMS приходят как полный
// URL (https://…) или base64 (data:…) — их оставляем как есть.
function resolveImg(url) {
  if (!url) return url;
  url = String(url).trim();
  if (!url) return url;
  // Абсолютный/корневой URL, data/blob, либо уже содержит путь — не трогаем
  if (/^(https?:|data:|blob:|\/\/|\/)/i.test(url) || url.indexOf('/') !== -1) return url;
  return (COOKS_INDEX[url] || 'cooks/') + url;
}

function buildMenuImg(imgUrl, safeName, itemId) {
  imgUrl = resolveImg(imgUrl);
  if (!imgUrl) return '';
  const srcAttrs = USE_LIGHT_IOS_MODE
    ? `src="${transparentImgSrc()}" data-src="${imgUrl}"`
    : `src="${imgUrl}"`;
  return `<img ${srcAttrs} alt="${safeName}" loading="lazy" decoding="async" fetchpriority="low" width="108" height="115" onerror="handleMenuImageError(this, ${itemId})">`;
}

// Показываем эмодзи-заглушку если фото не загрузилось.
// Если у img ещё есть data-src — это ошибка на SVG-заглушке при отложенной
// загрузке (iOS Safari / Instagram), а не на реальном фото. Игнорируем.
function handleMenuImageError(img, itemId) {
  if (img.dataset && img.dataset.src) return;
  img.style.display = 'none';
  const fallback = img.nextElementSibling;
  if (fallback) fallback.style.display = 'flex';
}

function loadDeferredImage(img) {
  if (!img || !img.dataset || !img.dataset.src) return;
  // Восстанавливаем видимость — onerror мог сработать на SVG-заглушке
  img.style.display = '';
  const fallback = img.nextElementSibling;
  if (fallback && fallback.classList.contains('fallback')) {
    fallback.style.display = 'none';
  }
  img.src = img.dataset.src;
  img.removeAttribute('data-src');
}

let _menuImgObserver = null;

// Подгружает все отложенные фото, попавшие в зону видимости (+запас).
// Работает НЕ завися от IntersectionObserver — это страховка для
// in-app браузера Instagram и iOS Safari, где Observer иногда молчит.
function _flushNearViewportImages(margin) {
  const remaining = document.querySelectorAll('img[data-src]');
  if (!remaining.length) return;
  const limit = window.innerHeight + (margin || 600);
  remaining.forEach(img => {
    const rect = img.getBoundingClientRect();
    if (rect.top < limit && rect.bottom > -limit) {
      loadDeferredImage(img);
      if (_menuImgObserver) _menuImgObserver.unobserve(img);
    }
  });
}

// Глобальная страховка на скролл/тач — вешается один раз.
let _scrollFlushBound = false;
function _bindScrollFlush() {
  if (_scrollFlushBound) return;
  _scrollFlushBound = true;
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { _flushNearViewportImages(800); ticking = false; });
  };
  // passive — чтобы не тормозить скролл в Safari/Instagram
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('touchmove', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
}

function initDeferredMenuImages(root) {
  const scope = root || document;
  const imgs = Array.from(scope.querySelectorAll('img[data-src]'));
  if (!imgs.length) return;

  _bindScrollFlush();

  if ('IntersectionObserver' in window) {
    if (!_menuImgObserver) {
      _menuImgObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          loadDeferredImage(entry.target);
          _menuImgObserver.unobserve(entry.target);
        });
      }, { rootMargin: USE_LIGHT_IOS_MODE ? '600px 0px' : '300px 0px' });
    }
    imgs.forEach(img => _menuImgObserver.observe(img));

    // Fallback: Safari/Instagram иногда не стреляют Observer при первом рендере.
    // Instagram особенно ненадёжен — прогоняем несколько раз с нарастающим интервалом.
    const margin = IS_INSTAGRAM ? 1200 : 600;
    requestAnimationFrame(() => _flushNearViewportImages(margin));
    setTimeout(() => _flushNearViewportImages(margin), 300);
    setTimeout(() => _flushNearViewportImages(margin), 1000);
    if (IS_INSTAGRAM) setTimeout(() => _flushNearViewportImages(margin), 2500);
    return;
  }

  imgs.forEach((img, i) => setTimeout(() => loadDeferredImage(img), i * 40));
}

// ===== BAR MENU DEFAULT DATA =====
const BAR_MENU_DEFAULT = [
  { id:"razliv", name:"Пиво разливное", emoji:"🍺", promoDay:2, items:[
    { id:620, name:"Чегулевское 0.4л", volume:"0.4 л", price:694, saleDay:2, salePrice:450 },
    { id:621, name:"Жатецкий Гусь 0.3л", desc:"Лёгкое, светлое", volume:"0.3 л", price:794, saleDay:2, salePrice:400 },
    { id:622, name:"Жатецкий Гусь 0.5л", desc:"Лёгкое, светлое", volume:"0.5 л", price:1194, saleDay:2, salePrice:700 },
    { id:623, name:"Bavaria 0.3л", volume:"0.3 л", price:1094, saleDay:2, salePrice:550 },
    { id:624, name:"Bavaria 0.5л", volume:"0.5 л", price:1794, saleDay:2, salePrice:1100 },
    { id:625, name:"Bremen 0.3л", volume:"0.3 л", price:694, saleDay:2, salePrice:350 },
    { id:626, name:"Bremen 0.5л", volume:"0.5 л", price:1094, saleDay:2, salePrice:700 },
    { id:627, name:"Немецкое 0.3л", volume:"0.3 л", price:794, saleDay:2, salePrice:400 },
    { id:628, name:"Немецкое 0.5л", volume:"0.5 л", price:1194, saleDay:2, salePrice:800 },
    { id:629, name:"Carlsberg 0.3л", volume:"0.3 л", price:1194, saleDay:2, salePrice:600 },
    { id:630, name:"Carlsberg 0.5л", volume:"0.5 л", price:1794, saleDay:2, salePrice:1400 },
    { id:631, name:"Kronenbourg 0.3л", volume:"0.3 л", price:1294, saleDay:2, salePrice:650 },
    { id:632, name:"Kronenbourg 0.5л", volume:"0.5 л", price:1994, saleDay:2, salePrice:1300 },
    { id:633, name:"Козел Тёмное 0.3л", volume:"0.3 л", price:794, saleDay:2, salePrice:400 },
    { id:634, name:"Козел Тёмное 0.5л", volume:"0.5 л", price:1294, saleDay:2, salePrice:800 },
    { id:635, name:"Жигули Барное 0.3л", volume:"0.3 л", price:794, saleDay:2, salePrice:400 },
    { id:636, name:"Жигули Барное 0.5л", volume:"0.5 л", price:1294, saleDay:2, salePrice:800 },
    { id:637, name:"Krusovice 0.3л", volume:"0.3 л", price:1094, saleDay:2, salePrice:550 },
    { id:638, name:"Krusovice 0.5л", volume:"0.5 л", price:1894, saleDay:2, salePrice:1200 },
    { id:639, name:"Чегулевское 1.6л", volume:"1.6 л", price:2294, saleDay:2, salePrice:1147 },
    { id:640, name:"Жатецкий Гусь 1.6л", volume:"1.6 л", price:3494, saleDay:2, salePrice:1747 },
    { id:641, name:"Bavaria 1.6л", volume:"1.6 л", price:5294, saleDay:2, salePrice:2647 },
    { id:642, name:"Чегулевское 3л", desc:"Башня", volume:"3 л", price:3994, saleDay:2, salePrice:1997 },
    { id:643, name:"Жатецкий Гусь 3л", desc:"Башня", volume:"3 л", price:6494, saleDay:2, salePrice:3247 },
    { id:644, name:"Bavaria 3л", desc:"Башня", volume:"3 л", price:9494, saleDay:2, salePrice:4747 },
    { id:645, name:"Bremen 3л", desc:"Башня", volume:"3 л", price:5994, saleDay:2, salePrice:2997 },
    { id:646, name:"Немецкое 3л", desc:"Башня", volume:"3 л", price:6494, saleDay:2, salePrice:3247 },
    { id:647, name:"Carlsberg 3л", desc:"Башня", volume:"3 л", price:9994, saleDay:2, salePrice:4997 },
    { id:648, name:"Kronenbourg 3л", desc:"Башня", volume:"3 л", price:9994, saleDay:2, salePrice:4997 },
    { id:649, name:"Козел Тёмное 3л", desc:"Башня", volume:"3 л", price:6494, saleDay:2, salePrice:3247 },
    { id:650, name:"Жигули Барное 3л", desc:"Башня", volume:"3 л", price:6494, saleDay:2, salePrice:3247 },
    { id:651, name:"Krusovice 3л", desc:"Башня", volume:"3 л", price:9994, saleDay:2, salePrice:4997 },
  ]},
  { id:"fasov", name:"Пиво бутылочное", emoji:"🍾", promoDay:2, items:[
    { id:660, name:"Bud", volume:"0.44 л", price:1994, saleDay:2, salePrice:997 },
    { id:661, name:"Heineken", volume:"0.5 л", price:1994, saleDay:2, salePrice:997 },
    { id:662, name:"Miller", volume:"0.33 л", price:1694, saleDay:2, salePrice:847 },
    { id:663, name:"London Pride", volume:"0.5 л", price:3794, saleDay:2, salePrice:1897 },
    { id:664, name:"McCallums Stout 4.1%", volume:"0.44 л", price:3794, saleDay:2, salePrice:1897 },
    { id:665, name:"Prazacka Charm", desc:"Светлое, нефильтрованное", volume:"0.5 л", price:3394, saleDay:2, salePrice:1697 },
    { id:666, name:"Staropramen Non-Alcoholic", desc:"Безалкогольное", volume:"0.33 л", price:2594, saleDay:2, salePrice:1297 },
    { id:667, name:"Балтика 0", desc:"Светлое безалкогольное", volume:"0.45 л", price:1294, saleDay:2, salePrice:647 },
    { id:668, name:"Жатецкий Гусь 0", desc:"Безалкогольное", volume:"0.43 л", price:1294, saleDay:2, salePrice:647 },
  ]},
  { id:"viski", name:"Виски", emoji:"🥃", promoDay:1, items:[
    { id:700, name:"The Glenlivet 12 YO", volume:"50 мл", price:4994, saleDay:1, salePrice:4200 },
    { id:701, name:"The Glenlivet Founder's Reserve", volume:"50 мл", price:4294, saleDay:1, salePrice:3500 },
    { id:702, name:"Glenfiddich 12 YO", volume:"50 мл", price:4994, saleDay:1, salePrice:4200 },
    { id:703, name:"Chivas Regal 18 YO", volume:"50 мл", price:5694, saleDay:1, salePrice:5000 },
    { id:704, name:"Chivas Regal 15 YO", volume:"50 мл", price:4494, saleDay:1, salePrice:3800 },
    { id:705, name:"Chivas Regal 12 YO", volume:"50 мл", price:3494, saleDay:1, salePrice:2500 },
    { id:706, name:"Monkey Shoulder", volume:"50 мл", price:3594, saleDay:1, salePrice:3000 },
    { id:707, name:"Johnnie Walker Black Label 12 YO", volume:"50 мл", price:2994, saleDay:1, salePrice:2500 },
    { id:708, name:"Johnnie Walker Red Label", volume:"50 мл", price:1794, saleDay:1, salePrice:1300 },
    { id:709, name:"Jack Daniels Old No.7", volume:"50 мл", price:2994, saleDay:1, salePrice:2300 },
    { id:710, name:"Jack Daniels Honey / Apple", volume:"50 мл", price:3094, saleDay:1, salePrice:2400 },
    { id:711, name:"Jameson Black Barrel", volume:"50 мл", price:3294, saleDay:1, salePrice:2600 },
    { id:712, name:"Jameson Crested", volume:"50 мл", price:3094, saleDay:1, salePrice:2300 },
    { id:713, name:"Jameson IPA Edition", volume:"50 мл", price:2794, saleDay:1, salePrice:2100 },
    { id:714, name:"Jameson Stout Edition", volume:"50 мл", price:2794, saleDay:1, salePrice:2100 },
    { id:715, name:"Jameson Orange", volume:"50 мл", price:2694, saleDay:1, salePrice:2000 },
    { id:716, name:"Jameson Cold Brew", volume:"50 мл", price:2694, saleDay:1, salePrice:2000 },
    { id:717, name:"Jameson Irish Whiskey", volume:"50 мл", price:2594, saleDay:1, salePrice:1900 },
    { id:718, name:"Tullamore D.E.W Original", volume:"50 мл", price:2594, saleDay:1, salePrice:1900 },
    { id:719, name:"Tullamore D.E.W Honey", volume:"50 мл", price:2594, saleDay:1, salePrice:1900 },
    { id:720, name:"Kilbeggan", volume:"50 мл", price:2594, saleDay:1, salePrice:1900 },
    { id:721, name:"Ballantines 7 YO", volume:"50 мл", price:2094, saleDay:1, salePrice:1600 },
    { id:722, name:"Ballantines Finest", volume:"50 мл", price:1794, saleDay:1, salePrice:1300 },
    { id:723, name:"Dewars Caribbean / Japanese / Portuguese 8YO", volume:"50 мл", price:2094, saleDay:1, salePrice:1500 },
    { id:724, name:"Dewars White Label", volume:"50 мл", price:1594, saleDay:1, salePrice:1100 },
    { id:725, name:"Jim Beam White", volume:"50 мл", price:2294, saleDay:1, salePrice:1700 },
    { id:726, name:"Jim Beam Black Cherry / Apple / Honey", volume:"50 мл", price:2394, saleDay:1, salePrice:1800 },
    { id:727, name:"Grants Triple Wood / Summer Orange", volume:"50 мл", price:1894, saleDay:1, salePrice:1400 },
    { id:728, name:"William Lawsons Spiced", volume:"50 мл", price:1594, saleDay:1, salePrice:1000 },
    { id:729, name:"William Lawsons", volume:"50 мл", price:1394, saleDay:1, salePrice:1000 },
    { id:730, name:"McClain", volume:"50 мл", price:1594, saleDay:1, salePrice:1100 },
    { id:731, name:"Clan McGregor", volume:"50 мл", price:1494, saleDay:1, salePrice:1000 },
  ]},
  { id:"krepkoe", name:"Крепкие напитки", emoji:"🥃", promoDay:1, items:[
    { id:740, name:"Jacques Senaux Green 70%", desc:"Абсент", volume:"50 мл", price:2794, saleDay:1, salePrice:2200 },
    { id:741, name:"Patron REPOSADO", desc:"Текила", volume:"50 мл", price:2994, saleDay:1, salePrice:2600 },
    { id:742, name:"Patron SILVER", desc:"Текила", volume:"50 мл", price:2794, saleDay:1, salePrice:2300 },
    { id:743, name:"San Jose Gold", desc:"Текила", volume:"50 мл", price:2194, saleDay:1, salePrice:1800 },
    { id:744, name:"San Jose Silver", desc:"Текила", volume:"50 мл", price:2194, saleDay:1, salePrice:1800 },
    { id:745, name:"Olmeca Gold", desc:"Текила", volume:"50 мл", price:1994, saleDay:1, salePrice:1500 },
    { id:746, name:"Olmeca Silver", desc:"Текила", volume:"50 мл", price:1894, saleDay:1, salePrice:1400 },
    { id:747, name:"Havana Club 7YO", desc:"Ром", volume:"50 мл", price:2494, saleDay:1, salePrice:1800 },
    { id:748, name:"Havana Club 3YO", desc:"Ром", volume:"50 мл", price:1394, saleDay:1, salePrice:1100 },
    { id:749, name:"Havana Club Cuban Spiced", desc:"Ром", volume:"50 мл", price:1794, saleDay:1, salePrice:1400 },
    { id:750, name:"Havana Club Especial", desc:"Ром", volume:"50 мл", price:1694, saleDay:1, salePrice:1200 },
    { id:751, name:"Captain Morgan Dark", desc:"Ром", volume:"50 мл", price:1894, saleDay:1, salePrice:1500 },
    { id:752, name:"Captain Morgan White", desc:"Ром", volume:"50 мл", price:1794, saleDay:1, salePrice:1400 },
    { id:753, name:"Captain Morgan Spiced Gold", desc:"Ром", volume:"50 мл", price:1794, saleDay:1, salePrice:1400 },
    { id:754, name:"Bacardi Reserva 8YO", desc:"Ром", volume:"50 мл", price:2094, saleDay:1, salePrice:1600 },
    { id:755, name:"Bacardi Carta Blanco / Carta Negra / Spiced", desc:"Ром", volume:"50 мл", price:1594, saleDay:1, salePrice:1100 },
    { id:756, name:"Bacardi Oakheart", desc:"Ром", volume:"50 мл", price:1494, saleDay:1, salePrice:1100 },
    { id:757, name:"Monkey 47", desc:"Джин", volume:"50 мл", price:4594, saleDay:1, salePrice:4000 },
    { id:758, name:"Bombay", desc:"Джин", volume:"50 мл", price:1994, saleDay:1, salePrice:1500 },
    { id:759, name:"Gordons Premium Pink", desc:"Джин", volume:"50 мл", price:1994, saleDay:1, salePrice:1500 },
    { id:760, name:"Gordons London Dry Gin", desc:"Джин", volume:"50 мл", price:1994, saleDay:1, salePrice:1500 },
    { id:761, name:"Beefeater", desc:"Джин", volume:"50 мл", price:1694, saleDay:1, salePrice:1200 },
    { id:762, name:"Beefeater Pink / Strawberry / Blood Orange", desc:"Джин", volume:"50 мл", price:1694, saleDay:1, salePrice:1200 },
    { id:763, name:"Martell VS GB", desc:"Коньяк", volume:"50 мл", price:3494, saleDay:1, salePrice:2800 },
    { id:764, name:"Арарат Akhtamar 10 YO", desc:"Бренди", volume:"50 мл", price:2894, saleDay:1, salePrice:2400 },
    { id:765, name:"Арарат Ани 7 YO", desc:"Бренди", volume:"50 мл", price:2494, saleDay:1, salePrice:2000 },
    { id:766, name:"Арарат Apricot / Cherry / Coffee", desc:"Бренди", volume:"50 мл", price:1994, saleDay:1, salePrice:1500 },
    { id:767, name:"Арарат *****", desc:"Бренди", volume:"50 мл", price:1794, saleDay:1, salePrice:1300 },
    { id:768, name:"Legend of Armenia 5 YO", desc:"Бренди", volume:"50 мл", price:1494, saleDay:1, salePrice:1100 },
    { id:769, name:"Казахстан Global Wine *****", desc:"Бренди", volume:"50 мл", price:1494, saleDay:1, salePrice:1100 },
    { id:770, name:"Казахстан Global Wine ***", desc:"Бренди", volume:"50 мл", price:1094, saleDay:1, salePrice:800 },
  ]},
  { id:"vodka", name:"Водка", emoji:"🥃", promoDay:1, items:[
    { id:780, name:"Reyka", volume:"50 мл", price:2894, saleDay:1, salePrice:2315 },
    { id:781, name:"Absolut Elyx", volume:"50 мл", price:2794, saleDay:1, salePrice:2235 },
    { id:782, name:"Grey Goose", volume:"50 мл", price:2594, saleDay:1, salePrice:2075 },
    { id:783, name:"Tito's Handmade", volume:"50 мл", price:2794, saleDay:1, salePrice:2235 },
    { id:784, name:"Smirnoff No.21", volume:"50 мл", price:1794, saleDay:1, salePrice:1435 },
    { id:785, name:"Finlandia", volume:"50 мл", price:1994, saleDay:1, salePrice:1595 },
    { id:786, name:"Absolut ассорти", volume:"50 мл", price:1794, saleDay:1, salePrice:1435 },
    { id:787, name:"Absolut Blue", volume:"50 мл", price:1794, saleDay:1, salePrice:1435 },
    { id:788, name:"Русский Стандарт Оригинал", volume:"50 мл", price:1794, saleDay:1, salePrice:1435 },
    { id:789, name:"Nemiroff De Luxe", volume:"50 мл", price:1694, saleDay:1, salePrice:1355 },
    { id:790, name:"Nemiroff Delicat", volume:"50 мл", price:1394, saleDay:1, salePrice:1115 },
    { id:791, name:"Tchaikovsky", volume:"50 мл", price:1494, saleDay:1, salePrice:1195 },
    { id:792, name:"Godunoff Black Edition", volume:"50 мл", price:1194, saleDay:1, salePrice:955 },
    { id:793, name:"Godunoff Platinum", volume:"50 мл", price:1094, saleDay:1, salePrice:875 },
    { id:794, name:"Kyzylzhar Legend of Kazakhstan", volume:"50 мл", price:1094, saleDay:1, salePrice:875 },
    { id:795, name:"Romanov", volume:"50 мл", price:1094, saleDay:1, salePrice:875 },
    { id:796, name:"Бульбаш", volume:"50 мл", price:1094, saleDay:1, salePrice:875 },
    { id:797, name:"Зелёная Марка", volume:"50 мл", price:1094, saleDay:1, salePrice:875 },
    { id:798, name:"Талка", volume:"50 мл", price:1094, saleDay:1, salePrice:875 },
    { id:799, name:"Morosha Sinevir", volume:"50 мл", price:894, saleDay:1, salePrice:715 },
    { id:800, name:"Хортица", volume:"50 мл", price:894, saleDay:1, salePrice:715 },
    { id:801, name:"Серебрянка", volume:"50 мл", price:994, saleDay:1, salePrice:795 },
    { id:802, name:"Qazaq Aragy", volume:"50 мл", price:894, saleDay:1, salePrice:715 },
    { id:803, name:"Khan The Conqueror Legend", volume:"50 мл", price:894, saleDay:1, salePrice:715 },
  ]},
  { id:"likery", name:"Ликёры & Вермуты", emoji:"🍸", promoDay:1, items:[
    { id:810, name:"Jagermeister Ice Cold Shot -18", volume:"50 мл", price:1994, saleDay:1, salePrice:1595 },
    { id:811, name:"Martini Fiero", volume:"100 мл", price:1994, saleDay:1, salePrice:1595 },
    { id:812, name:"Martini Bianco / Rosso / Extra Dry", volume:"100 мл", price:1794, saleDay:1, salePrice:1435 },
    { id:813, name:"Martini Reserva Bitter", volume:"100 мл", price:2294, saleDay:1, salePrice:1835 },
    { id:814, name:"Kahlua", volume:"50 мл", price:2394, saleDay:1, salePrice:1915 },
    { id:815, name:"Baileys Irish Cream", volume:"50 мл", price:2494, saleDay:1, salePrice:1995 },
  ]},
  { id:"kokteyli", name:"Коктейли", emoji:"🍹", promoDay:3, items:[
    { id:820, name:"CHE SHOT (6 шотов)", price:3494, saleDay:3, salePrice:3000 },
    { id:821, name:"Long Island Electric", price:3494, saleDay:3, salePrice:3000 },
    { id:822, name:"Long Island Iced Tea", price:3494, saleDay:3, salePrice:3000 },
    { id:823, name:"Negroni", price:3494, saleDay:3, salePrice:3000 },
    { id:824, name:"Tequila Sunrise", price:3494, saleDay:3, salePrice:3000 },
    { id:825, name:"Aperol Spritz", price:3494, saleDay:3, salePrice:3000 },
    { id:826, name:"Margarita", price:3294, saleDay:3, salePrice:2800 },
    { id:827, name:"B-53", price:3194, saleDay:3, salePrice:2600 },
    { id:828, name:"B-52", price:2994, saleDay:3, salePrice:2400 },
    { id:829, name:"Hiroshima", price:2994, saleDay:3, salePrice:2400 },
    { id:830, name:"Chilling Touch", price:2794, saleDay:3, salePrice:2200 },
    { id:831, name:"Piña Colada", price:2694, saleDay:3, salePrice:2200 },
    { id:832, name:"Mojito", price:2594, saleDay:3, salePrice:2000 },
    { id:833, name:"Белый Русский", price:2594, saleDay:3, salePrice:2000 },
    { id:834, name:"Чёрный Русский", price:2594, saleDay:3, salePrice:2000 },
    { id:835, name:"Куба Либре", price:2494, saleDay:3, salePrice:2000 },
    { id:836, name:"Голубая Лагуна", price:2294, saleDay:3, salePrice:2000 },
    { id:837, name:"Джин-тоник", price:2894, saleDay:3, salePrice:2200 },
    { id:838, name:"Мохито б/а", desc:"Безалкогольный", volume:"300 мл", price:1494, saleDay:3, salePrice:1195 },
    { id:839, name:"Клубника-Лайм б/а", desc:"Безалкогольный", volume:"300 мл", price:1794, saleDay:3, salePrice:1435 },
    { id:840, name:"Мандарин б/а", desc:"Безалкогольный", volume:"300 мл", price:1694, saleDay:3, salePrice:1355 },
    { id:841, name:"Лимонад Мохито", volume:"400 мл", price:2494, saleDay:3, salePrice:1995 },
    { id:842, name:"Лимонад Ягодный", volume:"400 мл", price:2494, saleDay:3, salePrice:1995 },
    { id:843, name:"Лимонад Цитрусовый", volume:"400 мл", price:2494, saleDay:3, salePrice:1995 },
    { id:844, name:"Лимонад Киви-ананас", volume:"400 мл", price:2494, saleDay:3, salePrice:1995 },
    { id:845, name:"Лимонад Клубника-маракуйя", volume:"400 мл", price:2494, saleDay:3, salePrice:1995 },
    { id:846, name:"Лимонад Блю Кюрасао", volume:"400 мл", price:2494, saleDay:3, salePrice:1995 },
    { id:847, name:"Молочный коктейль Клубничный", volume:"400 мл", price:2594, saleDay:3, salePrice:2075 },
    { id:848, name:"Молочный коктейль Банановый", volume:"400 мл", price:2594, saleDay:3, salePrice:2075 },
    { id:849, name:"Молочный коктейль Шоколадный", volume:"400 мл", price:2594, saleDay:3, salePrice:2075 },
    { id:850, name:"Морс Шиповник / Смородина / Облепиха", volume:"400 мл", price:2294, saleDay:3, salePrice:1835 },
  ]},
  { id:"igristye", name:"Игристые вина", emoji:"🥂", promoDay:4, items:[
    { id:860, name:"Gancia Asti DOCG", desc:"Италия, сладкое", volume:"0.75 л", price:19994, saleDay:4, salePrice:16000 },
    { id:861, name:"Serena Prosseco Extra Dry", desc:"Финляндия, сухое", volume:"0.75 л", price:19994, saleDay:4, salePrice:16000 },
    { id:862, name:"Serena Gran Cuvee 1881", desc:"Финляндия, сухое", volume:"0.75 л", price:14994, saleDay:4, salePrice:12000 },
    { id:863, name:"Martini Asti D.O.C", desc:"Италия, сладкое", volume:"0.75 л", price:14994, saleDay:4, salePrice:12000 },
    { id:864, name:"Martini Prosseco D.O.C", desc:"Италия, сухое", volume:"0.75 л", price:14994, saleDay:4, salePrice:12000 },
    { id:865, name:"Villa Cardini Lambrusco", desc:"Италия, сладкое", volume:"0.75 л", price:14994, saleDay:4, salePrice:12000 },
    { id:866, name:"Lambrusco Del Emilia", desc:"Италия, красное/белое/розовое", volume:"0.75 л", price:13994, saleDay:4, salePrice:11000 },
    { id:867, name:"Nua Spumante Moscato", desc:"Италия, сладкое", volume:"0.75 л", price:13994, saleDay:4, salePrice:11000 },
    { id:868, name:"Fiorelli Bianco / Spritz", desc:"Италия, сладкое", volume:"0.75 л", price:9994, saleDay:4, salePrice:8000 },
  ]},
  { id:"belvino", name:"Белые вина", emoji:"🍷", promoDay:4, items:[
    { id:870, name:"Sun Gate Chardonnay", desc:"США, сухое", volume:"0.75 л", price:16994, saleDay:4, salePrice:14000 },
    { id:871, name:"Loire Properites 360 Sauvignon Blanc", desc:"Франция, сухое", volume:"0.75 л", price:16994, saleDay:4, salePrice:14000 },
    { id:872, name:"Le Sweet Filou", desc:"Франция, полусладкое", volume:"0.75 л", price:14994, saleDay:4, salePrice:12000 },
    { id:873, name:"El Chivo Sauvignon Blanc", desc:"Чили, сухое", volume:"0.75 л", price:14994, saleDay:4, salePrice:12000 },
    { id:874, name:"Just Pinot Grigio", desc:"Испания, сухое", volume:"0.75 л", price:13994, saleDay:4, salePrice:11000 },
    { id:875, name:"El Sanches Blanco", desc:"Испания, полусладкое", volume:"0.75 л", price:9994, saleDay:4, salePrice:7000 },
    { id:876, name:"Piccola Nostra", desc:"Италия, полусладкое", volume:"0.75 л", price:9994, saleDay:4, salePrice:7000 },
  ]},
  { id:"krasvino", name:"Красные вина", emoji:"🍷", promoDay:4, items:[
    { id:880, name:"Sun Gate Zinfandel", desc:"США, сухое", volume:"0.75 л", price:16994, saleDay:4, salePrice:14000 },
    { id:881, name:"Le Sweet Filou", desc:"Франция, полусладкое", volume:"0.75 л", price:14994, saleDay:4, salePrice:12000 },
    { id:882, name:"El Chivo Merlot", desc:"Чили, сухое", volume:"0.75 л", price:14994, saleDay:4, salePrice:12000 },
    { id:883, name:"El Chivo Cabernet Sauvignon", desc:"Чили, сухое", volume:"0.75 л", price:14994, saleDay:4, salePrice:12000 },
    { id:884, name:"Just Cabernet Sauvignon", desc:"Испания, сухое", volume:"0.75 л", price:12994, saleDay:4, salePrice:11000 },
    { id:885, name:"El Sanches Tinto", desc:"Испания, полусладкое", volume:"0.75 л", price:9994, saleDay:4, salePrice:7000 },
    { id:886, name:"Piccola Nostra", desc:"Италия, полусладкое", volume:"0.75 л", price:9994, saleDay:4, salePrice:7000 },
    { id:887, name:"Киндзмараули", desc:"Грузия, красное полусладкое", volume:"0.75 л", price:15994, saleDay:4, salePrice:13000 },
    { id:888, name:"Цинандали", desc:"Грузия, белое полусладкое", volume:"0.75 л", price:12994, saleDay:4, salePrice:10000 },
    { id:889, name:"Алазанская долина", desc:"Грузия, красное полусладкое", volume:"0.75 л", price:12994, saleDay:4, salePrice:10000 },
    { id:890, name:"Алазанская долина белое", desc:"Грузия, белое полусладкое", volume:"0.75 л", price:12994, saleDay:4, salePrice:10000 },
    { id:891, name:"Just Pinot Grigio Rose", desc:"Испания, сухое розовое", volume:"0.75 л", price:12994, saleDay:4, salePrice:11000 },
    { id:892, name:"Castillo Lagomar", desc:"Красное / белое по бокалу", volume:"150 мл", price:1694, saleDay:4, salePrice:1355 },
    { id:893, name:"Домашнее вино", desc:"Красное / белое по бокалу", volume:"150 мл", price:1294, saleDay:4, salePrice:1035 },
  ]},
  { id:"kafe", name:"Кофе & Чай", emoji:"☕", promoDay:null, items:[
    { id:900, name:"Американо", volume:"210 мл", price:794 },
    { id:901, name:"Эспрессо", volume:"20 мл", price:794 },
    { id:902, name:"Капучино", volume:"330 мл", price:1294 },
    { id:903, name:"Латте", volume:"330 мл", price:1294 },
    { id:910, name:"Ташкентский чай", desc:"Чёрный чай с травами и специями", volume:"500 мл", price:1694 },
    { id:911, name:"Марокканский чай", desc:"Мятный чай", volume:"500 мл", price:1694 },
    { id:912, name:"Облепиха с мандарином", volume:"500 мл", price:1694 },
    { id:913, name:"Чай киви-лайм", volume:"500 мл", price:1694 },
    { id:914, name:"Имбирный с лимоном", volume:"500 мл", price:1694 },
    { id:915, name:"Клубника-смородина", volume:"500 мл", price:1694 },
    { id:916, name:"Чёрный чай", volume:"500 мл", price:1094 },
    { id:917, name:"Зелёный чай", volume:"500 мл", price:1094 },
  ]},
  { id:"bezalko", name:"Безалкогольные", emoji:"🧃", promoDay:null, items:[
    { id:950, name:"Coca Cola / Sprite / Fanta", volume:"1 л", price:1194 },
    { id:951, name:"Coca Cola / Sprite бутылка", volume:"0.25 л", price:794 },
    { id:952, name:"Bon Aqua", volume:"1 л", price:794 },
    { id:953, name:"Schweppes банка", volume:"0.44 л", price:1094 },
    { id:954, name:"Gorilla энергетик", volume:"0.25 л", price:1294 },
    { id:955, name:"Nabeghlavi минеральная", volume:"0.5 л", price:1694 },
    { id:956, name:"Tassay питьевая", volume:"0.5 л", price:1794 },
    { id:957, name:"Соки Piko", desc:"Яблоко / Апельсин / Томат / Вишня / Ананас", volume:"1 л", price:1694 },
  ]},
];
