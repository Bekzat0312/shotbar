const DAYS = ['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];

const KITCHEN_DEFAULT = [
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

const BAR_DEFAULT = [
  {id:'razliv',name:'Пиво разливное',emoji:'🍺',hidden:false,promoDay:2,items:[
    { id:620, name:'Чегулевское 0.4л', volume:'0.4 л', price:694, saleDay:2, salePrice:450 , hidden:false},
    { id:621, name:'Жатецкий Гусь 0.3л', desc:'Лёгкое, светлое', volume:'0.3 л', price:794, saleDay:2, salePrice:400 , hidden:false},
    { id:622, name:'Жатецкий Гусь 0.5л', desc:'Лёгкое, светлое', volume:'0.5 л', price:1194, saleDay:2, salePrice:700 , hidden:false},
    { id:623, name:'Bavaria 0.3л', volume:'0.3 л', price:1094, saleDay:2, salePrice:550 , hidden:false},
    { id:624, name:'Bavaria 0.5л', volume:'0.5 л', price:1794, saleDay:2, salePrice:1100 , hidden:false},
    { id:625, name:'Bremen 0.3л', volume:'0.3 л', price:694, saleDay:2, salePrice:350 , hidden:false},
    { id:626, name:'Bremen 0.5л', volume:'0.5 л', price:1094, saleDay:2, salePrice:700 , hidden:false},
    { id:627, name:'Немецкое 0.3л', volume:'0.3 л', price:794, saleDay:2, salePrice:400 , hidden:false},
    { id:628, name:'Немецкое 0.5л', volume:'0.5 л', price:1194, saleDay:2, salePrice:800 , hidden:false},
    { id:629, name:'Carlsberg 0.3л', volume:'0.3 л', price:1194, saleDay:2, salePrice:600 , hidden:false},
    { id:630, name:'Carlsberg 0.5л', volume:'0.5 л', price:1794, saleDay:2, salePrice:1400 , hidden:false},
    { id:631, name:'Kronenbourg 0.3л', volume:'0.3 л', price:1294, saleDay:2, salePrice:650 , hidden:false},
    { id:632, name:'Kronenbourg 0.5л', volume:'0.5 л', price:1994, saleDay:2, salePrice:1300 , hidden:false},
    { id:633, name:'Козел Тёмное 0.3л', volume:'0.3 л', price:794, saleDay:2, salePrice:400 , hidden:false},
    { id:634, name:'Козел Тёмное 0.5л', volume:'0.5 л', price:1294, saleDay:2, salePrice:800 , hidden:false},
    { id:635, name:'Жигули Барное 0.3л', volume:'0.3 л', price:794, saleDay:2, salePrice:400 , hidden:false},
    { id:636, name:'Жигули Барное 0.5л', volume:'0.5 л', price:1294, saleDay:2, salePrice:800 , hidden:false},
    { id:637, name:'Krusovice 0.3л', volume:'0.3 л', price:1094, saleDay:2, salePrice:550 , hidden:false},
    { id:638, name:'Krusovice 0.5л', volume:'0.5 л', price:1894, saleDay:2, salePrice:1200 , hidden:false},
    { id:639, name:'Чегулевское 1.6л', volume:'1.6 л', price:2294, saleDay:2, salePrice:1147 , hidden:false},
    { id:640, name:'Жатецкий Гусь 1.6л', volume:'1.6 л', price:3494, saleDay:2, salePrice:1747 , hidden:false},
    { id:641, name:'Bavaria 1.6л', volume:'1.6 л', price:5294, saleDay:2, salePrice:2647 , hidden:false},
    { id:642, name:'Чегулевское 3л', desc:'Башня', volume:'3 л', price:3994, saleDay:2, salePrice:1997 , hidden:false},
    { id:643, name:'Жатецкий Гусь 3л', desc:'Башня', volume:'3 л', price:6494, saleDay:2, salePrice:3247 , hidden:false},
    { id:644, name:'Bavaria 3л', desc:'Башня', volume:'3 л', price:9494, saleDay:2, salePrice:4747 , hidden:false},
    { id:645, name:'Bremen 3л', desc:'Башня', volume:'3 л', price:5994, saleDay:2, salePrice:2997 , hidden:false},
    { id:646, name:'Немецкое 3л', desc:'Башня', volume:'3 л', price:6494, saleDay:2, salePrice:3247 , hidden:false},
    { id:647, name:'Carlsberg 3л', desc:'Башня', volume:'3 л', price:9994, saleDay:2, salePrice:4997 , hidden:false},
    { id:648, name:'Kronenbourg 3л', desc:'Башня', volume:'3 л', price:9994, saleDay:2, salePrice:4997 , hidden:false},
    { id:649, name:'Козел Тёмное 3л', desc:'Башня', volume:'3 л', price:6494, saleDay:2, salePrice:3247 , hidden:false},
    { id:650, name:'Жигули Барное 3л', desc:'Башня', volume:'3 л', price:6494, saleDay:2, salePrice:3247 , hidden:false},
    { id:651, name:'Krusovice 3л', desc:'Башня', volume:'3 л', price:9994, saleDay:2, salePrice:4997 , hidden:false},
  ]},
  {id:'fasov',name:'Пиво бутылочное',emoji:'🍾',hidden:false,promoDay:2,items:[
    { id:660, name:'Bud', volume:'0.44 л', price:1994, saleDay:2, salePrice:997 , hidden:false},
    { id:661, name:'Heineken', volume:'0.5 л', price:1994, saleDay:2, salePrice:997 , hidden:false},
    { id:662, name:'Miller', volume:'0.33 л', price:1694, saleDay:2, salePrice:847 , hidden:false},
    { id:663, name:'London Pride', volume:'0.5 л', price:3794, saleDay:2, salePrice:1897 , hidden:false},
    { id:664, name:'McCallums Stout 4.1%', volume:'0.44 л', price:3794, saleDay:2, salePrice:1897 , hidden:false},
    { id:665, name:'Prazacka Charm', desc:'Светлое, нефильтрованное', volume:'0.5 л', price:3394, saleDay:2, salePrice:1697 , hidden:false},
    { id:666, name:'Staropramen Non-Alcoholic', desc:'Безалкогольное', volume:'0.33 л', price:2594, saleDay:2, salePrice:1297 , hidden:false},
    { id:667, name:'Балтика 0', desc:'Светлое безалкогольное', volume:'0.45 л', price:1294, saleDay:2, salePrice:647 , hidden:false},
    { id:668, name:'Жатецкий Гусь 0', desc:'Безалкогольное', volume:'0.43 л', price:1294, saleDay:2, salePrice:647 , hidden:false},
  ]},
  {id:'viski',name:'Виски',emoji:'🥃',hidden:false,promoDay:1,items:[
    { id:700, name:'The Glenlivet 12 YO', volume:'50 мл', price:4994, saleDay:1, salePrice:4200 , hidden:false},
    { id:701, name:"The Glenlivet Founder's Reserve", volume:'50 мл', price:4294, saleDay:1, salePrice:3500 , hidden:false},
    { id:702, name:'Glenfiddich 12 YO', volume:'50 мл', price:4994, saleDay:1, salePrice:4200 , hidden:false},
    { id:703, name:'Chivas Regal 18 YO', volume:'50 мл', price:5694, saleDay:1, salePrice:5000 , hidden:false},
    { id:704, name:'Chivas Regal 15 YO', volume:'50 мл', price:4494, saleDay:1, salePrice:3800 , hidden:false},
    { id:705, name:'Chivas Regal 12 YO', volume:'50 мл', price:3494, saleDay:1, salePrice:2500 , hidden:false},
    { id:706, name:'Monkey Shoulder', volume:'50 мл', price:3594, saleDay:1, salePrice:3000 , hidden:false},
    { id:707, name:'Johnnie Walker Black Label 12 YO', volume:'50 мл', price:2994, saleDay:1, salePrice:2500 , hidden:false},
    { id:708, name:'Johnnie Walker Red Label', volume:'50 мл', price:1794, saleDay:1, salePrice:1300 , hidden:false},
    { id:709, name:'Jack Daniels Old No.7', volume:'50 мл', price:2994, saleDay:1, salePrice:2300 , hidden:false},
    { id:710, name:'Jack Daniels Honey / Apple', volume:'50 мл', price:3094, saleDay:1, salePrice:2400 , hidden:false},
    { id:711, name:'Jameson Black Barrel', volume:'50 мл', price:3294, saleDay:1, salePrice:2600 , hidden:false},
    { id:712, name:'Jameson Crested', volume:'50 мл', price:3094, saleDay:1, salePrice:2300 , hidden:false},
    { id:713, name:'Jameson IPA Edition', volume:'50 мл', price:2794, saleDay:1, salePrice:2100 , hidden:false},
    { id:714, name:'Jameson Stout Edition', volume:'50 мл', price:2794, saleDay:1, salePrice:2100 , hidden:false},
    { id:715, name:'Jameson Orange', volume:'50 мл', price:2694, saleDay:1, salePrice:2000 , hidden:false},
    { id:716, name:'Jameson Cold Brew', volume:'50 мл', price:2694, saleDay:1, salePrice:2000 , hidden:false},
    { id:717, name:'Jameson Irish Whiskey', volume:'50 мл', price:2594, saleDay:1, salePrice:1900 , hidden:false},
    { id:718, name:'Tullamore D.E.W Original', volume:'50 мл', price:2594, saleDay:1, salePrice:1900 , hidden:false},
    { id:719, name:'Tullamore D.E.W Honey', volume:'50 мл', price:2594, saleDay:1, salePrice:1900 , hidden:false},
    { id:720, name:'Kilbeggan', volume:'50 мл', price:2594, saleDay:1, salePrice:1900 , hidden:false},
    { id:721, name:'Ballantines 7 YO', volume:'50 мл', price:2094, saleDay:1, salePrice:1600 , hidden:false},
    { id:722, name:'Ballantines Finest', volume:'50 мл', price:1794, saleDay:1, salePrice:1300 , hidden:false},
    { id:723, name:'Dewars Caribbean / Japanese / Portuguese 8YO', volume:'50 мл', price:2094, saleDay:1, salePrice:1500 , hidden:false},
    { id:724, name:'Dewars White Label', volume:'50 мл', price:1594, saleDay:1, salePrice:1100 , hidden:false},
    { id:725, name:'Jim Beam White', volume:'50 мл', price:2294, saleDay:1, salePrice:1700 , hidden:false},
    { id:726, name:'Jim Beam Black Cherry / Apple / Honey', volume:'50 мл', price:2394, saleDay:1, salePrice:1800 , hidden:false},
    { id:727, name:'Grants Triple Wood / Summer Orange', volume:'50 мл', price:1894, saleDay:1, salePrice:1400 , hidden:false},
    { id:728, name:'William Lawsons Spiced', volume:'50 мл', price:1594, saleDay:1, salePrice:1000 , hidden:false},
    { id:729, name:'William Lawsons', volume:'50 мл', price:1394, saleDay:1, salePrice:1000 , hidden:false},
    { id:730, name:'McClain', volume:'50 мл', price:1594, saleDay:1, salePrice:1100 , hidden:false},
    { id:731, name:'Clan McGregor', volume:'50 мл', price:1494, saleDay:1, salePrice:1000 , hidden:false},
  ]},
  {id:'krepkoe',name:'Крепкие напитки',emoji:'🥃',hidden:false,promoDay:1,items:[
    { id:740, name:'Jacques Senaux Green 70%', desc:'Абсент', volume:'50 мл', price:2794, saleDay:1, salePrice:2200 , hidden:false},
    { id:741, name:'Patron REPOSADO', desc:'Текила', volume:'50 мл', price:2994, saleDay:1, salePrice:2600 , hidden:false},
    { id:742, name:'Patron SILVER', desc:'Текила', volume:'50 мл', price:2794, saleDay:1, salePrice:2300 , hidden:false},
    { id:743, name:'San Jose Gold', desc:'Текила', volume:'50 мл', price:2194, saleDay:1, salePrice:1800 , hidden:false},
    { id:744, name:'San Jose Silver', desc:'Текила', volume:'50 мл', price:2194, saleDay:1, salePrice:1800 , hidden:false},
    { id:745, name:'Olmeca Gold', desc:'Текила', volume:'50 мл', price:1994, saleDay:1, salePrice:1500 , hidden:false},
    { id:746, name:'Olmeca Silver', desc:'Текила', volume:'50 мл', price:1894, saleDay:1, salePrice:1400 , hidden:false},
    { id:747, name:'Havana Club 7YO', desc:'Ром', volume:'50 мл', price:2494, saleDay:1, salePrice:1800 , hidden:false},
    { id:748, name:'Havana Club 3YO', desc:'Ром', volume:'50 мл', price:1394, saleDay:1, salePrice:1100 , hidden:false},
    { id:749, name:'Havana Club Cuban Spiced', desc:'Ром', volume:'50 мл', price:1794, saleDay:1, salePrice:1400 , hidden:false},
    { id:750, name:'Havana Club Especial', desc:'Ром', volume:'50 мл', price:1694, saleDay:1, salePrice:1200 , hidden:false},
    { id:751, name:'Captain Morgan Dark', desc:'Ром', volume:'50 мл', price:1894, saleDay:1, salePrice:1500 , hidden:false},
    { id:752, name:'Captain Morgan White', desc:'Ром', volume:'50 мл', price:1794, saleDay:1, salePrice:1400 , hidden:false},
    { id:753, name:'Captain Morgan Spiced Gold', desc:'Ром', volume:'50 мл', price:1794, saleDay:1, salePrice:1400 , hidden:false},
    { id:754, name:'Bacardi Reserva 8YO', desc:'Ром', volume:'50 мл', price:2094, saleDay:1, salePrice:1600 , hidden:false},
    { id:755, name:'Bacardi Carta Blanco / Carta Negra / Spiced', desc:'Ром', volume:'50 мл', price:1594, saleDay:1, salePrice:1100 , hidden:false},
    { id:756, name:'Bacardi Oakheart', desc:'Ром', volume:'50 мл', price:1494, saleDay:1, salePrice:1100 , hidden:false},
    { id:757, name:'Monkey 47', desc:'Джин', volume:'50 мл', price:4594, saleDay:1, salePrice:4000 , hidden:false},
    { id:758, name:'Bombay', desc:'Джин', volume:'50 мл', price:1994, saleDay:1, salePrice:1500 , hidden:false},
    { id:759, name:'Gordons Premium Pink', desc:'Джин', volume:'50 мл', price:1994, saleDay:1, salePrice:1500 , hidden:false},
    { id:760, name:'Gordons London Dry Gin', desc:'Джин', volume:'50 мл', price:1994, saleDay:1, salePrice:1500 , hidden:false},
    { id:761, name:'Beefeater', desc:'Джин', volume:'50 мл', price:1694, saleDay:1, salePrice:1200 , hidden:false},
    { id:762, name:'Beefeater Pink / Strawberry / Blood Orange', desc:'Джин', volume:'50 мл', price:1694, saleDay:1, salePrice:1200 , hidden:false},
    { id:763, name:'Martell VS GB', desc:'Коньяк', volume:'50 мл', price:3494, saleDay:1, salePrice:2800 , hidden:false},
    { id:764, name:'Арарат Akhtamar 10 YO', desc:'Бренди', volume:'50 мл', price:2894, saleDay:1, salePrice:2400 , hidden:false},
    { id:765, name:'Арарат Ани 7 YO', desc:'Бренди', volume:'50 мл', price:2494, saleDay:1, salePrice:2000 , hidden:false},
    { id:766, name:'Арарат Apricot / Cherry / Coffee', desc:'Бренди', volume:'50 мл', price:1994, saleDay:1, salePrice:1500 , hidden:false},
    { id:767, name:'Арарат *****', desc:'Бренди', volume:'50 мл', price:1794, saleDay:1, salePrice:1300 , hidden:false},
    { id:768, name:'Legend of Armenia 5 YO', desc:'Бренди', volume:'50 мл', price:1494, saleDay:1, salePrice:1100 , hidden:false},
    { id:769, name:'Казахстан Global Wine *****', desc:'Бренди', volume:'50 мл', price:1494, saleDay:1, salePrice:1100 , hidden:false},
    { id:770, name:'Казахстан Global Wine ***', desc:'Бренди', volume:'50 мл', price:1094, saleDay:1, salePrice:800 , hidden:false},
  ]},
  {id:'vodka',name:'Водка',emoji:'🥃',hidden:false,promoDay:1,items:[
    { id:780, name:'Reyka', volume:'50 мл', price:2894, saleDay:1, salePrice:2315 , hidden:false},
    { id:781, name:'Absolut Elyx', volume:'50 мл', price:2794, saleDay:1, salePrice:2235 , hidden:false},
    { id:782, name:'Grey Goose', volume:'50 мл', price:2594, saleDay:1, salePrice:2075 , hidden:false},
    { id:783, name:"Tito's Handmade", volume:'50 мл', price:2794, saleDay:1, salePrice:2235 , hidden:false},
    { id:784, name:'Smirnoff No.21', volume:'50 мл', price:1794, saleDay:1, salePrice:1435 , hidden:false},
    { id:785, name:'Finlandia', volume:'50 мл', price:1994, saleDay:1, salePrice:1595 , hidden:false},
    { id:786, name:'Absolut ассорти', volume:'50 мл', price:1794, saleDay:1, salePrice:1435 , hidden:false},
    { id:787, name:'Absolut Blue', volume:'50 мл', price:1794, saleDay:1, salePrice:1435 , hidden:false},
    { id:788, name:'Русский Стандарт Оригинал', volume:'50 мл', price:1794, saleDay:1, salePrice:1435 , hidden:false},
    { id:789, name:'Nemiroff De Luxe', volume:'50 мл', price:1694, saleDay:1, salePrice:1355 , hidden:false},
    { id:790, name:'Nemiroff Delicat', volume:'50 мл', price:1394, saleDay:1, salePrice:1115 , hidden:false},
    { id:791, name:'Tchaikovsky', volume:'50 мл', price:1494, saleDay:1, salePrice:1195 , hidden:false},
    { id:792, name:'Godunoff Black Edition', volume:'50 мл', price:1194, saleDay:1, salePrice:955 , hidden:false},
    { id:793, name:'Godunoff Platinum', volume:'50 мл', price:1094, saleDay:1, salePrice:875 , hidden:false},
    { id:794, name:'Kyzylzhar Legend of Kazakhstan', volume:'50 мл', price:1094, saleDay:1, salePrice:875 , hidden:false},
    { id:795, name:'Romanov', volume:'50 мл', price:1094, saleDay:1, salePrice:875 , hidden:false},
    { id:796, name:'Бульбаш', volume:'50 мл', price:1094, saleDay:1, salePrice:875 , hidden:false},
    { id:797, name:'Зелёная Марка', volume:'50 мл', price:1094, saleDay:1, salePrice:875 , hidden:false},
    { id:798, name:'Талка', volume:'50 мл', price:1094, saleDay:1, salePrice:875 , hidden:false},
    { id:799, name:'Morosha Sinevir', volume:'50 мл', price:894, saleDay:1, salePrice:715 , hidden:false},
    { id:800, name:'Хортица', volume:'50 мл', price:894, saleDay:1, salePrice:715 , hidden:false},
    { id:801, name:'Серебрянка', volume:'50 мл', price:994, saleDay:1, salePrice:795 , hidden:false},
    { id:802, name:'Qazaq Aragy', volume:'50 мл', price:894, saleDay:1, salePrice:715 , hidden:false},
    { id:803, name:'Khan The Conqueror Legend', volume:'50 мл', price:894, saleDay:1, salePrice:715 , hidden:false},
  ]},
  {id:'likery',name:'Ликёры & Вермуты',emoji:'🍸',hidden:false,promoDay:1,items:[
    { id:810, name:'Jagermeister Ice Cold Shot -18', volume:'50 мл', price:1994, saleDay:1, salePrice:1595 , hidden:false},
    { id:811, name:'Martini Fiero', volume:'100 мл', price:1994, saleDay:1, salePrice:1595 , hidden:false},
    { id:812, name:'Martini Bianco / Rosso / Extra Dry', volume:'100 мл', price:1794, saleDay:1, salePrice:1435 , hidden:false},
    { id:813, name:'Martini Reserva Bitter', volume:'100 мл', price:2294, saleDay:1, salePrice:1835 , hidden:false},
    { id:814, name:'Kahlua', volume:'50 мл', price:2394, saleDay:1, salePrice:1915 , hidden:false},
    { id:815, name:'Baileys Irish Cream', volume:'50 мл', price:2494, saleDay:1, salePrice:1995 , hidden:false},
  ]},
  {id:'kokteyli',name:'Коктейли',emoji:'🍹',hidden:false,promoDay:3,items:[
    { id:820, name:'CHE SHOT (6 шотов)', price:3494, saleDay:3, salePrice:3000 , hidden:false},
    { id:821, name:'Long Island Electric', price:3494, saleDay:3, salePrice:3000 , hidden:false},
    { id:822, name:'Long Island Iced Tea', price:3494, saleDay:3, salePrice:3000 , hidden:false},
    { id:823, name:'Negroni', price:3494, saleDay:3, salePrice:3000 , hidden:false},
    { id:824, name:'Tequila Sunrise', price:3494, saleDay:3, salePrice:3000 , hidden:false},
    { id:825, name:'Aperol Spritz', price:3494, saleDay:3, salePrice:3000 , hidden:false},
    { id:826, name:'Margarita', price:3294, saleDay:3, salePrice:2800 , hidden:false},
    { id:827, name:'B-53', price:3194, saleDay:3, salePrice:2600 , hidden:false},
    { id:828, name:'B-52', price:2994, saleDay:3, salePrice:2400 , hidden:false},
    { id:829, name:'Hiroshima', price:2994, saleDay:3, salePrice:2400 , hidden:false},
    { id:830, name:'Chilling Touch', price:2794, saleDay:3, salePrice:2200 , hidden:false},
    { id:831, name:'Piña Colada', price:2694, saleDay:3, salePrice:2200 , hidden:false},
    { id:832, name:'Mojito', price:2594, saleDay:3, salePrice:2000 , hidden:false},
    { id:833, name:'Белый Русский', price:2594, saleDay:3, salePrice:2000 , hidden:false},
    { id:834, name:'Чёрный Русский', price:2594, saleDay:3, salePrice:2000 , hidden:false},
    { id:835, name:'Куба Либре', price:2494, saleDay:3, salePrice:2000 , hidden:false},
    { id:836, name:'Голубая Лагуна', price:2294, saleDay:3, salePrice:2000 , hidden:false},
    { id:837, name:'Джин-тоник', price:2894, saleDay:3, salePrice:2200 , hidden:false},
    { id:838, name:'Мохито б/а', desc:'Безалкогольный', volume:'300 мл', price:1494, saleDay:3, salePrice:1195 , hidden:false},
    { id:839, name:'Клубника-Лайм б/а', desc:'Безалкогольный', volume:'300 мл', price:1794, saleDay:3, salePrice:1435 , hidden:false},
    { id:840, name:'Мандарин б/а', desc:'Безалкогольный', volume:'300 мл', price:1694, saleDay:3, salePrice:1355 , hidden:false},
    { id:841, name:'Лимонад Мохито', volume:'400 мл', price:2494, saleDay:3, salePrice:1995 , hidden:false},
    { id:842, name:'Лимонад Ягодный', volume:'400 мл', price:2494, saleDay:3, salePrice:1995 , hidden:false},
    { id:843, name:'Лимонад Цитрусовый', volume:'400 мл', price:2494, saleDay:3, salePrice:1995 , hidden:false},
    { id:844, name:'Лимонад Киви-ананас', volume:'400 мл', price:2494, saleDay:3, salePrice:1995 , hidden:false},
    { id:845, name:'Лимонад Клубника-маракуйя', volume:'400 мл', price:2494, saleDay:3, salePrice:1995 , hidden:false},
    { id:846, name:'Лимонад Блю Кюрасао', volume:'400 мл', price:2494, saleDay:3, salePrice:1995 , hidden:false},
    { id:847, name:'Молочный коктейль Клубничный', volume:'400 мл', price:2594, saleDay:3, salePrice:2075 , hidden:false},
    { id:848, name:'Молочный коктейль Банановый', volume:'400 мл', price:2594, saleDay:3, salePrice:2075 , hidden:false},
    { id:849, name:'Молочный коктейль Шоколадный', volume:'400 мл', price:2594, saleDay:3, salePrice:2075 , hidden:false},
    { id:850, name:'Морс Шиповник / Смородина / Облепиха', volume:'400 мл', price:2294, saleDay:3, salePrice:1835 , hidden:false},
  ]},
  {id:'igristye',name:'Игристые вина',emoji:'🥂',hidden:false,promoDay:4,items:[
    { id:860, name:'Gancia Asti DOCG', desc:'Италия, сладкое', volume:'0.75 л', price:19994, saleDay:4, salePrice:16000 , hidden:false},
    { id:861, name:'Serena Prosseco Extra Dry', desc:'Финляндия, сухое', volume:'0.75 л', price:19994, saleDay:4, salePrice:16000 , hidden:false},
    { id:862, name:'Serena Gran Cuvee 1881', desc:'Финляндия, сухое', volume:'0.75 л', price:14994, saleDay:4, salePrice:12000 , hidden:false},
    { id:863, name:'Martini Asti D.O.C', desc:'Италия, сладкое', volume:'0.75 л', price:14994, saleDay:4, salePrice:12000 , hidden:false},
    { id:864, name:'Martini Prosseco D.O.C', desc:'Италия, сухое', volume:'0.75 л', price:14994, saleDay:4, salePrice:12000 , hidden:false},
    { id:865, name:'Villa Cardini Lambrusco', desc:'Италия, сладкое', volume:'0.75 л', price:14994, saleDay:4, salePrice:12000 , hidden:false},
    { id:866, name:'Lambrusco Del Emilia', desc:'Италия, красное/белое/розовое', volume:'0.75 л', price:13994, saleDay:4, salePrice:11000 , hidden:false},
    { id:867, name:'Nua Spumante Moscato', desc:'Италия, сладкое', volume:'0.75 л', price:13994, saleDay:4, salePrice:11000 , hidden:false},
    { id:868, name:'Fiorelli Bianco / Spritz', desc:'Италия, сладкое', volume:'0.75 л', price:9994, saleDay:4, salePrice:8000 , hidden:false},
  ]},
  {id:'belvino',name:'Белые вина',emoji:'🍷',hidden:false,promoDay:4,items:[
    { id:870, name:'Sun Gate Chardonnay', desc:'США, сухое', volume:'0.75 л', price:16994, saleDay:4, salePrice:14000 , hidden:false},
    { id:871, name:'Loire Properites 360 Sauvignon Blanc', desc:'Франция, сухое', volume:'0.75 л', price:16994, saleDay:4, salePrice:14000 , hidden:false},
    { id:872, name:'Le Sweet Filou', desc:'Франция, полусладкое', volume:'0.75 л', price:14994, saleDay:4, salePrice:12000 , hidden:false},
    { id:873, name:'El Chivo Sauvignon Blanc', desc:'Чили, сухое', volume:'0.75 л', price:14994, saleDay:4, salePrice:12000 , hidden:false},
    { id:874, name:'Just Pinot Grigio', desc:'Испания, сухое', volume:'0.75 л', price:13994, saleDay:4, salePrice:11000 , hidden:false},
    { id:875, name:'El Sanches Blanco', desc:'Испания, полусладкое', volume:'0.75 л', price:9994, saleDay:4, salePrice:7000 , hidden:false},
    { id:876, name:'Piccola Nostra', desc:'Италия, полусладкое', volume:'0.75 л', price:9994, saleDay:4, salePrice:7000 , hidden:false},
  ]},
  {id:'krasvino',name:'Красные вина',emoji:'🍷',hidden:false,promoDay:4,items:[
    { id:880, name:'Sun Gate Zinfandel', desc:'США, сухое', volume:'0.75 л', price:16994, saleDay:4, salePrice:14000 , hidden:false},
    { id:881, name:'Le Sweet Filou', desc:'Франция, полусладкое', volume:'0.75 л', price:14994, saleDay:4, salePrice:12000 , hidden:false},
    { id:882, name:'El Chivo Merlot', desc:'Чили, сухое', volume:'0.75 л', price:14994, saleDay:4, salePrice:12000 , hidden:false},
    { id:883, name:'El Chivo Cabernet Sauvignon', desc:'Чили, сухое', volume:'0.75 л', price:14994, saleDay:4, salePrice:12000 , hidden:false},
    { id:884, name:'Just Cabernet Sauvignon', desc:'Испания, сухое', volume:'0.75 л', price:12994, saleDay:4, salePrice:11000 , hidden:false},
    { id:885, name:'El Sanches Tinto', desc:'Испания, полусладкое', volume:'0.75 л', price:9994, saleDay:4, salePrice:7000 , hidden:false},
    { id:886, name:'Piccola Nostra', desc:'Италия, полусладкое', volume:'0.75 л', price:9994, saleDay:4, salePrice:7000 , hidden:false},
    { id:887, name:'Киндзмараули', desc:'Грузия, красное полусладкое', volume:'0.75 л', price:15994, saleDay:4, salePrice:13000 , hidden:false},
    { id:888, name:'Цинандали', desc:'Грузия, белое полусладкое', volume:'0.75 л', price:12994, saleDay:4, salePrice:10000 , hidden:false},
    { id:889, name:'Алазанская долина', desc:'Грузия, красное полусладкое', volume:'0.75 л', price:12994, saleDay:4, salePrice:10000 , hidden:false},
    { id:890, name:'Алазанская долина белое', desc:'Грузия, белое полусладкое', volume:'0.75 л', price:12994, saleDay:4, salePrice:10000 , hidden:false},
    { id:891, name:'Just Pinot Grigio Rose', desc:'Испания, сухое розовое', volume:'0.75 л', price:12994, saleDay:4, salePrice:11000 , hidden:false},
    { id:892, name:'Castillo Lagomar', desc:'Красное / белое по бокалу', volume:'150 мл', price:1694, saleDay:4, salePrice:1355 , hidden:false},
    { id:893, name:'Домашнее вино', desc:'Красное / белое по бокалу', volume:'150 мл', price:1294, saleDay:4, salePrice:1035 , hidden:false},
  ]},
  {id:'kafe',name:'Кофе & Чай',emoji:'☕',hidden:false,promoDay:null,items:[
    { id:900, name:'Американо', volume:'210 мл', price:794 , hidden:false},
    { id:901, name:'Эспрессо', volume:'20 мл', price:794 , hidden:false},
    { id:902, name:'Капучино', volume:'330 мл', price:1294 , hidden:false},
    { id:903, name:'Латте', volume:'330 мл', price:1294 , hidden:false},
    { id:910, name:'Ташкентский чай', desc:'Чёрный чай с травами и специями', volume:'500 мл', price:1694 , hidden:false},
    { id:911, name:'Марокканский чай', desc:'Мятный чай', volume:'500 мл', price:1694 , hidden:false},
    { id:912, name:'Облепиха с мандарином', volume:'500 мл', price:1694 , hidden:false},
    { id:913, name:'Чай киви-лайм', volume:'500 мл', price:1694 , hidden:false},
    { id:914, name:'Имбирный с лимоном', volume:'500 мл', price:1694 , hidden:false},
    { id:915, name:'Клубника-смородина', volume:'500 мл', price:1694 , hidden:false},
    { id:916, name:'Чёрный чай', volume:'500 мл', price:1094 , hidden:false},
    { id:917, name:'Зелёный чай', volume:'500 мл', price:1094 , hidden:false},
  ]},
  {id:'bezalko',name:'Безалкогольные',emoji:'🧃',hidden:false,promoDay:null,items:[
    { id:950, name:'Coca Cola / Sprite / Fanta', volume:'1 л', price:1194 , hidden:false},
    { id:951, name:'Coca Cola / Sprite бутылка', volume:'0.25 л', price:794 , hidden:false},
    { id:952, name:'Bon Aqua', volume:'1 л', price:794 , hidden:false},
    { id:953, name:'Schweppes банка', volume:'0.44 л', price:1094 , hidden:false},
    { id:954, name:'Gorilla энергетик', volume:'0.25 л', price:1294 , hidden:false},
    { id:955, name:'Nabeghlavi минеральная', volume:'0.5 л', price:1694 , hidden:false},
    { id:956, name:'Tassay питьевая', volume:'0.5 л', price:1794 , hidden:false},
    { id:957, name:'Соки Piko', desc:'Яблоко / Апельсин / Томат / Вишня / Ананас', volume:'1 л', price:1694 , hidden:false},
  ]},
];

// Версия данных — увеличивайте при добавлении новых позиций в DEFAULT,
// чтобы у всех устройств сбросился localStorage на полный актуальный список.
const DATA_VERSION = '4';
(function migrateData() {
  const stored = localStorage.getItem('chechil_data_version');
  if (stored !== DATA_VERSION) {
    // Новая версия данных — очищаем старый урезанный кэш
    localStorage.removeItem('chechil_menu');
    localStorage.removeItem('chechil_bar');
    localStorage.setItem('chechil_data_version', DATA_VERSION);
  }
})();

let kitchenData = JSON.parse(localStorage.getItem('chechil_menu')||'null') || KITCHEN_DEFAULT;
let barData     = JSON.parse(localStorage.getItem('chechil_bar')||'null')  || BAR_DEFAULT;
let activeTab = 'kitchen', activeCatId = null, editCtx = null, searchQ = '', _selDay = null;
let currentUser = null;

function save(){
  try {
    const v = Date.now().toString();
    localStorage.setItem('chechil_menu', JSON.stringify(kitchenData));
    localStorage.setItem('chechil_bar', JSON.stringify(barData));
    localStorage.setItem('chechil_menu_version', v);
  } catch(e) {
    if (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED') {
      alert('⚠️ localStorage переполнен!\n\nСкорее всего, сохранено старое фото в формате base64 — оно занимает много места.\n\nЧто сделать:\n1. Найдите позицию с base64 в поле фото (начинается с data:image)\n2. Удалите base64 и загрузите фото через Cloudinary (кнопка 📤 Загрузить)\n3. Сохраните снова.');
    } else {
      alert('Ошибка сохранения: ' + e.message);
    }
  }
}
function getData(){ return activeTab==='kitchen' ? kitchenData : barData; }
function setData(d){ if(activeTab==='kitchen') kitchenData=d; else barData=d; }
function isBar(){ return activeTab==='bar'; }
function nextId(){ return Date.now(); }
function escH(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

function notify(msg){
  const n=document.createElement('div'); n.className='notif';
  n.innerHTML=`<div class="nd"></div>${msg}`; document.body.appendChild(n);
  setTimeout(()=>n.remove(),2500);
}

function toggleSidebar(){ document.querySelector('.layout').classList.toggle('sb-open'); }
function closeSidebar(){ document.querySelector('.layout').classList.remove('sb-open'); }

// =====================
// АКЦИИ (localStorage: chechil_promos)
// =====================
const PROMO_DAYS_NAMES = ['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];
const PROMO_DAYS_FULL  = ['Воскресенье','Понедельник','Вторник','Среда','Четверг','Пятница','Суббота'];

const DEFAULT_PROMOS = {
  happyHours: { enabled: true,  from: '13:00', to: '18:00', discount: 20, label: 'Счастливые часы' },
  freeDelivery: { enabled: true, minSum: 20000 },
  daily: [
    { id: 1, day: 1, icon: '🥃', name: 'Крепкий понедельник', desc: 'Спеццены на крепкий алкоголь', badge: '' },
    { id: 2, day: 2, icon: '🍺', name: 'Пивной вторник',      desc: 'Пиво за полцены!',             badge: '−50%' },
    { id: 3, day: 3, icon: '🍹', name: 'Коктейльная среда',   desc: 'Спеццены на коктейли',         badge: '' },
    { id: 4, day: 4, icon: '🍷', name: 'Винный четверг',      desc: 'Спеццены на вино',             badge: '' },
  ],
  itemDeals: [],
  banners: [],
  rules: {
    barPromoBlocksHH: true,
    hhBlocksFreeDelivery: true,
    barPromoBlocksFreeDelivery: true,
  }
};

function loadPromos() {
  try { return JSON.parse(localStorage.getItem('chechil_promos') || 'null') || DEFAULT_PROMOS; }
  catch(e) { return DEFAULT_PROMOS; }
}
function savePromos(p) {
  localStorage.setItem('chechil_promos', JSON.stringify(p));
  notify('✅ Акции сохранены');
}
let promosData = loadPromos();
// Миграция: гарантируем наличие массивов для старых сохранений
if (!Array.isArray(promosData.daily)) promosData.daily = [];
if (!Array.isArray(promosData.itemDeals)) promosData.itemDeals = [];
if (!Array.isArray(promosData.banners)) promosData.banners = [];
if (!promosData.rules) promosData.rules = { ...DEFAULT_PROMOS.rules };

