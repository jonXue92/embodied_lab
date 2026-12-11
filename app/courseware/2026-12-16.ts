import type { AuthoredDay } from './types';

export const day107: AuthoredDay = {
  "reviewedAt": "2026-12-11",
  "revision": "authored-2026-12-11-offline-closed-loop",
  "deliverable": "离线/闭环排名反例 + 首终止汇总器 + 固定工况与冻结测试协议",
  "question": {
    "title": "L1更低、截图成功且总成功率更高，怎样仍可能选错部署策略？",
    "summary": "连接分布、终止边界与工况配比，给出复核步骤。",
    "keywords": [
      "分布",
      "终止",
      "工况",
      "独立测试",
      "反馈"
    ],
    "reference": "先检查离线数据是否覆盖策略诱导状态、动作单位和时间对齐，再核success来自独立目标裁判而非语言或截图；按首终止transition截断并保持回合分母，避免后续成功污染。按同一工况权重与初始条件配对比较，冻结工件后独立重复，分别报告成功、超时、接管和延迟。低L1与未经标准化的总体排名均不能单独支持部署。"
  },
  "lessons": {
    "foundation": {
      "title": "离线动作误差与闭环成功：分布和反馈决定差别",
      "minutes": 35,
      "prerequisites": "完成12月15日目标方案、成功谓词与未知测量，熟悉动作时间对齐与累计done。",
      "connection": "承接成功裁判定义，12月16日区分预测与控制，12月17日进入重复rollout统计。",
      "intro": "用可手算反馈系统推翻错误排名推断。",
      "outcomes": [
        "专家分布",
        "反馈",
        "上界",
        "单位"
      ],
      "sections": [
        {
          "heading": "先问误差在哪些状态上计算",
          "body": "离线动作误差把记录中的观测交给策略，比较输出与当时专家动作。这里下一帧仍来自原记录，预测错了也不会改变下一条输入；闭环则执行预测动作，新的观测由环境和历史动作共同决定。12月15日固定了成功谓词，今天保持同一裁判，专门拆开这两种数据产生方式。\n\nDAgger论文以d_pi表示策略自己诱导的状态分布，以d_expert表示专家分布。两者可以只在少量偏离状态上不同，却足以决定夹爪是否碰撞。本课用连续动作绝对误差作例子，不把论文对有界分类损失的误差界直接宣称为毫米误差到成功率的换算定理。",
          "sourceIds": [
            "dagger"
          ],
          "formulas": [
            {
              "latex": "L_D(\\pi)=\\frac1{ND}\\sum_{i=1}^{N}\\sum_{j=1}^{D}|\\pi(o_i)_j-a^*_{ij}|",
              "explanation": "N是固定记录条数，D是同单位动作维度数；o为记录观测、a星为专家标签，L的单位随动作，不能混加毫米与弧度。"
            }
          ]
        },
        {
          "heading": "一维积分器把排名翻转做成可手算反例",
          "body": "教学系统只有位置x，目标为0毫米，每步位置加位移动作。专家动作a星=-x。验证集只有x=0的观测，策略A输出恒定0.1毫米，策略B输出-x+0.2毫米，因此离线L1分别0.1与0.2毫米，A排名更高。这里故意让验证分布很窄，以构造机制反例而非拟合真实机械臂。\n\n闭环从x=1毫米开始，A连续五步走到1.5毫米，B第一步走到0.2毫米后保持。若预先规定五步后绝对位置不超过0.3毫米，A失败B成功。B没有更准确拟合验证点，但它的反馈修正使扰动收缩；一次反例已足以否定“低L1必有高成功率”，却不能证明B在所有系统更好。",
          "sourceIds": [
            "dagger"
          ]
        },
        {
          "heading": "从局部误差递推看控制敏感性",
          "body": "设同一起点的专家轨迹与策略轨迹距离为e_t，系统对状态和动作的敏感性分别由非负常数L_x、L_a上界描述，策略对状态的变化由K上界描述，专家轨迹上的动作偏差至多delta。先用三角不等式把真实轨迹动作偏差拆成状态改变引起的K e_t与轨迹上偏差delta，再代回动力学差。\n\n得到e下一步至多alpha e_t加L_a delta，其中alpha=L_x+L_a K。若e_0=0、alpha=1、L_a=1，delta=0.1毫米，五步上界0.5毫米；若alpha小于1则几何和有界。这只是有全域Lipschitz假设时的保守上界，接触切换往往不满足，不能从离线均值估计delta或安全保证。",
          "sourceIds": [
            "dagger"
          ],
          "formulas": [
            {
              "latex": "e_{t+1}\\leq(L_x+L_aK)e_t+L_a\\delta,\\qquad e_T\\leq L_a\\delta\\sum_{k=0}^{T-1}\\alpha^k",
              "explanation": "e为同尺度状态距离，delta为动作偏差的统一上界，alpha=L_x+L_aK；第二式要求同一起点。混合单位时需先固定尺度。"
            }
          ]
        },
        {
          "heading": "离线指标仍有用，但要保留它的职责",
          "body": "在相同切分、归一化统计与动作时间对齐下，离线误差便宜且可重复，适合筛查输出单位、字段颠倒和checkpoint破损；多峰任务中同一观测可有多个可行动作，偏离单条专家动作也不总是错误。按关节、夹爪、任务阶段分别报告，才能区分平均数降低和关键释放动作改善。\n\n今天的交付是排名翻转脚本与指标口径表，核心35分钟。闭环成功、超时、接管和观测到命令的延迟另列，不拿离线L1折算百分比。12月17日再讨论重复试验与置信区间；本课五步确定性反例没有随机采样，不报告统计显著性，也不启动SO-101设备。",
          "sourceIds": [
            "eval",
            "rules"
          ]
        }
      ],
      "points": [
        "专家分布",
        "反馈",
        "上界",
        "单位"
      ],
      "codeTitle": "offline_closed_loop_counterexample.py",
      "code": "import math\nimport torch\n\ndef final_position(policy, start, steps=5):\n    x = float(start)\n    for _ in range(steps):\n        u = float(policy(x))\n        if not math.isfinite(u): raise ValueError(\"finite displacement required\")\n        x += u\n    return x\nA = lambda x: .1\nB = lambda x: -x + .2\nexpert_x = torch.zeros(10)\nassert (torch.full_like(expert_x,.1).abs().mean() < torch.full_like(expert_x,.2).abs().mean())\nassert abs(final_position(A,1)-1.5)<1e-9\nassert abs(final_position(B,1)-.2)<1e-9\nassert abs(final_position(A,1))>.3\nassert abs(final_position(B,1))<=.3\ntry: final_position(lambda x: float('nan'),1)\nexcept ValueError: pass\nelse: raise AssertionError(\"nonfinite action accepted\")\nprint(\"offline A wins, closed-loop B wins in this declared toy system\")\n",
      "codeNotes": [
        "先测零点离线误差，再让两个策略真正改变下一步状态，目标0毫米与0.3容差预先固定。",
        "积分器无碰撞、延迟或噪声，仅用于证明逻辑反例；正例核位置，负例拒NaN，不接设备。"
      ],
      "exercise": {
        "prompt": "A的L1为0.1毫米，B为0.2毫米，为什么五步后B成功？",
        "steps": [
          "写出本题状态/时间/工况轴，并手算关键中间量。",
          "运行代码的正常与故意失败输入，解释推论适用范围。"
        ],
        "solution": "A恒定输出正偏置不会纠偏，1毫米开始五步到1.5；B根据当前状态输出-x+0.2，第一步到0.2并保持，在0.3毫米容差内。离线仅含零点，未检验反馈。"
      },
      "quiz": {
        "question": "为什么L1均值0.1不能直接当递推式的delta？",
        "hint": "分别检查采样分布、回合边界或工件选择的证据。",
        "reference": "delta要求轨迹相关状态上统一动作偏差上界，而L1只是固定数据的平均，可能有尾部大错与分布外状态；还需动力学与策略敏感性假设，不能转换成成功率。",
        "keywords": [
          "专家分布",
          "反馈",
          "上界",
          "单位"
        ]
      },
      "sources": [
        {
          "id": "dagger",
          "label": "DAgger原论文",
          "url": "https://proceedings.mlr.press/v15/ross11a/ross11a.pdf",
          "reading": "2026-12-11实读§1—2的d_pi定义与式1/2；只用分布依赖解释，不把离散损失界套成连续L1定理。"
        },
        {
          "id": "eval",
          "label": "LeRobot固定评测源码",
          "url": "https://github.com/huggingface/lerobot/blob/a3dd48a161e2da6da1db01f9143e46e412ac063b/src/lerobot/scripts/lerobot_eval.py",
          "reading": "2026-12-11经GitHub contents API解码读取rollout 174—445、eval_policy 595—630/710—745：transition数组、累积done、mask与回合截取。"
        },
        {
          "id": "rules",
          "label": "BEHAVIOR评测规则",
          "url": "https://behavior.stanford.edu/challenge/evaluation.html",
          "reading": "2026-12-11阅读Challenge Track、Running Evaluations与Metrics；输入受限、动作通过环境执行，成功定义承接前日。"
        },
        {
          "id": "atlas",
          "label": "World Labs Atlas技术说明",
          "url": "https://worldlabs.ai/blog/atlas-paper",
          "reading": "2026-12-11复核Abstract与Autoregressive diffusion：视图预测不是控制效果，代码权重仍计划2027早期。"
        },
        {
          "id": "ami",
          "label": "AMI Labs方向声明",
          "url": "https://amilabs.xyz/",
          "reading": "2026-12-11复核表征预测/动作条件与可靠性方向，不能代替已发布机器人实验。"
        },
        {
          "id": "opensauce",
          "label": "OpenSauce独立部署协议",
          "url": "https://arxiv.org/html/2612.17072v1",
          "reading": "2026-12-11实读§3.2—3.4与§4.1—4.2：先适配再冻结，以独立测试计成功；本课只借鉴协议，不复现论文。"
        }
      ]
    },
    "code": {
      "title": "LeRobot回合汇总：首终止索引与transition掩码",
      "minutes": 40,
      "prerequisites": "完成12月15日目标方案、成功谓词与未知测量，熟悉动作时间对齐与累计done。",
      "connection": "承接成功裁判定义，12月16日区分预测与控制，12月17日进入重复rollout统计。",
      "intro": "从真实调用链读出回合边界并运行污染反例。",
      "outcomes": [
        "终止",
        "掩码",
        "transition",
        "分母"
      ],
      "sections": [
        {
          "heading": "沿rollout读清一个transition对应哪个动作",
          "body": "固定LeRobot源码先处理observation，经env_preprocessor与policy preprocessor，调用policy.select_action，再经policy及环境后处理，将形状(batch, action_dim)的数组交给env.step。返回reward、terminated、truncated和info属于刚执行的动作；success从final_info或is_success取出，不是从动作L1推算。\n\n随后episode_ends=terminated或truncated，累积done与已有done取或，再将action/reward/done/success按时间堆叠为(B,T,...)。观测若启用保存是(B,T+1,...)，多出的末观测不能让reward也多一项。教学实现只收人工矩阵，不复刻VectorEnv、设备后处理和正式benchmark。",
          "sourceIds": [
            "eval"
          ]
        },
        {
          "heading": "源码注释与比较符号不一致时要自己算",
          "body": "eval_policy用argmax得到首个done索引k。固定版本随后写arange(n_steps)<=done_indices+1，并注释保留done那一步。在零基transition轴上，包含k只需t<=k，这一表达式还会包含k+1；最终观测确实多一帧，却不意味着reward/success也应多收一个transition。\n\n若done=[假,真,真,真]，首索引1，严格单回合掩码应为[真,真,假,假]，固定源码表达式会得[真,真,真,假]。本课将差异作为可运行边界反例，不声称所有真实环境一定污染成绩；若终止后输出恰为零就可能数值不变，需要用具体环境回传再核验。",
          "sourceIds": [
            "eval"
          ]
        },
        {
          "heading": "累计终止、全未终止与非法轴分开校验",
          "body": "原创函数要求bool类型、B和T非零、success与done同形状，而且done一旦为真不能再变假。先检查每行确有done，再argmax；否则全假行也会返回0，悄悄只评开头。若是外部截止，应在产生日志时明确记录truncated，不能在汇总时猜测第一步就是结束。\n\n构造两环境四步矩阵：第一行第二步结束，第三步故意放成功和奖励100；第二行第四步成功。严格统计第一行失败、总奖励2，第二行成功、总奖励4，成功率50%。故意放入污染值让错误掩码暴露，而不是仅使用正常零填充后得到假安心。",
          "sourceIds": [
            "eval"
          ]
        },
        {
          "heading": "从逐回合记录到分母，保留episode身份",
          "body": "源码批次数向上取整，末批可能多运行环境，最后以all_successes[:n_episodes]取前N回合；这是按既定顺序截取，不是取先完成的N个或挑成功录像。自己的日志要保留任务实例、种子、策略SHA、裁判和环境版本，才能将离线样本误差与同一checkpoint的闭环结果关联。\n\n脚本先核合同，再计算首终止掩码与逐回合结果，最后平均；负例分别拒绝全未终止、真假反转、shape不齐和非bool。运行本课40分钟得到的是汇总器测试，不等于跑通作者评测或验证LeRobot所有环境。跨重复回合的样本量和区间保留到次日，不从两条合成记录推断策略可靠性。",
          "sourceIds": [
            "eval",
            "rules"
          ]
        }
      ],
      "points": [
        "终止",
        "掩码",
        "transition",
        "分母"
      ],
      "codeTitle": "first_done_transition_mask.py",
      "code": "import torch\n\ndef summarize(done, success, reward):\n    if done.ndim!=2 or done.shape!=success.shape or done.shape!=reward.shape or 0 in done.shape:\n        raise ValueError(\"nonempty B,T shapes required\")\n    if done.dtype!=torch.bool or success.dtype!=torch.bool: raise ValueError(\"bool required\")\n    if not torch.isfinite(reward).all(): raise ValueError(\"finite reward required\")\n    if not done.any(1).all(): raise ValueError(\"missing terminal boundary\")\n    if (done[:,:-1] & ~done[:,1:]).any(): raise ValueError(\"done must be cumulative\")\n    k=done.int().argmax(1)\n    mask=torch.arange(done.shape[1],device=done.device)[None,:]<=k[:,None]\n    return (success & mask).any(1),torch.where(mask,reward,0).sum(1)\ndone=torch.tensor([[0,1,1,1],[0,0,0,1]],dtype=torch.bool)\nsuccess=torch.tensor([[0,0,1,0],[0,0,0,1]],dtype=torch.bool)\nreward=torch.tensor([[1.,1.,100.,100.],[1.,1.,1.,1.]])\ns,r=summarize(done,success,reward)\nassert s.tolist()==[False,True] and r.tolist()==[2.,4.]\nk=done.int().argmax(1)\nupstream_mask=torch.arange(4)[None,:]<=k[:,None]+1\nassert (success & upstream_mask).any(1).tolist()==[True,True]\nfor d,su,re in [(torch.zeros_like(done),success,reward),(torch.tensor([[1,0]],dtype=torch.bool),success[:1,:2],reward[:1,:2]),(done.int(),success,reward),(done,success[:,:2],reward)]:\n    try: summarize(d,su,re)\n    except ValueError: pass\n    else: raise AssertionError(\"invalid episode contract accepted\")\nprint(\"strict transition boundary gives 50%; k+1 counterexample gives 100%\")\n",
      "codeNotes": [
        "逐段核B,T/dtype/有限reward与累计done，再取首索引，用t<=k保留终止transition。",
        "两行污染测试对照固定源码k+1表达式；负例拒缺终止、回退、整数bool及错轴，未执行上游环境。"
      ],
      "exercise": {
        "prompt": "首done在索引1，第三步有伪成功，应如何汇总？",
        "steps": [
          "写出本题状态/时间/工况轴，并手算关键中间量。",
          "运行代码的正常与故意失败输入，解释推论适用范围。"
        ],
        "solution": "零基transition轴保留0和1，掩码1100。两行示例第一回合失败第二回合成功，比例50%；t<=k+1错误包含第三步而得100%。这是假设数据的边界反例，不是作者环境实测。"
      },
      "quiz": {
        "question": "全False的done传给argmax为什么危险？",
        "hint": "分别检查采样分布、回合边界或工件选择的证据。",
        "reference": "argmax会返回0，无法表达根本没有终止；必须先验证或显式记录外部截断。观测T+1与transition的T不同，不能为了保留末观测多收一条reward或success。",
        "keywords": [
          "终止",
          "掩码",
          "transition",
          "分母"
        ]
      },
      "sources": [
        {
          "id": "dagger",
          "label": "DAgger原论文",
          "url": "https://proceedings.mlr.press/v15/ross11a/ross11a.pdf",
          "reading": "2026-12-11实读§1—2的d_pi定义与式1/2；只用分布依赖解释，不把离散损失界套成连续L1定理。"
        },
        {
          "id": "eval",
          "label": "LeRobot固定评测源码",
          "url": "https://github.com/huggingface/lerobot/blob/a3dd48a161e2da6da1db01f9143e46e412ac063b/src/lerobot/scripts/lerobot_eval.py",
          "reading": "2026-12-11经GitHub contents API解码读取rollout 174—445、eval_policy 595—630/710—745：transition数组、累积done、mask与回合截取。"
        },
        {
          "id": "rules",
          "label": "BEHAVIOR评测规则",
          "url": "https://behavior.stanford.edu/challenge/evaluation.html",
          "reading": "2026-12-11阅读Challenge Track、Running Evaluations与Metrics；输入受限、动作通过环境执行，成功定义承接前日。"
        },
        {
          "id": "atlas",
          "label": "World Labs Atlas技术说明",
          "url": "https://worldlabs.ai/blog/atlas-paper",
          "reading": "2026-12-11复核Abstract与Autoregressive diffusion：视图预测不是控制效果，代码权重仍计划2027早期。"
        },
        {
          "id": "ami",
          "label": "AMI Labs方向声明",
          "url": "https://amilabs.xyz/",
          "reading": "2026-12-11复核表征预测/动作条件与可靠性方向，不能代替已发布机器人实验。"
        },
        {
          "id": "opensauce",
          "label": "OpenSauce独立部署协议",
          "url": "https://arxiv.org/html/2612.17072v1",
          "reading": "2026-12-11实读§3.2—3.4与§4.1—4.2：先适配再冻结，以独立测试计成功；本课只借鉴协议，不复现论文。"
        }
      ]
    },
    "insight": {
      "title": "低L1与差真机：按工况配对并隔离开发测试",
      "minutes": 25,
      "prerequisites": "完成12月15日目标方案、成功谓词与未知测量，熟悉动作时间对齐与累计done。",
      "connection": "承接成功裁判定义，12月16日区分预测与控制，12月17日进入重复rollout统计。",
      "intro": "把RAW工况与开发测试隔离变成可执行评测协议。",
      "outcomes": [
        "工况",
        "权重",
        "冻结",
        "独立测试"
      ],
      "sections": [
        {
          "heading": "为什么整体相关会遮住你最在意的工况",
          "body": "把明亮与逆光样本混成一个平均数，可能让RAW encoder在困难工况的改善被容易样本数量支配。假设A在明亮90次成功81次、逆光10次成功2次，B在明亮10次成功9次、逆光90次成功36次；总体83%对45%并不能证明A优于B，因为两者工况权重不同。\n\n以预先指定明亮/逆光各半的权重标准化，A为(0.9+0.2)/2=55%，B为(0.9+0.4)/2=65%。这只消除了此例的工况配比差，无法消除物体、初始状态或人工挑样差异；因此优先安排同一工况网格的配对试验，再看动作误差与成功的联系。",
          "sourceIds": [
            "rules"
          ],
          "formulas": [
            {
              "latex": "\\hat p_{\\rm std}=\\sum_{g=1}^{G}w_g\\frac{s_g}{n_g},\\quad w_g\\geq0,\\quad\\sum_g w_g=1",
              "explanation": "g为预先定义工况，s和n为该工况成功与总次数；权重在比较前冻结，不能看到分数再调，样本数为零时该指标不可估计。"
            }
          ]
        },
        {
          "heading": "两种预算选择，分别回答传感与控制问题",
          "body": "选择先在Mac对固定离线样本做字段、时间对齐与分工况误差审计，成本低，适合你的RAW和标定经验，但只说明预测数据链更一致。选择再用可交互环境固定任务与初始状态比较反馈控制，能观察偏离后的恢复，代价是需维护物理版本、成功裁判和种子表；两阶段输出放在同一记录中，不能互相替代。\n\n若租4090做小模型微调，先控制数据切分、动作尺度和训练预算，再把成功、介入、超时与端到端延迟分别看。不能因平均L1改善就取消闭环测试，也不能用一次漂亮成功抹掉多数失败。SO-101毕业项目可先制定空载回归协议；本次自动备课仅写离线教学例子，无任何真实动作执行。",
          "sourceIds": [
            "eval",
            "dagger"
          ]
        },
        {
          "heading": "世界模型的预测对象决定应选哪层指标",
          "body": "StanfordVL BEHAVIOR-1K/OmniGibson提供交互任务和状态裁判；World Labs Marble、Atlas与R2S2R提供空间生成重建和环境变体，不能把像素/新视角质量直接写成操作成功。今日Stanford流体渗漏修复说明环境版本也会改变结果，模型权重未动时同样应回归，具体补丁见当日情报，历史课不改。\n\nMeta/FAIR历史V-JEPA 2/2.1、2-AC与JEPA-WM的预测或规划代价，与AMI当前表征预测研究方向分开归属。输入视频/状态与候选动作、预测latent、以代价选动作再交控制器，最后仍需观测回流与独立成功判定。AMI方向声明不是已发布机器人成功率；任何latent距离与完成率相关性都要用真实闭环数据检验。",
          "sourceIds": [
            "atlas",
            "ami",
            "rules"
          ]
        },
        {
          "heading": "新研究用来强化测试隔离，保持原有课程主题",
          "body": "OpenSauce v1把策略经验写成技能，再由编码智能体依目标平台接口生成程序。其§4.1把开发中首次成功与冻结后独立测试分开，正式对比时rollout不再调用编码智能体。这支持今天的协议：开发终点只是选择了一个工件，测试要回答该工件能否重复工作；细节、时间与版本见12月11日情报。\n\n智能体可在开发阶段改代码、检查失败、适配工具；低层控制器执行程序命令，观测和日志再供诊断，不能把这种系统都叫VLA。你可以借鉴冻结程序与独立测试的交付结构，先写公开合成日志协议，不上传客户数据。25分钟产出标准化工况表与开发/测试分账，下节再计算统计区间。",
          "sourceIds": [
            "opensauce"
          ]
        }
      ],
      "points": [
        "工况",
        "权重",
        "冻结",
        "独立测试"
      ],
      "codeTitle": "lighting_standardization.py",
      "code": "import math\n\ndef standardized(rows, weights):\n    if len(rows)!=len(weights) or not rows: raise ValueError(\"group mismatch\")\n    if any(not math.isfinite(w) or w<0 for w in weights) or abs(sum(weights)-1)>1e-9:\n        raise ValueError(\"fixed probability weights required\")\n    if any(type(s) is not int or type(n) is not int or n<=0 or not 0<=s<=n for s,n in rows):\n        raise ValueError(\"observed groups required\")\n    return sum(w*s/n for (s,n),w in zip(rows,weights))\nA=[(81,90),(2,10)];B=[(9,10),(36,90)]\nassert sum(s for s,n in A)/100 > sum(s for s,n in B)/100\nassert abs(standardized(A,[.5,.5])-.55)<1e-9\nassert abs(standardized(B,[.5,.5])-.65)<1e-9\nfor rows,w in [([(0,0)],[1]),(A,[1]),(A,[.8,.8]),(A,[-.1,1.1])]:\n    try: standardized(rows,w)\n    except ValueError: pass\n    else: raise AssertionError(\"invalid standardization accepted\")\nprint(\"fixed lighting weights reverse the confounded aggregate ranking\")\n",
      "codeNotes": [
        "先验证每组非空计数与固定权重，再按条件比例加权；输入完全由合成数字组成。",
        "同一例子同时展示混合比例与标准化排名，负例拒零样本、维度不齐、权重不归一与负权重。"
      ],
      "exercise": {
        "prompt": "A总体83%、B45%，明亮逆光各半后为何B反超？",
        "steps": [
          "写出本题状态/时间/工况轴，并手算关键中间量。",
          "运行代码的正常与故意失败输入，解释推论适用范围。"
        ],
        "solution": "A两工况0.9/0.2，B为0.9/0.4，以固定各半权重得55%和65%。总体差含工况配比混杂，标准化后仍需同初态与独立重复测试，不能据此称显著。"
      },
      "quiz": {
        "question": "OpenSauce首次开发成功为什么不应算入冻结程序成功率？",
        "hint": "分别检查采样分布、回合边界或工件选择的证据。",
        "reference": "首次成功用于停止开发和选择工件，受适配过程影响；应冻结代码配置再用独立测试计成功，区分适配成本与执行表现，rollout是否继续调用Agent也必须声明。",
        "keywords": [
          "工况",
          "权重",
          "冻结",
          "独立测试"
        ]
      },
      "sources": [
        {
          "id": "dagger",
          "label": "DAgger原论文",
          "url": "https://proceedings.mlr.press/v15/ross11a/ross11a.pdf",
          "reading": "2026-12-11实读§1—2的d_pi定义与式1/2；只用分布依赖解释，不把离散损失界套成连续L1定理。"
        },
        {
          "id": "eval",
          "label": "LeRobot固定评测源码",
          "url": "https://github.com/huggingface/lerobot/blob/a3dd48a161e2da6da1db01f9143e46e412ac063b/src/lerobot/scripts/lerobot_eval.py",
          "reading": "2026-12-11经GitHub contents API解码读取rollout 174—445、eval_policy 595—630/710—745：transition数组、累积done、mask与回合截取。"
        },
        {
          "id": "rules",
          "label": "BEHAVIOR评测规则",
          "url": "https://behavior.stanford.edu/challenge/evaluation.html",
          "reading": "2026-12-11阅读Challenge Track、Running Evaluations与Metrics；输入受限、动作通过环境执行，成功定义承接前日。"
        },
        {
          "id": "atlas",
          "label": "World Labs Atlas技术说明",
          "url": "https://worldlabs.ai/blog/atlas-paper",
          "reading": "2026-12-11复核Abstract与Autoregressive diffusion：视图预测不是控制效果，代码权重仍计划2027早期。"
        },
        {
          "id": "ami",
          "label": "AMI Labs方向声明",
          "url": "https://amilabs.xyz/",
          "reading": "2026-12-11复核表征预测/动作条件与可靠性方向，不能代替已发布机器人实验。"
        },
        {
          "id": "opensauce",
          "label": "OpenSauce独立部署协议",
          "url": "https://arxiv.org/html/2612.17072v1",
          "reading": "2026-12-11实读§3.2—3.4与§4.1—4.2：先适配再冻结，以独立测试计成功；本课只借鉴协议，不复现论文。"
        }
      ]
    }
  }
};
