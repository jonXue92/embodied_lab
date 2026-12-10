import type { AuthoredDay } from './types';

export const day106: AuthoredDay = {
  "reviewedAt": "2026-12-10",
  "revision": "authored-2026-12-10-goal-semantics",
  "deliverable": "对象/初始/目标方案表 + 严格bool评分样例 + 含未知率的评价协议",
  "question": {
    "title": "两个目标方案各完成一半、Q上升且Agent宣布成功，为何仍不能验收？",
    "summary": "连接合法方案、增量Q、测量未知和独立物理判定。",
    "keywords": [
      "方案",
      "初始",
      "裁判",
      "未知",
      "分母"
    ],
    "reference": "二元成功需至少一个合法方案内谓词同时全真，不能跨方案拼接。增量Q按初始假当前真的条数除整个方案谓词数，可能忽略初始已真条件的丢失；语言宣布成功也不是独立物理证据。应冻结对象/任务/裁判版本与容差，分别报告S、Q、未知覆盖率、违反约束和介入，未知保留总分母，再依据可核验的观测决定是否完成。"
  },
  "lessons": {
    "foundation": {
      "title": "成功定义：目标方案、BDDL谓词与测量容差",
      "minutes": 35,
      "prerequisites": "完成12月13日配对评测与12月14日工件合同，理解状态、终止和初始条件。",
      "connection": "12月15日开启评测可靠性单元，先固定任务成功语义，再于12月16日检验离线动作指标。",
      "intro": "把“做完了”变成可核验的目标关系。",
      "outcomes": [
        "方案",
        "合取",
        "析取"
      ],
      "sections": [
        {
          "heading": "从自然语言到绑定对象的目标，而不是动作清单",
          "body": "“把杯子放进盒子”没有说杯子的身份、盒子的边界、是否允许仍由夹爪托住。先列对象，再写初始条件和目标条件。BDDL把这些信息分开，objects确定实例，init约束开始状态，goal用逻辑组合表达终点；inside这样的关系由环境状态实现，不能把一张看似放好的图片当成真实接触和包含关系。\n\n本日承接12月14日固定评测合同，先把合同中的成功口径落到可计算对象。教学任务设两个已编号积木与一个托盘，允许方案A两块入盘，或方案B一块入盘且另一块在指定区；方案之间是或，方案内部是且。它只是解释grounded options的布尔例子，不实现BDDL量词、对象采样、物理关系或完整任务库。",
          "sourceIds": [
            "bddl",
            "task"
          ]
        },
        {
          "heading": "二元成功必须由同一个合法方案整体成立",
          "body": "设第k个合法目标方案含m_k个已绑定谓词，p_kj(s)是状态s下真值。先在每个方案内取合取，再在方案间取析取。不能从A取inside(a,tray)、从B取ontop(b,zone)拼成未获任务定义授权的新目标；“总共完成两条”也不保证同一方案成立。\n\n假设A=[真,假]、B=[假,真]，总有两条真但两个合取都为假，S=0。A变为[真,真]则S=1，不需要B也满足。这里评的是同一时刻状态，不是把不同时间成功片段累加；若任务需要先后顺序或持续时间，应显式加入时序协议，不悄悄改变终点逻辑。",
          "sourceIds": [
            "task",
            "goal"
          ],
          "formulas": [
            {
              "latex": "S(s)=\\bigvee_{k=1}^{K}\\bigwedge_{j=1}^{m_k}p_{kj}(s)",
              "explanation": "K为允许的目标方案数，m_k为该方案谓词数，p为状态上的布尔关系；S无量纲，且/或次序决定合法目标集合。"
            }
          ]
        },
        {
          "heading": "容差是任务定义的一部分，测量不确定性另列",
          "body": "SO-101离线教学把落点距离d不超过10毫米视为位置合格，同时要求夹爪释放与物体稳定；10毫米是本例协议假设，不是OmniGibson inside的默认实现。若相机测得9毫米而误差界2毫米，真实距离可能11毫米，单看测量均值不能保证合格。你已有标定与RAW经验，可把光照、畸变和时钟误差变成裁判的不确定性条目。\n\n在误差有可信确定上界u的假设下，测量值加u仍不越阈值才记保证合格，减u仍越阈值才记保证失败，其余记待复核。若u只是标准差就不能宣称确定保证，必须另定概率口径。边界、单位和无效值都写进协议；把阈值放宽使旧策略“变好”属于改裁判，需重新评测，不能沿用旧分数。",
          "sourceIds": [
            "bddl",
            "rules"
          ]
        },
        {
          "heading": "裁判信息与策略信息隔离后才能解释闭环",
          "body": "仿真裁判可以访问对象真实状态以核目标，但挑战policy输入受到RGB、depth与本体观测等规则限制。把目标物体的真值位姿偷偷传入Agent会把感知问题变成特权控制。动作链应写清：Agent选择技能或调用VLA，VLA/规则产生目标动作，控制器执行，新的观测回流，再由独立裁判判成功；并非每条链都必须调用VLA。\n\n本日输出一份对象表、目标选项和容差协议，先用合成状态检查真假组合，记录未知测量，不执行机械臂。下一课12月16日比较离线动作误差与闭环指标时，S的含义保持固定；否则无法区分模型收益与成功口径变化。不要让对话中的“我完成了”直接改目标状态，这也是近期独立物理验证研究值得借鉴的边界。",
          "sourceIds": [
            "rules",
            "rde"
          ]
        }
      ],
      "points": [
        "方案",
        "合取",
        "析取",
        "容差"
      ],
      "codeTitle": "goal_options.py",
      "code": "def goal_success(options):\n    if not isinstance(options, list) or any(not isinstance(x,list) or not x for x in options):\n        raise ValueError(\"nonempty goal options required\")\n    if any(type(v) is not bool for x in options for v in x):\n        raise ValueError(\"strict booleans required\")\n    return any(all(x) for x in options)\nassert not goal_success([[True,False],[False,True]])\nassert goal_success([[True,True],[False,False]])\nassert not goal_success([])\nfor bad in [[[]],[[1,False]],[[\"false\"]]]:\n    try: goal_success(bad)\n    except ValueError: pass\n    else: raise AssertionError(\"malformed goal accepted\")\nprint(\"alternatives remain separate\")\n",
      "codeNotes": [
        "逐段先校验非空方案和严格bool，再内层all外层any；未实现BDDL解析、量词或关系几何。",
        "正例验证单方案完整成立，反例验证跨方案拼接失败；空目标集合为False，空方案和伪布尔拒绝。"
      ],
      "exercise": {
        "prompt": "为何A=[真,假]、B=[假,真]不能判成功？",
        "steps": [
          "先标明对象、方案或总体分母，手算本题中间结果。",
          "运行对应教学反例，解释结果能支持和不能支持的结论。"
        ],
        "solution": "成功要求某个合法目标方案内全部谓词同时成立，然后才在方案间取或；从不同方案拼接真谓词不被任务定义授权。容差必须预先固定，测量误差与任务阈值分开，未知不冒充成功。"
      },
      "quiz": {
        "question": "距离阈值10毫米，测量9毫米且可信误差界2毫米，应怎样记录？",
        "hint": "核对任务定义、初始状态与评价证据各自的角色。",
        "reference": "真实距离可能7至11毫米，不能保证落在10毫米内，应记录待复核；若u是标准差更不能当确定界。还需释放和稳定等完整目标同时成立。",
        "keywords": [
          "方案",
          "合取",
          "析取",
          "容差"
        ]
      },
      "sources": [
        {
          "id": "task",
          "label": "固定BEHAVIOR任务与环境绑定",
          "url": "https://github.com/StanfordVL/BEHAVIOR-1K/blob/5d37e4c872127bdae614ff59ab6a81a18fbfedcc/OmniGibson/omnigibson/tasks/behavior_task.py",
          "reading": "2026-12-10实读_evaluate_predicate、get_goal_option_satisfaction及_create_termination_conditions：每env对象scope与目标选项。"
        },
        {
          "id": "metric",
          "label": "固定TaskMetric与Q-score",
          "url": "https://github.com/StanfordVL/BEHAVIOR-1K/blob/5d37e4c872127bdae614ff59ab6a81a18fbfedcc/OmniGibson/omnigibson/metrics/task_metric.py",
          "reading": "2026-12-10全文实读compute_q_score、reset、_compute_episode_metrics；本课按固定main提交讲解，不冒充挑战指定v3.9.3逐行相同。"
        },
        {
          "id": "goal",
          "label": "固定PredicateGoal",
          "url": "https://github.com/StanfordVL/BEHAVIOR-1K/blob/5d37e4c872127bdae614ff59ab6a81a18fbfedcc/OmniGibson/omnigibson/termination_conditions/predicate_goal.py",
          "reading": "2026-12-10全文实读reset与_step，逐env执行check_goal_fn。"
        },
        {
          "id": "bddl",
          "label": "StanfordVL任务定义",
          "url": "https://behavior.stanford.edu/behavior_components/behavior_tasks.html",
          "reading": "2026-12-10实读Task Structure的objects、initial conditions与goal conditions及gift baskets例。"
        },
        {
          "id": "rules",
          "label": "BEHAVIOR挑战协议",
          "url": "https://behavior.stanford.edu/challenge/evaluation.html",
          "reading": "2026-12-10实读Challenge Track与Running Evaluations，v3.9.3、policy输入限制与websocket观测动作链。"
        },
        {
          "id": "rde",
          "label": "RDE v1独立物理裁判",
          "url": "https://arxiv.org/html/2612.15352v1",
          "reading": "2026-12-10阅读3.3—3.5与实验、限制：仿真control API及独立物理判定；非真机。"
        },
        {
          "id": "world",
          "label": "World Labs空间生成与机器人环境",
          "url": "https://worldlabs.ai/blog/real-to-sim-to-real",
          "reading": "2026-12-10以既有7/28 R2S2R为背景，场景来源与Stanford交互目标分别归属，非本窗发布。"
        },
        {
          "id": "ami",
          "label": "AMI Labs当前研究方向",
          "url": "https://amilabs.xyz/",
          "reading": "2026-12-10实读表征空间预测、动作条件与可靠性方向，不当已交付模型。"
        }
      ]
    },
    "code": {
      "title": "从PredicateGoal到TaskMetric：实现二元成功与增量Q",
      "minutes": 40,
      "prerequisites": "完成12月13日配对评测与12月14日工件合同，理解状态、终止和初始条件。",
      "connection": "12月15日开启评测可靠性单元，先固定任务成功语义，再于12月16日检验离线动作指标。",
      "intro": "沿真实源码定位环境绑定、终止与局部推进分数。",
      "outcomes": [
        "初始",
        "新增",
        "分母"
      ],
      "sections": [
        {
          "heading": "入口读到每个环境，而不是复用环境零",
          "body": "固定提交BehaviorTask._evaluate_predicate根据env_idx取该环境object_scopes；get_goal_option_satisfaction对每个ground_goal_state_option求值，输出list[list[bool]]。外层不是时间或batch，而是可选目标方案；内层是该方案的已绑定谓词。多个环境各自调用，不能拿同一compiled_task默认scope的结果复制到所有环境。\n\n接着看_create_termination_conditions把env_idx经回调交给compiled_task.check_goal，PredicateGoal._step逐env把done写入bool tensor，形状(num_envs,)。这里成功条件与Timeout是不同终止原因；超时不自动成功。教学代码把环境和BDDL都替换为人工真值矩阵，只复现单环境的评分语义，不提供可用于正式挑战的任务执行器。",
          "sourceIds": [
            "task",
            "goal"
          ]
        },
        {
          "heading": "Q-score分母是整个方案，成功另走一条分支",
          "body": "TaskMetric.reset先存初始目标真值，_compute_episode_metrics在最终状态取当前真值与success。compute_q_score若success为真直接返回1；否则对每个方案数“初始假且当前真”的条数，除以该方案全部谓词数，最后取最大值。它不是当前真比例，也不是除以初始未完成条数，三种公式不能互换。\n\n例如初始[真,假,假,假]，最终[假,真,真,假]，新增两条除四得到.5；初始已真的第一条后来丢失并不从这个局部分数扣除。部分分数只描述这种协议下的推进，不蕴含完整目标保持。success=true覆盖为1，哪怕所有目标开局就真；这说明二元成功与增量Q需要同时报告并保存初始条件。",
          "sourceIds": [
            "metric"
          ]
        },
        {
          "heading": "空选项与错轴要分别处理，不能让zip静默截断",
          "body": "上游函数用zip遍历当前和初始方案，内层也用zip；这个事实提示调用方需保证shape对应，不据此声称作者实际评测存在错配。本课原创函数额外检查外层长度、内层长度及严格bool，拒字符串false和缺失数据。没有选项或空方案在非成功支路给0，保留固定函数的数值边界。\n\n正例覆盖.5、空输入、成功覆盖和两方案取max，反例覆盖外层缺失、内层截断和整数冒充布尔。特别用初始已真而最终丢失的案例说明Q不等于安全分。程序不解析真实几何，也不以q==1代替compiled_task.check_goal；严格输入门是教学补充，并非从上游复制出的完整实现。",
          "sourceIds": [
            "metric",
            "task"
          ]
        },
        {
          "heading": "固定源码版本与挑战版本都要保留",
          "body": "本课读取的main已固定为5d37e4c872127bdae614ff59ab6a81a18fbfedcc，挑战页面却要求v3.9.3；源码学习可以固定main，但提交结果应遵循挑战指定版本，不能宣称两者每行完全相同。保存任务定义、对象绑定、裁判实现与policy版本，才能解释今后关系检测或实例修订为何触发重新评测。\n\n运行教学样例只消耗本地CPU，不启动OmniGibson，不加载传感器，不访问生产D1。逐段核对之后，请自己构造“当前真比例大于新增比例”和“两方案的真谓词不能拼接”两类反例，手算再运行。真正接入SO-101时还需独立验证标定、观测缺失与人工裁判一致性，本课代码没有解决这些物理测量问题。",
          "sourceIds": [
            "metric",
            "rules"
          ]
        }
      ],
      "points": [
        "初始",
        "新增",
        "分母",
        "环境"
      ],
      "codeTitle": "partial_goal_score.py",
      "code": "def partial_score(success, now, initial):\n    if type(success) is not bool: raise ValueError(\"bool success required\")\n    if not isinstance(now,list) or not isinstance(initial,list) or len(now)!=len(initial):\n        raise ValueError(\"option count mismatch\")\n    for a,b in zip(now,initial):\n        if not isinstance(a,list) or not isinstance(b,list) or len(a)!=len(b):\n            raise ValueError(\"predicate count mismatch\")\n        if any(type(v) is not bool for v in a+b): raise ValueError(\"strict bool predicates\")\n    if success: return 1.0\n    return max((sum((not old) and cur for cur,old in zip(a,b))/len(a) if a else 0.0\n                for a,b in zip(now,initial)),default=0.0)\nassert partial_score(False,[[False,True,True,False]],[[True,False,False,False]])==.5\nassert partial_score(False,[[True,False],[True,True,False]],[[False,False],[False,False,False]])==2/3\nassert partial_score(False,[],[])==0\nassert partial_score(False,[[]],[[]])==0\nassert partial_score(True,[[True]],[[True]])==1\nfor args in [(False,[[True]],[]),(False,[[True,False]],[[False]]),(False,[[1]],[[False]]),\n             (\"true\",[],[])]:\n    try: partial_score(*args)\n    except ValueError: pass\n    else: raise AssertionError(\"invalid scoring contract accepted\")\nprint(\"newly satisfied / all predicates; success override is explicit\")\n",
      "codeNotes": [
        "输入检查是教学加强：拒zip截断、错轴与伪布尔；success分支和部分分支显式分离。",
        "测试手算.5和2/3、成功覆盖、空选项，以及三类坏输入；未运行OmniGibson或正式挑战。"
      ],
      "exercise": {
        "prompt": "初始一真三假、最终假真真假，非成功Q为何是.5而非2/3？",
        "steps": [
          "先标明对象、方案或总体分母，手算本题中间结果。",
          "运行对应教学反例，解释结果能支持和不能支持的结论。"
        ],
        "solution": "新增两条除全部四条，Q=.5；初始未满足仅三条不是这个固定实现的分母。初始已真后来丢失不从新增数扣除，因此Q不能证明目标保持或安全，success与Q应分开。"
      },
      "quiz": {
        "question": "两个并行环境共享同一默认scope会污染什么？",
        "hint": "核对任务定义、初始状态与评价证据各自的角色。",
        "reference": "目标关系求值必须绑定该env的object_scopes；默认scope可能将env0真值复用为其他环境，污染成功和部分分数。固定代码通过env_idx回调隔离，本地矩阵例没有模拟整个引擎。",
        "keywords": [
          "初始",
          "新增",
          "分母",
          "环境"
        ]
      },
      "sources": [
        {
          "id": "task",
          "label": "固定BEHAVIOR任务与环境绑定",
          "url": "https://github.com/StanfordVL/BEHAVIOR-1K/blob/5d37e4c872127bdae614ff59ab6a81a18fbfedcc/OmniGibson/omnigibson/tasks/behavior_task.py",
          "reading": "2026-12-10实读_evaluate_predicate、get_goal_option_satisfaction及_create_termination_conditions：每env对象scope与目标选项。"
        },
        {
          "id": "metric",
          "label": "固定TaskMetric与Q-score",
          "url": "https://github.com/StanfordVL/BEHAVIOR-1K/blob/5d37e4c872127bdae614ff59ab6a81a18fbfedcc/OmniGibson/omnigibson/metrics/task_metric.py",
          "reading": "2026-12-10全文实读compute_q_score、reset、_compute_episode_metrics；本课按固定main提交讲解，不冒充挑战指定v3.9.3逐行相同。"
        },
        {
          "id": "goal",
          "label": "固定PredicateGoal",
          "url": "https://github.com/StanfordVL/BEHAVIOR-1K/blob/5d37e4c872127bdae614ff59ab6a81a18fbfedcc/OmniGibson/omnigibson/termination_conditions/predicate_goal.py",
          "reading": "2026-12-10全文实读reset与_step，逐env执行check_goal_fn。"
        },
        {
          "id": "bddl",
          "label": "StanfordVL任务定义",
          "url": "https://behavior.stanford.edu/behavior_components/behavior_tasks.html",
          "reading": "2026-12-10实读Task Structure的objects、initial conditions与goal conditions及gift baskets例。"
        },
        {
          "id": "rules",
          "label": "BEHAVIOR挑战协议",
          "url": "https://behavior.stanford.edu/challenge/evaluation.html",
          "reading": "2026-12-10实读Challenge Track与Running Evaluations，v3.9.3、policy输入限制与websocket观测动作链。"
        },
        {
          "id": "rde",
          "label": "RDE v1独立物理裁判",
          "url": "https://arxiv.org/html/2612.15352v1",
          "reading": "2026-12-10阅读3.3—3.5与实验、限制：仿真control API及独立物理判定；非真机。"
        },
        {
          "id": "world",
          "label": "World Labs空间生成与机器人环境",
          "url": "https://worldlabs.ai/blog/real-to-sim-to-real",
          "reading": "2026-12-10以既有7/28 R2S2R为背景，场景来源与Stanford交互目标分别归属，非本窗发布。"
        },
        {
          "id": "ami",
          "label": "AMI Labs当前研究方向",
          "url": "https://amilabs.xyz/",
          "reading": "2026-12-10实读表征空间预测、动作条件与可靠性方向，不当已交付模型。"
        }
      ]
    },
    "insight": {
      "title": "部分完成与未知测量：把裁判偏差写进报告",
      "minutes": 25,
      "prerequisites": "完成12月13日配对评测与12月14日工件合同，理解状态、终止和初始条件。",
      "connection": "12月15日开启评测可靠性单元，先固定任务成功语义，再于12月16日检验离线动作指标。",
      "intro": "把未知和初始状态纳入诚实的实验报告。",
      "outcomes": [
        "覆盖率",
        "未知",
        "裁判"
      ],
      "sections": [
        {
          "heading": "部分完成分数适合定位瓶颈，也可能掩盖倒退",
          "body": "二元S告诉你任务是否完整成立，但十条谓词里只差一条的策略与一条没做的策略都可能得零。Q给出增量推进线索，便于发现最后释放、关门或稳定步骤卡住；代价是其语义依赖目标拆分，一条关系拆成三条会改变权重，不能跨任意任务直接当工作量百分比。\n\n当初始真谓词丢失、危险碰撞或人工接管发生时，Q仍可能增加。报表应并排展示S、Q、违反约束和接管，不用Q抵销损坏。选择仅二元便于对外解释但诊断稀疏；选择部分分数便于定位但需保留谓词明细与初始状态。本例只讨论固定协议，不给用户历史课程重新计分。",
          "sourceIds": [
            "metric",
            "goal"
          ]
        },
        {
          "heading": "测量覆盖率揭示“只评容易样本”的偏差",
          "body": "假设已确认标签均正确，100个预先登记尝试中80个取得可判定测量，其中60个成功。可判定子集成功率是75%，覆盖率是80%，全体确认成功比例是60%。若未知20个全失败或全成功，总体成功率范围为60%到80%；此区间是缺失标签的确定性界，不是二项置信区间，不声称有95%覆盖。\n\n选择保守把未知作为未确认，优点是避免因遮挡剔除失败，代价是高估测量系统对策略的惩罚；选择另报待复核并保留分母，优点是分开感知与执行责任，代价是需要标注预算。你的RAW项目可先在静态公开样本比较曝光导致的未知率，再讨论encoder收益，不能只在明亮可见子集报告更高成功率。",
          "sourceIds": [
            "rules"
          ],
          "formulas": [
            {
              "latex": "\\frac{s}{N}\\leq p_{\\rm all}\\leq\\frac{s+u}{N},\\qquad c=\\frac{N-u}{N}",
              "explanation": "N为预登记尝试总数，s为确认成功数，u为未判定数；p_all是真实总体成功比例，c是可判定覆盖率，所有量无单位。"
            }
          ]
        },
        {
          "heading": "生成世界、表征预测与裁判不可互相代替",
          "body": "StanfordVL的BEHAVIOR-1K/OmniGibson用可交互状态支持任务目标与裁判；World Labs的Marble、Atlas和R2S2R面向空间生成重建与环境变体。把后者的场景用于实验时，还要定义碰撞体、对象身份、关系和容差，图像逼真不会自动赋予正确的inside真值；两个组织的实验主张分别登记。\n\nMeta/FAIR历史I-JEPA、V-JEPA 2/2.1、2-AC和JEPA-WM可在latent中预测动作后果，AMI当前以表征预测和可靠性为方向。预测到目标embedding接近是规划代价，不是物体已经放好；若规划器调用动作候选，执行仍靠控制器，回流观测必须重新核目标。对SO-101先离线研究目标距离与裁判是否一致，不能把预测器自己评分当真机成功。",
          "sourceIds": [
            "world",
            "ami",
            "task"
          ]
        },
        {
          "heading": "智能体的工作记忆与评价真值要分开存",
          "body": "12月10日核验的RDE v1提供交互仿真选读：Agent写控制代码、保存跨日笔记，独立物理裁判检查结果。它提醒我们把“用户说谢谢”与目标关系是否成立分离；这里没有把仿真成绩迁移为SO-101真机能力，也没有要求本课运行作者代码或更换既定总纲。\n\n个人项目先保存Agent可见观测和工具返回，另存裁判证据与未知原因，禁止将隐藏真值加入决策提示。对失败恢复记录触发条件、重试次数、接管及端到端尾延迟，避免无限重试掩盖失败；用一个固定初始状态反例检查“语言宣布成功但物体仍在手上”。今天完成协议与评分样例，12月16日再检验动作误差能否预测它。",
          "sourceIds": [
            "rde",
            "rules"
          ]
        }
      ],
      "points": [
        "覆盖率",
        "未知",
        "裁判",
        "分母"
      ],
      "codeTitle": "unknown_outcome_bounds.py",
      "code": "def missing_label_bounds(total, success, unknown):\n    if any(type(x) is not int for x in (total,success,unknown)):\n        raise ValueError(\"integer counts required\")\n    if total<=0 or min(success,unknown)<0 or success+unknown>total:\n        raise ValueError(\"inconsistent counts\")\n    return success/total,(success+unknown)/total,(total-unknown)/total\nassert missing_label_bounds(100,60,20)==(.6,.8,.8)\nassert missing_label_bounds(5,0,5)==(0,1,0)\nassert missing_label_bounds(5,3,0)==(.6,.6,1)\nfor args in [(0,0,0),(10,8,3),(10,-1,0),(True,0,0)]:\n    try: missing_label_bounds(*args)\n    except ValueError: pass\n    else: raise AssertionError(\"invalid denominator accepted\")\nprint(\"unknown outcomes stay in the registered denominator\")\n",
      "codeNotes": [
        "先验证计数可组成同一总体，再输出确定性缺失标签界与覆盖率；未估计概率或置信水平。",
        "全未知与无未知边界可运行，负例拒零分母、负数、总数冲突与bool，不读取用户学习数据。"
      ],
      "exercise": {
        "prompt": "100次尝试中20次未知、60次确认成功，怎样避免只报75%？",
        "steps": [
          "先标明对象、方案或总体分母，手算本题中间结果。",
          "运行对应教学反例，解释结果能支持和不能支持的结论。"
        ],
        "solution": "可判定80次内成功率为75%，但必须同时报告覆盖率80%与全体确认成功比例60%；未知保留分母，总体可能成功比例60%到80%，这是缺失标签界而非置信区间。"
      },
      "quiz": {
        "question": "为什么latent目标距离小、生成图像逼真与对话感谢都不能单独判任务完成？",
        "hint": "核对任务定义、初始状态与评价证据各自的角色。",
        "reference": "三者分别是预测代价、视觉呈现和交互反馈，不提供独立物理目标证据；需按固定对象关系、容差与时间协议核验并记录未知。生成器、策略、执行者与裁判保持可追溯分工。",
        "keywords": [
          "覆盖率",
          "未知",
          "裁判",
          "分母"
        ]
      },
      "sources": [
        {
          "id": "task",
          "label": "固定BEHAVIOR任务与环境绑定",
          "url": "https://github.com/StanfordVL/BEHAVIOR-1K/blob/5d37e4c872127bdae614ff59ab6a81a18fbfedcc/OmniGibson/omnigibson/tasks/behavior_task.py",
          "reading": "2026-12-10实读_evaluate_predicate、get_goal_option_satisfaction及_create_termination_conditions：每env对象scope与目标选项。"
        },
        {
          "id": "metric",
          "label": "固定TaskMetric与Q-score",
          "url": "https://github.com/StanfordVL/BEHAVIOR-1K/blob/5d37e4c872127bdae614ff59ab6a81a18fbfedcc/OmniGibson/omnigibson/metrics/task_metric.py",
          "reading": "2026-12-10全文实读compute_q_score、reset、_compute_episode_metrics；本课按固定main提交讲解，不冒充挑战指定v3.9.3逐行相同。"
        },
        {
          "id": "goal",
          "label": "固定PredicateGoal",
          "url": "https://github.com/StanfordVL/BEHAVIOR-1K/blob/5d37e4c872127bdae614ff59ab6a81a18fbfedcc/OmniGibson/omnigibson/termination_conditions/predicate_goal.py",
          "reading": "2026-12-10全文实读reset与_step，逐env执行check_goal_fn。"
        },
        {
          "id": "bddl",
          "label": "StanfordVL任务定义",
          "url": "https://behavior.stanford.edu/behavior_components/behavior_tasks.html",
          "reading": "2026-12-10实读Task Structure的objects、initial conditions与goal conditions及gift baskets例。"
        },
        {
          "id": "rules",
          "label": "BEHAVIOR挑战协议",
          "url": "https://behavior.stanford.edu/challenge/evaluation.html",
          "reading": "2026-12-10实读Challenge Track与Running Evaluations，v3.9.3、policy输入限制与websocket观测动作链。"
        },
        {
          "id": "rde",
          "label": "RDE v1独立物理裁判",
          "url": "https://arxiv.org/html/2612.15352v1",
          "reading": "2026-12-10阅读3.3—3.5与实验、限制：仿真control API及独立物理判定；非真机。"
        },
        {
          "id": "world",
          "label": "World Labs空间生成与机器人环境",
          "url": "https://worldlabs.ai/blog/real-to-sim-to-real",
          "reading": "2026-12-10以既有7/28 R2S2R为背景，场景来源与Stanford交互目标分别归属，非本窗发布。"
        },
        {
          "id": "ami",
          "label": "AMI Labs当前研究方向",
          "url": "https://amilabs.xyz/",
          "reading": "2026-12-10实读表征空间预测、动作条件与可靠性方向，不当已交付模型。"
        }
      ]
    }
  }
};
