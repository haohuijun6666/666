import { Article } from '../types';

export const JOURNAL_ARTICLES: Article[] = [
  {
    id: 'journal-economist-1',
    title: 'The Quiet Recalibration of Global Supply Chains',
    sourceName: 'The Economist',
    category: '宏观经济',
    level: '雅思 7.5-9.0',
    readMinutes: 4,
    coreVocabCount: 5,
    summary: '在关税摩擦与地缘冲击频发的背景下，跨国制造企业正以“友岸外包”与冗余库存重构全球供应链韧性。',
    paragraphs: [
      'For three decades, multinational manufacturers treated efficiency as an unassailable orthodoxy, squeezing every ounce of slack out of cross-border logistics. Today, that lean doctrine is giving way to deliberate redundancy as geopolitical friction upends decades-old trade routes.',
      'Rather than staging a wholesale retreat from globalization, chief executives are pursuing what economists term "connector economies"—rerouting intermediate assembly through resilient hubs in Vietnam, Mexico, and Poland. This recalibration imposes higher upfront capital expenditure, yet boards increasingly view spare capacity as an indispensable insurance policy.',
      'Crucially, the shift is proving far stickier than policymakers anticipated. Once supplier networks diversify and dual-sourcing contracts take root, firms rarely revert to single-country concentration, signaling a durable realignment in how global commerce balances cost against certainty.'
    ],
    paragraphTranslations: [
      '三十年来，跨国制造商一直将效率奉为不可动摇的信条，把跨境物流中的所有冗余挤压殆尽。如今，随着地缘政治摩擦颠覆沿用数十年的贸易路线，这种“精益主义”正让位于刻意的冗余备份。',
      '首席执行官们并未全面撤出全球化，而是转向经济学家所说的“连接型经济体”——将中间环节组装重新引导至越南、墨西哥和波兰等更具韧性的枢纽。这一重新校准带来了更高的前期资本支出，但董事会越来越将备用产能视为不可或缺的保单。',
      '关键在于，这一转变的粘性远超政策制定者的预期。一旦供应商网络实现多元化且双源采购合同落地生根，企业便很少会退回单一国家集中的旧模式，标志着全球商业在成本与确定性之间达成了持久的再平衡。'
    ],
    advancedVocab: [
      {
        word: 'unassailable',
        phonetic: '/ˌʌnəˈseɪləbl/',
        meaning: '不可动摇的；无懈可击的',
        replaces: '替换 unquestionable / strong',
        note: '雅思写作论证“主流观念根深蒂固”时的高分形容词。'
      },
      {
        word: 'orthodoxy',
        phonetic: '/ˈɔːrθədɑːksi/',
        meaning: '正统观念；传统信条',
        replaces: '替换 traditional idea / belief',
        note: '常见搭配：challenge prevailing orthodoxy（挑战主流信条）。'
      },
      {
        word: 'upend',
        phonetic: '/ʌpˈend/',
        meaning: '颠覆；彻底打乱',
        replaces: '替换 change completely / disrupt',
        note: '外刊高频动词，比 change 更具画面感与力度。'
      },
      {
        word: 'indispensable',
        phonetic: '/ˌɪndɪˈspensəbl/',
        meaning: '不可或缺的',
        replaces: '替换 very important / necessary',
        note: '雅思大小作文万能高阶替换词。'
      },
      {
        word: 'realignment',
        phonetic: '/ˌriːəˈlaɪnmənt/',
        meaning: '重新调整；格局重塑',
        replaces: '替换 change / adjustment',
        note: '适合用于宏观经济、行业趋势类议论文总结段。'
      }
    ],
    sentenceAnalyses: [
      {
        sentence:
          'Once supplier networks diversify and dual-sourcing contracts take root, firms rarely revert to single-country concentration, signaling a durable realignment in how global commerce balances cost against certainty.',
        translation:
          '一旦供应商网络实现多元化且双源采购合同落地生根，企业便很少会退回单一国家集中的旧模式，标志着全球商业在成本与确定性之间达成了持久的再平衡。',
        structure: 'Once 引导时间/条件状语从句 + 主句 + 现在分词短语 signaling... 作结果状语 + how 引导宾语从句',
        explanation:
          '句尾用现在分词 signaling 引出深层宏观结论，避免了生硬的“And this means...”连接，是雅思写作 8 分以上常用的紧凑句式。'
      }
    ]
  },
  {
    id: 'journal-economist-2',
    title: 'When Algorithms Become Middle Managers',
    sourceName: 'The Economist',
    category: '科技趋势',
    level: '雅思 7.5-9.0',
    readMinutes: 3,
    coreVocabCount: 4,
    summary: '生成式 AI 正在接管进度汇总、合规核查与绩效初筛等中层管理工作，推动企业扁平化转型。',
    paragraphs: [
      'For much of corporate history, expanding a company meant swelling the ranks of middle management—coordinators tasked with translating executive strategy into daily checklists and upward status memos. Generative artificial intelligence is beginning to automate precisely that connective tissue.',
      'Software copilots now synthesize sprawling Slack threads, flag looming project bottlenecks, and draft quarterly performance summaries in seconds. Early adopters report flatter organizational charts, enabling senior specialists to supervise larger portfolios without drowning in administrative minutiae.',
      'Yet the transition is fraught with subtle hazards. If algorithmic dashboards reward only easily quantifiable metrics, firms risk eroding informal mentorship and institutional judgment—qualities that rarely appear on spreadsheets but sustain long-term innovation.'
    ],
    paragraphTranslations: [
      '在企业发展的漫长历史中，扩大规模往往意味着中层管理队伍膨胀——这些协调者负责把高管战略转化为日常清单与向上汇报的备忘录。而生成式人工智能正开始自动化这部分“组织连接组织”。',
      '如今软件副驾驶能在几秒内汇总冗长的 Slack 讨论串、标出潜在的项目瓶颈并起草季度绩效摘要。早期采用者报告其组织架构变得更加扁平，资深专家无需深陷行政琐事便能统筹更广泛的业务组合。',
      '然而，这一转型也潜藏着微妙的隐患。如果算法仪表盘只奖励易于量化的指标，企业就有可能侵蚀非正式的师徒带教与组织判断力——这些特质虽很少出现在电子表格中，却是维系长期创新的根基。'
    ],
    advancedVocab: [
      {
        word: 'swell',
        phonetic: '/swel/',
        meaning: '膨胀；使数量激增',
        replaces: '替换 increase / grow',
        note: 'swell the ranks of... 为地道外刊搭配，意为“扩充……的队伍”。'
      },
      {
        word: 'sprawling',
        phonetic: '/ˈsprɔːlɪŋ/',
        meaning: '冗长散乱的；无序蔓延的',
        replaces: '替换 very long / messy',
        note: '既可修饰城市扩张（sprawling suburbs），也可修饰信息庞杂。'
      },
      {
        word: 'minutiae',
        phonetic: '/mɪˈnjuːʃiː/',
        meaning: '琐碎细节（常用复数）',
        replaces: '替换 small details',
        note: '雅思阅读 C1 级学术词汇，常与 administrative 搭配。'
      },
      {
        word: 'erode',
        phonetic: '/ɪˈroʊd/',
        meaning: '逐步削弱；侵蚀',
        replaces: '替换 weaken / damage',
        note: '常用于抽象概念：erode trust / erode competitiveness。'
      }
    ],
    sentenceAnalyses: [
      {
        sentence:
          'If algorithmic dashboards reward only easily quantifiable metrics, firms risk eroding informal mentorship and institutional judgment—qualities that rarely appear on spreadsheets but sustain long-term innovation.',
        translation:
          '如果算法仪表盘只奖励易于量化的指标，企业就有可能侵蚀非正式的师徒带教与组织判断力——这些特质虽很少出现在电子表格中，却是维系长期创新的根基。',
        structure: 'If 条件从句 + 主句 (risk doing) + 破折号同位语解释 qualities + that 定语从句',
        explanation:
          '破折号后使用抽象名词 qualities 概括前文的 mentorship 和 judgment，再接定语从句升华主题，逻辑衔接极佳。'
      }
    ]
  },
  {
    id: 'journal-ft-1',
    title: 'Bond Markets Test Central Banks’ Patience on Inflation',
    sourceName: 'Financial Times',
    category: '宏观经济',
    level: '雅思 7.5-9.0',
    readMinutes: 4,
    coreVocabCount: 5,
    summary: '服务业通胀粘性与财政赤字攀升正推高长期国债收益率，令央行在宽松周期前面临两难抉择。',
    paragraphs: [
      'Sovereign bond yields have staged a pointed rebuke to hopes of swift monetary easing. While headline goods inflation has cooled appreciably from its post-pandemic peak, stubbornly brisk services prices and expansive fiscal deficits have forced fixed-income investors to demand a fatter term premium.',
      'Central bankers now walk a treacherous tightrope. Cutting policy rates prematurely risks reigniting wage-price spirals and unanchoring inflation expectations; keeping borrowing costs elevated for too long threatens to tip debt-laden households and commercial property owners into acute distress.',
      'With government debt-to-GDP ratios hovering near multi-decade highs across advanced economies, bond vigilantes are rediscovering their voice—reminding capitals that fiscal profligacy carries an immediate market price.'
    ],
    paragraphTranslations: [
      '主权债券收益率的走势，对市场期盼迅速开启货币宽松的乐观情绪给出了尖锐反击。尽管整体商品通胀已较疫情后峰值明显降温，但顽固高企的服务业价格与扩张性财政赤字，迫使固定收益投资者要求更高的期限溢价。',
      '各国央行行长如今正走在一根险峻的钢丝上。过早降息可能重新点燃“工资-物价”螺旋并动摇通胀预期；而将借贷成本维持高位过久，又恐将负债累累的家庭与商业地产持有者推入严峻困境。',
      '随着发达经济体的政府债务占 GDP 比率徘徊在数十年来的高位，“债券义警”正在重拾话语权——提醒各国政府，财政挥霍会立即招致市场的惩罚性定价。'
    ],
    advancedVocab: [
      {
        word: 'rebuke',
        phonetic: '/rɪˈbjuːk/',
        meaning: '尖锐反击；指责',
        replaces: '替换 rejection / criticism',
        note: '金融时报常用拟人化词汇：markets deliver a rebuke to...'
      },
      {
        word: 'appreciably',
        phonetic: '/əˈpriːʃəbli/',
        meaning: '相当大程度地；明显地',
        replaces: '替换 noticeably / significantly',
        note: '雅思小作文图表描述数据明显变化的优质副词。'
      },
      {
        word: 'treacherous',
        phonetic: '/ˈtretʃərəs/',
        meaning: '险象环生的；暗藏危机的',
        replaces: '替换 dangerous / risky',
        note: '比喻经济或政策处境艰难时极富表现力。'
      },
      {
        word: 'acute',
        phonetic: '/əˈkjuːt/',
        meaning: '急性的；严峻迫切的',
        replaces: '替换 severe / serious',
        note: '高频学术搭配：acute distress / acute shortage。'
      },
      {
        word: 'profligacy',
        phonetic: '/ˈprɑːflɪɡəsi/',
        meaning: '挥霍无度；财政滥支',
        replaces: '替换 overspending / waste',
        note: '雅思 8.5+ 财经政治阅读核心词。'
      }
    ],
    sentenceAnalyses: [
      {
        sentence:
          'Cutting policy rates prematurely risks reigniting wage-price spirals and unanchoring inflation expectations; keeping borrowing costs elevated for too long threatens to tip debt-laden households and commercial property owners into acute distress.',
        translation:
          '过早降息可能重新点燃“工资-物价”螺旋并动摇通胀预期；而将借贷成本维持高位过久，又恐将负债累累的家庭与商业地产持有者推入严峻困境。',
        structure: '动名词短语作主语 + risks doing；分号后平行结构：动名词短语 + threatens to do',
        explanation:
          '利用分号构建工整的对比平衡句（Cutting... risks...; keeping... threatens...），在讨论政策两难时极具说服力。'
      }
    ]
  },
  {
    id: 'journal-ft-2',
    title: 'Why Sovereign Wealth Funds Are Chasing Compute',
    sourceName: 'Financial Times',
    category: '商业战略',
    level: '雅思 7.5-9.0',
    readMinutes: 3,
    coreVocabCount: 4,
    summary: '中东与亚洲主权财富基金正将目光从商业地产转向 AI 算力集群、海底光缆与清洁电力基建。',
    paragraphs: [
      'A decade ago, sovereign wealth funds favored trophy office towers and toll roads for their predictable, inflation-linked cash flows. Today, state-backed pools of patient capital are pivoting aggressively toward the physical backbone of artificial intelligence: hyperscale data centers, submarine cables, and dedicated power grids.',
      'Unlike venture capitalists chasing fleeting software valuations, sovereign investors prize sovereign resilience—seeking domestic compute sovereignty while capturing rents from global cloud demand. Billions of dollars are flowing into joint ventures linking chipmakers with desert solar farms.',
      'Still, the asset class entails formidable obsolescence risk. As semiconductor architectures evolve at breakneck speed, today’s prized server racks could depreciate far faster than traditional concrete infrastructure.'
    ],
    paragraphTranslations: [
      '十年前，主权财富基金偏爱地标写字楼与收费公路，看重其可预测且与通胀挂钩的现金流。如今，这些由国家支持的“耐心资本”正大举转向人工智能的物理底座：超大规模数据中心、海底光缆与专用电网。',
      '与追逐短暂软件估值的风投机构不同，主权投资者更看重国家层面的韧性——既力求本土算力自主，又从全球云需求中收取稳定收益。数百亿美元正涌入将芯片制造商与沙漠光伏电站连接起来的合资项目。',
      '尽管如此，这类资产仍伴随着严峻的技术淘汰风险。随着半导体架构以惊人速度迭代，如今备受追捧的服务器机架，其折旧速度可能远快于传统混凝土基建。'
    ],
    advancedVocab: [
      {
        word: 'pivot',
        phonetic: '/ˈpɪvət/',
        meaning: '战略转向；调整重心',
        replaces: '替换 turn / shift',
        note: '商业与科技报道核心动词：pivot toward...。'
      },
      {
        word: 'fleeting',
        phonetic: '/ˈfliːtɪŋ/',
        meaning: '转瞬即逝的；短暂的',
        replaces: '替换 short-lived / temporary',
        note: '常修饰机会、繁荣、流行趋势（fleeting valuations）。'
      },
      {
        word: 'formidable',
        phonetic: '/ˈfɔːrmɪdəbl/',
        meaning: '令人生畏的；艰巨的',
        replaces: '替换 huge / difficult',
        note: '高频搭配：formidable challenge / formidable risk。'
      },
      {
        word: 'obsolescence',
        phonetic: '/ˌɑːbsəˈlesns/',
        meaning: '过时；技术淘汰',
        replaces: '替换 becoming outdated',
        note: '常用于科技产品与工业投资讨论：planned obsolescence（计划报废）。'
      }
    ],
    sentenceAnalyses: [
      {
        sentence:
          'Unlike venture capitalists chasing fleeting software valuations, sovereign investors prize sovereign resilience—seeking domestic compute sovereignty while capturing rents from global cloud demand.',
        translation:
          '与追逐短暂软件估值的风投机构不同，主权投资者更看重国家层面的韧性——既力求本土算力自主，又从全球云需求中收取稳定收益。',
        structure: 'Unlike 介词对比短语 + 主句 + 破折号补充说明（分词 seeking... while doing...）',
        explanation:
          '开篇用 Unlike 迅速确立两类投资者的差异，破折号后使用 while 连接双目标，节奏干练。'
      }
    ]
  },
  {
    id: 'journal-nyt-1',
    title: 'The Attention Economy Hits Diminishing Returns',
    sourceName: 'The New York Times',
    category: '科技趋势',
    level: '雅思 7.5-9.0',
    readMinutes: 4,
    coreVocabCount: 4,
    summary: '信息流算法过度透支用户注意力后引发“数字疲惫”，订阅制深度内容与无干扰阅读工具悄然回暖。',
    paragraphs: [
      'Every waking minute once looked like unmined ore for social platforms. Armed with hyper-personalized recommendation engines, apps engineered relentless dopamine loops that kept thumbs scrolling well past midnight. Lately, however, engagement metrics suggest users are growing weary of algorithmic cacophony.',
      'Across younger cohorts, a counter-trend is coalescing around slower, intentional media: long-form newsletters, ad-free audio essays, and minimalist reading apps stripped of autoplay clutter. Consumers appear willing to pay modest fees simply to reclaim cognitive quiet.',
      'Whether this modest rebellion can topple ad-funded giants remains doubtful. Still, it underscores a striking shift: in an era of infinite synthetic content, human curation and calm interfaces have become scarce luxuries.'
    ],
    paragraphTranslations: [
      '清醒时的每一分钟，曾一度被社交平台视为尚未开采的矿藏。凭借超个性化推荐引擎，各类应用设计出无休止的多巴胺循环，让用户的手指在午夜过后仍停不下来。然而近来，互动指标显示用户正对算法的喧嚣感到厌倦。',
      '在年轻群体中，一股逆向潮流正在围绕更慢、更有意识的媒介凝聚：长篇通讯简报、无广告音频随笔以及剔除自动播放干扰的极简阅读应用。消费者似乎愿意支付适度费用，只为夺回认知上的宁静。',
      '这场温和的反叛能否撼动广告驱动的科技巨头仍有待观察。但它凸显了一个显著转变：在合成内容无穷无尽的时代，人工精选与克制平静的界面已成稀缺奢侈品。'
    ],
    advancedVocab: [
      {
        word: 'relentless',
        phonetic: '/rɪˈlentləs/',
        meaning: '持续不断的；毫不留情的',
        replaces: '替换 non-stop / continuous',
        note: '适合形容竞争、信息轰炸或技术演进节奏。'
      },
      {
        word: 'cacophony',
        phonetic: '/kəˈkɑːfəni/',
        meaning: '刺耳的嘈杂声；喧嚣混乱',
        replaces: '替换 loud noise / chaos',
        note: '极具画面感的 C1 词汇，常比喻信息噪音（algorithmic cacophony）。'
      },
      {
        word: 'coalesce',
        phonetic: '/ˌkoʊəˈles/',
        meaning: '凝聚；联合；汇聚成一体',
        replaces: '替换 come together / form',
        note: '雅思阅读高频动词，常与 around 搭配：coalesce around a trend。'
      },
      {
        word: 'scarce',
        phonetic: '/skers/',
        meaning: '稀缺的；罕见的',
        replaces: '替换 rare / limited',
        note: '经济学与社会议题高频基础-高阶过渡词。'
      }
    ],
    sentenceAnalyses: [
      {
        sentence:
          'Still, it underscores a striking shift: in an era of infinite synthetic content, human curation and calm interfaces have become scarce luxuries.',
        translation:
          '但它凸显了一个显著转变：在合成内容无穷无尽的时代，人工精选与克制平静的界面已成稀缺奢侈品。',
        structure: '主句 + 冒号引出同位解释 + 介词时间背景状语 + 并列主语总结句',
        explanation:
          '用 infinite synthetic content 与 scarce luxuries 形成鲜明对照（contrast），非常适合用于雅思大作文结尾段升华观点。'
      }
    ]
  },
  {
    id: 'journal-nyt-2',
    title: 'Urban Grids Brace for Electrified Heat and AI Loads',
    sourceName: 'The New York Times',
    category: '科学探索',
    level: '雅思 7.5-9.0',
    readMinutes: 4,
    coreVocabCount: 4,
    summary: '电动交通、热泵采暖与 AI 数据中心同步推升用电需求，城市老旧电网正迎来几十年来最紧迫的升级窗口。',
    paragraphs: [
      'For much of the past twenty years, electricity demand in mature cities barely budged, lulled by efficient LED bulbs and migrating factories. Now utilities face an abrupt inflection point as electric vehicles, building heat pumps, and power-hungry AI server clusters plug into aging neighborhood transformers simultaneously.',
      'Meeting those surging peaks without triggering blackouts requires more than erecting wind turbines in distant deserts. Grid operators must untangle permitting bottlenecks for high-voltage transmission lines while deploying grid-scale batteries that absorb midday solar surpluses.',
      'Innovators are also enlisting households as active allies: smart thermostats and bidirectional car chargers can shave evening demand spikes in exchange for lower monthly bills, turning passive ratepayers into flexible micro-utilities.'
    ],
    paragraphTranslations: [
      '在过去二十年的大部分时间里，受高效 LED 照明与制造业外迁影响，成熟城市的用电需求几乎原地踏步。如今，随着电动汽车、建筑热泵以及高耗能 AI 服务器集群同时接入老旧社区变压器，电力公司正面临陡峭的拐点。',
      '要在不引发停电的前提下满足这些激增的峰值负荷，绝非在偏远沙漠竖起风力涡轮机那么简单。电网运营商必须疏通高压输电线路的审批瓶颈，同时部署电网级储能电池以消纳正午过剩的光伏电力。',
      '创新者们也正把普通家庭吸纳为积极盟友：智能恒温器与双向车载充电桩能在晚高峰削减用电尖峰并换取电费减免，将被动缴费用户转化为灵活的微型电力节点。'
    ],
    advancedVocab: [
      {
        word: 'inflection point',
        phonetic: '/ɪnˈflekʃn pɔɪnt/',
        meaning: '拐点；重大转折点',
        replaces: '替换 turning point',
        note: '商业、科技、能源转型领域必背高频词组。'
      },
      {
        word: 'untangle',
        phonetic: '/ʌnˈtæŋɡl/',
        meaning: '理顺；解开（复杂困局）',
        replaces: '替换 solve / clear up',
        note: '常搭配 regulatory / permitting bottlenecks。'
      },
      {
        word: 'surplus',
        phonetic: '/ˈsɜːrplʌs/',
        meaning: '过剩；盈余',
        replaces: '替换 extra amount / excess',
        note: '与 deficit（赤字/缺口）构成反义对偶，雅思阅读高频。'
      },
      {
        word: 'bidirectional',
        phonetic: '/ˌbaɪdəˈrekʃənl/',
        meaning: '双向的',
        replaces: '替换 two-way',
        note: '前缀 bi-（两/双）+ directional，科技类阅读常见构词。'
      }
    ],
    sentenceAnalyses: [
      {
        sentence:
          'Smart thermostats and bidirectional car chargers can shave evening demand spikes in exchange for lower monthly bills, turning passive ratepayers into flexible micro-utilities.',
        translation:
          '智能恒温器与双向车载充电桩能在晚高峰削减用电尖峰并换取电费减免，将被动缴费用户转化为灵活的微型电力节点。',
        structure: '并列主语 + 谓语 (shave... in exchange for...) + 现在分词 turning... into... 作结果状语',
        explanation:
          '动词 shave 在此意为“削减（峰值）”，精确生动；句尾 turning A into B 结构点明技术带来的角色转变。'
      }
    ]
  },
  {
    id: 'journal-bloomberg-1',
    title: 'Why Asset-Light Giants Are Buying Factories Again',
    sourceName: 'Bloomberg Businessweek',
    category: '商业战略',
    level: '雅思 7.5-9.0',
    readMinutes: 3,
    coreVocabCount: 4,
    summary: '面对定制化硬件竞赛与交付周期压力，昔日迷恋轻资产外包的科技消费品牌正重新买下工厂与研发产线。',
    paragraphs: [
      'A generation of business-school case studies preached a simple gospel: design the product in California or Stockholm, outsource fabrication to contract plants overseas, and keep balance sheets blissfully asset-light. That playbook delivered dazzling returns on equity—until bespoke hardware became the true differentiator.',
      'From electric-car drivetrains to specialized aerospace composites, leading brands have discovered that co-locating engineers alongside robotic assembly lines shaves months off prototyping cycles. Owning proprietary tooling also shields breakthroughs from leaking to rival contract customers.',
      'Vertical integration carries hefty fixed costs if demand slumps. Yet executives increasingly argue that surrendering manufacturing mastery poses a steeper existential threat than carrying factory depreciation on the books.'
    ],
    paragraphTranslations: [
      '整整一代商学院案例研究曾布道着同一套简单福音：在加州或斯德哥尔摩完成产品设计，把制造外包给海外代工厂，让资产负债表保持令人艳羡的轻盈。这套打法带来了亮眼的净资产收益率——直到高度定制化的硬件成为真正的差异化壁垒。',
      '从电动汽车电驱系统到特种航空复合材料，领先品牌逐渐发现，让工程师与机器人装配线同处一地，能够把原型验证周期缩短数月。拥有专有模具与工艺也能防止技术突破外泄给同一代工厂服务的竞争对手。',
      '一旦需求滑坡，垂直整合确实会带来沉重的固定成本。然而高管们越来越认为，拱手让出制造掌控权所带来的生存威胁，远比账面上背负工厂折旧更加致命。'
    ],
    advancedVocab: [
      {
        word: 'bespoke',
        phonetic: '/bɪˈspoʊk/',
        meaning: '高度定制化的；专用的',
        replaces: '替换 custom / tailored',
        note: '《经济学人》与《彭博》极偏爱的英式高阶形容词。'
      },
      {
        word: 'proprietary',
        phonetic: '/prəˈpraɪəteri/',
        meaning: '专有的；受专利/产权保护的',
        replaces: '替换 private / exclusive',
        note: '常搭配 proprietary technology / proprietary tooling。'
      },
      {
        word: 'hefty',
        phonetic: '/ˈhefti/',
        meaning: '高昂的；沉重的',
        replaces: '替换 very high / expensive',
        note: '常见搭配：hefty price tag / hefty fixed costs。'
      },
      {
        word: 'existential',
        phonetic: '/ˌeɡzɪˈstenʃl/',
        meaning: '关乎存亡的；根本性的',
        replaces: '替换 fatal / very serious',
        note: '高频搭配：existential threat（生存危机）。'
      }
    ],
    sentenceAnalyses: [
      {
        sentence:
          'Yet executives increasingly argue that surrendering manufacturing mastery poses a steeper existential threat than carrying factory depreciation on the books.',
        translation:
          '然而高管们越来越认为，拱手让出制造掌控权所带来的生存威胁，远比账面上背负工厂折旧更加致命。',
        structure: 'that 宾语从句中动名词主语 (surrendering...) + 比较结构 (poses a steeper... than carrying...)',
        explanation:
          '使用两个动名词短语 surrendering... 与 carrying... 进行直接比较，句法高度对称，论点犀利。'
      }
    ]
  },
  {
    id: 'journal-bloomberg-2',
    title: 'Subscription Fatigue Reshapes Consumer Software',
    sourceName: 'Bloomberg Businessweek',
    category: '商业战略',
    level: '雅思 7.5-9.0',
    readMinutes: 3,
    coreVocabCount: 4,
    summary: '面对月费叠加引起的“订阅疲劳”，应用厂商正通过按量计费、家庭捆绑包与本地离线买断重建用户留存。',
    paragraphs: [
      'When cloud software replaced boxed CDs, recurring monthly billing looked like corporate alchemy—transforming sporadic upgrades into silky-smooth revenue streams. Today, consumers confronting a dozen overlapping app charges each month are pushing back with ruthless churn.',
      'In response, product teams are experimenting with hybrid pricing that aligns fees with tangible utility. Usage-based tiers, seasonal passes, and one-time lifetime licenses for offline-first utilities are regaining traction among budget-conscious buyers.',
      'The underlying lesson is straightforward: recurring revenue endures only when customers perceive recurring value, not merely recurring invoices.'
    ],
    paragraphTranslations: [
      '当云软件取代盒装光盘时，按月循环计费曾宛如企业点金术——将零星的软件升级转化为丝滑稳定的现金流。如今，每月面对十余项重叠应用扣费的消费者，正以毫不留情的高退订率予以回击。',
      '作为回应，产品团队正在试验将收费与切实效用挂钩的混合定价策略。按量计费阶梯、季节性通行证，以及离线优先工具的一次性终身买断授权，正重新赢得精打细算用户的青睐。',
      '背后的商业教训十分直白：唯有当用户持续感受到价值而非仅仅持续收到账单时，经常性收入才能真正长久。'
    ],
    advancedVocab: [
      {
        word: 'sporadic',
        phonetic: '/spəˈrædɪk/',
        meaning: '零星的；偶发的',
        replaces: '替换 occasional / irregular',
        note: '与 recurring / continuous 构成高频反义对照。'
      },
      {
        word: 'ruthless',
        phonetic: '/ˈruːθləs/',
        meaning: '毫不留情的；冷酷果断的',
        replaces: '替换 harsh / decisive',
        note: '商业竞争语境常用词：ruthless competition / ruthless churn。'
      },
      {
        word: 'traction',
        phonetic: '/ˈtrækʃn/',
        meaning: '牵引力；市场认可度与势头',
        replaces: '替换 popularity / support',
        note: '地道商业短语：gain traction（获得市场认可/势头）。'
      },
      {
        word: 'endure',
        phonetic: '/ɪnˈdʊr/',
        meaning: '持久；经受住考验',
        replaces: '替换 last / survive',
        note: '比 last 更具书面质感，适合用于结论句。'
      }
    ],
    sentenceAnalyses: [
      {
        sentence:
          'The underlying lesson is straightforward: recurring revenue endures only when customers perceive recurring value, not merely recurring invoices.',
        translation:
          '背后的商业教训十分直白：唯有当用户持续感受到价值而非仅仅持续收到账单时，经常性收入才能真正长久。',
        structure: '冒号引出核心洞见 + only when 时间/条件状语从句 + not merely 对比修辞',
        explanation:
          '三次重复 recurring（revenue / value / invoices）形成排比修辞（anaphora），收尾干净有力。'
      }
    ]
  },
  {
    id: 'journal-nature-1',
    title: 'Solid-State Electrolytes Edge Closer to Commercial Scale',
    sourceName: 'Nature',
    category: '科学探索',
    level: '雅思 7.5-9.0',
    readMinutes: 4,
    coreVocabCount: 5,
    summary: '新型复合固态电解质缓解了锂枝晶穿透与固-固界面接触难题，为高能量密度安全电池量产扫除障碍。',
    paragraphs: [
      'Solid-state batteries have long tantalized materials scientists with a dual promise: packing substantially higher energy density into electric vehicles while eliminating the flammable liquid solvents found in conventional lithium-ion cells. Yet translating pristine laboratory prototypes onto factory floors has remained stubbornly elusive.',
      'The primary culprit lies at the microscopic boundary where rigid ceramic electrolytes meet metallic lithium anodes. Repeated charging cycles induce mechanical strain, opening microscopic voids that invite needle-like lithium dendrites to propagate and short-circuit the cell.',
      'Recent breakthroughs utilizing compliant polymer-ceramic hybrids suggest a viable workaround. By accommodating volumetric expansion during rapid charging, these engineered interlayers preserve intimate interfacial contact across more than a thousand cycles—bringing commercial viability within tangible reach.'
    ],
    paragraphTranslations: [
      '长期以来，固态电池一直以双重前景令材料科学家心驰神往：在大幅提升电动汽车能量密度的同时，彻底消除传统锂离子电芯中的易燃液态溶剂。然而，将实验室里完美的原型转化为工厂量产线上的产品，却一直步履维艰。',
      '症结主要藏在刚性陶瓷电解质与金属锂负极相接的微观边界处。反复充放电循环会诱发机械应力，挤出微观空隙，从而诱发针状锂枝晶蔓延并导致电芯内部短路。',
      '近期利用柔性聚合物-陶瓷复合材料的突破提出了可行解法。通过在快充过程中缓冲体积膨胀，这类人工设计界面层能在逾千次循环后依然保持紧密的界面接触——让商业化落地变得触手可及。'
    ],
    advancedVocab: [
      {
        word: 'tantalize',
        phonetic: '/ˈtæntəlaɪz/',
        meaning: '以可望而不可即的希望吸引；吊胃口',
        replaces: '替换 attract / tempt',
        note: '《Nature》综述开篇极具文学与科学张力的动词。'
      },
      {
        word: 'elusive',
        phonetic: '/ɪˈluːsɪv/',
        meaning: '难以实现的；难捉摸的',
        replaces: '替换 hard to achieve',
        note: '常见搭配：remain elusive（依然遥不可及/难以实现）。'
      },
      {
        word: 'culprit',
        phonetic: '/ˈkʌlprɪt/',
        meaning: '罪魁祸首；问题根源',
        replaces: '替换 main cause / reason',
        note: '在解释科学或社会问题成因时非常地道的名词。'
      },
      {
        word: 'propagate',
        phonetic: '/ˈprɑːpəɡeɪt/',
        meaning: '蔓延；传播；增殖',
        replaces: '替换 spread / grow',
        note: '科技论文中描述裂纹、枝晶或信号扩展的标准动词。'
      },
      {
        word: 'viable',
        phonetic: '/ˈvaɪəbl/',
        meaning: '可行的；能存活发展的',
        replaces: '替换 workable / practical',
        note: '高频搭配：viable workaround / commercial viability。'
      }
    ],
    sentenceAnalyses: [
      {
        sentence:
          'By accommodating volumetric expansion during rapid charging, these engineered interlayers preserve intimate interfacial contact across more than a thousand cycles—bringing commercial viability within tangible reach.',
        translation:
          '通过在快充过程中缓冲体积膨胀，这类人工设计界面层能在逾千次循环后依然保持紧密的界面接触——让商业化落地变得触手可及。',
        structure: 'By 介词方式状语 + 主句 + 破折号后现在分词短语 bringing... 作结果补充',
        explanation:
          'within tangible reach（触手可及）呼应第一段的 stubbornly elusive（难以实现），首尾意象呼应紧密。'
      }
    ]
  },
  {
    id: 'journal-nature-2',
    title: 'Decoding Deep-Ocean Carbon Sinks with Autonomous Floats',
    sourceName: 'Nature',
    category: '科学探索',
    level: '雅思 7.5-9.0',
    readMinutes: 4,
    coreVocabCount: 4,
    summary: '搭载生物光学传感器的自主深海浮标网络正弥补冬季海洋观测盲区，重估海洋“生物碳泵”的真实封存能力。',
    paragraphs: [
      'Earth’s oceans absorb roughly a quarter of human-emitted carbon dioxide, yet the biological machinery driving this planetary buffer remains poorly quantified. For decades, shipboard expeditions could sample only narrow corridors during mild summer months, leaving stormy winter waters largely uncharted.',
      'An expanding fleet of robotic biogeochemical floats is closing that observational blind spot. Diving to two kilometers beneath the surface before surfacing to beam telemetry via satellite, these battery-powered sentinels track microscopic phytoplankton blooms and sinking organic snow year-round.',
      'Initial datasets reveal that deep winter mixing injects far more carbon into abyssal layers than satellite color maps alone implied—prompting climate modelers to recalibrate projections of how resilient ocean sinks will remain as surface waters warm.'
    ],
    paragraphTranslations: [
      '地球海洋吸收了大约四分之一的人类排放二氧化碳，然而驱动这一行星级缓冲机制的生物运转却长期缺乏精确量化。数十年来，科考船队只能在温和的夏季沿狭窄航道采样，导致风暴肆虐的冬季海域长期处于观测盲区。',
      '一支不断扩大的生物地球化学机器浮标编队正在填补这一盲点。这些电池驱动的“海洋哨兵”下潜至海面以下两公里，再上浮通过卫星回传遥测数据，全年追踪微小的浮游植物爆发与下沉的有机颗粒“海洋雪”。',
      '初步数据集显示，冬季深层海水混合向深渊水层注入的碳量远超仅凭卫星水色图所估算的水平——促使气候建模科学家重新校准表层海水变暖背景下海洋碳汇究竟能保持多大韧性。'
    ],
    advancedVocab: [
      {
        word: 'quantify',
        phonetic: '/ˈkwɑːntɪfaɪ/',
        meaning: '量化；用数值测定',
        replaces: '替换 measure / count',
        note: '科研与雅思学术类阅读核心动词。'
      },
      {
        word: 'uncharted',
        phonetic: '/ʌnˈtʃɑːrtɪd/',
        meaning: '未勘测的；未知的',
        replaces: '替换 unknown / unexplored',
        note: '常见搭配：uncharted waters / uncharted territory。'
      },
      {
        word: 'sentinel',
        phonetic: '/ˈsentɪnl/',
        meaning: '哨兵；监测装置（比喻）',
        replaces: '替换 monitor / sensor',
        note: '《Nature》常用优雅比喻，将科研浮标或卫星喻为守望哨兵。'
      },
      {
        word: 'abyssal',
        phonetic: '/əˈbɪsl/',
        meaning: '深海的；深渊的',
        replaces: '替换 very deep ocean',
        note: '海洋学与环境类阅读高频学术形容词。'
      }
    ],
    sentenceAnalyses: [
      {
        sentence:
          'Diving to two kilometers beneath the surface before surfacing to beam telemetry via satellite, these battery-powered sentinels track microscopic phytoplankton blooms and sinking organic snow year-round.',
        translation:
          '这些电池驱动的“海洋哨兵”下潜至海面以下两公里，再上浮通过卫星回传遥测数据，全年追踪微小的浮游植物爆发与下沉的有机颗粒“海洋雪”。',
        structure: '现在分词 Diving... before doing... 作伴随/动作过程状语 + 主句',
        explanation:
          '在主语之前使用紧凑的分词动作链（Diving... before surfacing to beam...），高效呈现设备的周期性工作原理。'
      }
    ]
  }
];
