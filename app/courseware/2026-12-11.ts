import type { AuthoredDay } from './types';

export const day102: AuthoredDay = {
  "reviewedAt": "2026-12-06",
  "revision": "逐课编写 1.0",
  "deliverable": "Evo-RL工件依赖图、固定源码调用链、身份连接夹具与200→160分钟预算算表；35+40+25=100分钟。",
  "question": {
    "title": "标签推理和重训都正常结束，为什么仍可能训练了错误轮次？",
    "summary": "把数据身份、原地列写回、ACP消费与独立评测连起来。",
    "keywords": [
      "摘要",
      "覆盖",
      "原地",
      "hook"
    ],
    "reference": "程序结束不证明依赖正确。检查D/V/reward摘要及标签列版本，按index对齐并核全帧覆盖；原地写回的新整数默认0不能全算已标负例。策略hook必须在processor前消费本轮indicator。最后固定留出与人工恢复协议评测，训练loss下降和生成checkpoint都不等于真机晋级。"
  },
  "lessons": {
    "foundation": {
      "title": "Evo-RL工程流程：把轮次保存成依赖图",
      "minutes": 35,
      "prerequisites": "完成12月8—10日经验、价值与优势课，能阅读Python字典、索引和训练循环。",
      "connection": "承接12月10日标签规则，今天审数据工件与CLI消费，12月12日再研究失败回收和再平衡。",
      "intro": "Evo-RL工程流程：把轮次保存成依赖图",
      "outcomes": [
        "画清本课输入输出与依赖",
        "运行合成正负例并解释失败边界"
      ],
      "sections": [
        {
          "heading": "一次迭代不是一个长命令",
          "body": "12月8日分清经验来源，9日构造价值目标，10日计算优势；今天把三者连成有身份的工件图。工件指可独立保存、校验和重跑的数据或模型，例如原始轮次D0、价值checkpoint V0、标签表L0与候选策略P1。依赖是有向的：L0需要D0和V0，P1需要D0、L0和初始化策略P0。仅保存一个输出目录名，无法证明目录后来没有被覆盖。\n\n论文算法1区分人工纠正微调与优势引导精炼，开放README还展示ACP标签训练。两者都涉及经验回收，却不应把开放命令当作论文所有筛选、采样和预算的逐项复现。本课交付依赖清单和离线检查器，不训练完整VLA；明天再研究哪些失败值得回收，后天才讨论版本晋级。",
          "sourceIds": [
            "paper",
            "readme"
          ]
        },
        {
          "heading": "先冻结采集事实，再增加派生解释",
          "body": "D0至少应保存episode身份、帧身份、时间戳、任务、相机配置、动作单位与执行来源。policy_action记录模型提案，实际action记录执行动作；人工接管后两者可能不同。把提案作为专家动作训练，会把原本被人纠正的错误再次写入策略。episode_success也不能从是否存在接管推断，成功结局与控制来源是两个轴。\n\n原始D0只表达发生过什么，L0表达某个价值版本如何解释这些事实。建议在副本中增加带版本后缀的value、advantage、indicator列，并记录奖励尺度、n_step和分位规则。副本方案是教学工程建议，上游_write_columns_in_place确实会直接改Parquet与metadata，不能因输出日志另有output_dir就以为原数据不受影响。",
          "sourceIds": [
            "readme",
            "infer"
          ]
        },
        {
          "heading": "依赖一致性可以写成布尔门",
          "body": "设清单M_L记载标签依赖的数据摘要和价值摘要；当前输入工件有实际摘要h(D)和h(V)。只有两个依赖都相等、帧覆盖完整且任务标注协议一致，标签才可进入下一步训练。摘要是字节身份，不是质量分；错误数据也能拥有稳定摘要，所以还必须做图像、动作和结局的语义检查。\n\n例如D0摘要记为d0，V0为v0。若把同样100帧重新裁剪、改变帧排序或奖励配置，得到D1或V1，即使列名和shape仍相同，旧L0也应失效。教学代码以字符串表示摘要方便手算；实际工程应对文件清单、内容和配置计算可信摘要，并保存环境锁定信息，不依靠可被移动的main引用。",
          "sourceIds": [
            "infer"
          ],
          "formulas": [
            {
              "latex": "g=\\mathbf{1}[M_L.D=h(D)]\\,\\mathbf{1}[M_L.V=h(V)]\\,\\mathbf{1}[N_{\\rm seen}=N_D]",
              "explanation": "g为是否满足依赖门的0/1变量；N以帧计，两个摘要比较与覆盖完整三条件缺一不可，不是统计成功率。"
            }
          ]
        },
        {
          "heading": "数据循环与控制循环有不同的时钟",
          "body": "离线value训练按优化step更新参数，实时rollout按观测与动作时钟推进。训练结束不意味着机器人已经换新策略，更不意味着安全验收完成。若上层Agent负责子任务选择与失败恢复，它只能在有版本的接口调用VLA或世界模型；VLA生成chunk，控制器限幅执行，新的图像和本体状态回流，再由独立结局检查确认完成。\n\n本课的依赖门只负责阻止错误工件进入训练，不能检测所有危险动作。离线检查缺帧、错标签和过期模型后，仍需独立回放、仿真和真机阶段分别确认尾延迟、观测年龄、接管时间和恢复成功。今天不连接设备，预算35分钟留给四个工件的手绘关系与两个故意失败例，避免把研究recipe误认成自动可靠系统。",
          "sourceIds": [
            "readme",
            "paper"
          ]
        }
      ],
      "points": [
        "工件",
        "摘要",
        "覆盖",
        "原始事实"
      ],
      "codeTitle": "evo_pipeline_35.py",
      "code": "def lineage_gate(data, value, labels):\n    required = {\"data\", \"value\", \"seen\", \"reward\"}\n    if not required <= labels.keys():\n        raise ValueError(\"incomplete label manifest\")\n    if type(data[\"frames\"]) is not int or data[\"frames\"] <= 0:\n        raise ValueError(\"empty data\")\n    if (labels[\"data\"], labels[\"value\"], labels[\"reward\"]) != (data[\"digest\"], value[\"digest\"], value[\"reward\"]):\n        raise ValueError(\"stale dependency\")\n    if type(labels[\"seen\"]) is not int or labels[\"seen\"] != data[\"frames\"]:\n        raise ValueError(\"incomplete coverage\")\n    return True\nD = {\"digest\":\"d0\", \"frames\":100}\nV = {\"digest\":\"v0\", \"reward\":\"r0\"}\nL = {\"data\":\"d0\", \"value\":\"v0\", \"reward\":\"r0\", \"seen\":100}\nassert lineage_gate(D,V,L)\nfor patch in [{\"data\":\"d1\"},{\"value\":\"v1\"},{\"reward\":\"r1\"},{\"seen\":99}]:\n    try: lineage_gate(D,V,L | patch)\n    except ValueError: pass\n    else: raise AssertionError(\"stale artifact accepted\")\nassert L[\"seen\"] == 100\nprint(\"identity and coverage gates verified; not a robot safety certificate\")\n",
      "codeNotes": [
        "lineage_gate先验manifest必需字段、非空帧数，再比较数据/价值/奖励身份和覆盖数。摘要用字符串占位，不是密码学实现。",
        "四个patch分别使依赖或覆盖失配；测试只处理内存清单，没有训练、上传、设备调用或自动晋级。"
      ],
      "exercise": {
        "prompt": "D0变为D1但仍100帧，为什么L0不能沿用？",
        "steps": [
          "先列工件身份、覆盖率及数值假设。",
          "运行正负测试后写出结论与不适用范围。"
        ],
        "solution": "帧数相同不代表图像、顺序、动作或配置相同。L0依赖D0摘要，换D1必须重新验证数据与标签；同时检查V/reward摘要和覆盖，不能只改manifest字符串掩盖旧标签。"
      },
      "quiz": {
        "question": "Evo-RL的output_dir为何不是不可变数据版本？",
        "hint": "围绕本课的数据消费与证据链回答。",
        "reference": "目录路径只定位输出；value推理会写回原数据，目录内容还可能被后续轮覆盖。用D/V/reward摘要与标注覆盖记录依赖，保持原始采集事实，再在副本加派生列；这仍不能代替语义与闭环评测。",
        "keywords": [
          "工件",
          "摘要",
          "覆盖",
          "原始事实"
        ]
      },
      "sources": [
        {
          "id": "readme",
          "label": "Evo-RL固定README与CLI入口",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/README.md",
          "reading": "2026-12-06实读§3—7，采集、value train/infer、policy train及下一轮；pyproject.toml 200—217行核命令映射。示例硬件命令仅阅读，未执行。"
        },
        {
          "id": "infer",
          "label": "标签推理与原地列写回",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/scripts/lerobot_value_infer.py",
          "reading": "2026-12-06实读run_value_inference_pipeline 454—731行及_write_columns_in_place 334—398行：奖励配置、seen检查、按index写回及metadata；未运行分布式或Parquet写回。"
        },
        {
          "id": "train",
          "label": "训练循环与ACP原始batch hook",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/scripts/lerobot_train.py",
          "reading": "2026-12-06实读train的174、218—255、425—478行；另读lerobot_value_train.py的update_policy、129—140、228—278及acp_hook.py全文。"
        },
        {
          "id": "paper",
          "label": "Evo-RL原论文v1",
          "url": "https://arxiv.org/html/2610.13345v1",
          "reading": "2026-12-06实读§III算法1与III-B/C、§V-A/B：论文分段筛选流程、人工恢复和分阶段尝试指标；与固定开放ACP实现分别讲解，不宣称完全一致。"
        },
        {
          "id": "stanford",
          "label": "StanfordVL BEHAVIOR评测",
          "url": "https://behavior.stanford.edu/challenge/evaluation.html",
          "reading": "课程关联既有任务谓词/实例与评测协议，归StanfordVL，不以仿真通过替代本课SO-101真机结果。"
        },
        {
          "id": "world",
          "label": "World Labs R2S2R",
          "url": "https://worldlabs.ai/blog/real-to-sim-to-real",
          "reading": "空间重建及变体环境与机器人经验数据职责分开；World Labs独立归属，本课不推断物理等价。"
        },
        {
          "id": "meta",
          "label": "Meta V-JEPA官方",
          "url": "https://ai.meta.com/research/vjepa/",
          "reading": "2026-12-06复查视频表征、动作条件预测与机器人规划；Meta/FAIR历史技术谱系，不归AMI当前发布。"
        },
        {
          "id": "ami",
          "label": "AMI Labs官方方向",
          "url": "https://amilabs.xyz/",
          "reading": "2026-12-06复核表征预测、动作条件与可靠性方向，未将研究愿景当作本课可用checkpoint。"
        },
        {
          "id": "rlinf",
          "label": "Isaac Lab RLinf恢复修复固定提交",
          "url": "https://github.com/isaac-sim/IsaacLab/commit/06b68ac325b7f6b5f917a37963b0e292726f3ec0",
          "reading": "2026-12-06实读全部5文件patch；resolve_rlinf_checkpoint与train_rlinf.run新增DCP optimizer group检查及文档。未运行RLinf/FSDP/GPU上游训练。"
        }
      ]
    },
    "code": {
      "title": "从rollout到retrain CLI：检查写回与消费",
      "minutes": 40,
      "prerequisites": "完成12月8—10日经验、价值与优势课，能阅读Python字典、索引和训练循环。",
      "connection": "承接12月10日标签规则，今天审数据工件与CLI消费，12月12日再研究失败回收和再平衡。",
      "intro": "从rollout到retrain CLI：检查写回与消费",
      "outcomes": [
        "画清本课输入输出与依赖",
        "运行合成正负例并解释失败边界"
      ],
      "sections": [
        {
          "heading": "从console script追到真正消费数据的位置",
          "body": "先在固定pyproject.toml中把lerobot-value-train、lerobot-value-infer、lerobot-train映射到scripts下的main，再沿parser.wrap进入配置函数。value_train通过make_dataset读取数据，build_training_raw_batch_hook可构造监督目标，随后preprocessor变换为模型输入；训练循环调用update_policy完成forward、backward、梯度裁剪和optimizer.step。\n\n策略train也先读取raw batch，但acp_raw_batch_hook在preprocessor之前修改task文本。若先tokenize再改原字符串，模型就看不到新增条件；若indicator_field指向上一轮列，训练仍可能正常下降却学到错误条件。阅读调用顺序比背诵命令名称更有用，应在日志保存原始任务与条件化后的首条prompt并核对，日志本身不得包含客户敏感数据。",
          "sourceIds": [
            "train",
            "readme"
          ]
        },
        {
          "heading": "推理结果通过帧身份还原，而非依赖batch顺序",
          "body": "run_value_inference_pipeline从raw_batch取index，与predict_value的结果一起gather；主进程写入prediction_lookup，并用prediction_seen检查被选择的absolute_indices是否全部出现。推理前还检查reward配置与checkpoint一致，非legacy模式拒绝缺失的训练reward_scales。这使推理不会偷偷用当前数据重拟尺度，破坏跨轮价值含义。\n\n典型batch的图像前处理张量含B轴，predict_value标量结果被reshape到一维后与index配对；B是推理样本数，不是episode长度。完整结果是N帧一维列，写入metadata的单帧shape则为(1,)。教学例只处理CPU标量value，用乱序索引[30,10,20]证明应按身份连接，未实现gather、视频解码或模型processor。",
          "sourceIds": [
            "infer"
          ]
        },
        {
          "heading": "读懂原地写回和缺失默认值",
          "body": "_write_columns_in_place遍历chunk文件，用Parquet中的index定位选中行；已存在列保留未选中值，新浮点列默认NaN，新int64列默认0，然后覆盖选中子集并写回文件，最后更新feature metadata。因而新indicator列中的0可能只是没有被本次标注，不能自动当成已审负例。若只推理部分episode却用全数据训练，这种默认值尤其需要覆盖掩码。\n\n下面原创attach_values先验证存储帧ID和预测ID都是非负唯一整数，且集合完全一致，再建立字典，按原始顺序返回新行。这样错误发生前不会修改输入。它是严格全覆盖的单机教学替代，故意比上游部分写回更保守，不模拟Parquet事务；真正多文件写回仍需临时副本、完成标记和失败恢复，不能把这个内存例子当成原子落盘保证。",
          "sourceIds": [
            "infer"
          ]
        },
        {
          "heading": "逐段运行正例与故意失败例",
          "body": "第一段检查rows的index，防止重复身份把两帧折叠；第二段检查预测tuple长度、标量有限性和ID，拒绝NaN、重复以及字符串索引；第三段要求完整集合相等，防止缺帧和额外帧，最后才copy行并加value。乱序预测输出依然保持rows的10、20、30顺序，数值分别为-.3、-.2、-.1。\n\n负例依次删除一条、重复同一条、放入额外ID和NaN，另验原rows未被添加value。真实流水线还要将manifest数据摘要、reward尺度、模型摘要和indicator列关联后交给ACP hook；后者要求一维整数0/1张量而非浮点或bool。今天40分钟只执行合成例，完整上游训练和数据上传都没有发生。",
          "sourceIds": [
            "infer",
            "train"
          ]
        }
      ],
      "points": [
        "index",
        "写回",
        "缺失",
        "processor"
      ],
      "codeTitle": "evo_pipeline_40.py",
      "code": "import math\n\ndef attach_values(rows, predictions):\n    ids = [row[\"index\"] for row in rows]\n    if not ids or any(type(i) is not int or i < 0 for i in ids) or len(set(ids)) != len(ids):\n        raise ValueError(\"storage identity\")\n    lookup = {}\n    for pair in predictions:\n        if len(pair) != 2:\n            raise ValueError(\"prediction shape\")\n        i, value = pair\n        if type(i) is not int or i < 0 or i in lookup:\n            raise ValueError(\"prediction identity\")\n        if type(value) not in (int, float) or not math.isfinite(value):\n            raise ValueError(\"nonfinite scalar\")\n        lookup[i] = float(value)\n    if set(lookup) != set(ids):\n        raise ValueError(\"coverage mismatch\")\n    return [dict(row, value=lookup[row[\"index\"]]) for row in rows]\n\nrows = [{\"index\":10}, {\"index\":20}, {\"index\":30}]\npred = [(30,-.1),(10,-.3),(20,-.2)]\nassert [r[\"value\"] for r in attach_values(rows,pred)] == [-.3,-.2,-.1]\nfor bad in [pred[:-1], pred+[pred[0]], pred+[(40,0)], [(30,float(\"nan\")),(10,-.3),(20,-.2)], [(\"30\",-.1),(10,-.3),(20,-.2)], [(30,0,1)]]:\n    try: attach_values(rows,bad)\n    except ValueError: pass\n    else: raise AssertionError(\"invalid annotation accepted\")\ntry: attach_values([{\"index\":10},{\"index\":10}],[(10,0)])\nexcept ValueError: pass\nelse: raise AssertionError(\"duplicate storage index\")\nassert all(\"value\" not in r for r in rows)\nprint(\"unordered predictions joined by index without mutating source\")\n",
      "codeNotes": [
        "attach_values前两段验证存储与预测身份和有限标量，再检查集合全覆盖；最后copy生成新行，绝不按返回位置直接zip。",
        "乱序正例恢复原始顺序；缺帧、重复、额外ID、NaN、错类型和shape负例均被拒绝。是CPU内存教学连接器，未模拟分布式、文件事务或上游模型。"
      ],
      "exercise": {
        "prompt": "预测顺序30、10、20，存储顺序10、20、30，直接zip会把谁的value给谁？",
        "steps": [
          "先列工件身份、覆盖率及数值假设。",
          "运行正负测试后写出结论与不适用范围。"
        ],
        "solution": "直接zip会把30的-.1给10、10的-.3给20、20的-.2给30；应按index建立映射后以存储顺序取值。缺帧时拒绝全覆盖任务，另保留覆盖掩码，不能用0伪装已标注。"
      },
      "quiz": {
        "question": "新indicator列的0为什么不一定是已验证负例？",
        "hint": "围绕本课的数据消费与证据链回答。",
        "reference": "上游新int64列以0初始化，未选中的帧也可能保持0；有列不等于本轮全覆盖。核absolute_indices和prediction_seen及数据版本，训练hook再核一维整数0/1并在preprocessor之前修改task，避免静默消费旧标签。",
        "keywords": [
          "index",
          "写回",
          "缺失",
          "processor"
        ]
      },
      "sources": [
        {
          "id": "readme",
          "label": "Evo-RL固定README与CLI入口",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/README.md",
          "reading": "2026-12-06实读§3—7，采集、value train/infer、policy train及下一轮；pyproject.toml 200—217行核命令映射。示例硬件命令仅阅读，未执行。"
        },
        {
          "id": "infer",
          "label": "标签推理与原地列写回",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/scripts/lerobot_value_infer.py",
          "reading": "2026-12-06实读run_value_inference_pipeline 454—731行及_write_columns_in_place 334—398行：奖励配置、seen检查、按index写回及metadata；未运行分布式或Parquet写回。"
        },
        {
          "id": "train",
          "label": "训练循环与ACP原始batch hook",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/scripts/lerobot_train.py",
          "reading": "2026-12-06实读train的174、218—255、425—478行；另读lerobot_value_train.py的update_policy、129—140、228—278及acp_hook.py全文。"
        },
        {
          "id": "paper",
          "label": "Evo-RL原论文v1",
          "url": "https://arxiv.org/html/2610.13345v1",
          "reading": "2026-12-06实读§III算法1与III-B/C、§V-A/B：论文分段筛选流程、人工恢复和分阶段尝试指标；与固定开放ACP实现分别讲解，不宣称完全一致。"
        },
        {
          "id": "stanford",
          "label": "StanfordVL BEHAVIOR评测",
          "url": "https://behavior.stanford.edu/challenge/evaluation.html",
          "reading": "课程关联既有任务谓词/实例与评测协议，归StanfordVL，不以仿真通过替代本课SO-101真机结果。"
        },
        {
          "id": "world",
          "label": "World Labs R2S2R",
          "url": "https://worldlabs.ai/blog/real-to-sim-to-real",
          "reading": "空间重建及变体环境与机器人经验数据职责分开；World Labs独立归属，本课不推断物理等价。"
        },
        {
          "id": "meta",
          "label": "Meta V-JEPA官方",
          "url": "https://ai.meta.com/research/vjepa/",
          "reading": "2026-12-06复查视频表征、动作条件预测与机器人规划；Meta/FAIR历史技术谱系，不归AMI当前发布。"
        },
        {
          "id": "ami",
          "label": "AMI Labs官方方向",
          "url": "https://amilabs.xyz/",
          "reading": "2026-12-06复核表征预测、动作条件与可靠性方向，未将研究愿景当作本课可用checkpoint。"
        },
        {
          "id": "rlinf",
          "label": "Isaac Lab RLinf恢复修复固定提交",
          "url": "https://github.com/isaac-sim/IsaacLab/commit/06b68ac325b7f6b5f917a37963b0e292726f3ec0",
          "reading": "2026-12-06实读全部5文件patch；resolve_rlinf_checkpoint与train_rlinf.run新增DCP optimizer group检查及文档。未运行RLinf/FSDP/GPU上游训练。"
        }
      ]
    },
    "insight": {
      "title": "研究recipe的复现成本：整轮时间与证据",
      "minutes": 25,
      "prerequisites": "完成12月8—10日经验、价值与优势课，能阅读Python字典、索引和训练循环。",
      "connection": "承接12月10日标签规则，今天审数据工件与CLI消费，12月12日再研究失败回收和再平衡。",
      "intro": "研究recipe的复现成本：整轮时间与证据",
      "outcomes": [
        "画清本课输入输出与依赖",
        "运行合成正负例并解释失败边界"
      ],
      "sections": [
        {
          "heading": "论文配方与开放项目应分别验收",
          "body": "Evo-RL论文算法先用人工纠正精炼策略，再用价值选择经验；固定README展现了带ACP task标签的训练接口。论文报告不能直接证明你以任意POLICY_TYPE、任意标签列运行就能获得相同提升。模型是否消费语言、数据是否包含标签、是否支持相同动作空间，都属于配方适配条件；日志能启动只证明程序进入循环。\n\n对个人4090项目，先用少量公开或合成数据核对三步：原batch经hook后的任务文本、processed batch的轴与动作单位、标签列覆盖率。大规模重训的收益是学到新支持集，代价是环境和数据错误也被放大；小规模接口验证几乎不改善策略能力，却能以较低成本发现错列和错顺序。两种工作的产出要分开写。\n\n今日选读Isaac Lab的RLinf恢复修复：在FSDP、actor_critic、value head与非零critic warmup等条件同时满足时，先检查保存的DCP optimizer组恰为0和1，再跳过重复warmup；未保存warmup进度的checkpoint被拒绝。它提醒我们恢复权重与恢复优化器布局是两件事。此为其他项目的工程旁证，不能声称Evo-RL已有同样修复，也未运行上游验证。",
          "sourceIds": [
            "paper",
            "train",
            "rlinf"
          ]
        },
        {
          "heading": "只优化训练速度会忽视整轮等待",
          "body": "将一轮墙钟时间拆成采集与人工标注、value训练、标签推理、policy重训及评测五项。教学假设依次为60、30、10、80、20分钟，总计200分钟；把policy重训加速一倍，整轮变为160分钟，总加速仅1.25倍。五项按顺序无重叠是本算例前提，若流水并行或排队等待则要重新画时间线。\n\n你已有RAW和多传感器经验，可优先把帧同步、曝光标记与processor版本写入D的manifest，再测相同任务下标签连接错误率。降低错配能减少整轮返工，却不能由本算例推导RAW提升多少成功率；租云卡前先记录每阶段时间和失败重跑次数，比根据论文多卡时长线性外推个人显卡更可靠。",
          "sourceIds": [
            "readme"
          ],
          "formulas": [
            {
              "latex": "T=C+V+L+P+E,\\qquad S=\\frac{T}{C+V+L+P/2+E}=\\frac{200}{160}=1.25",
              "explanation": "C/V/L/P/E依次表示采集、价值、标签、策略、评测的分钟数；S为无量纲整轮加速比，假设仅策略阶段耗时减半。"
            }
          ]
        },
        {
          "heading": "双团队主线提供不同工件，不能共享一个成功声明",
          "body": "StanfordVL的BEHAVIOR/OmniGibson给出任务、交互状态与评测实例，World Labs的Marble、R2S2R、Atlas侧重生成或重建空间及变体。接入本流水线时应把场景摘要、引擎、相机和谓词裁判作为数据依赖；World Labs场景不能仅凭视觉相似就继承Stanford基准成绩，更不能继承你在SO-101上的结局标签。\n\nMeta/FAIR的I-JEPA、V-JEPA 2/2.1是表征学习谱系，动作条件V-JEPA 2-AC/JEPA-WM可预测latent未来并给规划代价；本课value估计的是经验回报，两者输出语义不同。AMI是当前表征预测与动作条件方向，官网愿景不等于已可下载模型。若试用latent规划，必须另存encoder/predictor和动作定义摘要，旧V摘要不能替代。",
          "sourceIds": [
            "stanford",
            "world",
            "meta",
            "ami"
          ]
        },
        {
          "heading": "让Agent调用有边界的阶段，再看闭环结果",
          "body": "上层Agent可根据采集报告判断缺哪种失败、调用离线value推理工具或请求人审，但训练工具返回路径不是晋级授权。执行动作的仍是VLA与控制器；观察回流后Agent才能决定重规划、恢复或人工接管。纯文件编排只算离线Agent工作流，具身闭环还要有可交互仿真或真机轨迹、独立成功判定、端到端延迟与接管记录。\n\n下一步用固定留出episode比较旧新策略，禁止把训练阶段成功率和人工恢复后的完成混成无人成功。论文SO-101实验中有阶段失败后的人工状态恢复，分阶段ASR与任务吞吐不能直接当整条任务无人完成率。今天25分钟的结论只限工件一致性和预算决策；12月12日按失败机制选回收数据时继续使用这些身份，避免一次热点替换已定课程。",
          "sourceIds": [
            "paper",
            "readme"
          ]
        }
      ],
      "points": [
        "瓶颈",
        "分钟",
        "动作接口",
        "恢复"
      ],
      "codeTitle": "evo_pipeline_25.py",
      "code": "def cycle_minutes(parts, policy_speedup=1):\n    import math\n    if len(parts)!=5 or any(type(x) not in (int,float) or not math.isfinite(x) or x<0 for x in parts):\n        raise ValueError(\"five finite nonnegative stage times\")\n    if type(policy_speedup) not in (int,float) or not math.isfinite(policy_speedup) or policy_speedup<=0:\n        raise ValueError(\"positive finite speedup\")\n    c,v,l,p,e=parts\n    return c+v+l+p/policy_speedup+e\nparts=[60,30,10,80,20]\nassert cycle_minutes(parts)==200\nassert cycle_minutes(parts,2)==160\nassert cycle_minutes(parts)/cycle_minutes(parts,2)==1.25\nfor args in [([60,30],1),([60,30,10,-1,20],1),(parts,0),(parts,float(\"inf\"))]:\n    try: cycle_minutes(*args)\n    except ValueError: pass\n    else: raise AssertionError(\"invalid budget\")\nprint(\"2x policy training yields 1.25x sequential cycle speedup\")\n",
      "codeNotes": [
        "cycle_minutes明确五阶段串行、分钟单位，只替换policy阶段耗时；不将论文多GPU时长线性外推个人4090。",
        "正例200到160与1.25倍手算一致，拒绝错长度、负时间、零和无限加速。结果不代表真实吞吐或模型提升。"
      ],
      "exercise": {
        "prompt": "若policy训练80分钟减为40分钟，为什么200分钟整轮没有加速两倍？",
        "steps": [
          "先列工件身份、覆盖率及数值假设。",
          "运行正负测试后写出结论与不适用范围。"
        ],
        "solution": "其余阶段共120分钟不变，总计160分钟；200/160=1.25。只有policy阶段两倍加速，且串行假设成立时如此。真实排队、并行采集与人工恢复可能改变瓶颈，需按阶段测量。"
      },
      "quiz": {
        "question": "BEHAVIOR场景、World Labs空间和JEPA latent能否共用一个晋级分数？",
        "hint": "围绕本课的数据消费与证据链回答。",
        "reference": "不能直接共用：任务谓词、生成空间和latent预测分别对应不同工件与裁判。记录各自版本与动作接口，再在相同独立任务、人工恢复和延迟协议下测闭环；AMI愿景不能替代已发布checkpoint，训练速度也不是成功率。",
        "keywords": [
          "瓶颈",
          "分钟",
          "动作接口",
          "恢复"
        ]
      },
      "sources": [
        {
          "id": "readme",
          "label": "Evo-RL固定README与CLI入口",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/README.md",
          "reading": "2026-12-06实读§3—7，采集、value train/infer、policy train及下一轮；pyproject.toml 200—217行核命令映射。示例硬件命令仅阅读，未执行。"
        },
        {
          "id": "infer",
          "label": "标签推理与原地列写回",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/scripts/lerobot_value_infer.py",
          "reading": "2026-12-06实读run_value_inference_pipeline 454—731行及_write_columns_in_place 334—398行：奖励配置、seen检查、按index写回及metadata；未运行分布式或Parquet写回。"
        },
        {
          "id": "train",
          "label": "训练循环与ACP原始batch hook",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/scripts/lerobot_train.py",
          "reading": "2026-12-06实读train的174、218—255、425—478行；另读lerobot_value_train.py的update_policy、129—140、228—278及acp_hook.py全文。"
        },
        {
          "id": "paper",
          "label": "Evo-RL原论文v1",
          "url": "https://arxiv.org/html/2610.13345v1",
          "reading": "2026-12-06实读§III算法1与III-B/C、§V-A/B：论文分段筛选流程、人工恢复和分阶段尝试指标；与固定开放ACP实现分别讲解，不宣称完全一致。"
        },
        {
          "id": "stanford",
          "label": "StanfordVL BEHAVIOR评测",
          "url": "https://behavior.stanford.edu/challenge/evaluation.html",
          "reading": "课程关联既有任务谓词/实例与评测协议，归StanfordVL，不以仿真通过替代本课SO-101真机结果。"
        },
        {
          "id": "world",
          "label": "World Labs R2S2R",
          "url": "https://worldlabs.ai/blog/real-to-sim-to-real",
          "reading": "空间重建及变体环境与机器人经验数据职责分开；World Labs独立归属，本课不推断物理等价。"
        },
        {
          "id": "meta",
          "label": "Meta V-JEPA官方",
          "url": "https://ai.meta.com/research/vjepa/",
          "reading": "2026-12-06复查视频表征、动作条件预测与机器人规划；Meta/FAIR历史技术谱系，不归AMI当前发布。"
        },
        {
          "id": "ami",
          "label": "AMI Labs官方方向",
          "url": "https://amilabs.xyz/",
          "reading": "2026-12-06复核表征预测、动作条件与可靠性方向，未将研究愿景当作本课可用checkpoint。"
        },
        {
          "id": "rlinf",
          "label": "Isaac Lab RLinf恢复修复固定提交",
          "url": "https://github.com/isaac-sim/IsaacLab/commit/06b68ac325b7f6b5f917a37963b0e292726f3ec0",
          "reading": "2026-12-06实读全部5文件patch；resolve_rlinf_checkpoint与train_rlinf.run新增DCP optimizer group检查及文档。未运行RLinf/FSDP/GPU上游训练。"
        }
      ]
    }
  }
};
