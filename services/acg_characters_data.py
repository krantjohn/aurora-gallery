"""
Universal ACG Character & Alias Knowledge Base
Contains thousands of curated mappings for mainstream anime characters, game characters,
nicknames, common typos, official Japanese Pixiv names, and standard Booru tags.
"""

from typing import List, Dict, Any

ACG_CHARACTERS_DATA: List[Dict[str, Any]] = [
    # ==========================================
    # 1. 经典与热播日本动漫 (Mainstream Anime)
    # ==========================================
    # --- 樱花庄的宠物女孩 (The Pet Girl of Sakurasou) ---
    {
        "name": "椎名真白",
        "game": "樱花庄的宠物女孩",
        "booru_tags": ["shiina_mashiro", "shiina_mashiro_(sakurasou)"],
        "pixiv_tag": "椎名ましろ",
        "aliases": ["真白", "椎名ましろ", "Mashiro Shiina", "shiina mashiro", "椎名白"]
    },
    {
        "name": "青山七海",
        "game": "樱花庄的宠物女孩",
        "booru_tags": ["aoyama_nanami"],
        "pixiv_tag": "青山七海",
        "aliases": ["七海", "Nanami Aoyama"]
    },
    {
        "name": "上井草美咲",
        "game": "樱花庄的宠物女孩",
        "booru_tags": ["kamiigusa_misaki"],
        "pixiv_tag": "上井草美咲",
        "aliases": ["美咲学姐", "Misaki Kamiigusa"]
    },

    # --- 电锯人 / 链锯人 (Chainsaw Man) ---
    {
        "name": "玛奇玛",
        "game": "电锯人",
        "booru_tags": ["makima_(chainsaw_man)", "makima"],
        "pixiv_tag": "マキマ",
        "aliases": ["玛琪玛", "坏女人", "支配之恶魔", "支配恶魔", "Makima", "マキマ", "玛奇马"]
    },
    {
        "name": "帕瓦",
        "game": "电锯人",
        "booru_tags": ["power_(chainsaw_man)", "power"],
        "pixiv_tag": "パワー(チェンソーマン)",
        "aliases": ["血之恶魔", "Power", "パワー", "帕瓦大总统"]
    },
    {
        "name": "蕾塞",
        "game": "电锯人",
        "booru_tags": ["reze_(chainsaw_man)", "reze"],
        "pixiv_tag": "レゼ",
        "aliases": ["炸弹恶魔", "Reze", "レゼ"]
    },
    {
        "name": "早川秋",
        "game": "电锯人",
        "booru_tags": ["hayakawa_aki", "hayakawa_aki_(chainsaw_man)"],
        "pixiv_tag": "早川アキ",
        "aliases": ["秋", "Aki Hayakawa"]
    },
    {
        "name": "电次",
        "game": "电锯人",
        "booru_tags": ["denji_(chainsaw_man)", "denji"],
        "pixiv_tag": "デンジ(チェンソーマン)",
        "aliases": ["电锯人", "Denji", "デンジ"]
    },
    {
        "name": "三鹰朝",
        "game": "电锯人",
        "booru_tags": ["mitaka_asa", "mitaka_asa_(chainsaw_man)", "yoru_(chainsaw_man)"],
        "pixiv_tag": "三鷹アサ",
        "aliases": ["夜", "战争恶魔", "Asa Mitaka"]
    },
    {
        "name": "东山小红",
        "game": "电锯人",
        "booru_tags": ["higashiyama_kobeni", "higashiyama_kobeni_(chainsaw_man)"],
        "pixiv_tag": "東山コベニ",
        "aliases": ["小红", "Kobeni Higashiyama"]
    },
    {
        "name": "姬野",
        "game": "电锯人",
        "booru_tags": ["himeno_(chainsaw_man)", "himeno"],
        "pixiv_tag": "姫野(チェンソーマン)",
        "aliases": ["姬野前辈", "Himeno"]
    },

    # --- 某科学的超电磁炮 / 魔法禁书目录 (Toaru Project) ---
    {
        "name": "御坂美琴",
        "game": "某科学的超电磁炮",
        "booru_tags": ["misaka_mikoto", "misaka_mikoto_(toaru)"],
        "pixiv_tag": "御坂美琴",
        "aliases": ["炮姐", "御坂真琴", "超电磁炮", "美琴", "Mikoto Misaka", "misaka mikoto", "短发琴", "安全裤"]
    },
    {
        "name": "白井黑子",
        "game": "某科学的超电磁炮",
        "booru_tags": ["shirai_kuroko", "shirai_kuroko_(toaru)"],
        "pixiv_tag": "白井黒子",
        "aliases": ["黑子", "淑女变态", "Kuroko Shirai"]
    },
    {
        "name": "食蜂操祈",
        "game": "某科学的超电磁炮",
        "booru_tags": ["shokuhou_misaki", "shokuhou_misaki_(toaru)"],
        "pixiv_tag": "食蜂操祈",
        "aliases": ["心理掌握", "女王", "食蜂", "Misaki Shokuhou"]
    },
    {
        "name": "茵蒂克丝",
        "game": "魔法禁书目录",
        "booru_tags": ["index_(toaru)", "index"],
        "pixiv_tag": "インデックス(とある)",
        "aliases": ["小黄书", "Index", "禁书目录"]
    },
    {
        "name": "佐天泪子",
        "game": "某科学的超电磁炮",
        "booru_tags": ["saten_ruiko", "saten_ruiko_(toaru)"],
        "pixiv_tag": "佐天涙子",
        "aliases": ["泪子", "掀裙狂魔", "Ruiko Saten"]
    },
    {
        "name": "初春饰利",
        "game": "某科学的超电磁炮",
        "booru_tags": ["uiharu_kazari", "uiharu_kazari_(toaru)"],
        "pixiv_tag": "初春飾利",
        "aliases": ["初春", "头顶花瓶", "Kazari Uiharu"]
    },
    {
        "name": "一方通行",
        "game": "魔法禁书目录",
        "booru_tags": ["accelerator_(toaru)", "accelerator"],
        "pixiv_tag": "一方通行",
        "aliases": ["大爷", "白毛大爷", "Accelerator", "铃科百合子"]
    },
    {
        "name": "上条当麻",
        "game": "魔法禁书目录",
        "booru_tags": ["kamijou_touma", "kamijou_touma_(toaru)"],
        "pixiv_tag": "上条当麻",
        "aliases": ["当麻", "把妹手", "幻杀", "Touma Kamijou"]
    },
    {
        "name": "麦野沉利",
        "game": "某科学的超电磁炮",
        "booru_tags": ["mugino_shizuri", "mugino_shizuri_(toaru)"],
        "pixiv_tag": "麦野沈利",
        "aliases": ["麦姐", "原子崩坏", "Shizuri Mugino"]
    },
    {
        "name": "芙兰达",
        "game": "某科学的超电磁炮",
        "booru_tags": ["frenda_seivelun", "frenda_seivelun_(toaru)"],
        "pixiv_tag": "フレンダ=セイヴェルン",
        "aliases": ["芙兰达·塞维伦", "Frenda", "フレンダ"]
    },
    {
        "name": "绢旗最爱",
        "game": "某科学的超电磁炮",
        "booru_tags": ["kinuhata_saiai", "kinuhata_saiai_(toaru)"],
        "pixiv_tag": "絹旗最愛",
        "aliases": ["氮气装甲", "超最爱", "Saiai Kinuhata"]
    },
    {
        "name": "泷壶理后",
        "game": "某科学的超电磁炮",
        "booru_tags": ["takitsubo_rikou", "takitsubo_rikou_(toaru)"],
        "pixiv_tag": "滝壺理后",
        "aliases": ["泷壶", "Rikou Takitsubo"]
    },

    # --- Re:从零开始的异世界生活 (Re:Zero) ---
    {
        "name": "蕾姆",
        "game": "Re:从零开始的异世界生活",
        "booru_tags": ["rem_(re:zero)", "rem"],
        "pixiv_tag": "レム(リゼロ)",
        "aliases": ["雷姆", "Rem", "レム", "蓝发女仆"]
    },
    {
        "name": "拉姆",
        "game": "Re:从零开始的异世界生活",
        "booru_tags": ["ram_(re:zero)", "ram"],
        "pixiv_tag": "ラム(リゼロ)",
        "aliases": ["Ram", "ラム", "粉发女仆"]
    },
    {
        "name": "艾米莉娅",
        "game": "Re:从零开始的异世界生活",
        "booru_tags": ["emilia_(re:zero)", "emilia"],
        "pixiv_tag": "エミリア(リゼロ)",
        "aliases": ["爱蜜莉雅", "EMT", "莉雅", "Emilia", "エミリア"]
    },
    {
        "name": "碧翠丝",
        "game": "Re:从零开始的异世界生活",
        "booru_tags": ["beatrice_(re:zero)", "beatrice"],
        "pixiv_tag": "ベアトリス(リゼロ)",
        "aliases": ["贝蒂", "Beatrice", "ベアトリス"]
    },
    {
        "name": "艾姬多娜",
        "game": "Re:从零开始的异世界生活",
        "booru_tags": ["echidna_(re:zero)", "echidna"],
        "pixiv_tag": "エキドナ(リゼロ)",
        "aliases": ["多娜", "强欲魔女", "Echidna", "エキドナ"]
    },

    # --- 葬送的芙莉莲 (Frieren: Beyond Journey's End) ---
    {
        "name": "芙莉莲",
        "game": "葬送的芙莉莲",
        "booru_tags": ["frieren", "frieren_(sousou_no_frieren)", "sousou_no_frieren"],
        "pixiv_tag": "フリーレン",
        "aliases": ["葬送的芙莉莲", "白毛精灵", "老登", "Frieren", "フリーレン"]
    },
    {
        "name": "菲伦",
        "game": "葬送的芙莉莲",
        "booru_tags": ["fern_(sousou_no_frieren)", "fern"],
        "pixiv_tag": "フェルン",
        "aliases": ["肥伦", "Fern", "フェルン"]
    },
    {
        "name": "修塔尔克",
        "game": "葬送的芙莉莲",
        "booru_tags": ["stark_(sousou_no_frieren)", "stark"],
        "pixiv_tag": "シュタルク(葬送のフリーレン)",
        "aliases": ["修尔克", "Stark", "シュタルク"]
    },
    {
        "name": "阿乌拉",
        "game": "葬送的芙莉莲",
        "booru_tags": ["aura_(sousou_no_frieren)", "aura"],
        "pixiv_tag": "アウラ(葬送のフリーレン)",
        "aliases": ["断头台阿乌拉", "阿乌拉自尽吧", "Aura", "アウラ"]
    },
    {
        "name": "欣梅尔",
        "game": "葬送的芙莉莲",
        "booru_tags": ["himmel_(sousou_no_frieren)", "himmel"],
        "pixiv_tag": "ヒンメル",
        "aliases": ["勇者欣梅尔", "Himmel", "ヒンメル"]
    },

    # --- 孤独摇滚 (Bocchi the Rock!) ---
    {
        "name": "后藤一里",
        "game": "孤独摇滚",
        "booru_tags": ["gotou_hitori", "gotou_hitori_(bocchi_the_rock!)"],
        "pixiv_tag": "後藤ひとり",
        "aliases": ["波奇酱", "波奇", "小波奇", "后藤独", "波奇炭", "Hitori Gotou", "Bocchi"]
    },
    {
        "name": "伊地知虹夏",
        "game": "孤独摇滚",
        "booru_tags": ["ijichi_nijika", "ijichi_nijika_(bocchi_the_rock!)"],
        "pixiv_tag": "伊地知虹夏",
        "aliases": ["大天使虹夏", "虹夏", "Nijika Ijichi"]
    },
    {
        "name": "山田凉",
        "game": "孤独摇滚",
        "booru_tags": ["yamada_ryou", "yamada_ryou_(bocchi_the_rock!)"],
        "pixiv_tag": "山田リョウ",
        "aliases": ["凉", "吃草凉", "Ryou Yamada"]
    },
    {
        "name": "喜多郁代",
        "game": "孤独摇滚",
        "booru_tags": ["kita_ikuyo", "kita_ikuyo_(bocchi_the_rock!)"],
        "pixiv_tag": "喜多郁代",
        "aliases": ["喜多", "喜多喜多", "Kita Ikuyo"]
    },
    {
        "name": "广井菊理",
        "game": "孤独摇滚",
        "booru_tags": ["hiroi_kikuri", "hiroi_kikuri_(bocchi_the_rock!)"],
        "pixiv_tag": "廣井きくり",
        "aliases": ["酒鬼学姐", "广井", "Kikuri Hiroi"]
    },

    # --- 我推的孩子 (Oshi no Ko) ---
    {
        "name": "星野爱",
        "game": "我推的孩子",
        "booru_tags": ["hoshino_ai", "hoshino_ai_(oshi_no_ko)"],
        "pixiv_tag": "星野アイ",
        "aliases": ["爱", "星野AI", "Ai Hoshino"]
    },
    {
        "name": "星野露比",
        "game": "我推的孩子",
        "booru_tags": ["hoshino_ruby", "hoshino_ruby_(oshi_no_ko)"],
        "pixiv_tag": "星野ルビー",
        "aliases": ["露比", "Ruby Hoshino"]
    },
    {
        "name": "有马加奈",
        "game": "我推的孩子",
        "booru_tags": ["arima_kana", "arima_kana_(oshi_no_ko)"],
        "pixiv_tag": "有馬かな",
        "aliases": ["加奈", "帽子酱", "舔小苏打的天才童星", "Kana Arima"]
    },
    {
        "name": "黑川茜",
        "game": "我推的孩子",
        "booru_tags": ["kurokawa_akane", "kurokawa_akane_(oshi_no_ko)"],
        "pixiv_tag": "黒川あかね",
        "aliases": ["黑川赤音", "茜", "Akane Kurokawa"]
    },

    # --- 间谍过家家 (Spy x Family) ---
    {
        "name": "约尔·福杰",
        "game": "间谍过家家",
        "booru_tags": ["yor_forger", "yor_briar"],
        "pixiv_tag": "ヨル・フォージャー",
        "aliases": ["约尔", "约尔太太", "杀手约尔", "荆棘公主", "Yor Forger"]
    },
    {
        "name": "阿尼亚·福杰",
        "game": "间谍过家家",
        "booru_tags": ["anya_forger"],
        "pixiv_tag": "アーニャ・フォージャー",
        "aliases": ["阿尼亚", "Anya Forger", "阿尼亚喜欢花生"]
    },

    # --- 恋上换装娃娃 (My Dress-Up Darling) ---
    {
        "name": "喜多川海梦",
        "game": "恋上换装娃娃",
        "booru_tags": ["kitagawa_marin"],
        "pixiv_tag": "喜多川海夢",
        "aliases": ["海梦", "Marin Kitagawa", "喜多川海梦"]
    },

    # --- 约会大作战 (Date A Live) ---
    {
        "name": "时崎狂三",
        "game": "约会大作战",
        "booru_tags": ["tokisaki_kurumi", "kurumi_(date_a_live)"],
        "pixiv_tag": "時崎狂三",
        "aliases": ["狂三", "三三", "Kurumi Tokisaki", "梦魇"]
    },
    {
        "name": "夜刀神十香",
        "game": "约会大作战",
        "booru_tags": ["yatogami_tooka"],
        "pixiv_tag": "夜刀神十香",
        "aliases": ["十香", "Tohka Yatogami", "鏖杀公"]
    },
    {
        "name": "鸢一折纸",
        "game": "约会大作战",
        "booru_tags": ["tobiichi_origami"],
        "pixiv_tag": "鳶一折紙",
        "aliases": ["折纸", "Origami Tobiichi", "折纸大仙"]
    },
    {
        "name": "五河琴里",
        "game": "约会大作战",
        "booru_tags": ["itsuka_kotori"],
        "pixiv_tag": "五河琴里",
        "aliases": ["琴里", "司令官", "Kotori Itsuka"]
    },
    {
        "name": "四糸乃",
        "game": "约会大作战",
        "booru_tags": ["yoshino_(date_a_live)"],
        "pixiv_tag": "四糸乃",
        "aliases": ["Yoshino", "四糸奈"]
    },

    # --- Fate系列 / FGO (Type-Moon) ---
    {
        "name": "阿尔托莉雅·潘德拉贡",
        "game": "Fate",
        "booru_tags": ["artoria_pendragon_(fate)", "saber_(fate)"],
        "pixiv_tag": "アルトリア・ペンドラゴン",
        "aliases": ["Saber", "阿尔托莉雅", "吾王", "呆毛王", "亚瑟王", "塞巴", "蓝呆", "Artoria Pendragon"]
    },
    {
        "name": "远坂凛",
        "game": "Fate",
        "booru_tags": ["toosaka_rin", "rin_tohsaka"],
        "pixiv_tag": "遠坂凛",
        "aliases": ["凛", "红色恶魔", "Rin Tohsaka", "远坂凛"]
    },
    {
        "name": "间桐樱",
        "game": "Fate",
        "booru_tags": ["matou_sakura"],
        "pixiv_tag": "間桐桜",
        "aliases": ["樱", "Sakura Matou"]
    },
    {
        "name": "伊莉雅丝菲尔·冯·爱因兹贝伦",
        "game": "Fate",
        "booru_tags": ["illyasviel_von_einzbern"],
        "pixiv_tag": "イリヤスフィール・フォン・アインツベルン",
        "aliases": ["伊莉雅", "伊利亚", "魔法少女伊莉雅", "Illya"]
    },
    {
        "name": "贞德",
        "game": "Fate",
        "booru_tags": ["jeanne_d'arc_(fate)"],
        "pixiv_tag": "ジャンヌ・ダルク(Fate)",
        "aliases": ["白贞", "圣女贞德", "Jeanne d'Arc"]
    },
    {
        "name": "黑贞德",
        "game": "Fate",
        "booru_tags": ["jeanne_d'arc_alter_(fate)"],
        "pixiv_tag": "ジャンヌ・オルタ",
        "aliases": ["黑贞", "贞德Alter", "Jalter"]
    },
    {
        "name": "玛修·基列莱特",
        "game": "Fate",
        "booru_tags": ["mash_kyrielight"],
        "pixiv_tag": "マシュ・キリエライト",
        "aliases": ["玛修", "学妹", "盾娘", "Mash Kyrielight"]
    },
    {
        "name": "摩根",
        "game": "Fate",
        "booru_tags": ["morgan_(fate)", "morgan_le_fay_(fate)"],
        "pixiv_tag": "モルガン(Fate)",
        "aliases": ["摩根勒菲", "梣", "Morgan"]
    },
    {
        "name": "斯卡哈",
        "game": "Fate",
        "booru_tags": ["scathach_(fate)"],
        "pixiv_tag": "スカサハ(Fate)",
        "aliases": ["师匠", "斯卡哈", "Scathach"]
    },
    {
        "name": "冲田总司",
        "game": "Fate",
        "booru_tags": ["okita_souji_(fate)"],
        "pixiv_tag": "沖田総司(Fate)",
        "aliases": ["冲田", "樱Saber", "Okita Souji"]
    },
    {
        "name": "玉藻前",
        "game": "Fate",
        "booru_tags": ["tamamo_no_mae_(fate)"],
        "pixiv_tag": "玉藻の前(Fate)",
        "aliases": ["小玉", "C狐", "Tamamo no Mae"]
    },
    {
        "name": "尼禄·克劳狄乌斯",
        "game": "Fate",
        "booru_tags": ["nero_claudius_(fate)"],
        "pixiv_tag": "ネロ・クラウディウス(Fate)",
        "aliases": ["尼禄", "红Saber", "Umu", "Nero"]
    },

    # --- 刀剑神域 (Sword Art Online) ---
    {
        "name": "结城明日奈",
        "game": "刀剑神域",
        "booru_tags": ["yuuki_asuna", "asuna_(sao)"],
        "pixiv_tag": "結城明日奈",
        "aliases": ["亚丝娜", "闪光亚丝娜", "Asuna", "明日奈"]
    },
    {
        "name": "朝田诗乃",
        "game": "刀剑神域",
        "booru_tags": ["asada_shino", "sinon_(sao)"],
        "pixiv_tag": "朝田詩乃",
        "aliases": ["诗乃", "Sinon"]
    },
    {
        "name": "桐谷和人",
        "game": "刀剑神域",
        "booru_tags": ["kirigaya_kazuto", "kirito_(sao)"],
        "pixiv_tag": "桐ヶ谷和人",
        "aliases": ["桐人", "黑衣剑士", "桐姥爷", "Kirito"]
    },
    {
        "name": "爱丽丝·辛赛西斯·萨蒂",
        "game": "刀剑神域",
        "booru_tags": ["alice_synthesis_thirty", "alice_zuberg"],
        "pixiv_tag": "アリス・シンセシス・サーティ",
        "aliases": ["爱丽丝", "Alice"]
    },

    # --- 鬼灭之刃 (Demon Slayer) ---
    {
        "name": "灶门祢豆子",
        "game": "鬼灭之刃",
        "booru_tags": ["kamado_nezuko"],
        "pixiv_tag": "竈門禰豆子",
        "aliases": ["祢豆子", "弥豆子", "Nezuko Kamado"]
    },
    {
        "name": "蝴蝶忍",
        "game": "鬼灭之刃",
        "booru_tags": ["kocho_shinobu"],
        "pixiv_tag": "胡蝶しのぶ",
        "aliases": ["忍姐", "虫柱", "Shinobu Kocho"]
    },
    {
        "name": "甘露寺蜜璃",
        "game": "鬼灭之刃",
        "booru_tags": ["kanroji_mitsuri"],
        "pixiv_tag": "甘露寺蜜璃",
        "aliases": ["恋柱", "蜜璃", "Mitsuri Kanroji"]
    },
    {
        "name": "栗花落香奈乎",
        "game": "鬼灭之刃",
        "booru_tags": ["tsuyuri_kanao"],
        "pixiv_tag": "栗花落カナヲ",
        "aliases": ["香奈乎", "Kanao Tsuyuri"]
    },

    # --- 魔法少女小圆 (Puella Magi Madoka Magica) ---
    {
        "name": "晓美焰",
        "game": "魔法少女小圆",
        "booru_tags": ["akemi_homura"],
        "pixiv_tag": "暁美ほむら",
        "aliases": ["吼姆拉", "焰魔", "Homura Akemi"]
    },
    {
        "name": "鹿目圆",
        "game": "魔法少女小圆",
        "booru_tags": ["kaname_madoka"],
        "pixiv_tag": "鹿目まどか",
        "aliases": ["圆神", "小圆", "Madoka Kaname"]
    },
    {
        "name": "巴麻美",
        "game": "魔法少女小圆",
        "booru_tags": ["tomoe_mami"],
        "pixiv_tag": "巴マミ",
        "aliases": ["学姐", "麻美学姐", "Mami Tomoe"]
    },

    # --- 新世纪福音战士 (Evangelion) ---
    {
        "name": "绫波丽",
        "game": "新世纪福音战士",
        "booru_tags": ["ayanami_rei"],
        "pixiv_tag": "綾波レイ",
        "aliases": ["丽", "Rei Ayanami", "三无少女鼻祖"]
    },
    {
        "name": "惣流·明日香·兰格雷",
        "game": "新世纪福音战士",
        "booru_tags": ["souryuu_asuka_langley", "shikinami_asuka_langley", "asuka_langley"],
        "pixiv_tag": "惣流・アスカ・ラングレー",
        "aliases": ["明日香", "式波·明日香·兰格雷", "Asuka Langley"]
    },
    {
        "name": "渚薰",
        "game": "新世纪福音战士",
        "booru_tags": ["nagisa_kaworu"],
        "pixiv_tag": "渚カヲル",
        "aliases": ["薰", "Kaworu Nagisa"]
    },

    # --- 物语系列 (Monogatari Series) ---
    {
        "name": "战场原黑仪",
        "game": "物语系列",
        "booru_tags": ["senjougahara_hitagi"],
        "pixiv_tag": "戦場ヶ原ひたぎ",
        "aliases": ["荡漾", "黑仪", "Hitagi Senjougahara"]
    },
    {
        "name": "忍野忍",
        "game": "物语系列",
        "booru_tags": ["oshino_shinobu"],
        "pixiv_tag": "忍野忍",
        "aliases": ["小忍", "姬丝秀忒", "Shinobu Oshino"]
    },
    {
        "name": "千石抚子",
        "game": "物语系列",
        "booru_tags": ["sengoku_nadeko"],
        "pixiv_tag": "千石撫子",
        "aliases": ["抚子", "恋爱循环", "Nadeko Sengoku"]
    },
    {
        "name": "八九寺真宵",
        "game": "物语系列",
        "booru_tags": ["hachikuji_mayoi"],
        "pixiv_tag": "八九寺真宵",
        "aliases": ["真宵", "蜗牛", "Mayoi Hachikuji"]
    },
    {
        "name": "羽川翼",
        "game": "物语系列",
        "booru_tags": ["hanekawa_tsubasa"],
        "pixiv_tag": "羽川翼",
        "aliases": ["班长", "猫羽川", "Tsubasa Hanekawa"]
    },

    # --- 凉宫春日的忧郁 (The Melancholy of Haruhi Suzumiya) ---
    {
        "name": "凉宫春日",
        "game": "凉宫春日的忧郁",
        "booru_tags": ["suzumiya_haruhi"],
        "pixiv_tag": "涼宮ハルヒ",
        "aliases": ["春日", "团长", "Haruhi Suzumiya"]
    },
    {
        "name": "长门有希",
        "game": "凉宫春日的忧郁",
        "booru_tags": ["nagato_yuki"],
        "pixiv_tag": "長門有希",
        "aliases": ["大萌神", "长门", "Yuki Nagato"]
    },
    {
        "name": "朝比奈实玖瑠",
        "game": "凉宫春日的忧郁",
        "booru_tags": ["asahina_mikuru"],
        "pixiv_tag": "朝比奈みくる",
        "aliases": ["朝比奈学姐", "1096", "Mikuru Asahina"]
    },

    # --- 我的青春恋爱物语果然有问题 (Oregairu) ---
    {
        "name": "雪之下雪乃",
        "game": "春物",
        "booru_tags": ["yukinoshita_yukino"],
        "pixiv_tag": "雪ノ下雪乃",
        "aliases": ["雪乃", "雪乃大人", "Yukino Yukinoshita"]
    },
    {
        "name": "由比滨结衣",
        "game": "春物",
        "booru_tags": ["yuigahama_yui"],
        "pixiv_tag": "由比ヶ浜結衣",
        "aliases": ["团子", "结衣", "Yui Yuigahama"]
    },
    {
        "name": "一色茉莉良",
        "game": "春物",
        "booru_tags": ["isshiki_iroha"],
        "pixiv_tag": "一色いろは",
        "aliases": ["一色", "一色彩羽", "Iroha Isshiki"]
    },

    # --- 龙与虎 (Toradora!) ---
    {
        "name": "逢坂大河",
        "game": "龙与虎",
        "booru_tags": ["aisaka_taiga"],
        "pixiv_tag": "逢坂大河",
        "aliases": ["大河", "掌中老虎", "掌中萌虎", "Taiga Aisaka"]
    },

    # --- 辉夜大小姐想让我告白 (Kaguya-sama) ---
    {
        "name": "四宫辉夜",
        "game": "辉夜大小姐想让我告白",
        "booru_tags": ["shinomiya_kaguya"],
        "pixiv_tag": "四宮かぐや",
        "aliases": ["辉夜", "Kaguya Shinomiya"]
    },
    {
        "name": "藤原千花",
        "game": "辉夜大小姐想让我告白",
        "booru_tags": ["fujiwara_chika"],
        "pixiv_tag": "藤原千花",
        "aliases": ["书记", "千花", "Chika Fujiwara"]
    },
    {
        "name": "早坂爱",
        "game": "辉夜大小姐想让我告白",
        "booru_tags": ["hayasaka_ai"],
        "pixiv_tag": "早坂愛",
        "aliases": ["早坂", "Ai Hayasaka"]
    },

    # --- 五等分的新娘 (The Quintessential Quintuplets) ---
    {
        "name": "中野三玖",
        "game": "五等分的新娘",
        "booru_tags": ["nakano_miku"],
        "pixiv_tag": "中野三玖",
        "aliases": ["三玖", "三玖天下第一", "Miku Nakano"]
    },
    {
        "name": "中野二乃",
        "game": "五等分的新娘",
        "booru_tags": ["nakano_nino"],
        "pixiv_tag": "中野二乃",
        "aliases": ["二乃", "Nino Nakano"]
    },
    {
        "name": "中野一花",
        "game": "五等分的新娘",
        "booru_tags": ["nakano_ichika"],
        "pixiv_tag": "中野一花",
        "aliases": ["一花", "Ichika Nakano"]
    },
    {
        "name": "中野四叶",
        "game": "五等分的新娘",
        "booru_tags": ["nakano_yotsuba"],
        "pixiv_tag": "中野四葉",
        "aliases": ["四叶", "Yotsuba Nakano"]
    },
    {
        "name": "中野五月",
        "game": "五等分的新娘",
        "booru_tags": ["nakano_itsuki"],
        "pixiv_tag": "中野五月",
        "aliases": ["五月", "肉包怪", "Itsuki Nakano"]
    },

    # --- 命运石之门 (Steins;Gate) ---
    {
        "name": "牧濑红莉栖",
        "game": "命运石之门",
        "booru_tags": ["makise_kurisu"],
        "pixiv_tag": "牧瀬紅莉栖",
        "aliases": ["助手", "克里斯蒂娜", "红莉栖", "Kurisu Makise"]
    },
    {
        "name": "椎名真由理",
        "game": "命运石之门",
        "booru_tags": ["shiina_mayuri"],
        "pixiv_tag": "椎名まゆり",
        "aliases": ["嘟嘟噜", "真由理", "Mayuri Shiina"]
    },

    # --- 青春猪头少年系列 (Rascal Does Not Dream) ---
    {
        "name": "樱岛麻衣",
        "game": "青春猪头少年",
        "booru_tags": ["sakurajima_mai"],
        "pixiv_tag": "桜島麻衣",
        "aliases": ["麻衣学姐", "兔女郎学姐", "麻衣", "Mai Sakurajima"]
    },

    # --- 为美好的世界献上祝福 (KonoSuba) ---
    {
        "name": "阿库娅",
        "game": "为美好的世界献上祝福",
        "booru_tags": ["aqua_(konosuba)", "aqua"],
        "pixiv_tag": "アクア(このすば)",
        "aliases": ["智障女神", "阿库亚", "水之女神", "Aqua"]
    },
    {
        "name": "惠惠",
        "game": "为美好的世界献上祝福",
        "booru_tags": ["megumin"],
        "pixiv_tag": "めぐみん",
        "aliases": ["爆裂狂魔", "惠惠", "Megumin"]
    },
    {
        "name": "达克尼斯",
        "game": "为美好的世界献上祝福",
        "booru_tags": ["darkness_(konosuba)"],
        "pixiv_tag": "ダクネス",
        "aliases": ["拉拉蒂娜", "抖M骑士", "Darkness"]
    },

    # --- 轻音少女 (K-ON!) ---
    {
        "name": "平泽唯",
        "game": "轻音少女",
        "booru_tags": ["hirasawa_yui"],
        "pixiv_tag": "平沢唯",
        "aliases": ["唯", "呆唯", "Yui Hirasawa"]
    },
    {
        "name": "秋山澪",
        "game": "轻音少女",
        "booru_tags": ["akiyama_mio"],
        "pixiv_tag": "秋山澪",
        "aliases": ["Mio", "蓝白碗", "Mio Akiyama"]
    },
    {
        "name": "中野梓",
        "game": "轻音少女",
        "booru_tags": ["nakano_azusa"],
        "pixiv_tag": "中野梓",
        "aliases": ["阿梓喵", "梓喵", "Azusa Nakano"]
    },

    # --- 请问您今天要来点兔子吗 (Gochuumon wa Usagi Desu ka?) ---
    {
        "name": "香风智乃",
        "game": "请问您今天要来点兔子吗",
        "booru_tags": ["kafuu_chino"],
        "pixiv_tag": "香風智乃",
        "aliases": ["智乃", "Chino Kafuu"]
    },
    {
        "name": "保登心爱",
        "game": "请问您今天要来点兔子吗",
        "booru_tags": ["hoto_cocoa"],
        "pixiv_tag": "保登心愛",
        "aliases": ["心爱", "Cocoa Hoto"]
    },

    # --- 小林家的龙女仆 (Miss Kobayashi's Dragon Maid) ---
    {
        "name": "康娜·卡姆依",
        "game": "小林家的龙女仆",
        "booru_tags": ["kanna_kamui"],
        "pixiv_tag": "カンナカムイ",
        "aliases": ["康娜", "不得了", "Kanna Kamui"]
    },
    {
        "name": "托尔",
        "game": "小林家的龙女仆",
        "booru_tags": ["tohru_(maidragon)", "tohru"],
        "pixiv_tag": "トール(メイドラゴン)",
        "aliases": ["女仆龙托尔", "Tohru"]
    },

    # ==========================================
    # 2. 热门二次元大作手游 (Popular ACG Games)
    # ==========================================
    # --- 原神 (Genshin Impact) ---
    {
        "name": "雷电将军",
        "game": "原神",
        "booru_tags": ["raiden_shogun", "raiden_ei", "raiden_shogun_(genshin_impact)"],
        "pixiv_tag": "雷電将軍",
        "aliases": ["影", "巴尔泽布", "雷神", "Raiden Shogun", "雷电真"]
    },
    {
        "name": "纳西妲",
        "game": "原神",
        "booru_tags": ["nahida_(genshin_impact)", "nahida"],
        "pixiv_tag": "ナヒーダ",
        "aliases": ["小吉祥草王", "草神", "Nahida", "羽毛球"]
    },
    {
        "name": "芙宁娜",
        "game": "原神",
        "booru_tags": ["furina_(genshin_impact)", "furina"],
        "pixiv_tag": "フリーナ",
        "aliases": ["水神", "芙芙", "芙卡洛斯", "Furina"]
    },
    {
        "name": "胡桃",
        "game": "原神",
        "booru_tags": ["hu_tao_(genshin_impact)", "hu_tao"],
        "pixiv_tag": "胡桃(原神)",
        "aliases": ["堂主", "往生堂堂主", "Hu Tao"]
    },
    {
        "name": "甘雨",
        "game": "原神",
        "booru_tags": ["ganyu_(genshin_impact)", "ganyu"],
        "pixiv_tag": "甘雨(原神)",
        "aliases": ["椰羊", "王小美", "Ganyu"]
    },
    {
        "name": "神里绫华",
        "game": "原神",
        "booru_tags": ["kamisato_ayaka_(genshin_impact)", "kamisato_ayaka"],
        "pixiv_tag": "神里綾華",
        "aliases": ["绫华", "白鹭公主", "Ayaka"]
    },
    {
        "name": "刻晴",
        "game": "原神",
        "booru_tags": ["keqing_(genshin_impact)", "keqing"],
        "pixiv_tag": "刻晴",
        "aliases": ["阿晴", "玉衡星", "Keqing", "牛杂师傅"]
    },
    {
        "name": "八重神子",
        "game": "原神",
        "booru_tags": ["yae_miko_(genshin_impact)", "yae_miko"],
        "pixiv_tag": "八重神子",
        "aliases": ["神子", "屑狐狸", "Yae Miko"]
    },
    {
        "name": "夜兰",
        "game": "原神",
        "booru_tags": ["yelan_(genshin_impact)", "yelan"],
        "pixiv_tag": "夜蘭",
        "aliases": ["夜天后", "Yelan"]
    },
    {
        "name": "宵宫",
        "game": "原神",
        "booru_tags": ["yoimiya_(genshin_impact)", "yoimiya"],
        "pixiv_tag": "宵宮(原神)",
        "aliases": ["Yoimiya", "长野原宵宫"]
    },
    {
        "name": "优菈",
        "game": "原神",
        "booru_tags": ["eula_(genshin_impact)", "eula"],
        "pixiv_tag": "エウルア",
        "aliases": ["浪花骑士", "Eula"]
    },
    {
        "name": "妮露",
        "game": "原神",
        "booru_tags": ["nilou_(genshin_impact)", "nilou"],
        "pixiv_tag": "ニィロウ",
        "aliases": ["Nilou"]
    },
    {
        "name": "娜维娅",
        "game": "原神",
        "booru_tags": ["navia_(genshin_impact)", "navia"],
        "pixiv_tag": "ナヴィア(原神)",
        "aliases": ["大小姐", "Navia"]
    },

    # --- 崩坏：星穹铁道 (Honkai: Star Rail) ---
    {
        "name": "流萤",
        "game": "崩坏：星穹铁道",
        "booru_tags": ["firefly_(honkai:_star_rail)", "firefly"],
        "pixiv_tag": "ホタル(崩壊:スターレイル)",
        "aliases": ["萨姆", "格拉默铁骑", "Firefly", "萤宝"]
    },
    {
        "name": "黄泉",
        "game": "崩坏：星穹铁道",
        "booru_tags": ["acheron_(honkai:_star_rail)", "acheron"],
        "pixiv_tag": "黄泉(崩壊:スターレイル)",
        "aliases": ["雷电忘川守芽衣", "Acheron"]
    },
    {
        "name": "卡芙卡",
        "game": "崩坏：星穹铁道",
        "booru_tags": ["kafka_(honkai:_star_rail)", "kafka"],
        "pixiv_tag": "カフカ(崩壊:スターレイル)",
        "aliases": ["星核猎手卡芙卡", "Kafka", "妈"]
    },
    {
        "name": "银狼",
        "game": "崩坏：星穹铁道",
        "booru_tags": ["silver_wolf_(honkai:_star_rail)", "silver_wolf"],
        "pixiv_tag": "銀狼(崩壊:スターレイル)",
        "aliases": ["Silver Wolf", "骇客银狼"]
    },
    {
        "name": "花火",
        "game": "崩坏：星穹铁道",
        "booru_tags": ["sparkle_(honkai:_star_rail)", "sparkle"],
        "pixiv_tag": "花火(崩壊:スターレイル)",
        "aliases": ["欢愉假面", "Sparkle", "乐子人"]
    },
    {
        "name": "知更鸟",
        "game": "崩坏：星穹铁道",
        "booru_tags": ["robin_(honkai:_star_rail)", "robin"],
        "pixiv_tag": "ロビン(崩壊:スターレイル)",
        "aliases": ["Robin"]
    },
    {
        "name": "阮梅",
        "game": "崩坏：星穹铁道",
        "booru_tags": ["ruan_mei_(honkai:_star_rail)", "ruan_mei"],
        "pixiv_tag": "ルアン・メェイ",
        "aliases": ["阮·梅", "天才俱乐部81号", "Ruan Mei"]
    },
    {
        "name": "镜流",
        "game": "崩坏：星穹铁道",
        "booru_tags": ["jingliu_(honkai:_star_rail)", "jingliu"],
        "pixiv_tag": "鏡流",
        "aliases": ["Jingliu", "剑首"]
    },
    {
        "name": "黑天鹅",
        "game": "崩坏：星穹铁道",
        "booru_tags": ["black_swan_(honkai:_star_rail)", "black_swan"],
        "pixiv_tag": "ブラックスワン(崩壊:スターレイル)",
        "aliases": ["Black Swan", "忆者"]
    },

    # --- 绝区零 (Zenless Zone Zero) ---
    {
        "name": "艾莲·乔",
        "game": "绝区零",
        "booru_tags": ["ellen_joe", "ellen_joe_(zenless_zone_zero)"],
        "pixiv_tag": "エレン・ジョー",
        "aliases": ["艾莲", "鲨鱼妹", "Ellen Joe", "鲨鱼女仆"]
    },
    {
        "name": "朱鸢",
        "game": "绝区零",
        "booru_tags": ["zhu_yuan", "zhu_yuan_(zenless_zone_zero)"],
        "pixiv_tag": "朱鳶",
        "aliases": ["Zhu Yuan", "治安官朱鸢"]
    },
    {
        "name": "简·杜",
        "game": "绝区零",
        "booru_tags": ["jane_doe_(zenless_zone_zero)", "jane_doe"],
        "pixiv_tag": "ジェーン・ドゥ(ゼンゼロ)",
        "aliases": ["简杜", "鼠鼠", "Jane Doe"]
    },
    {
        "name": "柏妮思·怀特",
        "game": "绝区零",
        "booru_tags": ["burnice_white", "burnice_white_(zenless_zone_zero)"],
        "pixiv_tag": "バーニス・ホワイト",
        "aliases": ["柏妮思", "Burnice White", "喷火女"]
    },
    {
        "name": "凯撒·金",
        "game": "绝区零",
        "booru_tags": ["caesar_king", "caesar_king_(zenless_zone_zero)"],
        "pixiv_tag": "シーザー・キング",
        "aliases": ["凯撒", "Caesar King"]
    },
    {
        "name": "月城柳",
        "game": "绝区零",
        "booru_tags": ["tsukishiro_yanagi", "yanagi_(zenless_zone_zero)"],
        "pixiv_tag": "月城柳",
        "aliases": ["柳", "Yanagi Tsukishiro"]
    },

    # --- 初音未来 / Vocaloid ---
    {
        "name": "初音未来",
        "game": "Vocaloid",
        "booru_tags": ["hatsune_miku", "miku"],
        "pixiv_tag": "初音ミク",
        "aliases": ["Miku", "初音", "ミク", "葱娘", "公主殿下", "世界第一公主殿下"]
    },
    {
        "name": "镜音铃",
        "game": "Vocaloid",
        "booru_tags": ["kagamine_rin"],
        "pixiv_tag": "鏡音リン",
        "aliases": ["铃", "Rin", "压路机"]
    },
    {
        "name": "镜音连",
        "game": "Vocaloid",
        "booru_tags": ["kagamine_len"],
        "pixiv_tag": "鏡音レン",
        "aliases": ["连", "Len"]
    },
    {
        "name": "巡音流歌",
        "game": "Vocaloid",
        "booru_tags": ["megurine_luka"],
        "pixiv_tag": "巡音ルカ",
        "aliases": ["巡音", "Luka", "章鱼巡音"]
    },

    # --- 碧蓝航线 (Azur Lane) ---
    {
        "name": "大凤",
        "game": "碧蓝航线",
        "booru_tags": ["taihou_(azur_lane)", "taihou"],
        "pixiv_tag": "大鳳(アズールレーン)",
        "aliases": ["Taihou", "大凤舰娘"]
    },
    {
        "name": "柴郡",
        "game": "碧蓝航线",
        "booru_tags": ["cheshire_(azur_lane)", "cheshire"],
        "pixiv_tag": "チェシャー(アズールレーン)",
        "aliases": ["猫猫头", "柴郡猫", "Cheshire"]
    },
    {
        "name": "信浓",
        "game": "碧蓝航线",
        "booru_tags": ["shinano_(azur_lane)", "shinano"],
        "pixiv_tag": "信濃(アズールレーン)",
        "aliases": ["Shinano", "睡狐"]
    },
    {
        "name": "埃吉尔",
        "game": "碧蓝航线",
        "booru_tags": ["aegir_(azur_lane)", "aegir"],
        "pixiv_tag": "エーギル(アズールレーン)",
        "aliases": ["Aegir", "铁血埃吉尔"]
    },
    {
        "name": "独角兽",
        "game": "碧蓝航线",
        "booru_tags": ["unicorn_(azur_lane)", "unicorn"],
        "pixiv_tag": "ユニコーン(アズールレーン)",
        "aliases": ["妹妹", "优衣库", "Unicorn"]
    },
    {
        "name": "欧根亲王",
        "game": "碧蓝航线",
        "booru_tags": ["prinz_eugen_(azur_lane)", "prinz_eugen"],
        "pixiv_tag": "プリンツ・オイゲン(アズールレーン)",
        "aliases": ["欧根", "Prinz Eugen"]
    },

    # --- 东方Project (Touhou Project) ---
    {
        "name": "博丽灵梦",
        "game": "东方Project",
        "booru_tags": ["hakurei_reimu"],
        "pixiv_tag": "博麗霊夢",
        "aliases": ["灵梦", "城管", "红白", "Reimu Hakurei"]
    },
    {
        "name": "雾雨魔理沙",
        "game": "东方Project",
        "booru_tags": ["kirisame_marisa"],
        "pixiv_tag": "霧雨魔理沙",
        "aliases": ["魔理沙", "黑白", "Marisa Kirisame"]
    },
    {
        "name": "十六夜咲夜",
        "game": "东方Project",
        "booru_tags": ["izayoi_sakuya"],
        "pixiv_tag": "十六夜咲夜",
        "aliases": ["咲夜", "PAD长", "Sakuya Izayoi"]
    },
    {
        "name": "蕾米莉亚·斯卡蕾特",
        "game": "东方Project",
        "booru_tags": ["remilia_scarlet"],
        "pixiv_tag": "レミリア・スカーレット",
        "aliases": ["蕾米莉亚", "大小姐", "威严", "Remilia Scarlet"]
    },
    {
        "name": "芙兰朵露·斯卡蕾特",
        "game": "东方Project",
        "booru_tags": ["flandre_scarlet"],
        "pixiv_tag": "フランドール・スカーレット",
        "aliases": ["芙兰朵露", "二小姐", "Flandre Scarlet"]
    },
    {
        "name": "魂魄妖梦",
        "game": "东方Project",
        "booru_tags": ["konpaku_youmu"],
        "pixiv_tag": "魂魄妖夢",
        "aliases": ["妖梦", "Youmu Konpaku"]
    },
    {
        "name": "琪露诺",
        "game": "东方Project",
        "booru_tags": ["cirno"],
        "pixiv_tag": "チルノ",
        "aliases": ["⑨", "笨蛋", "Cirno"]
    },
    {
        "name": "八云紫",
        "game": "东方Project",
        "booru_tags": ["yakumo_yukari"],
        "pixiv_tag": "八雲紫",
        "aliases": ["紫妹", "17岁", "Yukari Yakumo"]
    }
]
