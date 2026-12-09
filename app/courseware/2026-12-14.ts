import type { AuthoredDay } from './types';

export const day105: AuthoredDay = {
  "reviewedAt": "2026-12-09",
  "revision": "逐课编写 1.0",
  "deliverable": "跨轮依赖图、失效传播清单、纯内存发布记录与下一轮诊断预算；35+40+25=100分钟，留20分钟复盘。",
  "question": {
    "title": "价值重标后候选训练成功，但报告仍引用旧候选且last已移动，该如何恢复完整迭代链？",
    "summary": "把数据修订、固定身份、重算闭包和发布父版本连接起来。",
    "keywords": [
      "依赖",
      "身份",
      "重审",
      "父版本"
    ],
    "reference": "冻结修订后D与价值/标签版本，沿依赖图重审V/L/P/E，核训练实际消费的标签和processor。解析last只是找到目录，固定其内容后形成候选身份；旧报告保留但不得授权新候选。用同协议重新评价，再检查发布父版本仍等于当前版本，失败时旧版继续且保留日志。下一轮采集记录实际执行版本，不能以CLI退出成功闭合回路。"
  },
  "lessons": {
    "foundation": {
      "title": "完整迭代闭环：跨轮依赖、失效传播与发布记录",
      "minutes": 35,
      "prerequisites": "完成12月11日工件流程、12月12日回收再平衡和12月13日配对晋级课，理解value、indicator及人工接管。",
      "connection": "今天收束迭代学习单元，将各环节接成可追溯回路；12月15日开始拆解任务成功定义和评价容差。",
      "intro": "让修改传播到正确后代，让证据始终指向被测对象。",
      "outcomes": [
        "依赖",
        "后代",
        "重审"
      ],
      "sections": [
        {
          "heading": "闭环的单位是一次可追溯改进，而非一次训练",
          "body": "到昨天为止，你已分别会检查价值标签、回收失败和比较新旧策略。今天要回答更难的问题：评测结果如何反过来决定下一批经验，并且不让同一轮使用的对象在途中变化。将采集、标注、训练、评测和发布看成有向依赖图；训练结束只是图中的一个节点，只有新数据真的由获准版本产生，回路才闭合。\n\n用D_r表示第r轮冻结的数据，V_r表示据其训练的价值模型，L_r表示价值推理产生的标签，P_r表示候选策略，E_r表示评测报告。下一轮采集还要记录实际执行策略摘要，而非只写“最新版本”。这与12月11日单次工件清单的差别在于：今天追踪跨轮依赖和失败后的重算范围，为12月15日成功裁判课留下明确边界。",
          "sourceIds": [
            "evo",
            "readme"
          ]
        },
        {
          "heading": "修改一个祖先，会让哪些结果过期",
          "body": "假设D0的第17条轨迹由成功改为失败。该改动会改变回报监督，可能影响V0，再影响其所有推理标签L0和用L0训练的P1；不是仅重算第17条标签就一定充分，因为重训价值模型会改变其他轨迹的预测。下游评测E1曾经测得的事实仍应保存，但它支持的是旧P1及旧协议，不能直接支持新权重。\n\n设依赖矩阵A的元素A_ij=1表示工件i直接依赖工件j，则修改集合S的失效闭包是S与它所有后代的并集。它是保守重算清单，不意味着每个数值必然改变。若只修改README错别字且计算输入摘要不变，可不重算；若改变RAW黑电平或动作归一化，即使shape相同也应进入计算依赖。教学实现采用图遍历，避免把所有更改一律触发全量训练。",
          "sourceIds": [
            "infer",
            "train"
          ],
          "formulas": [
            {
              "latex": "I(S)=S\\cup\\{i:\\exists j\\in S,\\ j\\leadsto i\\}",
              "explanation": "S是被修改的工件集合，箭头路径表示计算依赖；I为需重审或重算集合，包含修改本身，不代表一定数值变化。"
            }
          ]
        },
        {
          "heading": "发布指针与训练进程分开提交",
          "body": "一次候选训练可能中断，价值写回也可能只完成几个Parquet文件。若让推理服务始终追随last路径，候选会在评测之前进入执行。更稳妥的设计是候选不可变保存、评测引用其固定身份、发布记录再引用同一身份。报告生成后替换权重应视为另一候选，旧报告不得沿用。\n\n本课的“提交”只指内存记录的原子替换草图：先验证全部前置证据，再一次生成新发布记录；任何失败都返回旧记录。真正系统还需进程间并发控制、崩溃恢复与服务加载回执，Python字典赋值不能提供分布式事务。部署后首批观测若显示异常，还要按已定流程人工回退并保留失败数据，不自动把候选删除或抹掉历史。",
          "sourceIds": [
            "train",
            "readme"
          ]
        },
        {
          "heading": "明确谁在闭环中做判断和动作",
          "body": "Agent读取任务进展、失败记录和预算，可选择调用VLA技能或世界模型计划；VLA根据图像、语言和状态产生动作，低层控制器负责限幅和执行，执行后图像与本体状态回流。价值模型估计进展，不拥有最终成功定义。人工接管、失联、超时和危险停止是独立事件，不能因为最终人工摆正物体就当无人完成。\n\n以SO-101桌面任务为个人方案，只先构造合成日志，冻结相机、任务与动作单位；RAW候选把传感预处理版本一并登记。用35分钟画跨轮依赖与失效闭包，40分钟跑纯内存发布草图，25分钟选择下一轮最有信息的实验，余20分钟复盘。所有数值例是教学假设，不构成真实机械臂执行授权。",
          "sourceIds": [
            "evo",
            "behavior"
          ]
        }
      ],
      "points": [
        "依赖",
        "后代",
        "重审",
        "旧报告"
      ],
      "codeTitle": "lineage_invalidation.py",
      "code": "def invalidated(graph, changed):\n    if not changed <= graph.keys():\n        raise ValueError(\"unknown changed artifact\")\n    if any(not deps <= graph.keys() for deps in graph.values()):\n        raise ValueError(\"missing dependency\")\n    result=set(changed)\n    while True:\n        nxt=result | {k for k,deps in graph.items() if deps & result}\n        if nxt==result: return result\n        result=nxt\ng={\"D\":set(),\"V\":{\"D\"},\"L\":{\"D\",\"V\"},\"P\":{\"L\"},\"E\":{\"P\"},\"notes\":set()}\nassert invalidated(g,{\"V\"})=={\"V\",\"L\",\"P\",\"E\"}\nassert invalidated(g,{\"notes\"})=={\"notes\"}\nassert invalidated(g,set())==set()\nfor graph,changed in [(g,{\"unknown\"}),({\"P\":{\"missing\"}},{\"P\"})]:\n    try: invalidated(graph,changed)\n    except ValueError: pass\n    else: raise AssertionError(\"broken lineage accepted\")\nprint(\"value correction invalidates labels, candidate and evidence; notes stay separate\")\n",
      "codeNotes": [
        "先验证依赖键，再传播后代直到集合不变；有限节点必然终止。本课假设图由外部审查为DAG，不验证拓扑或哈希。",
        "正例修改V使L/P/E过期，notes不受影响；未知对象和悬空依赖拒绝，不执行任何重训或设备操作。"
      ],
      "exercise": {
        "prompt": "D0的成功标签修正为何可能要求重训V并重标全部L，而不是只修一个数？",
        "steps": [
          "先列输入工件、输出与该情形改变的依赖。",
          "手算或运行反例，写出哪些证据保留、哪些需重审。"
        ],
        "solution": "V使用修改后的监督重训会改变许多输入的估计，L、P和E是后代需要重审；保留旧报告事实但绑定旧工件。若仅文档修字未改计算输入，则不应机械触发训练。"
      },
      "quiz": {
        "question": "修正D0后保留旧E1，与让旧E1继续授权新P1，有什么本质区别？",
        "hint": "区分历史事实、当前授权与教学假设。",
        "reference": "旧E1是旧候选和旧协议下的历史事实应保留；修改祖先后新候选是不同对象，必须重算相关后代并重新评价。保留历史不等于允许跨身份继承成绩，依赖谱系决定重审范围。",
        "keywords": [
          "依赖",
          "后代",
          "重审",
          "旧报告"
        ]
      },
      "sources": [
        {
          "id": "evo",
          "label": "Evo-RL v1机制与实验",
          "url": "https://arxiv.org/html/2610.13345v1",
          "reading": "2026-12-09实读III-B/C、算法1与V-A/B；完整轨迹价值与成功轨迹选择分开，阶段/人工条件不简化为整任务无人率。"
        },
        {
          "id": "readme",
          "label": "固定Evo-RL操作链",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/README.md",
          "reading": "2026-12-09实读§3—7：数据采集、value train/infer、policy train、下一轮；示例中的上传和设备命令只阅读不执行。"
        },
        {
          "id": "infer",
          "label": "固定价值推理入口",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/scripts/lerobot_value_infer.py",
          "reading": "2026-12-09重新用GitHub contents固定ref核对，实读106—133 _resolve_pretrained_model_dir、334—399 _write_columns_in_place、454—535 run_value_inference_pipeline。"
        },
        {
          "id": "train",
          "label": "固定策略保存路径",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/scripts/lerobot_train.py",
          "reading": "2026-12-09重新核对固定ref，实读update_policy 59—145、train 349—350恢复与475—523更新后保存；不是本日上游运行。"
        },
        {
          "id": "behavior",
          "label": "StanfordVL BEHAVIOR评价",
          "url": "https://behavior.stanford.edu/challenge/evaluation.html",
          "reading": "2026-12-09阅读任务评价与提交约束，交互任务裁判不等于世界生成器。"
        },
        {
          "id": "world",
          "label": "World Labs R2S2R",
          "url": "https://worldlabs.ai/blog/real-to-sim-to-real",
          "reading": "2026-12-09复核7/28重建—变体—策略训练评测链；与StanfordVL分别归属。"
        },
        {
          "id": "meta",
          "label": "Meta V-JEPA 2历史谱系",
          "url": "https://ai.meta.com/research/vjepa/",
          "reading": "2026-12-09复核视频预测和动作条件规划的角色；不自动归AMI当前组织。"
        },
        {
          "id": "ami",
          "label": "AMI Labs方向",
          "url": "https://amilabs.xyz/",
          "reading": "2026-12-09实读表征空间预测、动作条件与安全可靠性方向；不把方向当已交付checkpoint。"
        },
        {
          "id": "kinex",
          "label": "Kinex v1补核选读",
          "url": "https://arxiv.org/html/2612.12448v1",
          "reading": "2026-12-09实读§2—4、§5.3/5.4与附录D；v1原始12/8 04:18:49Z，窗外不计本日新增。程序/技能蒸馏与策略权重更新不同。"
        },
        {
          "id": "atlas-report",
          "label": "Atlas技术报告与机制页（窗外补核）",
          "url": "https://worldlabs.ai/blog/atlas-paper",
          "reading": "2026-12-09实读自回归扩散、RICE、scale anchors和Atlas-3D机制及评测；论文2612.12474v1原始12/8 04:55:21Z，非本窗新增；代码权重计划2027早期，不称已开源。"
        }
      ]
    },
    "code": {
      "title": "串联采集到部署：可变路径、固定候选与重试检查",
      "minutes": 40,
      "prerequisites": "完成12月11日工件流程、12月12日回收再平衡和12月13日配对晋级课，理解value、indicator及人工接管。",
      "connection": "今天收束迭代学习单元，将各环节接成可追溯回路；12月15日开始拆解任务成功定义和评价容差。",
      "intro": "从真实可变目录定位到原创的离线提交草图。",
      "outcomes": [
        "路径",
        "候选",
        "协议"
      ],
      "sections": [
        {
          "heading": "沿真实调用链寻找两个可变入口",
          "body": "固定b1009248版本的lerobot_value_infer.py从run_value_inference_pipeline进入，ACP启用时先解析模型目录，再按数据绝对index生成标签，最终_write_columns_in_place逐文件改写。ACP关闭则复用已有value列并跳过推理，因此“命令退出成功”不能证明新价值模型已消费；应同时核acp_enabled、checkpoint、标签覆盖与来源记录。\n\n另一个入口是_resolve_pretrained_model_dir：先接受直接含model.safetensors/config.json的目录，其次pretrained_model，再查checkpoints与last或指定step。路径是定位手段，不是不可变身份；同一路径内容更新后会解析到不同模型。本课不重新实现这些磁盘分支，而把解析结果变成manifest字段，之后只在内存核身份，绝不调用上游写回。",
          "sourceIds": [
            "infer"
          ]
        },
        {
          "heading": "读取训练保存时序，区分候选和获准版本",
          "body": "lerobot_train.py的update_policy完成前向、反向、裁剪和optimizer step，再清梯度并更新scheduler；train在更新之后增加step，满足save_freq或最后一步时保存policy、optimizer、scheduler和两个processor，再更新last指向。训练保存时序说明last是训练进度指针，既不携带公平比较结果，也不等于通过安全审查。\n\n读取恢复分支还可看见load_training_state恢复计数、优化器和scheduler。只加载pretrained_path与resume不是同一语义：前者可以初始化新训练，后者要接续状态。本课新建候选记录时把权重与processor共同归为candidate_id，避免图像归一化换版后只保留权重SHA。未验证分布式数值等价，也未运行这些真实训练函数。",
          "sourceIds": [
            "train"
          ]
        },
        {
          "heading": "用三份记录做检查后提交",
          "body": "下面原创教学代码接收当前发布记录live、候选candidate与证据evidence。证据必须明确complete和passed、引用相同候选与冻结protocol，候选还必须声明parent等于当前live的身份。最后一项相当于乐观并发检查：如果另一轮已换版，当前轮应重审，不能凭早先读到的旧父节点覆盖它。\n\n函数先检查必需键与类型，所有条件满足才返回带generation+1的新记录；不修改传入对象。candidate_id在示例是人工短名，真实系统需使用文件内容摘要与不可变存储，并核验服务实际加载回执。教学省略真实哈希、文件事务、数据库和设备控制，不能把返回字典描述成已安全部署的策略。",
          "sourceIds": [
            "train",
            "infer"
          ]
        },
        {
          "heading": "故意失败才看得出接缝是否关闭",
          "body": "正例把generation7的P0经固定protocol q升级为P1，重试同一候选时parent已过期所以拒绝。负例分别模拟报告引用其他权重、协议变化、评测未完成、安全拒绝、父版本过期和布尔字段被字符串替代；每项都验证旧live与候选未被改动。这样不会把字符串“false”的Python真值误当通过。\n\n与昨天只计算成功率不同，今天检查的是决定是否仍指向同一对象，以及重试是否会二次提交。练习时先用deepcopy保留原对象，再修改一处输入观察拒绝。代码只能证实这些离线契约，不能证明物理安全、网络恢复或进程崩溃一致性；明日要把protocol里的成功口径展开为可执行任务谓词。",
          "sourceIds": [
            "readme",
            "behavior"
          ]
        }
      ],
      "points": [
        "路径",
        "候选",
        "协议",
        "parent"
      ],
      "codeTitle": "promotion_record.py",
      "code": "from copy import deepcopy\ndef promote(live, candidate, evidence, protocol):\n    if (set(live)!={\"id\",\"generation\"} or type(live[\"id\"]) is not str\n        or not live[\"id\"] or type(live[\"generation\"]) is not int or live[\"generation\"]<0):\n        raise ValueError(\"invalid live record\")\n    if (set(candidate)!={\"id\",\"parent\"} or any(type(v) is not str or not v for v in candidate.values())\n        or candidate[\"id\"]==live[\"id\"] or candidate[\"parent\"]!=live[\"id\"]):\n        raise ValueError(\"stale or invalid candidate\")\n    if set(evidence)!={\"candidate\",\"protocol\",\"complete\",\"passed\"}:\n        raise ValueError(\"incomplete evidence schema\")\n    if (type(protocol) is not str or not protocol or evidence[\"candidate\"]!=candidate[\"id\"]\n        or evidence[\"protocol\"]!=protocol or evidence[\"complete\"] is not True\n        or evidence[\"passed\"] is not True):\n        raise ValueError(\"evidence does not authorize this candidate\")\n    return {\"id\":candidate[\"id\"],\"generation\":live[\"generation\"]+1}\nlive={\"id\":\"P0\",\"generation\":7}; c={\"id\":\"P1\",\"parent\":\"P0\"}\ne={\"candidate\":\"P1\",\"protocol\":\"q\",\"complete\":True,\"passed\":True}\noriginal=deepcopy((live,c,e))\nnew=promote(live,c,e,\"q\")\nassert new=={\"id\":\"P1\",\"generation\":8} and (live,c,e)==original\nfor bad in [dict(e,candidate=\"P2\"),dict(e,protocol=\"r\"),dict(e,complete=False),\n            dict(e,passed=False),dict(e,passed=\"true\")]:\n    try: promote(live,c,bad,\"q\")\n    except ValueError: pass\n    else: raise AssertionError(\"invalid promotion accepted\")\ntry: promote(new,c,e,\"q\")\nexcept ValueError: pass\nelse: raise AssertionError(\"stale retry accepted\")\nassert (live,c,e)==original\nprint(\"promotion is a new record; stale retries and mismatched evidence rejected\")\n",
      "codeNotes": [
        "逐段先核live、candidate、evidence契约，最后生成新记录，异常之前不写任何共享状态。身份短名仅是演示，真实系统还需内容摘要。",
        "正例升一代，负例拒错候选、错协议、不完整/拒绝报告、字符串真值及旧父重试；deepcopy证明输入未变，不模拟磁盘事务。"
      ],
      "exercise": {
        "prompt": "last目录存在而评测引用的是旧权重，为什么CLI成功仍不足以发布？",
        "steps": [
          "先列输入工件、输出与该情形改变的依赖。",
          "手算或运行反例，写出哪些证据保留、哪些需重审。"
        ],
        "solution": "last随训练保存移动，路径解析不承诺固定内容；需固定候选权重和processor身份，报告引用同候选与协议，完整且通过，再核当前parent防止旧轮覆盖。字典测试只是离线契约，不是真实加载回执。"
      },
      "quiz": {
        "question": "同一份通过报告重复提交，为何需要parent检查及输入不变性？",
        "hint": "区分历史事实、当前授权与教学假设。",
        "reference": "第一次提交后当前版本已变，同一候选的父节点过期，重试应拒绝并重读状态。输入不变确保失败不破坏旧记录，但真实并发仍需存储原子比较替换、崩溃恢复与服务加载回执。",
        "keywords": [
          "路径",
          "候选",
          "协议",
          "parent"
        ]
      },
      "sources": [
        {
          "id": "evo",
          "label": "Evo-RL v1机制与实验",
          "url": "https://arxiv.org/html/2610.13345v1",
          "reading": "2026-12-09实读III-B/C、算法1与V-A/B；完整轨迹价值与成功轨迹选择分开，阶段/人工条件不简化为整任务无人率。"
        },
        {
          "id": "readme",
          "label": "固定Evo-RL操作链",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/README.md",
          "reading": "2026-12-09实读§3—7：数据采集、value train/infer、policy train、下一轮；示例中的上传和设备命令只阅读不执行。"
        },
        {
          "id": "infer",
          "label": "固定价值推理入口",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/scripts/lerobot_value_infer.py",
          "reading": "2026-12-09重新用GitHub contents固定ref核对，实读106—133 _resolve_pretrained_model_dir、334—399 _write_columns_in_place、454—535 run_value_inference_pipeline。"
        },
        {
          "id": "train",
          "label": "固定策略保存路径",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/scripts/lerobot_train.py",
          "reading": "2026-12-09重新核对固定ref，实读update_policy 59—145、train 349—350恢复与475—523更新后保存；不是本日上游运行。"
        },
        {
          "id": "behavior",
          "label": "StanfordVL BEHAVIOR评价",
          "url": "https://behavior.stanford.edu/challenge/evaluation.html",
          "reading": "2026-12-09阅读任务评价与提交约束，交互任务裁判不等于世界生成器。"
        },
        {
          "id": "world",
          "label": "World Labs R2S2R",
          "url": "https://worldlabs.ai/blog/real-to-sim-to-real",
          "reading": "2026-12-09复核7/28重建—变体—策略训练评测链；与StanfordVL分别归属。"
        },
        {
          "id": "meta",
          "label": "Meta V-JEPA 2历史谱系",
          "url": "https://ai.meta.com/research/vjepa/",
          "reading": "2026-12-09复核视频预测和动作条件规划的角色；不自动归AMI当前组织。"
        },
        {
          "id": "ami",
          "label": "AMI Labs方向",
          "url": "https://amilabs.xyz/",
          "reading": "2026-12-09实读表征空间预测、动作条件与安全可靠性方向；不把方向当已交付checkpoint。"
        },
        {
          "id": "kinex",
          "label": "Kinex v1补核选读",
          "url": "https://arxiv.org/html/2612.12448v1",
          "reading": "2026-12-09实读§2—4、§5.3/5.4与附录D；v1原始12/8 04:18:49Z，窗外不计本日新增。程序/技能蒸馏与策略权重更新不同。"
        },
        {
          "id": "atlas-report",
          "label": "Atlas技术报告与机制页（窗外补核）",
          "url": "https://worldlabs.ai/blog/atlas-paper",
          "reading": "2026-12-09实读自回归扩散、RICE、scale anchors和Atlas-3D机制及评测；论文2612.12474v1原始12/8 04:55:21Z，非本窗新增；代码权重计划2027早期，不称已开源。"
        }
      ]
    },
    "insight": {
      "title": "持续改进先补哪条接缝：信息预算与不同迭代对象",
      "minutes": 25,
      "prerequisites": "完成12月11日工件流程、12月12日回收再平衡和12月13日配对晋级课，理解value、indicator及人工接管。",
      "connection": "今天收束迭代学习单元，将各环节接成可追溯回路；12月15日开始拆解任务成功定义和评价容差。",
      "intro": "把下一轮预算花在最能排除错误解释的实验上。",
      "outcomes": [
        "技能库",
        "程序",
        "裁判"
      ],
      "sections": [
        {
          "heading": "把失败归因到接缝，避免再采一批无效数据",
          "body": "若离线loss下降但任务不改善，先沿依赖图定位：是标签引用旧value，训练没有消费indicator，processor与权重不配，还是评测把人工恢复当成功。此时继续大量采集会把工程错误变成更大数据集。为每轮写一条可被推翻的假设，例如“恢复失败集中在遮挡后状态遗失”，再确定能区分它与动作单位错误的最小观察。\n\n你有RAW与传感经验，适合先检查曝光、时钟、帧身份和有效范围，再测试encoder收益。选择“改善模态”有新信息的收益，也有标定、缓存与传输成本；选择“完善执行日志”不能直接提高表征，但可让失败归因成立。个人Mac先完成日志审计，云GPU只用于已通过输入门的候选，避免拿训练时长替代问题诊断。",
          "sourceIds": [
            "evo",
            "infer"
          ]
        },
        {
          "heading": "用期望信息产出安排下一轮预算",
          "body": "教学预算模型设一次实验成本c分钟，发现可复核缺陷的概率q，发现后排除错误路线所节省的未来预算v分钟。净期望价值为qv-c；这不是实际投资收益或独立概率估计，只是强迫自己解释为何该实验值得先做。若q依赖先前结果，须更新估计，不能把同一证据反复计收益。\n\n例如传感时间对齐审计c=10、q=.4、v=60，净期望14分钟；盲目重训c=60、q=.2、v=100，净期望-40分钟。数字均为假设，说明先消除接口不确定性的可能价值。未知q应做敏感性分析：第一项盈亏阈值q>1/6，若自信不足就缩小审计规模。它不意味着负期望实验永远不做，探索价值、依赖和安全约束仍需单列。",
          "sourceIds": [],
          "formulas": [
            {
              "latex": "U=qv-c,\\qquad q_{\\rm break}=c/v\\quad(v>0)",
              "explanation": "q为发现可复核缺陷的假设概率，v是可节省的后续分钟，c为本次分钟；U单位分钟，q_break仅是该教学预算模型的阈值。"
            }
          ]
        },
        {
          "heading": "把两条研究线接入不同接口再验收",
          "body": "StanfordVL的BEHAVIOR-1K/OmniGibson输入场景、对象与任务状态，用动作交互并输出可审计任务结局；World Labs的Marble、Atlas、R2S2R提供空间生成重建与场景变体。可把后者放进训练或测试环境来源，但还需独立裁判，不能因为世界像真就认定行为正确，也不能把World Labs结果归为Stanford基准。\n\nMeta/FAIR的I-JEPA、V-JEPA 2/2.1及动作条件2-AC、JEPA-WM关注表征预测与规划；AMI Labs是当前表征空间世界模型方向。若预测模块给候选动作评分，闭环要记录输入观测、动作条件、预测代价、被选动作及执行回流。先离线核排序，再仿真核控制效果，最后才有独立真机协议；各层数据不能混成一个成功率。\n\nAtlas新技术报告虽在本轮发现，v1时间属于上一窗口，作为补核选读。新帧扩散以此前已观测/生成帧为条件，RICE以射线局部坐标的相对位姿参与注意力，scale anchors约束单视图尺度；Atlas-3D增加深度与splats。输出视图和几何，不是关节动作；应在依赖图登记生成器、相机和锚点版本，另测交互物理。作者评的是新视图/几何，不据此宣称机器人安全或可运行代码已开放。",
          "sourceIds": [
            "behavior",
            "world",
            "meta",
            "ami",
            "atlas-report"
          ]
        },
        {
          "heading": "技能改进与权重改进都需要谱系",
          "body": "Kinex v1补核展示另一种迭代对象：Code-as-Policy产出任务程序，Code-as-Skill产出可被在线Agent调用的工具与Markdown技能。它们改变执行知识而非必须更新VLA权重。论文§4用独立判定的试验轨迹驱动蒸馏，再在新初始状态回测；这给本课的启示是manifest必须写清“被改的是程序、技能库还是权重”。\n\n其v1原始12月8日04:18:49Z早于本次24小时窗口，今天补读不算新增。Agent经Python组合ROS 2设备，未规定必须下调VLA；支持接入神经模型不等于每个实验都用了VLA或世界模型。SO-101可先借鉴程序/技能身份与独立裁判的记录方式，不搬运其他本体成绩；下周评测课再展开裁判隔离、重复试验与泛化范围。",
          "sourceIds": [
            "kinex"
          ]
        }
      ],
      "points": [
        "技能库",
        "程序",
        "裁判",
        "回测"
      ],
      "codeTitle": "diagnostic_budget.py",
      "code": "import math\ndef experiment_value(cost, probability, saved):\n    xs=(cost,probability,saved)\n    if any(type(x) not in (int,float) or not math.isfinite(x) for x in xs):\n        raise ValueError(\"finite numeric budget required\")\n    if cost<0 or saved<=0 or not 0<=probability<=1:\n        raise ValueError(\"budget range invalid\")\n    return probability*saved-cost, cost/saved\nassert experiment_value(10,.4,60)==(14,1/6)\nassert experiment_value(60,.2,100)==(-40,.6)\nassert experiment_value(0,0,20)==(0,0)\nfor args in [(-1,.5,20),(10,1.1,20),(10,.5,0),(True,.5,20),(10,float(\"nan\"),20)]:\n    try: experiment_value(*args)\n    except ValueError: pass\n    else: raise AssertionError(\"invalid assumption accepted\")\nprint(\"hypothetical diagnostic value 14 min; blind retrain -40 min; sensitivity required\")\n",
      "codeNotes": [
        "函数把假设概率、可节省分钟和实验分钟变为同单位期望值，拒非法数值；它不从真实日志估计概率。",
        "两个预算正例和零成本边界通过，负例含NaN/布尔/越界；阈值只用于敏感性讨论，未替用户租GPU或执行采集。"
      ],
      "exercise": {
        "prompt": "Code-as-Skill改了技能库却没动VLA权重，下一轮应冻结与回测什么？",
        "steps": [
          "先列输入工件、输出与该情形改变的依赖。",
          "手算或运行反例，写出哪些证据保留、哪些需重审。"
        ],
        "solution": "冻结技能库、工具程序、底层模型、设备profile和任务协议，保存产生该库的实践谱系与独立裁判结果；新初始状态回测而不沿用训练成绩，检查在线调用、观测与恢复时延，未改权重不代表行为没变。"
      },
      "quiz": {
        "question": "传感审计q=.1时，十分钟成本与六十分钟节省假设还支持优先做吗？",
        "hint": "区分历史事实、当前授权与教学假设。",
        "reference": "按教学模型U=.1×60-10=-4分钟，q低于1/6阈值，单凭这个模型不支持优先做。需核概率依据、能否降低成本及安全依赖；期望值不是实际节省或物理控制收益，技能与权重迭代都须独立回测。",
        "keywords": [
          "技能库",
          "程序",
          "裁判",
          "回测"
        ]
      },
      "sources": [
        {
          "id": "evo",
          "label": "Evo-RL v1机制与实验",
          "url": "https://arxiv.org/html/2610.13345v1",
          "reading": "2026-12-09实读III-B/C、算法1与V-A/B；完整轨迹价值与成功轨迹选择分开，阶段/人工条件不简化为整任务无人率。"
        },
        {
          "id": "readme",
          "label": "固定Evo-RL操作链",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/README.md",
          "reading": "2026-12-09实读§3—7：数据采集、value train/infer、policy train、下一轮；示例中的上传和设备命令只阅读不执行。"
        },
        {
          "id": "infer",
          "label": "固定价值推理入口",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/scripts/lerobot_value_infer.py",
          "reading": "2026-12-09重新用GitHub contents固定ref核对，实读106—133 _resolve_pretrained_model_dir、334—399 _write_columns_in_place、454—535 run_value_inference_pipeline。"
        },
        {
          "id": "train",
          "label": "固定策略保存路径",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/scripts/lerobot_train.py",
          "reading": "2026-12-09重新核对固定ref，实读update_policy 59—145、train 349—350恢复与475—523更新后保存；不是本日上游运行。"
        },
        {
          "id": "behavior",
          "label": "StanfordVL BEHAVIOR评价",
          "url": "https://behavior.stanford.edu/challenge/evaluation.html",
          "reading": "2026-12-09阅读任务评价与提交约束，交互任务裁判不等于世界生成器。"
        },
        {
          "id": "world",
          "label": "World Labs R2S2R",
          "url": "https://worldlabs.ai/blog/real-to-sim-to-real",
          "reading": "2026-12-09复核7/28重建—变体—策略训练评测链；与StanfordVL分别归属。"
        },
        {
          "id": "meta",
          "label": "Meta V-JEPA 2历史谱系",
          "url": "https://ai.meta.com/research/vjepa/",
          "reading": "2026-12-09复核视频预测和动作条件规划的角色；不自动归AMI当前组织。"
        },
        {
          "id": "ami",
          "label": "AMI Labs方向",
          "url": "https://amilabs.xyz/",
          "reading": "2026-12-09实读表征空间预测、动作条件与安全可靠性方向；不把方向当已交付checkpoint。"
        },
        {
          "id": "kinex",
          "label": "Kinex v1补核选读",
          "url": "https://arxiv.org/html/2612.12448v1",
          "reading": "2026-12-09实读§2—4、§5.3/5.4与附录D；v1原始12/8 04:18:49Z，窗外不计本日新增。程序/技能蒸馏与策略权重更新不同。"
        },
        {
          "id": "atlas-report",
          "label": "Atlas技术报告与机制页（窗外补核）",
          "url": "https://worldlabs.ai/blog/atlas-paper",
          "reading": "2026-12-09实读自回归扩散、RICE、scale anchors和Atlas-3D机制及评测；论文2612.12474v1原始12/8 04:55:21Z，非本窗新增；代码权重计划2027早期，不称已开源。"
        }
      ]
    }
  }
};
