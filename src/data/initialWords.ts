import { WordItem } from '../types';

interface RawWord {
  word: string;
  phonetic: string;
  partOfSpeech: string;
  meaning: string;
  example: string;
  exampleCn: string;
  mnemonic: string;
}

const RAW_INITIAL_WORDS: RawWord[] = [
  {
    word: 'resilient',
    phonetic: '/rɪˈzɪliənt/',
    partOfSpeech: 'adj.',
    meaning: '有韧性的；能迅速恢复的',
    example: 'Small teams stay resilient when priorities shift unexpectedly.',
    exampleCn: '当优先级突然变化时，小团队依然能保持强大的韧性。',
    mnemonic: 're（向后）+ sili（跳）+ ent → 被压下去还能弹起来 → 有韧性的。'
  },
  {
    word: 'streamline',
    phonetic: '/ˈstriːmlaɪn/',
    partOfSpeech: 'v.',
    meaning: '精简；使流线化、提高效率',
    example: 'We automated invoice approvals to streamline the monthly workflow.',
    exampleCn: '我们把发票审批自动化，以精简每月的业务流程。',
    mnemonic: 'stream（水流）+ line（线条）→ 像水流一样顺滑无阻 → 精简流程。'
  },
  {
    word: 'ubiquitous',
    phonetic: '/juːˈbɪkwɪtəs/',
    partOfSpeech: 'adj.',
    meaning: '无处不在的；随处可见的',
    example: 'Contactless payments have become ubiquitous in urban cafes.',
    exampleCn: '非接触式支付在城市咖啡馆里已经无处不在。',
    mnemonic: 'ubi（哪里，联想 everywhere）+ quitous → 哪里都有 → 无处不在的。'
  },
  {
    word: 'pragmatic',
    phonetic: '/præɡˈmætɪk/',
    partOfSpeech: 'adj.',
    meaning: '务实的；实用主义的',
    example: 'She took a pragmatic approach instead of chasing perfection.',
    exampleCn: '她采取了务实的做法，而不是一味追求完美。',
    mnemonic: 'pragm（做、行动）+ atic → 只看实际行动与结果 → 务实的。'
  },
  {
    word: 'leverage',
    phonetic: '/ˈlevərɪdʒ/',
    partOfSpeech: 'v./n.',
    meaning: '充分利用；借助；杠杆作用',
    example: 'Startups can leverage open-source tools to ship products faster.',
    exampleCn: '初创公司可以充分利用开源工具来更快发布产品。',
    mnemonic: 'lever（杠杆）+ age → 用杠杆撬动大成果 → 善用、借助。'
  },
  {
    word: 'ambiguous',
    phonetic: '/æmˈbɪɡjuəs/',
    partOfSpeech: 'adj.',
    meaning: '模棱两可的；含糊不清的',
    example: 'The contract wording was too ambiguous for both sides to sign.',
    exampleCn: '合同措辞过于含糊，双方都无法直接签署。',
    mnemonic: 'ambi（两面）+ gu（走）→ 两边都能走通 → 模棱两可的。'
  },
  {
    word: 'mitigate',
    phonetic: '/ˈmɪtɪɡeɪt/',
    partOfSpeech: 'v.',
    meaning: '减轻；缓和；降低风险',
    example: 'Regular backups mitigate the risk of permanent data loss.',
    exampleCn: '定期备份可以降低数据永久丢失的风险。',
    mnemonic: 'mit（温和）+ igate → 让问题变温和 → 缓和、减轻。'
  },
  {
    word: 'coherent',
    phonetic: '/koʊˈhɪrənt/',
    partOfSpeech: 'adj.',
    meaning: '连贯的；条理清晰的',
    example: 'He delivered a coherent summary within just two minutes.',
    exampleCn: '他在短短两分钟内做出了条理清晰的总结。',
    mnemonic: 'co（一起）+ her（黏附）→ 前后紧紧黏在一起 → 逻辑连贯的。'
  },
  {
    word: 'benchmark',
    phonetic: '/ˈbentʃmɑːrk/',
    partOfSpeech: 'n./v.',
    meaning: '基准；标准；做对比评估',
    example: 'Battery life remains a key benchmark for flagship smartphones.',
    exampleCn: '续航依然是衡量旗舰智能手机的核心基准。',
    mnemonic: 'bench（工作台）+ mark（刻痕）→ 木匠在台面上刻的标准刻度 → 基准。'
  },
  {
    word: 'consensus',
    phonetic: '/kənˈsensəs/',
    partOfSpeech: 'n.',
    meaning: '共识；一致意见',
    example: 'After two hours of debate, the committee reached a consensus.',
    exampleCn: '经过两小时讨论，委员会终于达成了共识。',
    mnemonic: 'con（共同）+ sens（感觉/想法）→ 大家想法一致 → 共识。'
  },
  {
    word: 'tangible',
    phonetic: '/ˈtændʒəbl/',
    partOfSpeech: 'adj.',
    meaning: '可触知的；实实在在的',
    example: 'Users want tangible improvements rather than vague promises.',
    exampleCn: '用户想要的是实实在在的改进，而不是空洞的承诺。',
    mnemonic: 'tang（触摸，联想 touch）+ ible → 能摸得着的 → 切实的。'
  },
  {
    word: 'versatile',
    phonetic: '/ˈvɜːrsətl/',
    partOfSpeech: 'adj.',
    meaning: '多才多艺的；多用途的',
    example: 'Python is a versatile language used from web apps to robotics.',
    exampleCn: 'Python 是一门用途广泛的语言，从网页应用到机器人都能胜任。',
    mnemonic: 'vers（转向）+ atile → 能轻松转向各种领域 → 多功能的。'
  },
  {
    word: 'scrutinize',
    phonetic: '/ˈskruːtənaɪz/',
    partOfSpeech: 'v.',
    meaning: '仔细审查；细查',
    example: 'Auditors will scrutinize every expense report before year-end.',
    exampleCn: '审计人员会在年底前仔细审查每一份报销单。',
    mnemonic: 'scrut（搜查垃圾/细节）+ inize → 逐字逐句挑细节 → 细查。'
  },
  {
    word: 'momentum',
    phonetic: '/moʊˈmentəm/',
    partOfSpeech: 'n.',
    meaning: '势头；推进力；动量',
    example: 'Early user praise gave the product team strong momentum.',
    exampleCn: '早期用户的赞誉给了产品团队强劲的推进势头。',
    mnemonic: 'moment（瞬间/推动）+ um → 越滚越快的势头。'
  },
  {
    word: 'allocate',
    phonetic: '/ˈæləkeɪt/',
    partOfSpeech: 'v.',
    meaning: '分配；划拨（资源/时间）',
    example: 'It is wise to allocate twenty minutes daily for active reading.',
    exampleCn: '每天划拨二十分钟进行精读是非常明智的。',
    mnemonic: 'al（去）+ loc（地方）+ ate → 把资源放到指定地方 → 分配。'
  },
  {
    word: 'disruptive',
    phonetic: '/dɪsˈrʌptɪv/',
    partOfSpeech: 'adj.',
    meaning: '颠覆性的；突破传统的',
    example: 'AI assistants are bringing disruptive changes to customer support.',
    exampleCn: 'AI 助手正在给客户服务带来颠覆性的变革。',
    mnemonic: 'dis（分开）+ rupt（打破）→ 打破旧格局 → 颠覆性的。'
  },
  {
    word: 'inevitable',
    phonetic: '/ɪnˈevɪtəbl/',
    partOfSpeech: 'adj.',
    meaning: '不可避免的；必然发生的',
    example: 'Occasional setbacks are inevitable when learning a new skill.',
    exampleCn: '学习一项新技能时，偶尔遇到挫折是不可避免的。',
    mnemonic: 'in（不）+ e（出）+ vit（躲避）→ 躲都躲不掉 → 必然的。'
  },
  {
    word: 'threshold',
    phonetic: '/ˈθreʃhoʊld/',
    partOfSpeech: 'n.',
    meaning: '门槛；阈值；起点',
    example: 'Lowering the entry threshold helped double weekly sign-ups.',
    exampleCn: '降低入门门槛让每周注册量翻了一番。',
    mnemonic: 'thresh（踩踏）+ hold（木板）→ 进门踩的那块木头 → 门槛、阈值。'
  },
  {
    word: 'articulate',
    phonetic: '/ɑːrˈtɪkjuleɪt/',
    partOfSpeech: 'v./adj.',
    meaning: '清晰表达；口齿伶俐的',
    example: 'Good leaders articulate the vision clearly to every member.',
    exampleCn: '优秀的领导者能向每位成员清晰地传达愿景。',
    mnemonic: 'art（连接/关节）+ iculate → 把想法像关节一样精准衔接表达 → 清晰表达。'
  },
  {
    word: 'sustainable',
    phonetic: '/səˈsteɪnəbl/',
    partOfSpeech: 'adj.',
    meaning: '可持续的；能长期维持的',
    example: 'Studying fifteen words a day is a sustainable habit for busy adults.',
    exampleCn: '每天背十五个词对忙碌的成年人来说是可持续的习惯。',
    mnemonic: 'sus（在下面）+ tain（支撑）+ able → 底部一直撑得住 → 可持续的。'
  },
  {
    word: 'feasible',
    phonetic: '/ˈfiːzəbl/',
    partOfSpeech: 'adj.',
    meaning: '可行的；行得通的',
    example: 'Launching a lightweight beta next week is completely feasible.',
    exampleCn: '下周推出一个轻量级测试版是完全可行的。',
    mnemonic: 'feas（做）+ ible（能够）→ 能够做出来的 → 可行的。'
  },
  {
    word: 'empathy',
    phonetic: '/ˈempəθi/',
    partOfSpeech: 'n.',
    meaning: '共情；同理心',
    example: 'Great product design always begins with deep user empathy.',
    exampleCn: '伟大的产品设计总是始于对用户深切的同理心。',
    mnemonic: 'em（进入）+ pathy（感情）→ 走进对方的感受里 → 共情。'
  },
  {
    word: 'nuance',
    phonetic: '/ˈnuːɑːns/',
    partOfSpeech: 'n.',
    meaning: '细微差别；微妙之处',
    example: 'Reading native articles helps you catch the nuance of each phrase.',
    exampleCn: '阅读地道原版文章能帮你捕捉每个短语的细微差别。',
    mnemonic: 'nu（云/轻）+ ance → 像云朵边缘那一点点明暗变化 → 细微差别。'
  },
  {
    word: 'proactive',
    phonetic: '/ˌproʊˈæktɪv/',
    partOfSpeech: 'adj.',
    meaning: '主动出击的；有前瞻性的',
    example: 'Proactive communication prevents tiny misunderstandings from growing.',
    exampleCn: '主动沟通可以防止小误会不断放大。',
    mnemonic: 'pro（向前）+ active（行动）→ 事情发生前就提前行动 → 主动的。'
  },
  {
    word: 'bottleneck',
    phonetic: '/ˈbɑːtlnek/',
    partOfSpeech: 'n.',
    meaning: '瓶颈；卡点；拥堵环节',
    example: 'Slow database queries became the main bottleneck during peak hours.',
    exampleCn: '缓慢的数据库查询成了高峰期的主要性能瓶颈。',
    mnemonic: 'bottle（瓶子）+ neck（脖子）→ 瓶口最窄的地方 → 瓶颈。'
  },
  {
    word: 'curate',
    phonetic: '/ˈkjʊreɪt/',
    partOfSpeech: 'v.',
    meaning: '精心挑选；策展；整理汇编',
    example: 'Our newsletter editors curate five essential tech stories each morning.',
    exampleCn: '我们的简报编辑每天早上都会精选五篇必读科技资讯。',
    mnemonic: 'cur（关心/照料）+ ate → 用心挑选照料 → 精选、策展。'
  },
  {
    word: 'incentive',
    phonetic: '/ɪnˈsentɪv/',
    partOfSpeech: 'n.',
    meaning: '激励；动机；奖励机制',
    example: 'Streak badges provide a gentle incentive to review every day.',
    exampleCn: '连续打卡徽章为每天坚持复习提供了温和的激励。',
    mnemonic: 'in（向内）+ cent（唱/点燃）→ 在心里唱起歌鼓舞干劲 → 激励。'
  },
  {
    word: 'trade-off',
    phonetic: '/ˈtreɪd ɔːf/',
    partOfSpeech: 'n.',
    meaning: '权衡；取舍',
    example: 'Every architecture decision involves a trade-off between speed and cost.',
    exampleCn: '每一个架构决策都涉及速度与成本之间的权衡。',
    mnemonic: 'trade（交换）+ off（放弃一部分）→ 交换并舍弃另一头 → 权衡取舍。'
  },
  {
    word: 'clarity',
    phonetic: '/ˈklærəti/',
    partOfSpeech: 'n.',
    meaning: '清晰；明晰；清澈',
    example: 'Writing short sentences brings instant clarity to complex ideas.',
    exampleCn: '使用短句能让复杂的观点立刻变得清晰明了。',
    mnemonic: 'clar（清楚，同 clear）+ ity → 清晰度。'
  },
  {
    word: 'calibrate',
    phonetic: '/ˈkælɪbreɪt/',
    partOfSpeech: 'v.',
    meaning: '校准；精细调整',
    example: 'Feedback quizzes help you calibrate your memory intervals accurately.',
    exampleCn: '反馈测验能帮你精准校准自己的记忆间隔。',
    mnemonic: 'caliber（口径/标准）+ ate → 对齐口径 → 校准。'
  }
];

export function createInitialWords(): WordItem[] {
  const now = Date.now();
  return RAW_INITIAL_WORDS.map((item, idx) => ({
    id: `builtin-${idx + 1}`,
    word: item.word,
    phonetic: item.phonetic,
    partOfSpeech: item.partOfSpeech,
    meaning: item.meaning,
    example: item.example,
    exampleCn: item.exampleCn,
    mnemonic: item.mnemonic,
    status: 'new',
    repetitions: 0,
    interval: 0,
    easeFactor: 2.5,
    nextReviewAt: now - (30 - idx) * 1000, // preserve natural initial order
    wrongCount: 0,
    createdAt: now,
    source: 'builtin'
  }));
}
