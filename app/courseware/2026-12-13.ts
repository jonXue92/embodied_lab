import type { AuthoredDay } from './types';

export const day104: AuthoredDay = {
  "reviewedAt": "2026-12-08",
  "revision": "逐课编写 1.0",
  "deliverable": "配对版本比较表、终止边界反例与证据晋级记录；35+40+25=100分钟，另留20分钟复盘。",
  "question": {
    "title": "候选版多成功四次，却出现一次危险接触，应如何作出可复核的版本决策？",
    "summary": "将样本身份、终止边界、配对差异和安全硬门连接起来。",
    "keywords": [
      "配对",
      "终止",
      "安全",
      "证据"
    ],
    "reference": "先核两版工件、任务集合、seed、预算、人工与成功定义相同，审终止之后的success没有混入。配对列出只新成功、只旧成功和各失败层，四次净收益只是描述性差异。危险接触触发预先声明的硬门拒绝晋级，保留失败与候选工件供诊断；更大样本或较低loss不能抵消安全事件。零事件仍需风险上界与适用场景，不构成安全保证。"
  },
  "lessons": {
    "foundation": {
      "title": "版本晋级与安全门：先冻结比较对象，再判断收益",
      "minutes": 35,
      "prerequisites": "完成12月11日工件依赖与12月12日回收资格课，理解概率、episode和动作执行来源。",
      "connection": "昨天改变训练分布，今天固定评测分布以判定换版；12月14日把这份决策记录接回完整迭代循环。",
      "intro": "训练完成只产生候选策略，评测协议决定能否晋级。",
      "outcomes": [
        "定义配对比较单位",
        "区分收益与硬门",
        "解释分阶段ASR边界"
      ],
      "sections": [
        {
          "heading": "候选策略与评测合同一起冻结",
          "body": "policy_n与policy_n+1不是两个文件夹名，而是权重、归一化统计、processor、相机键、动作单位与推理配置的组合。昨天提高失败桶比例后，候选版可能熟悉新桶却忘掉普通技能；因此评测集合不能同步向它擅长的桶倾斜，否则比较的是两种题目。这里的评测合同是一份事先固定的实验约定：谁来裁判、失败怎样计数、何时停止，都须在看结果之前确定。若看见新版擅长抓瓶子才把折布任务移走，较高成功率不能归因于训练方法。\n\n先写任务、初始状态、随机种子、超时、人工权限和成功裁判，再锁定比较两版的工件摘要。相同seed只是可复核的初始条件约定，不能保证物理过程完全相同；仿真仍可能非确定，真机还需交替或随机安排版本顺序，记录重置质量与环境漂移。",
          "sourceIds": [
            "eval"
          ]
        },
        {
          "heading": "净收益要从同一组任务对中计算",
          "body": "令第i个任务对的无人成功标记分别为旧版o_i与新版n_i，取值0或1。每对差值可为-1、0或1；平均后得到成功率之差。配对的价值是能看见究竟改好了哪一对、损失了哪一对，而不是把两个来源不明的总百分数相减。\n\n例如20对中，5对只新版成功、1对只旧版成功，净增为4/20=0.20，即20个百分点；其余14对的共同成败还要另列。它不是相对提升20%，也不是显著性证明。重复同一场景的相邻动作帧不能变成更多独立任务对，后续统计课会处理相关性和区间。若旧版15/20、新版19/20，绝对差为95%-75%=20个百分点，相对增幅则是(19-15)/15约26.7%。两种说法都需要相同任务集合，且应列出新增成功和退化各是哪几对，以便回收真实弱点。",
          "sourceIds": [
            "eval"
          ],
          "formulas": [
            {
              "latex": "\\widehat{\\Delta}=\\frac{1}{N}\\sum_{i=1}^{N}(n_i-o_i)=\\frac{b-c}{N}",
              "explanation": "N为完成协议的任务对数，b只新成功、c只旧成功，结果是概率差；乘100才是百分点，缺失对不得直接丢弃。"
            }
          ]
        },
        {
          "heading": "收益条件与安全约束采用不同逻辑",
          "body": "项目可以预先规定无人成功率最低改善幅度，同时设置碰撞、越界、失控或失联的硬约束。教学例假设要求改善至少10个百分点且危险事件为零；这只是本课决策练习，不是某型号机械臂的认证阈值，也不应从别人的榜单继承安全条件。\n\n若净增20个百分点但发生一次危险接触，硬约束失败，应保留候选与日志定位原因，不能拿多成功的次数抵销它。门可以写作“收益达标且每个约束通过”：收益用来判断改进是否值得，约束用来判断证据是否允许进入下一阶段。约束未知应记待审，而非把缺少日志编码为0事件。人工接管后成功单列为辅助成功；正常安全停止也单列。缺日志或未完成的评测是证据不足，不能把它默认成没有危险，亦不能悄悄缩小分母。",
          "sourceIds": [
            "evo"
          ]
        },
        {
          "heading": "论文指标必须连同人工与任务粒度阅读",
          "body": "Evo-RL的V-A/B描述五分钟试验预算、阶段单元及恢复条件。ASR表达阶段尝试的成功比例，吞吐表达单位小时的完成产出；两者的分母和人工时间含义不同。把阶段成功率相乘还隐含独立性，遇到人工恢复和关联失败时不成立。\n\nSO-101个人项目先用离线合成记录练习比较，再设计相同初始状态的可交互仿真；真机阶段另行按已定安全协议人工执行。RAW模态候选也须保持任务、动作空间和推理预算相同，单独报告预处理与传输延迟。今天只形成判断记录，不自动替换在线策略或执行设备。建议用35分钟完成合同草图和20对计数，40分钟核mask反例，25分钟讨论证据上界，剩余20分钟复盘。恢复耗时和无人完成率要同时保存，防止靠频繁人工救场提高展示上的完成率。",
          "sourceIds": [
            "evo"
          ]
        }
      ],
      "points": [
        "配对",
        "百分点",
        "硬门",
        "人工"
      ],
      "codeTitle": "paired_promotion_counts.py",
      "code": "def paired_counts(old, new):\n    if not old or old.keys() != new.keys():\n        raise ValueError(\"complete matching task pairs required\")\n    if any(type(v) is not bool for v in list(old.values())+list(new.values())):\n        raise ValueError(\"explicit boolean outcomes required\")\n    b=sum(new[k] and not old[k] for k in old)\n    c=sum(old[k] and not new[k] for k in old)\n    return b,c,(b-c)/len(old)\nold={i:(i>=5 and i!=5) for i in range(20)}\nnew={i:(i!=5 and (i<5 or old[i])) for i in range(20)}\n# Explicitly make pair 5 old-only; all other outcomes remain unchanged.\nold[5]=True\nassert paired_counts(old,new)==(5,1,.2)\nassert paired_counts(new,old)==(1,5,-.2)\nfor a,b in [({},{}),({0:False},{1:True}),({0:0},{0:True})]:\n    try: paired_counts(a,b)\n    except ValueError: pass\n    else: raise AssertionError(\"invalid pairs accepted\")\nprint(\"5 gains, 1 regression: +20 percentage points; descriptive only\")\n",
      "codeNotes": [
        "字典键表示冻结的任务对身份，先检查完整同集合与布尔结局，再统计discordant pairs；没有把未完成样本静默丢弃。",
        "正例得到5赢1输，交换两版符号反转；空集、错键和整数伪布尔为负例。此脚本不估计统计显著性、不发控制命令。"
      ],
      "exercise": {
        "prompt": "20对净增4次能否写成相对成功率提高20%，又能否抵销一次安全事件？",
        "steps": [
          "手算b、c与分母，写清百分点单位。",
          "给出收益判断和硬门判断各一条。"
        ],
        "solution": "净增4/20是20个百分点，相对增幅还需旧版成功率。一次触犯预声明硬门的安全事件使候选不能晋级，收益不能补偿该约束。须另核任务独立性、缺失与人工协议。"
      },
      "quiz": {
        "question": "为何固定seed仍不足以保证policy_n与policy_n+1公平比较？",
        "hint": "检查初始条件之外的执行与统计条件。",
        "reference": "seed不能冻结所有物理非确定性、版本顺序和环境漂移，还需同任务集合、超时、processor与动作单位、人工接管和成功裁判；配对身份完整且分母一致，回归与危险事件单列，才具备可解释的比较基础。",
        "keywords": [
          "配对",
          "预算",
          "人工",
          "分母"
        ]
      },
      "sources": [
        {
          "id": "evo",
          "label": "Evo-RL 原论文 v1",
          "url": "https://arxiv.org/html/2610.13345v1",
          "reading": "2026-12-08实读V-A/B：五分钟超时、分阶段ASR、人工恢复与吞吐条件；不把阶段平均视为无人整任务成功。"
        },
        {
          "id": "eval",
          "label": "Evo-RL固定评测源码",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/scripts/lerobot_eval.py",
          "reading": "2026-12-08读取rollout 95—239、eval_policy 250—453，重点295—365及422—449；seed、batch裁尾、百分数与done边界。未执行上游环境。"
        },
        {
          "id": "behavior",
          "label": "StanfordVL BEHAVIOR评测协议",
          "url": "https://behavior.stanford.edu/challenge/evaluation.html",
          "reading": "2026-12-08复核任务评价、仿真与提交协议；任务谓词和环境成绩属于StanfordVL/OmniGibson。"
        },
        {
          "id": "world",
          "label": "World Labs R2S2R",
          "url": "https://worldlabs.ai/blog/real-to-sim-to-real",
          "reading": "2026-12-08阅读重建场景、生成变化与机器人策略训练评测职责，原始7/28；不是BEHAVIOR成绩。"
        },
        {
          "id": "meta",
          "label": "Meta V-JEPA 2",
          "url": "https://ai.meta.com/research/vjepa/",
          "reading": "2026-12-08复核视频表征预测与动作条件机器人规划；历史Meta/FAIR谱系不自动归AMI。"
        },
        {
          "id": "ami",
          "label": "AMI Labs官方研究方向",
          "url": "https://amilabs.xyz/",
          "reading": "2026-12-08复核表征空间预测、动作条件模型及可靠性方向，无据此可引用的本日checkpoint成绩。"
        },
        {
          "id": "spirit",
          "label": "Spirit v1.8官方研究页与实验协议",
          "url": "https://www.spirit-ai.com/en/research/spirit-v1-8",
          "reading": "2026-12-08经HTTPS读取全文，页面原始12/2；§2区分Moz1适配后零样本、少样本家庭演示与Franka实验。12/8发稿不改页面首发日。"
        },
        {
          "id": "spiritcode",
          "label": "Spirit固定Franka动作适配器",
          "url": "https://github.com/Spirit-AI-Tech/spirit-v1.8/blob/7eeaa12cba5a5c376ddd3fcf52fddec3b88709ce/frankarobot/processing.py",
          "reading": "2026-12-08全文实读preprocess/postprocess，对照executor.infer与client.run_robot；模型chunk经坐标适配送DROID RobotEnv，未执行设备程序。"
        }
      ]
    },
    "code": {
      "title": "比较policy_n与policy_n+1：追踪seed、裁尾与终止mask",
      "minutes": 40,
      "prerequisites": "读过PyTorch的[B,T]布尔张量、argmax和按键连接；先完成今日基础课配对单位。",
      "connection": "12月12日采样器输出训练候选，今天检查评测样本是否被正确统计；明天串联工件与决策日志。",
      "intro": "评测数字之前，先核每一行属于谁、哪一时刻还有效。",
      "outcomes": [
        "定位上游评测函数",
        "复现终止后一格反例",
        "拒绝缺失任务对"
      ],
      "sections": [
        {
          "heading": "固定源码中seed从哪里进入环境",
          "body": "阅读Evo-RL固定提交的lerobot_eval.py。eval_policy先按n_episodes与env.num_envs向上取整得到batch数；start_seed非空时，各batch生成连续seed区间，交给rollout。rollout先policy.reset，再env.reset(seed=seeds)，避免将上一条策略内部状态直接带入下一批。\n\n例如要5条轨迹、并行2环境，会实际跑3批共6条，最后统计仅取前5条。因此比较清单应保存前5条相应seed与任务身份，不能把第六条最好成绩补进来。当前代码start_seed=None时all_seeds每批只append一个None，随后strict zip可能不等长；课程建议比较时显式给定seed，不冒称无seed路径已被验证。",
          "sourceIds": [
            "eval"
          ]
        },
        {
          "heading": "注释的意图与布尔表达式必须逐格核对",
          "body": "rollout中的done为[B,T]累计终止位；eval_policy用argmax找到首次True的位置d。固定源码359行实际写arange(T)<=d+1。若d=1、T=4，这会保留位置0、1、2，超出终止位置一格；源注释声称保留终止步，表达式却不总与该意图一致。\n\n本课构造done=[0,1,1,1]、success=[0,0,1,0]，旧表达式会把终止后的成功算入。教学实现按<=d保留终止步，并拒绝全无终止的行，防止argmax全False返回0。这个反例证明边界风险，不能推出论文分数已经被污染；是否遇到额外成功仍取决于环境自动重置和final_info语义。",
          "sourceIds": [
            "eval"
          ]
        },
        {
          "heading": "返回表的单位和缺失决定比较是否成立",
          "body": "eval_policy返回per_episode列表和aggregated，其中pc_success乘100，而per_episode.success是布尔值。后者适合按任务与seed配对，前者只适合展示；eval_ep_s是批量评测墙钟时间除轨迹数，不是单次控制请求的p99延迟，更不包含一份完备的安全报告。\n\n若评测多环境且n_episodes不是整倍数，先裁尾再统一连接。不要把NaN平均忽略当作评测完成，也不要按列表位置连接两版顺序不同的任务。本课join函数检查非空、唯一键和两版集合相同，只返回相同键的结果；生产系统还应核配置摘要、时间、接管和缺失原因，当前夹具有意省略这些字段。",
          "sourceIds": [
            "eval"
          ]
        },
        {
          "heading": "用最小反例验证统计器，而非启动上游机器人",
          "body": "下面脚本使用Torch在CPU重现两种mask，对正常终止、第一步结束、缺终止和非布尔张量分别测试，再用重排任务记录检验按键配对。修正mask只是本课原创实现，不修改上游文件，也不运行任何下载的rollout、Franka或SO-101命令。\n\n今日LeRobot的FastWAM补丁也说明mask身份的重要性：相机padding必须传到视频loss，不能只让shape通过。该补丁不是评测done修复，两种mask所属时间与用途不同，不能互换。完成本课后应能解释为何代码跑通、loss降低或得到一个pc_success字段，都不能单独发出策略晋级许可。",
          "sourceIds": [
            "eval"
          ]
        }
      ],
      "points": [
        "seed",
        "终止",
        "裁尾",
        "按键"
      ],
      "codeTitle": "eval_boundary_and_pair_join.py",
      "code": "import torch\ndef episode_success(done, success):\n    if done.dtype!=torch.bool or success.dtype!=torch.bool:\n        raise ValueError(\"boolean event tensors required\")\n    if done.ndim!=2 or done.shape!=success.shape or 0 in done.shape:\n        raise ValueError(\"nonempty matching [B,T] required\")\n    if not done.any(1).all() or ((done[:,:-1]) & ~done[:,1:]).any():\n        raise ValueError(\"cumulative termination required in every row\")\n    d=done.long().argmax(1)\n    keep=torch.arange(done.shape[1])[None,:]<=d[:,None]\n    return (success & keep).any(1)\ndef join_pairs(old,new):\n    def keyed(rows):\n        out={}\n        for key,value in rows:\n            if key in out or type(value) is not bool:raise ValueError(\"bad pair row\")\n            out[key]=value\n        return out\n    a,b=keyed(old),keyed(new)\n    if not a or a.keys()!=b.keys():raise ValueError(\"incomplete pair set\")\n    return [(k,a[k],b[k]) for k in sorted(a)]\nd=torch.tensor([[False,True,True,True],[True,True,True,True]])\ns=torch.tensor([[False,False,True,False],[True,False,False,False]])\nassert episode_success(d,s).tolist()==[False,True]\nold_keep=torch.arange(4)[None,:]<=d.long().argmax(1)[:,None]+1\nassert (s & old_keep).any(1).tolist()==[True,True]\nassert join_pairs([(2,False),(1,True)],[(1,False),(2,True)])==[(1,True,False),(2,False,True)]\nfor bad in [torch.zeros_like(d),d.long(),torch.tensor([[True,False,True,True]])]:\n    try:episode_success(bad,torch.zeros_like(bad,dtype=torch.bool))\n    except ValueError:pass\n    else:raise AssertionError(\"invalid done accepted\")\nfor a,b in [([(1,True)],[]), ([(1,True),(1,False)],[(1,True)])]:\n    try:join_pairs(a,b)\n    except ValueError:pass\n    else:raise AssertionError(\"invalid pair set accepted\")\nprint(\"post-terminal success excluded; pair identities preserved\")\n",
      "codeNotes": [
        "episode_success检查累计布尔done与相同[B,T]，逐行找到首个终止，只计至该位置的success；CPU教学限制明确，不接环境。",
        "old_keep故意复现固定源码多一格表达式，两行结果从[真,真]变[假,真]。join_pairs以键消除重排影响，拒绝重复和缺失，未自动写回评测结果。"
      ],
      "exercise": {
        "prompt": "done=[0,1,1,1]且success仅位置2为真，两种mask各返回什么？若两版任务顺序相反该怎么连接？",
        "steps": [
          "画出0至3的位置以及两个保留范围。",
          "运行反例并检查任务键集合。"
        ],
        "solution": "<=d+1保留0/1/2，错误计真；<=d保留0/1，应为假。按冻结的任务和seed复合键连接，拒绝缺失或重复，不按数组位置相减；反例不能单独证明历史论文结果错误。"
      },
      "quiz": {
        "question": "eval_ep_s、pc_success与per_episode.success能否分别直接作为控制尾延迟、概率和安全证明？",
        "hint": "逐项检查单位与源代码统计对象。",
        "reference": "不能。eval_ep_s是评测墙钟除episode数，pc_success单位百分数，per_episode.success仅任务结局布尔值；控制尾延迟需独立请求时间戳，危险/介入/失联要另记。先核终止mask、裁尾和按键配对，再讨论版本差异。",
        "keywords": [
          "墙钟",
          "百分数",
          "终止",
          "配对"
        ]
      },
      "sources": [
        {
          "id": "evo",
          "label": "Evo-RL 原论文 v1",
          "url": "https://arxiv.org/html/2610.13345v1",
          "reading": "2026-12-08实读V-A/B：五分钟超时、分阶段ASR、人工恢复与吞吐条件；不把阶段平均视为无人整任务成功。"
        },
        {
          "id": "eval",
          "label": "Evo-RL固定评测源码",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/scripts/lerobot_eval.py",
          "reading": "2026-12-08读取rollout 95—239、eval_policy 250—453，重点295—365及422—449；seed、batch裁尾、百分数与done边界。未执行上游环境。"
        },
        {
          "id": "behavior",
          "label": "StanfordVL BEHAVIOR评测协议",
          "url": "https://behavior.stanford.edu/challenge/evaluation.html",
          "reading": "2026-12-08复核任务评价、仿真与提交协议；任务谓词和环境成绩属于StanfordVL/OmniGibson。"
        },
        {
          "id": "world",
          "label": "World Labs R2S2R",
          "url": "https://worldlabs.ai/blog/real-to-sim-to-real",
          "reading": "2026-12-08阅读重建场景、生成变化与机器人策略训练评测职责，原始7/28；不是BEHAVIOR成绩。"
        },
        {
          "id": "meta",
          "label": "Meta V-JEPA 2",
          "url": "https://ai.meta.com/research/vjepa/",
          "reading": "2026-12-08复核视频表征预测与动作条件机器人规划；历史Meta/FAIR谱系不自动归AMI。"
        },
        {
          "id": "ami",
          "label": "AMI Labs官方研究方向",
          "url": "https://amilabs.xyz/",
          "reading": "2026-12-08复核表征空间预测、动作条件模型及可靠性方向，无据此可引用的本日checkpoint成绩。"
        },
        {
          "id": "spirit",
          "label": "Spirit v1.8官方研究页与实验协议",
          "url": "https://www.spirit-ai.com/en/research/spirit-v1-8",
          "reading": "2026-12-08经HTTPS读取全文，页面原始12/2；§2区分Moz1适配后零样本、少样本家庭演示与Franka实验。12/8发稿不改页面首发日。"
        },
        {
          "id": "spiritcode",
          "label": "Spirit固定Franka动作适配器",
          "url": "https://github.com/Spirit-AI-Tech/spirit-v1.8/blob/7eeaa12cba5a5c376ddd3fcf52fddec3b88709ce/frankarobot/processing.py",
          "reading": "2026-12-08全文实读preprocess/postprocess，对照executor.infer与client.run_robot；模型chunk经坐标适配送DROID RobotEnv，未执行设备程序。"
        }
      ]
    },
    "insight": {
      "title": "新策略怎样证明更好：分层证据与零事件的风险上界",
      "minutes": 25,
      "prerequisites": "理解今日配对差值和代码课终止边界；知道latent预测与真实动作执行职责不同。",
      "connection": "承接12月12日采集预算，今天决定证据能支持哪一级结论；12月14日用记录驱动下一轮采集。",
      "intro": "更好的声明应注明在哪些场景、预算和人工条件下成立。",
      "outcomes": [
        "计算零事件上界",
        "比较场景扩展与真实回归成本",
        "写出有适用范围的晋级记录"
      ],
      "sections": [
        {
          "heading": "零危险事件不等于危险概率为零",
          "body": "假设每次试验独立、风险概率p相同，N次都无事件的概率是(1-p)^N。令它等于alpha=0.05，得到单侧95%精确上界1-alpha^(1/N)。这是零事件情形的二项模型推导，适用于预定样本量与事件口径，不适用于边看结果边停的无限次尝试。\n\n20次无事件，上界约13.9%；100次约2.95%。所以小样本没有出事，证据仍然很弱。若都来自同一容易场景、同一相机角度或重复重放，独立同分布假设可能不成立，不能用总帧数代替N。本课只解释证据强度，不从这些数值制定真机可接受风险。",
          "sourceIds": [],
          "formulas": [
            {
              "latex": "P(K=0\\mid p)=(1-p)^N,\\qquad p_{\\rm upper}=1-\\alpha^{1/N}",
              "explanation": "K为事件计数、N为预定独立试验数，alpha=.05；p_upper是零事件的单侧95%二项上界，不是下次必安全的概率。"
            }
          ]
        },
        {
          "heading": "扩展场景与验证控制收益有不同成本",
          "body": "选择一是先扩展可交互仿真场景：可以以较低设备占用筛出遮挡、位置和光照导致的退化，代价是接触、摩擦与时延模型可能失真。选择二是小规模固定真机场景回归：观测和执行更接近部署，代价是人工重置昂贵、样本少和环境漂移；两者适合先后衔接，不能把次数直接合并。\n\nStanfordVL的BEHAVIOR-1K/OmniGibson提供任务状态、交互环境与评价边界；World Labs的Marble、Atlas、R2S2R提供空间生成重建与变体。只有把任务裁判、动作接口和物理条件逐项核对后，生成场景才成为额外测试，视觉逼真不会自动获得Stanford基准或SO-101真机成绩。",
          "sourceIds": [
            "behavior",
            "world"
          ]
        },
        {
          "heading": "预测世界的模型与执行策略分别验收",
          "body": "Meta/FAIR的I-JEPA、V-JEPA 2/2.1是表征谱系，2-AC与JEPA-WM研究动作条件未来latent预测。若用预测结果给计划排序，要测预测误差、所选动作执行结果及恢复时延；AMI当前表征预测和可靠性方向不能被写成已经公开的新机器人策略成绩。\n\nAgent可读取状态记忆、规划子任务并调用世界模型比较计划，再调用VLA生成动作；控制器承担执行，图像与本体观测回流，独立任务裁判判成功，超时或不确定请求人工。离线脚本只能验证数据门，桌面Agent演示也不足以证明该机器人闭环。本课测试器不充当控制器或在线安全系统。",
          "sourceIds": [
            "meta",
            "ami"
          ]
        },
        {
          "heading": "用Spirit版本实例练习限定结论",
          "body": "今日补核Spirit v1.8：作者研究页原始12月2日，源码和权重12月7日早于本窗，12月8日新闻不能作为模型首发。Franka固定模型卡写Qwen3-VL-4B-Instruct与flow MoT动作专家，适配器把模型输出转换后由DROID RobotEnv执行；这不是通用Qwen接口直接控制关节。\n\n作者将Moz1适配后未见任务测试、每类100示范的家庭长程演示与Franka跨本体实验分开，个人SO-101不能继承任何一个百分数。RAW路线也应将离线预测误差、仿真恢复、真机无人成功与尾延迟分层记录。提交一份含工件身份、协议、失败对、危险事件和适用场景的决策，未满足门就留候选诊断，明天据此连接下一轮。",
          "sourceIds": [
            "spirit",
            "spiritcode"
          ]
        }
      ],
      "points": [
        "上界",
        "独立",
        "分层",
        "适用范围"
      ],
      "codeTitle": "zero_event_evidence.py",
      "code": "import math\ndef zero_event_upper(n, alpha=.05):\n    if type(n) is not int or n<=0 or type(alpha) not in (int,float):\n        raise ValueError(\"positive trial count required\")\n    if not math.isfinite(alpha) or not 0<alpha<1:\n        raise ValueError(\"alpha must be inside (0,1)\")\n    return -math.expm1(math.log(alpha)/n)\nu20=zero_event_upper(20)\nu100=zero_event_upper(100)\nassert math.isclose(u20,.13910834066826516)\nassert math.isclose(u100,.029513049607039932)\nassert u100<u20 and zero_event_upper(1)==.95\nfor n,a in [(0,.05),(-1,.05),(True,.05),(20,0),(20,1),(20,float(\"nan\"))]:\n    try:zero_event_upper(n,a)\n    except ValueError:pass\n    else:raise AssertionError(\"invalid evidence accepted\")\nprint(f\"zero-event upper bounds: {u20:.3%}, {u100:.3%}; fixed-N iid assumption\")\n",
      "codeNotes": [
        "对零事件二项模型反解，log/expm1减少大N下的消减误差；N是独立试验而非控制帧，alpha是尾概率。",
        "正例核20/100次和单次边界，负例拒绝零/负/布尔计数及非法alpha；代码不估安全阈值、不触发部署。"
      ],
      "exercise": {
        "prompt": "100帧重放与100次独立场景试验都无危险事件，能否使用同一2.95%上界？",
        "steps": [
          "标明一次试验、事件和预定样本量。",
          "检验独立同分布及固定停止规则，写出证据适用范围。"
        ],
        "solution": "不能把连续重放帧视为100个独立试验。只有固定N、事件口径相同且独立同分布近似合理时，100次零事件才有约2.95%单侧95%上界；它仍不是安全证书或跨场景保证。"
      },
      "quiz": {
        "question": "把World Labs生成场景、Meta latent预测和SO-101成功率写在同一列“模型可靠性”会丢失什么？",
        "hint": "检查三者输出、执行者和证据层级。",
        "reference": "三者分别产生空间场景、未来表征与物理任务结局，需分开报告任务裁判、动作接口、观测回流、人工和延迟条件；Stanford评测及AMI研究方向还各有组织边界。分层证据只能支持已测场景，不能继承真机无人成功或安全保证。",
        "keywords": [
          "表征",
          "场景",
          "执行",
          "分层"
        ]
      },
      "sources": [
        {
          "id": "evo",
          "label": "Evo-RL 原论文 v1",
          "url": "https://arxiv.org/html/2610.13345v1",
          "reading": "2026-12-08实读V-A/B：五分钟超时、分阶段ASR、人工恢复与吞吐条件；不把阶段平均视为无人整任务成功。"
        },
        {
          "id": "eval",
          "label": "Evo-RL固定评测源码",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/scripts/lerobot_eval.py",
          "reading": "2026-12-08读取rollout 95—239、eval_policy 250—453，重点295—365及422—449；seed、batch裁尾、百分数与done边界。未执行上游环境。"
        },
        {
          "id": "behavior",
          "label": "StanfordVL BEHAVIOR评测协议",
          "url": "https://behavior.stanford.edu/challenge/evaluation.html",
          "reading": "2026-12-08复核任务评价、仿真与提交协议；任务谓词和环境成绩属于StanfordVL/OmniGibson。"
        },
        {
          "id": "world",
          "label": "World Labs R2S2R",
          "url": "https://worldlabs.ai/blog/real-to-sim-to-real",
          "reading": "2026-12-08阅读重建场景、生成变化与机器人策略训练评测职责，原始7/28；不是BEHAVIOR成绩。"
        },
        {
          "id": "meta",
          "label": "Meta V-JEPA 2",
          "url": "https://ai.meta.com/research/vjepa/",
          "reading": "2026-12-08复核视频表征预测与动作条件机器人规划；历史Meta/FAIR谱系不自动归AMI。"
        },
        {
          "id": "ami",
          "label": "AMI Labs官方研究方向",
          "url": "https://amilabs.xyz/",
          "reading": "2026-12-08复核表征空间预测、动作条件模型及可靠性方向，无据此可引用的本日checkpoint成绩。"
        },
        {
          "id": "spirit",
          "label": "Spirit v1.8官方研究页与实验协议",
          "url": "https://www.spirit-ai.com/en/research/spirit-v1-8",
          "reading": "2026-12-08经HTTPS读取全文，页面原始12/2；§2区分Moz1适配后零样本、少样本家庭演示与Franka实验。12/8发稿不改页面首发日。"
        },
        {
          "id": "spiritcode",
          "label": "Spirit固定Franka动作适配器",
          "url": "https://github.com/Spirit-AI-Tech/spirit-v1.8/blob/7eeaa12cba5a5c376ddd3fcf52fddec3b88709ce/frankarobot/processing.py",
          "reading": "2026-12-08全文实读preprocess/postprocess，对照executor.infer与client.run_robot；模型chunk经坐标适配送DROID RobotEnv，未执行设备程序。"
        }
      ]
    }
  }
};
