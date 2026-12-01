import type { AuthoredDay } from './types';

export const day97: AuthoredDay = {
  "reviewedAt": "2026-12-01",
  "revision": "逐课编写 1.0",
  "deliverable": "SAC三目标差分、Q/熵/独立成功诊断表及介入分母对照；100分钟。",
  "question": {
    "title": "奖励与Q都上涨、介入步率下降，怎样验证SO-101真的改进？",
    "summary": "联合目标约定、版本切片、独立成功和两个介入分母。",
    "keywords": [
      "mask",
      "版本",
      "裁判",
      "episode",
      "熵"
    ],
    "reference": "冻结策略、processor和奖励版本后复查目标的mask与熵备份约定，不能把固定HIL分支等同标准SAC。对高Q失败回放检查奖励误报；介入步率下降还需同时比较episode接管率和无接管独立成功。固定初态、环境步和控制接口，报告恢复、p99延迟和安全事件，再逐项调参，避免RAW和奖励裁判同步变化混淆收益。"
  },
  "lessons": {
    "foundation": {
      "title": "真机SAC调参与监控：把价值、熵和成功分开",
      "minutes": 35,
      "prerequisites": "12月3–5日奖励器、人工接管与异步版本；11月SAC基础。",
      "connection": "今天诊断训练与真实结果不一致；12月7日依据日志证据做安全评审。",
      "intro": "让Q预测与任务完成各有独立证据。",
      "outcomes": [
        "真机SAC调参与监控：把价值、熵和成功分开",
        "产出可手算、可回放的诊断证据"
      ],
      "sections": [
        {
          "heading": "先把Q当预测量而非成功概率",
          "body": "昨天已把采集策略版本与训练版本分开，今天在固定版本切片内检查价值。Q估计折扣后的奖励及所选熵约定，既不是分类器概率，也不等于下一次成功率。奖励器把反光当成功时，critic可以很好地拟合错误目标，loss下降仍不代表任务进步。\n\n监控至少分成训练目标、动作分布和独立物理结果三列。每条统计携带奖励器、processor、checkpoint和采集版本；混合不同奖励尺度或不同曝光场景的均值，会把输入变化伪装为算法变化。今天只处理离线数值和日志，明天再进入安全评审。",
          "sourceIds": [
            "hil"
          ]
        },
        {
          "heading": "从下一状态价值写出数值靶值",
          "body": "在标准SAC中，下一动作由当前策略重新采样，目标critic对它估值；两个Q取较小值以降低部分高估，再加负对数密度对应的熵项。令r为即时奖励、m为继续bootstrap的0/1掩码，gamma为折扣，alpha为正温度，log密度沿动作维求和。\n\n教学例设r=0、gamma=.9、m=1、目标Q分别2和3、log密度=-1、alpha=.2，得到y=1.98；真正终止m=0时y=0。时间限制是否bootstrap取决于任务定义和最终观测可用性，不能把所有truncated无条件当终止，也不能从reset后观测续算。",
          "sourceIds": [
            "sac"
          ],
          "formulas": [
            {
              "latex": "y=r+\\gamma m(\\min_j Q^-_j-\\alpha\\log\\pi(a^\\prime\\mid s^\\prime))",
              "explanation": "Q^-是目标网络，r为奖励，m为继续掩码；gamma=.9、alpha=.2、min Q=2、log密度=-1时继续目标1.98，终止只保留r。"
            }
          ]
        },
        {
          "heading": "温度调节和奖励尺度必须一起看",
          "body": "连续动作的负log密度估计微分熵，它可以为负，不能套离散熵必非负的直觉。改变动作单位或tanh变换会改变密度，漏掉Jacobian会使温度依据错误数值调节；因此要同时保存动作归一化、分布实现和目标熵定义。\n\n增加alpha通常强化熵的相对权重，但不能仅凭entropy下降就增加温度。先核奖励尺度是否变了、动作是否被裁剪、策略是否处在不同状态；若任务要求精密接触，更多随机探索可能增加接管，而独立成功没有改善。温度学习也不是控制器安全约束。",
          "sourceIds": [
            "sac",
            "code"
          ]
        },
        {
          "heading": "用反证而非一条平滑曲线诊断",
          "body": "若Q上升且独立成功下降，先冻结策略和奖励器，抽取高Q失败片段，比较成功裁判、动作来源、相机曝光与终止掩码。两critic一起偏高时，双Q差很小也不能证明可信；若人工总在完成动作前接管，汇总成功还包含人的贡献。\n\n一个可核对产出是相同初态下的Q分位、TD残差、动作饱和比例、介入步率和独立成功表。保持环境步预算再改变单个因素，如奖励阈值或更新比；改学习率前先修接口错误。无受控试验时只给候选原因，不宣称已找到奖励漏洞。",
          "sourceIds": [
            "hil",
            "code"
          ]
        },
        {
          "heading": "把调参顺序写成可以被推翻的假设",
          "body": "若把每步奖励整体乘十，保持策略和状态分布不变时，软目标中的奖励贡献尺度变大；alpha若不随之调整，探索相对价值的权重就变化。先检查reward变换和episode长度，再比较Q的数量级，不能规定所有任务Q超过某个常数就是发散。对有限长无熵二元奖励任务可以算上界，但加入熵后必须重新声明界的假设。\n\n设无熵、每步奖励最多1、无限时域gamma=.9，几何级数上界为10；gamma=.99则上界100。这只检验约定下的异常数量级，不是成功概率校准，也不适用于额外奖励或熵备份。若价值远超假设界，优先核掩码、奖励缩放、重复奖励与bootstrap数据，再用冻结批次定位实现错误。",
          "sourceIds": [
            "sac"
          ],
          "formulas": [
            {
              "latex": "\\sum_{t=0}^{\\infty}\\gamma^t=\\frac{1}{1-\\gamma}",
              "explanation": "在0<=gamma<1、无熵且每步奖励不超过1时，折扣回报不超过此几何级数；.9给10，.99给100。"
            }
          ]
        }
      ],
      "points": [
        "Q",
        "熵",
        "尺度",
        "独立成功"
      ],
      "codeTitle": "foundation_sac_diagnostics.py",
      "code": "import torch\nr=torch.tensor([0.,1.],dtype=torch.float64)\nm=torch.tensor([1.,0.],dtype=torch.float64)\nq=torch.tensor([[2.,2.],[3.,3.]],dtype=torch.float64)\nlp=torch.tensor([-1.,-1.],dtype=torch.float64)\ny=r+.9*m*(q.min(0).values-.2*lp)\nassert torch.allclose(y,torch.tensor([1.98,1.],dtype=torch.float64))\nwrong=r+.9*(q.min(0).values-.2*lp)\nassert wrong[1]>y[1]  # deliberately forgetting terminal mask\nassert not torch.equal(y,wrong)\nprint('standard targets',y.tolist(),'unmasked terminal',wrong[1].item())\n",
      "codeNotes": [
        "先计算继续样本，再用终止mask拒绝不存在的未来。",
        "wrong是故意错误对照，不是另一个推荐目标。"
      ],
      "exercise": {
        "prompt": "保持其余数值不变，把基础例gamma改为.5，两个目标是什么？",
        "steps": [
          "先列符号、分母或mask，再代入数值。",
          "指出这个结果不能证明哪些闭环结论。"
        ],
        "solution": "继续样本为.5乘(2+.2)=1.1，真正终止样本仍为1；若误把reset观测续算，会给终止经验增加并不存在的未来价值。"
      },
      "quiz": {
        "question": "Q上升且TD误差很小，为何仍要回放高价值失败？",
        "hint": "结合本课具体反例与源码位置回答。",
        "reference": "自举目标和奖励器可能共同错误，低残差不保证物理任务成功。应冻结奖励与策略版本，检查曝光、终止mask、动作来源及独立裁判，连续动作微分熵也要核单位与tanh密度；不能仅据曲线调整温度。",
        "keywords": [
          "Q",
          "熵",
          "尺度",
          "独立成功"
        ]
      },
      "sources": [
        {
          "id": "sac",
          "label": "Spinning Up SAC官方课程",
          "url": "https://spinningup.openai.com/en/latest/algorithms/sac.html",
          "reading": "2026-12-01实读Key Equations、Learning Q与Learning the Policy；标准目标及tanh分布，不等同固定HIL分支。"
        },
        {
          "id": "hil",
          "label": "HIL-SERL原论文v1",
          "url": "https://arxiv.org/html/2410.21845v1",
          "reading": "§3.1–3.3：稀疏奖励、视觉与低层控制器；本课数值是原创假设，不引用性能成绩。"
        },
        {
          "id": "code",
          "label": "HIL-SERL固定SAC源码",
          "url": "https://github.com/rail-berkeley/hil-serl/blob/c32939bccb65f3b8c43a9f9add3d322d4ab0264a/serl_launcher/serl_launcher/agents/continuous/sac.py",
          "reading": "SACAgent._compute_next_actions、critic_loss_fn、policy_loss_fn、temperature_loss_fn与backup_entropy条件；2026-12-01核读。"
        }
      ]
    },
    "code": {
      "title": "精读SACAgent：轴契约与三种目标差分",
      "minutes": 40,
      "prerequisites": "12月3–5日奖励器、人工接管与异步版本；11月SAC基础。",
      "connection": "今天诊断训练与真实结果不一致；12月7日依据日志证据做安全评审。",
      "intro": "沿真实函数定位目标式，并用CPU夹具核对差异。",
      "outcomes": [
        "精读SACAgent：轴契约与三种目标差分",
        "产出可手算、可回放的诊断证据"
      ],
      "sections": [
        {
          "heading": "真实调用链与张量轴先对齐",
          "body": "固定源码_compute_next_actions从next_observations产生分布，sample_and_log_prob返回下一动作及每条样本的log密度；代码断言动作与batch actions同shape，log密度为[B]。critic输出[E,B]，第零轴是ensemble而非时间，最小值沿该轴归约。\n\n教学例接收已经算好的Q与log密度，仅验证目标计算和诊断，不实现图像encoder、采样器、优化器、夹爪离散critic或控制循环。它在CPU使用torch.float64，B=2、E=2以便手算；不下载或运行上游脚本，不把两个标量叫真机训练。",
          "sourceIds": [
            "code"
          ]
        },
        {
          "heading": "固定分支与教材目标有两处差别",
          "body": "critic_loss_fn先构造rewards+discount*masks*target_next_min_q，若backup_entropy启用，随后单独减temperature*next_actions_log_probs。因此此固定实现的熵项不在discount与mask里；真正终止样本也可能保留这项，不能用标准公式声称逐字复现它。\n\npolicy_loss_fn对ensemble使用mean(axis=0)，标准课程示例采用较小Q，两者风险偏好和梯度不同。需要查实际配置以及子类覆盖，不能见到SACAgent名称就推断整套HIL实验走相同损失。我们用两个明确命名目标对同一个输入做差分测试。",
          "sourceIds": [
            "code",
            "sac"
          ]
        },
        {
          "heading": "先断言再计算并阻断靶值梯度",
          "body": "输入约束是奖励、mask、log密度各为[B]，Q为[E,B]且E非空；mask只有0或1，所有数值有限，折扣在0到1且温度非负。把[B,1]奖励与[B]价值相加会广播成[B,B]，loss仍可能变小，故shape错误必须在计算前拒绝。\n\n目标值用no_grad包住以免反向传播更新目标支路。正例检查标准目标为[1.98,1]，固定分支熵开启时为[2,1.2]，关闭时为[1.8,1]；第一项差.02来自折扣位置，第二项差.2来自终止掩码位置，数值差并非舍入误差。",
          "sourceIds": [
            "code"
          ]
        },
        {
          "heading": "诊断输出保留尺度与失败测试",
          "body": "TD残差是当前Q减目标值，按样本聚合可检查极端片段，但较小残差只说明自举一致性。例子用当前预测[2,2]对标准目标计算平均绝对残差.51，读者需核对终止样本贡献为1，而不能只看总体均值掩盖异常状态。\n\n负例分别送入列向量奖励、非法mask和NaN，均要求抛出ValueError；再验证输出没有梯度。生产日志还需奖励版本、时间戳、动作来源与直方图；本例没有进程与网络，不证明吞吐、稳定收敛或物理安全，延迟和接管要在独立评测中检验。",
          "sourceIds": [
            "code"
          ]
        },
        {
          "heading": "均值日志还需要什么补充",
          "body": "上游info只输出predicted_qs与target_qs均值时，正负残差可能互相抵消。教学中应先保留按样本和ensemble展开的原始差值，再分别报告绝对误差、分位数和高误差样本身份。这样的日志能告诉你先回放什么，不能单独证明哪个网络分支承担因果责任。\n\n复读代码时还要区分critic靶值停止梯度和actor对动作的梯度：靶值不反传，不代表训练策略时可以把动作全部detach。当前夹具只验证前者，没有实现后者，所以不会以一个requires_grad断言替代完整优化器验收。增加梯度更新实验时应使用独立小网络，先验证动作路径有非零梯度，再谈学习曲线。",
          "sourceIds": [
            "code"
          ]
        }
      ],
      "points": [
        "ensemble",
        "mask",
        "backup_entropy",
        "梯度"
      ],
      "codeTitle": "code_sac_target_conventions.py",
      "code": "import torch, math\n\ndef targets(r,m,q,lp,gamma=.9,alpha=.2):\n    if r.ndim!=1 or m.shape!=r.shape or lp.shape!=r.shape or q.ndim!=2 or q.shape[1]!=r.numel() or q.shape[0]<1 or r.numel()<1:\n        raise ValueError('axis contract')\n    if not all(torch.isfinite(t).all() for t in (r,m,q,lp)) or not ((m==0)|(m==1)).all():\n        raise ValueError('value contract')\n    if not math.isfinite(gamma) or not 0<=gamma<=1 or not math.isfinite(alpha) or alpha<0:\n        raise ValueError('scalar contract')\n    with torch.no_grad():\n        v=q.min(0).values\n        standard=r+gamma*m*(v-alpha*lp)\n        fixed_on=r+gamma*m*v-alpha*lp\n        fixed_off=r+gamma*m*v\n    return standard,fixed_on,fixed_off\nr=torch.tensor([0.,1.]);m=torch.tensor([1.,0.])\nq=torch.tensor([[2.,2.],[3.,3.]],requires_grad=True);lp=torch.tensor([-1.,-1.])\na,b,c=targets(r,m,q,lp)\nassert torch.allclose(a,torch.tensor([1.98,1.]))\nassert torch.allclose(b,torch.tensor([2.,1.2]))\nassert torch.allclose(c,torch.tensor([1.8,1.]))\nassert not a.requires_grad\nassert math.isclose((torch.tensor([2.,2.])-a).abs().mean().item(),.51,abs_tol=1e-6)\nfor args in [(r[:,None],m,q,lp),(r,torch.tensor([1.,2.]),q,lp),(r,m,q,torch.tensor([float('nan'),-1.]))]:\n    try: targets(*args)\n    except ValueError: pass\n    else: raise AssertionError('invalid batch accepted')\nprint('three target conventions and rejected shape/mask/NaN')\n",
      "codeNotes": [
        "输入是预先计算的浮点Q与log密度，省略神经网络和设备。",
        "no_grad切断靶值梯度；三种目标名称与真实条件分别对应。"
      ],
      "exercise": {
        "prompt": "将终止样本log密度改为-2，标准与固定开启目标差多少？",
        "steps": [
          "先列符号、分母或mask，再代入数值。",
          "指出这个结果不能证明哪些闭环结论。"
        ],
        "solution": "标准仍1，固定开启1.4，差.4；关闭熵分支仍1。修改测试预期并保留[B]契约，切勿通过广播或删除mask来让测试通过。"
      },
      "quiz": {
        "question": "同一终止样本为什么在固定HIL分支熵开启时得到1.2而标准式为1？",
        "hint": "结合本课具体反例与源码位置回答。",
        "reference": "固定critic_loss_fn在reward+discount*mask*minQ之后独立减alpha*log_prob；log_prob=-1、alpha=.2时加.2，未受mask屏蔽。标准式把熵与价值一起放入bootstrap项。是否启用要查配置与子类，不能当全部实验事实。",
        "keywords": [
          "ensemble",
          "mask",
          "backup_entropy",
          "梯度"
        ]
      },
      "sources": [
        {
          "id": "sac",
          "label": "Spinning Up SAC官方课程",
          "url": "https://spinningup.openai.com/en/latest/algorithms/sac.html",
          "reading": "2026-12-01实读Key Equations、Learning Q与Learning the Policy；标准目标及tanh分布，不等同固定HIL分支。"
        },
        {
          "id": "hil",
          "label": "HIL-SERL原论文v1",
          "url": "https://arxiv.org/html/2410.21845v1",
          "reading": "§3.1–3.3：稀疏奖励、视觉与低层控制器；本课数值是原创假设，不引用性能成绩。"
        },
        {
          "id": "code",
          "label": "HIL-SERL固定SAC源码",
          "url": "https://github.com/rail-berkeley/hil-serl/blob/c32939bccb65f3b8c43a9f9add3d322d4ab0264a/serl_launcher/serl_launcher/agents/continuous/sac.py",
          "reading": "SACAgent._compute_next_actions、critic_loss_fn、policy_loss_fn、temperature_loss_fn与backup_entropy条件；2026-12-01核读。"
        }
      ]
    },
    "insight": {
      "title": "奖励漏洞诊断：介入分母与独立裁判",
      "minutes": 25,
      "prerequisites": "12月3–5日奖励器、人工接管与异步版本；11月SAC基础。",
      "connection": "今天诊断训练与真实结果不一致；12月7日依据日志证据做安全评审。",
      "intro": "从两个介入分母推导可归因的模态实验。",
      "outcomes": [
        "奖励漏洞诊断：介入分母与独立裁判",
        "产出可手算、可回放的诊断证据"
      ],
      "sections": [
        {
          "heading": "把奖励漏洞定义为可观察的不一致",
          "body": "策略钻漏洞不是看到回报上涨就能下结论，而是奖励器持续给高分但独立任务判定不成立。对RAW与RGB比较尤其如此：曝光、反光、暗部细节可能同时影响状态感知和成功裁判，若裁判也换模态，两个变化无法归因给策略。\n\n优先设计冻结裁判的配对初态试验，保存未参与奖励训练的独立标签。让两模态共享环境步数、介入规则、processor身份、低层限幅和评测次数；先用自己采集或公开许可的离线数据检验，不上传客户数据。多租GPU只能增加更新，不能修正错误监督。",
          "sourceIds": [
            "hil"
          ]
        },
        {
          "heading": "分母决定介入改善到底说明什么",
          "body": "介入步率是人工接管步数除有效环境步数，episode接管率是发生过接管的episode数除episode数。前者反映持续占用，后者反映自主完成覆盖；同一人十次短接管与一次长接管，不能只靠总接管步数判断哪个系统更自主。\n\n假设20个episode每个100步，A有100步介入分布于10次任务，B有80步分布于16次任务：步率从5%降为4%，episode接管率却从50%升至80%。所以B不能仅凭步率更低就晋级；需再看无接管成功、恢复耗时与接管确认延迟。",
          "sourceIds": [
            "hil"
          ],
          "formulas": [
            {
              "latex": "I_{step}=N_h/N_{step},\\qquad I_{ep}=N_{ep,h}/N_{ep}",
              "explanation": "N_h为人工步数，N_step为有效环境步数；后式计含至少一次接管的episode。本例总2000步、20任务，分母保持一致。"
            }
          ]
        },
        {
          "heading": "双路线提供不同的审计工具",
          "body": "StanfordVL的BEHAVIOR/OmniGibson将交互观测、动作接口和任务谓词连起来，适合检验奖励与独立目标是否一致；World Labs的Marble、Atlas与R2S2R用于空间供给及外观物理变体。变体应分别报告，不能把视觉逼真当作接触成功，也不能互换组织归属。\n\nMeta/FAIR历史V-JEPA 2-AC及JEPA-WM预测动作条件表征，可把预测目标距离与真实完成不一致当作失败探针；AMI当前研究方向强调表征预测和可靠性，官网愿景不能当成已开放的机器人评测器。SO-101若用冻结表征，应先确认它没有漏掉细小插接状态。",
          "sourceIds": [
            "stanford",
            "world",
            "meta",
            "ami"
          ]
        },
        {
          "heading": "在快慢系统中明确谁判断和谁执行",
          "body": "上层Agent读取观测与状态记录，按需要调用VLA产生动作，或调用世界模型比较候选后果；低层控制器负责执行，传感观测和技能终止事件回流后再更新记忆与重规划。每层成功都要有定义，文本说完成与物体真实到位之间仍需要独立检查。\n\n个人预算下先做短轨迹回放，比起扩大采样温度，更值得检查高Q失败和重复恢复循环；后续实验分别报告闭环成功、p99延迟、失败恢复、人工成本与安全事件。不同步改encoder、奖励器及更新比，明天以这些证据审查上线条件，今天的纸面方案不授权设备动作。",
          "sourceIds": [
            "hil"
          ]
        },
        {
          "heading": "今日选读：生成奖励也需要反例",
          "body": "RoMA今日论文把同一个程序check用于环境验收、监督轨迹筛选和强化学习奖励。对12月6日而言，关键启发是同源裁判可能让错误贯穿多阶段，而不是环境数目本身。应另外保留独立的失败初态，检查近似完成、遮挡与退臂后的物理关系，避免只测试能通过的目标状态。\n\n选读时画出编码模型、仿真任务、后训练策略与低层运动学控制器的边界，再为每条边列输入和失败回传。原论文是真机与仿真研究证据，本轮代码仓仍空，不能给出函数级复现承诺；SO-101只借其设计反例，不直接移植原语或执行设备控制。",
          "sourceIds": [
            "roma"
          ]
        }
      ],
      "points": [
        "介入步率",
        "episode",
        "RAW",
        "裁判"
      ],
      "codeTitle": "insight_intervention_denominators.py",
      "code": "import math\n\ndef intervention(steps,episodes,length):\n    if length<=0 or not steps or len(steps)!=episodes or any(type(x)!=int or not 0<=x<=length for x in steps):\n        raise ValueError('episode contract')\n    return sum(steps)/(episodes*length),sum(x>0 for x in steps)/episodes\na=intervention([10]*10+[0]*10,20,100)\nb=intervention([5]*16+[0]*4,20,100)\nassert a==(.05,.5) and b==(.04,.8)\nassert b[0]<a[0] and b[1]>a[1]\nfor args in [([101],1,100),([],0,100),([1],2,100)]:\n    try: intervention(*args)\n    except ValueError: pass\n    else: raise AssertionError('invalid denominator accepted')\nprint('lower step intervention can coexist with higher episode intervention',a,b)\n",
      "codeNotes": [
        "固定episode长度只是教学假设，变长任务应按实际有效步数求和。",
        "以正数判断该episode是否接管，零步不计入含接管任务。"
      ],
      "exercise": {
        "prompt": "若B介入80步集中在4个episode，两个介入率是多少？",
        "steps": [
          "先列符号、分母或mask，再代入数值。",
          "指出这个结果不能证明哪些闭环结论。"
        ],
        "solution": "总2000步仍为4%，episode率变为4/20=20%。与原B比较，步数相同但人工覆盖明显不同，仍须核独立成功和恢复成本，不能单指标晋级。"
      },
      "quiz": {
        "question": "B的介入步率4%比A的5%低，为何不能说明自主性提升？",
        "hint": "结合本课具体反例与源码位置回答。",
        "reference": "B有16/20任务被接管，A只有10/20；步率下降与episode接管率上升能同时发生。需报告无接管独立成功、恢复时间、延迟与安全事件，并固定RAW/RGB比较的裁判和在线预算，不能把人工完成计成自主成功。",
        "keywords": [
          "介入步率",
          "episode",
          "RAW",
          "裁判"
        ]
      },
      "sources": [
        {
          "id": "sac",
          "label": "Spinning Up SAC官方课程",
          "url": "https://spinningup.openai.com/en/latest/algorithms/sac.html",
          "reading": "2026-12-01实读Key Equations、Learning Q与Learning the Policy；标准目标及tanh分布，不等同固定HIL分支。"
        },
        {
          "id": "hil",
          "label": "HIL-SERL原论文v1",
          "url": "https://arxiv.org/html/2410.21845v1",
          "reading": "§3.1–3.3：稀疏奖励、视觉与低层控制器；本课数值是原创假设，不引用性能成绩。"
        },
        {
          "id": "code",
          "label": "HIL-SERL固定SAC源码",
          "url": "https://github.com/rail-berkeley/hil-serl/blob/c32939bccb65f3b8c43a9f9add3d322d4ab0264a/serl_launcher/serl_launcher/agents/continuous/sac.py",
          "reading": "SACAgent._compute_next_actions、critic_loss_fn、policy_loss_fn、temperature_loss_fn与backup_entropy条件；2026-12-01核读。"
        },
        {
          "id": "stanford",
          "label": "StanfordVL Updates",
          "url": "https://behavior.stanford.edu/challenge/updates.html",
          "reading": "2026-12-01读Evaluation Rules与任务评测导航，环境机制不等于World Labs成果。"
        },
        {
          "id": "world",
          "label": "World Labs R2S2R",
          "url": "https://worldlabs.ai/blog/real-to-sim-to-real",
          "reading": "2026-12-01读任务变体机制；Atlas官方页核对空间输入输出。"
        },
        {
          "id": "meta",
          "label": "Meta V-JEPA官方",
          "url": "https://ai.meta.com/research/vjepa/",
          "reading": "2026-12-01读robotic control，历史动作条件预测，不归AMI发布。"
        },
        {
          "id": "ami",
          "label": "AMI Labs方向",
          "url": "https://amilabs.xyz/",
          "reading": "2026-12-01读representation space与可靠性方向；未作模型成绩。"
        },
        {
          "id": "roma",
          "label": "RoMA v1原论文",
          "url": "https://arxiv.org/abs/2611.41797v1",
          "reading": "2026-12-01实读PDF§2.2正负check验证、§3.1原语及附录B/D；代码仓空，未复现。"
        }
      ]
    }
  }
};
