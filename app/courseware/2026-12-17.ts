import type { AuthoredDay } from './types';

export const day108: AuthoredDay = {
  "reviewedAt": "2026-12-12",
  "revision": "authored-2026-12-12-rollout-uncertainty",
  "deliverable": "Wilson推导与算例 + 回合身份合同 + 固定重试/实例预算报告",
  "question": {
    "title": "五次都成功、同一seed可复现，为什么还不能宣布策略可靠？",
    "summary": "把区间、独立回合、场景覆盖与固定重试预算连成证据链。",
    "keywords": [
      "区间",
      "独立",
      "实例",
      "重试",
      "版本"
    ],
    "reference": "五次全成功的双侧95% Wilson下界约0.566，不证明总体成功概率为1；同seed有利于故障重放，却不能覆盖未见实例或保证物理确定性。需保留唯一回合ID、场景与环境/策略版本，预定预算并包括失败和接管，不挑最好一次。固定实例重复和新实例采样回答不同问题，相关回合不能直接套独立二项区间。"
  },
  "lessons": {
    "foundation": {
      "title": "仿真非确定性：从重复回合推导成功率区间",
      "minutes": 35,
      "prerequisites": "完成12/16首终止回合汇总，理解均值、方差与概率，能运行PyTorch合成张量。",
      "connection": "承接离线/闭环口径；12/17固定统计单位与预算，12/18讨论隐藏实例和物理扰动。",
      "intro": "从伯努利模型推导Wilson，并用全成功小样本反例解释可靠性。",
      "outcomes": [
        "伯努利",
        "Wilson",
        "独立",
        "样本量"
      ],
      "sections": [
        {
          "heading": "随机性先分层，再决定什么是一次试验",
          "body": "昨天已把成功裁判和首终止边界固定，今天把每个完整回合记为一个零或一结果。相机曝光、物体重置、策略采样和接触求解都可能改变结果；同一初始化脚本重复十次，检验的是该初始化条件下的稳定性，不能自动代表十种家庭场景。先定义目标分布，再问成功率。\n\nGymnasium的np_random返回随机生成器和实际使用的种子，便于追查一次初始化。但GPU算子顺序、并行求解与外部传感器未必受这个生成器支配。重放同一seed适合定位差异，统计泛化则需要预先抽取不同实例；保存seed是证据链的一部分，不是全系统确定性的证明。\n\n今日IsaacLab固定提交15e3ec9移除了普通configure_seed关闭确定性模式的else分支，让请求确定性的运行拥有设置权，结束后恢复调用者标志。作者的小型Cartpole双跑权重在修复前后都相同，因此这是设置生效修复，不能宣称已证明所有仿真更可复现。",
          "sourceIds": [
            "gym",
            "behavior",
            "seedfix"
          ]
        },
        {
          "heading": "从伯努利方差得到误差尺度",
          "body": "教学假设每回合独立，且来自同一个固定任务分布，成功概率为p。将N个零一结果相加再除以N就是样本比例；单个结果的平方仍等于自身，故方差为p减p平方，独立和的方差相加，得到均值方差p乘一减p除以N。\n\n例如二十回合成功十六次，点估计0.8。代入估计的标准误约0.0894，但它只说明当前二项抽样模型下的波动尺度。若二十次共享一次偶然良好的标定，结果相关，独立方差推导就失效；不能把每秒三十帧当三十个成功回合来缩小误差条。",
          "sourceIds": [
            "nist"
          ],
          "formulas": [
            {
              "latex": "\\hat p=\\frac{k}{N},\\quad \\operatorname{Var}(\\hat p)=\\frac{p(1-p)}{N}",
              "explanation": "k为成功回合数，N为独立回合数，p为固定目标分布下概率；方差无量纲，要求同分布和独立。"
            }
          ]
        },
        {
          "heading": "通过反演检验得到不会退化的Wilson区间",
          "body": "常见Wald区间把未知方差直接换成样本方差，全成功时会错误退化成一个点。Wilson从候选概率p的标准化偏差不超过z出发，平方并整理，得到关于p的二次不等式；开口向上，因此两个根之间的候选值构成区间。它采用近似正态检验，不是小样本精确覆盖保证。\n\n把不等式展开为(N+z平方)p平方减(2k+z平方)p加k平方除以N不大于零。取双侧95%的z约1.96，十六除二十得到约[0.584,0.919]；五次全成功仍约[0.566,1]。频率学区间谈的是长期重复构造的覆盖率，不能解释为已固定参数有95%概率落在此次端点内。",
          "sourceIds": [
            "nist",
            "scipy"
          ],
          "formulas": [
            {
              "latex": "(N+z^2)p^2-(2k+z^2)p+\\frac{k^2}{N}\\leq0",
              "explanation": "由N(样本比例减p)平方不超过z平方p(1-p)展开；z为标准正态分位数，N正整数，端点取二次式的根。"
            }
          ]
        },
        {
          "heading": "样本量是计划问题，不能边看结果边停",
          "body": "若只需粗估比例且希望双侧95%误差半宽约0.1，可用最坏p=0.5的正态近似，N向上取整为97。这个公式是预算近似，不保证实际Wilson半宽恰好0.1，更不包含发现小幅策略差异所需的检验功效；比较两个策略还要预定效应量和配对方案。\n\n本课35分钟交付三份手算：十六除二十、五除五、最坏情形样本量。预算不足时如实报告探索性结果与宽区间，不能每次成功后刷新区间直到好看就停止。接下来代码课会拒绝重复回合身份，次日再把新实例与动力学扰动分层，避免用更多相同录像替代分布覆盖。",
          "sourceIds": [
            "nist"
          ],
          "formulas": [
            {
              "latex": "N\\approx\\left\\lceil\\frac{z^2}{4\\epsilon^2}\\right\\rceil",
              "explanation": "epsilon为预定概率误差半宽，无量纲；使用独立伯努利和最坏方差1/4的正态预算近似，不是功效计算。"
            }
          ]
        }
      ],
      "points": [
        "伯努利",
        "Wilson",
        "独立",
        "样本量"
      ],
      "codeTitle": "rollout_wilson_bounds.py",
      "code": "import math\nfrom statistics import NormalDist\nimport torch\n\ndef wilson(k, n, confidence=.95):\n    if type(n) is not int or type(k) is not int or n <= 0 or not 0 <= k <= n:\n        raise ValueError(\"integer counts with 0<=k<=n, n>0 required\")\n    if not 0 < confidence < 1: raise ValueError(\"confidence inside (0,1)\")\n    z=NormalDist().inv_cdf((1+confidence)/2)\n    p=k/n; den=1+z*z/n\n    c=(p+z*z/(2*n))/den\n    h=z*math.sqrt(p*(1-p)/n+z*z/(4*n*n))/den\n    return max(0.,c-h), min(1.,c+h)\ny=torch.tensor([1]*16+[0]*4)\nlo,hi=wilson(int(y.sum()),y.numel())\nassert abs(lo-.58398)<1e-4 and abs(hi-.91934)<1e-4\nassert wilson(5,5)[0]<.57 and wilson(5,5)[1]==1\nassert wilson(0,5)[0]==0 and wilson(0,5)[1]>.43\nassert math.ceil(1.96**2/(4*.1**2))==97\nfor args in [(0,0),(6,5),(True,5),(1,5,1),(1,5,float('nan'))]:\n    try: wilson(*args)\n    except ValueError: pass\n    else: raise AssertionError(\"bad count/confidence accepted\")\nprint(\"16/20 Wilson:\",lo,hi,\"; 5/5 is not certainty\")\n",
      "codeNotes": [
        "先用零一张量得到16/20，再用标准库正态分位数计算中心与半宽，未调用作者评测环境。",
        "正例核手算端点和全成全败；负例拒空计数、越界、bool伪整数及非法置信水平。"
      ],
      "exercise": {
        "prompt": "五次全成功的Wilson下界约多少？97回合预算近似又回答什么？",
        "steps": [
          "先手算计数、端点或重试概率，并写出独立性假设。",
          "运行合成正例和故意失败输入，说明结果能支持的结论。"
        ],
        "solution": "五除五的95%双侧Wilson下界约0.566，上界1；97来自最坏方差、误差半宽0.1的正态样本量近似，不保证检测策略差异的功效。"
      },
      "quiz": {
        "question": "为何五次全成功时Wald零宽区间不可信？",
        "hint": "先确认分母与统计模型，再看计算结果。",
        "reference": "样本比例为1会把代入方差压到零，但总体仍可能失败。Wilson以候选p的方差反演，五次样本保留宽区间；这仍要求独立同分布，不能把重复帧或挑选成功视频当回合。",
        "keywords": [
          "伯努利",
          "Wilson",
          "独立",
          "样本量"
        ]
      },
      "sources": [
        {
          "id": "nist",
          "label": "NIST比例置信区间",
          "url": "https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm",
          "reading": "2026-12-12实读Wilson反演、双侧与单侧区间、小样本exact段。"
        },
        {
          "id": "scipy",
          "label": "SciPy v1.18.0固定版本源码",
          "url": "https://github.com/scipy/scipy/blob/v1.18.0/scipy/stats/_binomtest.py",
          "reading": "2026-12-12经GitHub contents API解码实读BinomTestResult.proportion_ci与_binom_wilson_conf_int；无连续性修正双侧分支。"
        },
        {
          "id": "gym",
          "label": "Gymnasium种子工具源码",
          "url": "https://gymnasium.farama.org/_modules/gymnasium/utils/seeding/",
          "reading": "2026-12-12实读np_random的输入验证、SeedSequence、PCG64与返回实际seed；动态文档，非固定SHA。"
        },
        {
          "id": "behavior",
          "label": "BEHAVIOR官方更新",
          "url": "https://behavior.stanford.edu/challenge/updates.html",
          "reading": "2026-12-12复核10/9等版本公告；用于解释任务/环境版本，不当今日新评测结果。"
        },
        {
          "id": "seedfix",
          "label": "IsaacLab确定性设置修复",
          "url": "https://github.com/isaac-sim/IsaacLab/commit/15e3ec962235822099d4ddd26d24d3e40993d553",
          "reading": "2026-12-12完整读取16文件patch及作者测试说明，configure_seed/preserve_torch_determinism与benchmark/训练入口；未执行上游测试。"
        }
      ]
    },
    "code": {
      "title": "源码到日志：Wilson分支与重复rollout身份检查",
      "minutes": 40,
      "prerequisites": "完成12/16首终止回合汇总，理解均值、方差与概率，能运行PyTorch合成张量。",
      "connection": "承接离线/闭环口径；12/17固定统计单位与预算，12/18讨论隐藏实例和物理扰动。",
      "intro": "对齐SciPy真实区间分支，运行不会静默去重的回合汇总器。",
      "outcomes": [
        "方法",
        "端点",
        "run_id",
        "版本"
      ],
      "sections": [
        {
          "heading": "从真实调用链确认方法名的含义",
          "body": "本课固定SciPy v1.18.0的_binomtest.py，入口binomtest创建带k、n、alternative的结果对象，随后proportion_ci选择区间方法。默认方法是exact；只有明确写method为wilson才走今天推导的分支，不能看到一个confidence_level参数就假定所有库都在计算同样的区间。\n\nproportion_ci先验证方法与置信水平，再把计数和置信水平提升为共同数组命名空间，调用私有区间函数，最终返回带low与high的对象。我们只实现双侧、无连续性修正、标量计数，不复刻数组API、单侧区间、精确根求解或显著性检验，教学函数与作者公共API应分别标注。",
          "sourceIds": [
            "scipy"
          ]
        },
        {
          "heading": "逐行对齐中心、半宽和边界处理",
          "body": "源码双侧分支用标准正态逆CDF取分位数，分母写成2乘N加z平方，中心分子为2Np加z平方；无修正时半宽再乘四Np乘一减p加z平方的平方根。将分子分母同除2N，恰好变成基础课采用的中心与半宽。\n\n源码对k=0的下端点和k=N的上端点显式处理，免得浮点残差让边界看起来越界。原创实现用Python标准库计算标量区间，PyTorch仅承载合成成功向量；不需要安装SciPy就可运行。轴契约是先汇总完整回合得到一维零一向量，再数k，禁止直接输入帧级成功掩码。",
          "sourceIds": [
            "scipy"
          ]
        },
        {
          "heading": "种子与回合身份是两个字段",
          "body": "Gymnasium的np_random先拒绝非法种子，之后用SeedSequence建立PCG64生成器，并返回实际熵值供记录。随机种子相同并不必然表示记录重复：在刻意测试同一初始化的数值稳定性时，多次运行可拥有不同run_id；反过来同一条日志复制十次，即使改了文件名也不是十次新试验。\n\n因此原创汇总器以run_id拒重，以instance记录场景身份，并按预先要求的策略、环境版本过滤合同。同一实例多次重复会形成簇；脚本可汇总描述性比例，但Wilson的独立同分布解释还需由试验设计确认。字段检查无法证明物理独立，也不会把重复实例自动当作统计错误全部删除。",
          "sourceIds": [
            "gym",
            "behavior"
          ]
        },
        {
          "heading": "用污染输入验证汇总而非只看一次打印",
          "body": "合成四回合有三个成功，两个实例各有两次，程序只输出k、N和实例数供下一课分层。把第一行复制一次，应立刻因重复run_id失败；另测混入不同环境SHA、成功值为整数2或缺失字段的负例，防止汇总时默默丢掉坏行而改善分数。\n\n本课40分钟重点是入口定位、公式对齐与日志合同，区间代码在基础课运行，当前脚本专注样本身份。正式报告仍需保存全部失败、超时和接管回合，人工接管按预定口径计入；没有连接Gym环境、执行上游测试或启动设备，四条合成数据不构成机器人成功率证据。",
          "sourceIds": [
            "scipy",
            "gym"
          ]
        }
      ],
      "points": [
        "方法",
        "端点",
        "run_id",
        "版本"
      ],
      "codeTitle": "episode_identity_contract.py",
      "code": "import torch\n\ndef aggregate(rows, policy, env):\n    if not rows: raise ValueError(\"no episodes\")\n    seen=set(); instances=set(); outcomes=[]\n    for row in rows:\n        required={\"run_id\",\"instance\",\"seed\",\"policy\",\"env\",\"success\"}\n        if not required <= row.keys(): raise ValueError(\"missing identity field\")\n        if row[\"run_id\"] in seen: raise ValueError(\"duplicate run_id\")\n        if row[\"policy\"]!=policy or row[\"env\"]!=env: raise ValueError(\"version mixture\")\n        if type(row[\"success\"]) is not bool: raise ValueError(\"bool outcome required\")\n        if type(row[\"seed\"]) is not int or row[\"seed\"]<0: raise ValueError(\"invalid seed\")\n        seen.add(row[\"run_id\"]); instances.add(row[\"instance\"]); outcomes.append(row[\"success\"])\n    y=torch.tensor(outcomes,dtype=torch.int64)\n    return int(y.sum()),y.numel(),len(instances)\nrows=[dict(run_id=f\"r{i}\",instance=f\"obj{i//2}\",seed=i,policy=\"p1\",env=\"e1\",success=(i!=3)) for i in range(4)]\nassert aggregate(rows,\"p1\",\"e1\")== (3,4,2)\nbad_missing=rows[0].copy(); del bad_missing[\"seed\"]\nfor bad in [rows+[rows[0]], [dict(rows[0],env=\"e2\")], [dict(rows[0],success=2)], [bad_missing]]:\n    try: aggregate(bad,\"p1\",\"e1\")\n    except ValueError: pass\n    else: raise AssertionError(\"invalid episode ledger accepted\")\nprint(\"3/4 descriptive success, 2 instance clusters; IID must be justified separately\")\n",
      "codeNotes": [
        "先验证必需字段、唯一run_id、版本与bool结果，之后才构造一维回合向量求和。",
        "四合成回合3成功、2实例；复制回合/混版本/非法success/缺字段均应报错，非环境独立性证明。"
      ],
      "exercise": {
        "prompt": "四回合只有两个实例，汇总器输出3/4后可以直接做泛化声明吗？",
        "steps": [
          "先手算计数、端点或重试概率，并写出独立性假设。",
          "运行合成正例和故意失败输入，说明结果能支持的结论。"
        ],
        "solution": "不可以。3/4是描述性比例，2为实例簇数；需交代实例抽样、簇内依赖和目标分布。身份检查只阻止日志复制与版本混用，不能确认物理独立。"
      },
      "quiz": {
        "question": "SciPy默认proportion_ci与今日教学函数为何可能端点不同？",
        "hint": "先确认分母与统计模型，再看计算结果。",
        "reference": "默认方法是exact，今日实现显式采用双侧无连续性修正Wilson；单侧、连续性修正或数组API也不同。应核方法、置信水平、alternative与计数，不能把所有区间接口视为同一算法。",
        "keywords": [
          "方法",
          "端点",
          "run_id",
          "版本"
        ]
      },
      "sources": [
        {
          "id": "scipy",
          "label": "SciPy v1.18.0固定版本源码",
          "url": "https://github.com/scipy/scipy/blob/v1.18.0/scipy/stats/_binomtest.py",
          "reading": "2026-12-12经GitHub contents API解码实读BinomTestResult.proportion_ci与_binom_wilson_conf_int；无连续性修正双侧分支。"
        },
        {
          "id": "gym",
          "label": "Gymnasium种子工具源码",
          "url": "https://gymnasium.farama.org/_modules/gymnasium/utils/seeding/",
          "reading": "2026-12-12实读np_random的输入验证、SeedSequence、PCG64与返回实际seed；动态文档，非固定SHA。"
        },
        {
          "id": "behavior",
          "label": "BEHAVIOR官方更新",
          "url": "https://behavior.stanford.edu/challenge/updates.html",
          "reading": "2026-12-12复核10/9等版本公告；用于解释任务/环境版本，不当今日新评测结果。"
        }
      ]
    },
    "insight": {
      "title": "固定重试预算与实例覆盖：为什么不能挑最好一次",
      "minutes": 25,
      "prerequisites": "完成12/16首终止回合汇总，理解均值、方差与概率，能运行PyTorch合成张量。",
      "connection": "承接离线/闭环口径；12/17固定统计单位与预算，12/18讨论隐藏实例和物理扰动。",
      "intro": "把同实例稳定性、跨实例泛化与演示选择分别量化。",
      "outcomes": [
        "重试",
        "实例",
        "预算",
        "选择偏差"
      ],
      "sections": [
        {
          "heading": "挑最好一次改变了统计问题",
          "body": "设同一实例每次独立成功概率0.4，若连续跑五次只要有一次成功就宣称实例成功，展示成功的概率变成1减0.6的五次方，约0.922。这个数可以描述五次重试预算下的完成概率，却不能写成单次自主成功率；真实重试共享故障状态时独立假设也不成立。\n\n同样十个实例各试五次，保留每个实例最好一次将分母从五十个回合悄悄换成十个精选代表。问题不在是否允许重试，而在部署是否也有同样重试次数、复位费用和人工介入。作品同时交付单次比例、固定重试预算完成率与成本，招聘者才可重算而不是只能观看精选录像。\n\n非必读延伸：PyRUA-Coder论文§5.3把两项任务各连续十次单列，人工停止与错误均计失败，成功耗时只在成功子集平均；项目展示还注明任务族从最好一次开场。因此演示选片、连续试验比例与条件耗时是三种证据，不能互换。12/12新开放的是API与harness，不是新一轮成功率。",
          "sourceIds": [
            "nist",
            "coder"
          ],
          "formulas": [
            {
              "latex": "P(\\text{至少一次成功})=1-(1-p)^m",
              "explanation": "p为同实例单次成功概率，m为事先固定且相互独立的重试次数；例p=0.4、m=5得到0.92224，不等于单次性能。"
            }
          ]
        },
        {
          "heading": "重复次数和实例数量服务不同目标",
          "body": "若最关心夹爪抖动，在固定物体姿态上多次复位有助于观察随机故障；若要证明RAW在强光下改善感知，应覆盖光照、材质和姿态实例，再在各实例内重复。两种预算的收益分别是估计条件稳定性与覆盖目标变化，不能只靠增加同一场景回合数兼得。\n\n教学预算二十四回合可选六实例各四次，或十二实例各两次。前者更容易定位某一实例上的不稳定，后者覆盖更广却对每个实例的概率估计更粗；先用开发集定位故障，再冻结方案跑隐藏实例。今天仅提出SO-101离线日志计划，不执行采集或控制，家庭设备时间与租用GPU费用分别记账。",
          "sourceIds": [
            "gym",
            "behavior"
          ]
        },
        {
          "heading": "双团队路线共享证据协议，预测对象分别记录",
          "body": "StanfordVL的BEHAVIOR提供交互任务与裁判，输入包括场景状态与传感观测，动作经环境控制器改变下一步状态；其环境版本若改变接触动力学，策略不变也可能改变成功。World Labs的R2S2R把真实场景重建并扩展成训练环境，生成场景数量与真实测试回合数要分开，不能把渲染图像当独立成功样本。\n\nMeta/FAIR的V-JEPA路线预测表征，动作条件模型可供规划器比较未来代价，再由下游动作执行器闭环运行；低latent误差并不自动缩小真实成功率区间。AMI当前方向声明不能替代发布结果。比较这些路线时，固定控制器、测试实例和重试预算，分别报告感知预测指标与最终回合结果，避免把不同组织的主张合成一个性能结论。",
          "sourceIds": [
            "r2s2r",
            "meta",
            "ami",
            "behavior"
          ]
        },
        {
          "heading": "把证据不足转成下一次可执行决定",
          "body": "若A为十六除二十、B为十八除二十，B点估计高十个百分点，但两条独立比例区间重叠与否都不是配对差异检验。应先在相同隐藏实例上安排配对并记录A败B成和A成B败的回合；若运行顺序造成物体磨损或光照漂移，要随机化顺序并保存时间，不把系统漂移算成算法提升。\n\n本课25分钟输出的是预算和报告选择：首轮采用固定回合预算、明确实例层级，停止条件预先写下，失败不删。探索阶段可以展示最好视频，但必须并列完整计数与所有条件。12月18日继续展开扰动网格；毕业项目如果预算不足以区分小差异，就把结论写成尚无充分证据，而不是把无显著性误译成两策略相同。",
          "sourceIds": [
            "nist",
            "gym"
          ]
        }
      ],
      "points": [
        "重试",
        "实例",
        "预算",
        "选择偏差"
      ],
      "codeTitle": "retry_budget_bias.py",
      "code": "import math\nimport torch\n\ndef retry_completion(p, m):\n    if not math.isfinite(p) or not 0<=p<=1 or type(m) is not int or m<1:\n        raise ValueError(\"probability and positive integer retry budget required\")\n    return 1-(1-p)**m\nassert abs(retry_completion(.4,5)-.92224)<1e-9\nassert retry_completion(.4,1)==.4\n# rows=instances, columns=attempts; selected best is a different metric\noutcomes=torch.tensor([[1,0,0,0,0],[0,1,0,0,0]],dtype=torch.bool)\nassert abs(outcomes.float().mean().item()-.2)<1e-6\nassert outcomes.any(1).float().mean().item()==1\nfor p,m in [(1.1,5),(.4,0),(float('nan'),2),(.4,True)]:\n    try: retry_completion(p,m)\n    except ValueError: pass\n    else: raise AssertionError(\"bad retry budget accepted\")\nprint(\"same ledger: single attempt 20%, selected best 100%; never interchange denominators\")\n",
      "codeNotes": [
        "理论概率先声明独立重试假设，再算p=0.4的五次预算完成率，未声称真实重试独立。",
        "合成矩阵以实例为行、尝试为列；全元素均值20%与逐行any后100%展示分母变化，负例拒非法预算。"
      ],
      "exercise": {
        "prompt": "单次成功0.4，五次至少成功一次为多少？如何同时报告？",
        "steps": [
          "先手算计数、端点或重试概率，并写出独立性假设。",
          "运行合成正例和故意失败输入，说明结果能支持的结论。"
        ],
        "solution": "独立假设下1-0.6的五次方为0.92224。并列单次0.4、五次预算完成0.92224及复位/人工成本，不能将后者写为单次可靠性；真实重试相关时需直接测量。"
      },
      "quiz": {
        "question": "同样24回合，六实例四次和十二实例两次各牺牲什么？",
        "hint": "先确认分母与统计模型，再看计算结果。",
        "reference": "六实例四次更能观察条件内波动但覆盖较窄；十二实例两次覆盖更广却对每实例概率估计更粗。按目标选择并记录实例层级、固定预算、环境版本，不从精选视频判断跨实例泛化。",
        "keywords": [
          "重试",
          "实例",
          "预算",
          "选择偏差"
        ]
      },
      "sources": [
        {
          "id": "nist",
          "label": "NIST比例置信区间",
          "url": "https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm",
          "reading": "2026-12-12实读Wilson反演、双侧与单侧区间、小样本exact段。"
        },
        {
          "id": "gym",
          "label": "Gymnasium种子工具源码",
          "url": "https://gymnasium.farama.org/_modules/gymnasium/utils/seeding/",
          "reading": "2026-12-12实读np_random的输入验证、SeedSequence、PCG64与返回实际seed；动态文档，非固定SHA。"
        },
        {
          "id": "behavior",
          "label": "BEHAVIOR官方更新",
          "url": "https://behavior.stanford.edu/challenge/updates.html",
          "reading": "2026-12-12复核10/9等版本公告；用于解释任务/环境版本，不当今日新评测结果。"
        },
        {
          "id": "r2s2r",
          "label": "World Labs R2S2R",
          "url": "https://worldlabs.ai/blog/real-to-sim-to-real",
          "reading": "2026-12-12阅读环境生成到仿真策略训练、真实评测路径；2026-07-28旧报告，不计今日新增。"
        },
        {
          "id": "meta",
          "label": "Meta V-JEPA 2官方机制",
          "url": "https://ai.meta.com/research/vjepa/",
          "reading": "2026-12-12复核视频表征预测、动作条件与机器人规划定位；Meta/FAIR历史线，不归AMI当前结果。"
        },
        {
          "id": "ami",
          "label": "AMI Labs当前方向",
          "url": "https://amilabs.xyz/",
          "reading": "2026-12-12阅读表征空间与动作条件预测声明；没有可据以计算本窗成功率的新模型版本。"
        },
        {
          "id": "coder",
          "label": "PyRUA-Coder重复真机试验",
          "url": "https://arxiv.org/html/2612.17172v1",
          "reading": "2026-12-12实读§2—3接口/RCR与§5.3 Protocol、重复试验；论文原始12/10，今日只新核API/harness发行，不计新论文。"
        }
      ]
    }
  }
};
