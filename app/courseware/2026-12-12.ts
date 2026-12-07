import type { AuthoredDay } from './types';

export const day103: AuthoredDay = {
  "reviewedAt": "2026-12-07",
  "revision": "逐课编写 1.0",
  "deliverable": "纠正窗口资格门、失败类别质量采样器与人工分钟预算；35+40+25=100分钟。",
  "question": {
    "title": "失败桶抽样翻倍后loss下降，为何还不能证明恢复能力提升？",
    "summary": "连接数据用途、连续窗口、类别质量和独立闭环评测。",
    "keywords": [
      "资格",
      "连续",
      "采样",
      "独立"
    ],
    "reference": "先确认数据是完整value轨迹还是纠正模仿目标，成功人工连续段才能通过本课纠正门；按桶质量除窗口数构造权重，记录候选身份与有放回设定。重复抽样不增加独立episode，loss下降也可能只反映分布偏移。固定留出场景与预算比较无人成功、恢复耗时、介入、延迟和安全事件，再决定晋级。"
  },
  "lessons": {
    "foundation": {
      "title": "失败回收与数据再平衡：先决定用途，再改变频率",
      "minutes": 35,
      "prerequisites": "已完成12月8—11日经验来源、value、advantage与工件依赖；理解Python列表及概率归一化。",
      "connection": "12月11日解决工件身份，今天决定哪些数据进入何种训练以及出现频率；12月13日用独立评测决定版本晋级。",
      "intro": "失败回收与数据再平衡：先决定用途，再改变频率",
      "outcomes": [
        "资格",
        "连续",
        "用途",
        "分布"
      ],
      "sections": [
        {
          "heading": "失败日志有价值，不等于失败动作是正确答案",
          "body": "昨天的依赖图解决标签属于哪轮数据，今天先问回收的数据要教模型什么。一次抓取失败可能来自图像过曝、目标定位偏移、夹爪滑落或动作延迟；这些是待核的机制假设，不应仅按最终success=0合成一个桶。保存失败时刻前后的观测、执行动作、人工控制区间和结局，才能分清感知问题与动作问题。\n\n对value学习，失败轨迹提供低回报、停止和接管信号，应保留完整时间关系；对动作模仿，直接把撞向障碍的policy action设为监督会重复错误。Evo-RL论文III-B只取成功介入轨迹中的人工连续片段作为纠正监督；这并不声称失败episode里所有信息都该丢弃，也不声称任意人工操作都正确。",
          "sourceIds": [
            "paper"
          ]
        },
        {
          "heading": "连续性是动作chunk的资格条件",
          "body": "设H=3，一个人工段有5帧，允许的起点只有3个。人工控制在t=2开始、t=4结束时，起点t=1的chunk跨过接管边界，即使最后两帧是专家动作，也不能视为全人工纠正目标。必须按执行来源逐帧检查，而非给整个成功episode贴一个human标签。\n\n教学门要求结局成功、连续H帧全部人工控制且质量有效；质量有效是本课新增的同步、单位和观测审计要求，不冒称论文额外实验。成功介入轨迹[policy,human,human,human,policy]在H=2时只有起点1和2通过；把起点0也纳入会学到引发纠正的动作。",
          "sourceIds": [
            "paper"
          ],
          "formulas": [
            {
              "latex": "e_t=\\mathbf{1}[y=1]\\prod_{k=0}^{H-1}\\mathbf{1}[m_{t+k}=1,q_{t+k}=1],\\quad 0\\le t\\le T-H",
              "explanation": "y是整条轨迹成功标记，m是人工执行来源，q是本课质量有效位，T和H以帧计；e只表示纠正模仿资格，不表示value数据资格。"
            }
          ]
        },
        {
          "heading": "改变类别频率就是改变训练分布",
          "body": "通过资格门后才讨论再平衡。若60个普通窗口、30个对齐纠正窗口和10个滑落纠正窗口，均匀抽样的类别概率为.6/.3/.1。设目标类别质量为.5/.3/.2，类别内均匀，则每窗口权重分别为.5/60、.3/30、.2/10；不能直接给每帧.5/.3/.2，否则大桶仍占优势。\n\n有放回抽100次，滑落桶期望出现20次而非10次，但仍只有10个独立窗口。目标分布改变可以增强纠正信号，也可能削弱旧技能；本课故意改变目标，不再乘原分布除以新分布的重要性比把它抵消。对同一类别同时重采样并给loss乘相同类别权重，会把强调效果重复计算，应分别记录。",
          "sourceIds": [
            "torch"
          ]
        },
        {
          "heading": "回收只进入训练侧，评测保持独立",
          "body": "切分先按episode、场景和采集轮次完成，再从train子集中建窗口与桶。把同一轨迹相邻帧分给训练和验证会夸大恢复能力；把评测失败回收进训练后，原评测也不再是独立留出。失败原因不确定时先进入待审队列，不能因为稀缺就强行给出正确动作标签。\n\n对SO-101先用合成日志运行资格门，核每个窗口的控制来源与有效观测。RAW经验可帮助审过曝、同步和标定，但不能由RGB失败直接推出RAW必胜；先保持动作、场景、划分和训练预算一致再做模态对照。今天只生成离线采样清单，不执行采集或控制，明天才比较独立闭环结果。",
          "sourceIds": [
            "paper",
            "sampler"
          ]
        }
      ],
      "points": [
        "资格",
        "连续",
        "用途",
        "分布"
      ],
      "codeTitle": "recycle_gate.py",
      "code": "def correction_starts(success, human, valid, horizon):\n    if type(success) is not bool or type(horizon) is not int or horizon <= 0:\n        raise ValueError(\"bad episode or horizon\")\n    if len(human)!=len(valid) or any(type(x) is not bool for x in human+valid):\n        raise ValueError(\"boolean aligned masks required\")\n    return [t for t in range(len(human)-horizon+1)\n            if success and all(human[t:t+horizon]) and all(valid[t:t+horizon])]\nh=[False,True,True,True,False]\nassert correction_starts(True,h,[True]*5,2)==[1,2]\nassert correction_starts(False,h,[True]*5,2)==[]\nassert correction_starts(True,h,[True,True,False,True,True],2)==[]\nassert correction_starts(True,h,[True]*5,8)==[]\nfor args in [(True,h,[True],2),(True,h,[True]*5,0),(1,h,[True]*5,2),(True,[0],[True],1)]:\n    try: correction_starts(*args)\n    except ValueError: pass\n    else: raise AssertionError(\"bad correction accepted\")\nprint(\"only contiguous successful human windows eligible\")\n",
      "codeNotes": [
        "先检查整条轨迹结局与mask契约，再在不跨尾部的起点范围逐个检查完整H帧；返回起点，不裁写原数据。",
        "CPU列表实现只示范纠正资格，不生成value目标、图像或模型；负例覆盖错长度、非布尔、零H与失败结局。"
      ],
      "exercise": {
        "prompt": "H=2，人工mask为[0,1,1,1,0]，结局成功时能选几个窗口？若结局失败会丢掉value训练数据吗？",
        "steps": [
          "标出输入身份、控制来源、连续片段及训练用途。",
          "运行正负例，手算概率或预算，并写出不能推出的结论。"
        ],
        "solution": "纠正模仿仅起点1、2，共两个窗口；起点0和3跨来源边界。失败结局不进此纠正模仿集合，但完整轨迹仍可按奖励协议训练value，不能把本门当作所有数据的删除器。"
      },
      "quiz": {
        "question": "给失败桶增加十倍权重前，必须先确定什么？",
        "hint": "分别检查样本资格、抽样频率和独立闭环证据。",
        "reference": "先核失败原因与动作监督是否可信，按用途分别保存完整value轨迹及连续人工纠正窗口，冻结train/eval切分；资格未通过的错误动作不能靠增权变成正确答案。之后才定义类别质量与类内采样，独立评测确认恢复。",
        "keywords": [
          "资格",
          "连续",
          "用途",
          "分布"
        ]
      },
      "sources": [
        {
          "id": "paper",
          "label": "Evo-RL 原论文 v1",
          "url": "https://arxiv.org/html/2610.13345v1",
          "reading": "2026-12-07实读算法1、III-B和III-C：成功介入轨迹只取连续人工段；完整轨迹学习value，优势筛选与采样增权。不是本课失败分类采样器的实现。"
        },
        {
          "id": "sampler",
          "label": "Evo-RL 固定 EpisodeAwareSampler",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/datasets/sampler.py",
          "reading": "2026-12-07全文阅读__init__/__iter__/__len__：半开episode范围、首尾丢帧、episode选择与randperm；没有失败类别权重。"
        },
        {
          "id": "train",
          "label": "Evo-RL 固定训练入口",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/scripts/lerobot_train.py",
          "reading": "2026-12-07复读train 372—400行：有drop_n_last_frames才用EpisodeAwareSampler，否则shuffle；sampler交给DataLoader再accelerator.prepare。"
        },
        {
          "id": "torch",
          "label": "PyTorch v2.7.1 WeightedRandomSampler源码",
          "url": "https://github.com/pytorch/pytorch/blob/v2.7.1/torch/utils/data/sampler.py",
          "reading": "2026-12-07读取本机实际Torch2.7.1 inspect源码__init__/__iter__，并核官方data文档同名API；double一维权重，multinomial，再输出Python索引。"
        },
        {
          "id": "stanford",
          "label": "BEHAVIOR官方Updates",
          "url": "https://behavior.stanford.edu/challenge/updates.html",
          "reading": "2026-12-07复核任务、对象状态与评测入口，无本窗已验证新增。"
        },
        {
          "id": "world",
          "label": "World Labs R2S2R",
          "url": "https://worldlabs.ai/blog/real-to-sim-to-real",
          "reading": "2026-12-07复读空间重建/变体与真实机器人迁移职责，原始2026-07-28；不归StanfordVL基准。"
        },
        {
          "id": "meta",
          "label": "Meta V-JEPA",
          "url": "https://ai.meta.com/research/vjepa/",
          "reading": "2026-12-07复核视频表征和动作条件机器人规划，不归AMI当前组织。"
        },
        {
          "id": "ami",
          "label": "AMI Labs",
          "url": "https://amilabs.xyz/",
          "reading": "2026-12-07复核表征预测、动作条件与可靠性研究方向，非本课可用模型声明。"
        }
      ]
    },
    "code": {
      "title": "按失败类型重采样：从全局帧到合法窗口索引",
      "minutes": 40,
      "prerequisites": "已完成12月8—11日经验来源、value、advantage与工件依赖；理解Python列表及概率归一化。",
      "connection": "12月11日解决工件身份，今天决定哪些数据进入何种训练以及出现频率；12月13日用独立评测决定版本晋级。",
      "intro": "按失败类型重采样：从全局帧到合法窗口索引",
      "outcomes": [
        "起点",
        "桶质量",
        "索引",
        "有放回"
      ],
      "sections": [
        {
          "heading": "先看上游真正做了什么",
          "body": "固定Evo-RL的lerobot_train.train在策略存在drop_n_last_frames属性时构造EpisodeAwareSampler，取metadata中的dataset_from_index与dataset_to_index，传入选定episodes，再交DataLoader。没有该属性则sampler=None，走shuffle；这一入口不能仅凭名称推断已经实现失败类型均衡。\n\nEpisodeAwareSampler.__init__按半开区间range(start+drop_first,end-drop_last)收集全局索引；__iter__只选择顺序或randperm打乱。它保护episode范围，却不知道哪帧接管、哪次滑落、哪段同步失效；若要复现论文连续人工段约束，还需要数据选择与chunk构造环节配合，不能把episode末尾丢帧当成人工段边界检查。",
          "sourceIds": [
            "train",
            "sampler"
          ]
        },
        {
          "heading": "候选位置与数据索引不是同一个轴",
          "body": "本课先由基础课资格门产生合法起点，再存窗口清单，每行有全局start、episode、segment、failure_type。清单行号j是采样器索引，start是实际数据地址；例如清单start为[10,11,70,71]，采样返回2表示取start=70，不是取全局帧2。若用了Subset，还要再核其局部映射。\n\nWeightedRandomSampler.__init__把权重变为double一维张量，__iter__调用torch.multinomial，再tolist逐个yield。它输出0到len(weights)-1之间的位置，不理解episode或chunk。教学代码只接受已通过资格门的唯一全局起点与类别；这是新增离线示范接口，不是直接修改上游训练器，也不自动接入Accelerate多卡分片。",
          "sourceIds": [
            "torch",
            "sampler"
          ]
        },
        {
          "heading": "用桶质量除以桶大小构造逐样本权重",
          "body": "设两个normal起点10、11，两个slip起点70、71，目标质量normal=.75、slip=.25。每个normal权重.375，每个slip权重.125，四项总和1。相同seed创建两个独立Generator应给相同抽样序列；有放回时同一起点可重复，抽样列表长度由num_samples决定，不能称为新增数据条数。\n\n正例验证精确权重、返回起点集合和复现性，不用小批类别计数必须恰为75%来断言概率正确。负例拒绝缺桶、非有限质量、负值、全零、重复起点和空候选；目标中不存在数据的桶必须显式报错，不能静默重新归一化而改变实验设定。零质量桶允许保留，但不会被抽中。",
          "sourceIds": [
            "torch"
          ]
        },
        {
          "heading": "采样权重与loss权重分别验收",
          "body": "DataLoader指定sampler后不应同时设置shuffle=True；采样器已经决定样本顺序。多进程worker加载与多卡rank分片是不同层，单进程随机种子通过不证明跨rank分布正确。本课不实现分布式；若移植到上游accelerator.prepare前后，要记录每rank样本身份和全局类别频次，避免重复采样或归一化漂移。\n\n执行本代码只会生成索引，质量门、图像与动作读取仍在外面。每次训练保存候选清单摘要、目标质量、随机seed、replacement和num_samples；保持评测分布固定。这样才能解释结果究竟来自增加恢复支持、训练步数增多还是旧数据被挤出，而不是只看训练loss下降就声称闭环改进。",
          "sourceIds": [
            "train",
            "torch"
          ]
        }
      ],
      "points": [
        "起点",
        "桶质量",
        "索引",
        "有放回"
      ],
      "codeTitle": "failure_sampler.py",
      "code": "from collections import Counter\nimport math\nimport torch\nfrom torch.utils.data import WeightedRandomSampler\ndef draw_failure(rows, masses, n, seed=7):\n    if not rows or type(n) is not int or n<=0:\n        raise ValueError(\"nonempty candidates and positive draws\")\n    starts=[s for s,k in rows]\n    if any(type(s) is not int or s<0 for s in starts) or len(set(starts))!=len(starts):\n        raise ValueError(\"unique global starts required\")\n    counts=Counter(k for s,k in rows)\n    if set(masses)!=set(counts):\n        raise ValueError(\"empty or missing stratum\")\n    if any(type(v) not in (int,float) or not math.isfinite(v) or v<0 for v in masses.values()) or sum(masses.values())<=0:\n        raise ValueError(\"invalid mass\")\n    weights=[masses[k]/counts[k] for s,k in rows]\n    sampler=WeightedRandomSampler(weights,n,replacement=True,generator=torch.Generator().manual_seed(seed))\n    return weights,[rows[j][0] for j in sampler]\nrows=[(10,\"normal\"),(11,\"normal\"),(70,\"slip\"),(71,\"slip\")]\nw,a=draw_failure(rows,{\"normal\":.75,\"slip\":.25},64)\nassert w==[.375,.375,.125,.125]\nassert a==draw_failure(rows,{\"normal\":.75,\"slip\":.25},64)[1]\nassert len(a)==64 and set(a)<=set([10,11,70,71])\nassert set(draw_failure(rows,{\"normal\":1,\"slip\":0},64)[1])<={10,11}\nfor r,m,n in [(rows,{\"normal\":1},4),(rows,{\"normal\":0,\"slip\":0},4),(rows,{\"normal\":float(\"nan\"),\"slip\":1},4),(rows,{\"normal\":-1,\"slip\":2},4),([],{},4),([(10,\"normal\"),(10,\"normal\")],{\"normal\":1},4),(rows,{\"normal\":1,\"slip\":1},0)]:\n    try: draw_failure(r,m,n)\n    except ValueError: pass\n    else: raise AssertionError(\"invalid sampling accepted\")\nprint(\"stratum mass mapped through candidate positions to global starts\")\n",
      "codeNotes": [
        "counts统计的是合法窗口数，质量除以桶大小形成每个窗口的权重；WeightedRandomSampler允许未归一化质量。",
        "采样器位置通过rows[j][0]映射成全局start；代码不验证外部片段资格，调用前必须运行基础课门。仅CPU单进程，不声称完成分布式训练。"
      ],
      "exercise": {
        "prompt": "normal有2窗，slip有2窗，质量.75/.25，若直接给逐窗权重.75/.25与除桶大小有何区别？当normal有20窗呢？",
        "steps": [
          "标出输入身份、控制来源、连续片段及训练用途。",
          "运行正负例，手算概率或预算，并写出不能推出的结论。"
        ],
        "solution": "两桶等大时归一化后恰巧相同，不能说明方法普遍正确。normal变20窗时直接权重总质量15对.5，normal概率约.968；正确逐窗为.75/20与.25/2，桶质量仍.75/.25。"
      },
      "quiz": {
        "question": "采样器返回2，为何不应直接读取全局帧2？",
        "hint": "分别检查样本资格、抽样频率和独立闭环证据。",
        "reference": "WeightedRandomSampler抽的是候选清单位置。rows[2]的start=70，所以应读取全局70并按已验证段构造chunk；若还有Subset需继续核局部映射。sampler既不读取控制来源，也不检查失败原因，资格门与权重门缺一不可。",
        "keywords": [
          "起点",
          "桶质量",
          "索引",
          "有放回"
        ]
      },
      "sources": [
        {
          "id": "paper",
          "label": "Evo-RL 原论文 v1",
          "url": "https://arxiv.org/html/2610.13345v1",
          "reading": "2026-12-07实读算法1、III-B和III-C：成功介入轨迹只取连续人工段；完整轨迹学习value，优势筛选与采样增权。不是本课失败分类采样器的实现。"
        },
        {
          "id": "sampler",
          "label": "Evo-RL 固定 EpisodeAwareSampler",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/datasets/sampler.py",
          "reading": "2026-12-07全文阅读__init__/__iter__/__len__：半开episode范围、首尾丢帧、episode选择与randperm；没有失败类别权重。"
        },
        {
          "id": "train",
          "label": "Evo-RL 固定训练入口",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/scripts/lerobot_train.py",
          "reading": "2026-12-07复读train 372—400行：有drop_n_last_frames才用EpisodeAwareSampler，否则shuffle；sampler交给DataLoader再accelerator.prepare。"
        },
        {
          "id": "torch",
          "label": "PyTorch v2.7.1 WeightedRandomSampler源码",
          "url": "https://github.com/pytorch/pytorch/blob/v2.7.1/torch/utils/data/sampler.py",
          "reading": "2026-12-07读取本机实际Torch2.7.1 inspect源码__init__/__iter__，并核官方data文档同名API；double一维权重，multinomial，再输出Python索引。"
        },
        {
          "id": "stanford",
          "label": "BEHAVIOR官方Updates",
          "url": "https://behavior.stanford.edu/challenge/updates.html",
          "reading": "2026-12-07复核任务、对象状态与评测入口，无本窗已验证新增。"
        },
        {
          "id": "world",
          "label": "World Labs R2S2R",
          "url": "https://worldlabs.ai/blog/real-to-sim-to-real",
          "reading": "2026-12-07复读空间重建/变体与真实机器人迁移职责，原始2026-07-28；不归StanfordVL基准。"
        },
        {
          "id": "meta",
          "label": "Meta V-JEPA",
          "url": "https://ai.meta.com/research/vjepa/",
          "reading": "2026-12-07复核视频表征和动作条件机器人规划，不归AMI当前组织。"
        },
        {
          "id": "ami",
          "label": "AMI Labs",
          "url": "https://amilabs.xyz/",
          "reading": "2026-12-07复核表征预测、动作条件与可靠性研究方向，非本课可用模型声明。"
        }
      ]
    },
    "insight": {
      "title": "什么失败值得再采集：收益、人工分钟与独立证据",
      "minutes": 25,
      "prerequisites": "已完成12月8—11日经验来源、value、advantage与工件依赖；理解Python列表及概率归一化。",
      "connection": "12月11日解决工件身份，今天决定哪些数据进入何种训练以及出现频率；12月13日用独立评测决定版本晋级。",
      "intro": "什么失败值得再采集：收益、人工分钟与独立证据",
      "outcomes": [
        "根因",
        "预算",
        "窗口",
        "独立"
      ],
      "sections": [
        {
          "heading": "稀少且严重，不等于可由数据解决",
          "body": "将失败根因先分为观测质量、策略覆盖、执行器与安全协议。过曝可能需曝光或表征改进，滑落可能是接触状态缺失，也可能是夹爪故障；动作延迟可能需要队列时序修复。只有缺少正确恢复动作的支持集，才优先通过人工纠正增加训练窗口，硬件故障重复采样可能只增加噪声。\n\n本课建议每类记录独立失败episode数、可标注恢复段数、复现条件和人审结论。只统计窗口会让一条很长轨迹看起来证据充足；把同一失败反复复制不会带来新的接触状态。分类不是最终真相，保留unknown桶供复核，比为了追求类别均衡给不明失败强贴slip标签更可靠。",
          "sourceIds": [
            "paper"
          ]
        },
        {
          "heading": "用预期可用窗口比较采集预算",
          "body": "教学假设一次采集机会需2分钟，得到成功纠正段概率.5，每段产生4个合格窗口，预期每分钟1个窗口；另一类需1分钟、概率.2、每段2窗，只有.4窗每分钟。这里概率是试验前预算假设，不是论文或SO-101实测，也不包含相邻窗口的统计独立性。\n\n设预算B分钟，效率为p乘w除c，则预期可用窗口数为B乘效率。10分钟第一类期望10窗，第二类4窗；但安全严重程度、任务频率和旧技能回归可以改变选择，不能仅按窗口产率分配全部预算。最好先用少量独立episode估计可用率，保留置信区间和拒收原因，再决定下一轮。",
          "sourceIds": [
            "paper"
          ],
          "formulas": [
            {
              "latex": "\\eta_k=\\frac{p_k w_k}{c_k},\\qquad \\mathbb{E}[N_k]=B_k\\eta_k",
              "explanation": "p为成功且通过审计的纠正段概率，w为每段合法窗口数，c为每次机会分钟数；效率单位窗口/分钟，B为分钟，假设机会同分布且不并行。"
            }
          ]
        },
        {
          "heading": "双团队的世界提供不同失败证据",
          "body": "StanfordVL BEHAVIOR/OmniGibson以任务谓词、对象状态和可交互环境定义失败，例如放置目标未满足；World Labs Marble、Atlas与R2S2R提供空间生成重建及场景变体。生成的遮挡或光照案例可用作恢复探针，但视觉逼真不保证夹爪摩擦、接触反馈和任务裁判与真机等价，不能把二者桶合并后宣称同一成绩。\n\nMeta/FAIR I-JEPA、V-JEPA 2/2.1属于视觉表征谱系，V-JEPA 2-AC/JEPA-WM把动作接入未来latent预测；预测偏差可供失败诊断，却不是正确动作标签。AMI当前研究表征空间预测与动作条件模型，官网方向不能冒充新checkpoint。RAW可做观测异常探针，先分开测感知残差与执行失败，不用latent误差阈值替代物理成功。",
          "sourceIds": [
            "stanford",
            "world",
            "meta",
            "ami"
          ]
        },
        {
          "heading": "Agent调度复核，控制器承担执行",
          "body": "上层Agent可以根据任务进度、状态记忆和失败日志请求复核、调用VLA恢复技能或世界模型比较候选计划；动作仍由下游策略产生，再经控制器约束执行。新观测回流后，要由独立目标判据确认恢复，超时或不确定时请求人工接管。仅用脚本把文件分桶属于离线分析，不等于具身Agent闭环。\n\n个人路线先在本地合成窗口完成接口测试，再在可交互仿真核重规划、恢复与观测年龄，最后才按既定协议讨论SO-101验证。记录无人成功、人工辅助成功、恢复耗时、p95/p99端到端延迟及安全事件，不能把人工复位后的成功算无人完成。明天12月13日以这些固定协议决定版本是否晋级，今天不自动换策略。",
          "sourceIds": [
            "paper"
          ]
        }
      ],
      "points": [
        "根因",
        "预算",
        "窗口",
        "独立"
      ],
      "codeTitle": "collection_budget.py",
      "code": "import math\ndef expected_windows(budget, cost, prob, windows):\n    vals=(budget,cost,prob,windows)\n    if any(type(x) not in (int,float) or not math.isfinite(x) for x in vals):\n        raise ValueError(\"finite numeric assumptions required\")\n    if budget<0 or cost<=0 or not 0<=prob<=1 or type(windows) is not int or windows<0:\n        raise ValueError(\"invalid opportunity model\")\n    return budget*prob*windows/cost\nassert expected_windows(10,2,.5,4)==10\nassert expected_windows(10,1,.2,2)==4\nassert expected_windows(0,2,.5,4)==0\nfor args in [(10,0,.5,4),(10,2,1.2,4),(-1,2,.5,4),(10,2,float(\"nan\"),4),(10,2,.5,1.5)]:\n    try: expected_windows(*args)\n    except ValueError: pass\n    else: raise AssertionError(\"invalid collection budget\")\nprint(\"10 versus 4 expected windows, not independent episodes or measured success\")\n",
      "codeNotes": [
        "参数分别是分钟预算、每机会分钟、可用段概率及每段窗口数，乘除后得到期望窗口；不是独立episode数。",
        "代码不采集设备数据；零成本、概率越界、非有限和非整数窗口负例均拒绝，概率是假设，不能当真实成功率。"
      ],
      "exercise": {
        "prompt": "两类10分钟预算各得10窗与4窗，能据此证明第一类更值得训练吗？",
        "steps": [
          "标出输入身份、控制来源、连续片段及训练用途。",
          "运行正负例，手算概率或预算，并写出不能推出的结论。"
        ],
        "solution": "不能。窗口数只表达采集效率，还需独立失败频率、严重程度、根因是否可由策略学习解决及评测回归；相邻窗口高度相关，少数严重失败也可能优先，不能将效率当晋级分数。"
      },
      "quiz": {
        "question": "为何世界模型的高预测误差不能直接标成应该重采样的错误动作？",
        "hint": "分别检查样本资格、抽样频率和独立闭环证据。",
        "reference": "高误差可能来自观测噪声、不可预测接触或模型盲区，不直接提供正确控制目标。需要结合执行来源、人工纠正与独立任务结局核用途，再按预算分配；生成场景与latent预测也不能继承真机恢复成功率。",
        "keywords": [
          "根因",
          "预算",
          "窗口",
          "独立"
        ]
      },
      "sources": [
        {
          "id": "paper",
          "label": "Evo-RL 原论文 v1",
          "url": "https://arxiv.org/html/2610.13345v1",
          "reading": "2026-12-07实读算法1、III-B和III-C：成功介入轨迹只取连续人工段；完整轨迹学习value，优势筛选与采样增权。不是本课失败分类采样器的实现。"
        },
        {
          "id": "sampler",
          "label": "Evo-RL 固定 EpisodeAwareSampler",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/datasets/sampler.py",
          "reading": "2026-12-07全文阅读__init__/__iter__/__len__：半开episode范围、首尾丢帧、episode选择与randperm；没有失败类别权重。"
        },
        {
          "id": "train",
          "label": "Evo-RL 固定训练入口",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/scripts/lerobot_train.py",
          "reading": "2026-12-07复读train 372—400行：有drop_n_last_frames才用EpisodeAwareSampler，否则shuffle；sampler交给DataLoader再accelerator.prepare。"
        },
        {
          "id": "torch",
          "label": "PyTorch v2.7.1 WeightedRandomSampler源码",
          "url": "https://github.com/pytorch/pytorch/blob/v2.7.1/torch/utils/data/sampler.py",
          "reading": "2026-12-07读取本机实际Torch2.7.1 inspect源码__init__/__iter__，并核官方data文档同名API；double一维权重，multinomial，再输出Python索引。"
        },
        {
          "id": "stanford",
          "label": "BEHAVIOR官方Updates",
          "url": "https://behavior.stanford.edu/challenge/updates.html",
          "reading": "2026-12-07复核任务、对象状态与评测入口，无本窗已验证新增。"
        },
        {
          "id": "world",
          "label": "World Labs R2S2R",
          "url": "https://worldlabs.ai/blog/real-to-sim-to-real",
          "reading": "2026-12-07复读空间重建/变体与真实机器人迁移职责，原始2026-07-28；不归StanfordVL基准。"
        },
        {
          "id": "meta",
          "label": "Meta V-JEPA",
          "url": "https://ai.meta.com/research/vjepa/",
          "reading": "2026-12-07复核视频表征和动作条件机器人规划，不归AMI当前组织。"
        },
        {
          "id": "ami",
          "label": "AMI Labs",
          "url": "https://amilabs.xyz/",
          "reading": "2026-12-07复核表征预测、动作条件与可靠性研究方向，非本课可用模型声明。"
        }
      ]
    }
  }
};
