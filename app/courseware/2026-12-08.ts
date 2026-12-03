import type { AuthoredDay } from './types';

export const day99: AuthoredDay = {
  "reviewedAt": "2026-12-03",
  "revision": "逐课编写 1.0",
  "deliverable": "三类经验归因表、离线动作来源校验器、按episode分组的数据审计；35+40+25=100分钟。",
  "question": {
    "title": "救回一条失败轨迹后，哪些动作能进入下一版VLA，哪些证据还不能称为自主成功？",
    "summary": "区分采集模式、逐帧执行者、结果和采样分母。",
    "keywords": [
      "执行",
      "介入",
      "episode",
      "泄漏",
      "失败"
    ],
    "reference": "保留策略建议与实际执行动作、逐帧介入掩码、策略版本和独立结局。介入帧以人工实际动作作监督，不以被否决的策略动作冒充；失败和成功都可用于价值学习，但异常终止须单列。按episode及场景分组切分，帧级随机切分会泄漏。人救回后的成功是混合执行结果，不是纯自主成功；先核质量再指定采样权重。"
  },
  "lessons": {
    "foundation": {
      "title": "RECAP的数据组成：来源、执行权与结果分别记录",
      "minutes": 35,
      "prerequisites": "12月1—7日HIL-SERL的演示/在线replay、介入信号与安全评审；了解观测动作配对。",
      "connection": "今天先保证RECAP数据来源可信，12月9日再把轨迹结局转为时间步价值，12月10日讨论advantage条件。",
      "intro": "从真实执行过程理解异构经验，而非把数据文件简单拼接。",
      "outcomes": [
        "RECAP的数据组成：来源、执行权与结果分别记录",
        "产出带正负例与独立结局的可复查数据记录"
      ],
      "sections": [
        {
          "heading": "三类经验提供不同监督",
          "body": "昨天完成安全准入，今天只讨论已获许可的离线数据。演示是人提供任务执行范例，自主rollout是当前策略尝试任务，intervention是尝试过程中人接管并纠偏的局部区间。一次rollout可以同时包含策略帧和人工帧，因此三者不能只靠文件夹名称互斥分类。\n\nRECAP原论文把演示、自主尝试和纠正合进迭代数据集，随后学价值并训练改进条件策略。演示提供可行行为，自主失败揭示策略实际访问的坏状态，纠正提供这些状态附近的恢复动作；删掉所有失败会使后续价值学习失去辨别坏结局的重要证据。\n\n完整迭代的次序是收集、追加数据、重学价值、再提取策略；不是每次采一条轨迹就立即在线更新电机。原论文还区分多任务预训练与目标任务微调，今天只抽取三类经验的归因机制，不把个人的小样本统计当作复现了完整预训练系统。",
          "sourceIds": [
            "pi"
          ]
        },
        {
          "heading": "执行动作决定下一帧来自哪里",
          "body": "对时刻t保存观测o、策略提议动作p、实际执行动作a和介入标志m。这里假设每个教学时间步只有一个明确执行者：m为零时a等于p，为一时a取人的动作。若底层又做限幅，则还应保存控制器接受与反馈，不能仅由上层许可推断物理执行。\n\n例如策略建议向右0.6，人工接管后执行向左-0.2，下一帧夹爪回到物体上方。用0.6配这个下一帧，会把人工恢复归因给错误方向。来源标签也不是质量标签：人工可能失误；论文对纠正设正改进条件依赖专家纠正有效的假设，不是任何接管都自动最优。",
          "sourceIds": [
            "pi"
          ],
          "formulas": [
            {
              "latex": "a_t=(1-m_t)p_t+m_t h_t,\\quad m_t\\in\\{0,1\\}",
              "explanation": "p/h/a均为同一动作空间，m是执行者掩码。例m=1、p=.6、h=-.2时a=-.2；这是单步选择教学模型，不表示真实仲裁器必做线性混合。"
            }
          ]
        },
        {
          "heading": "采样比例改变了学习问题",
          "body": "设演示、自主帧、纠正帧各有600、300、100条。均匀按帧采样时三者概率为.6、.3、.1；若先等概率选来源再在来源内选帧，纠正概率变为三分之一。后者使每条纠正帧的平均曝光增加约3.33倍，不能再说只是追加了少量数据。\n\n若不声明是按帧、按episode还是按来源采样，长失败轨迹可能比短成功演示更支配训练。今天不规定论文官方比例，也不把来源重采样等同RECAP的advantage条件化；后者还要估价值并提供改进条件，留到后两天推导。",
          "sourceIds": [
            "pi"
          ]
        },
        {
          "heading": "结果与异常终止形成另一个轴",
          "body": "成功是整条轨迹的终局判断，动作执行权是逐帧事实，两者不能互相替代。人工救回后的episode可标成功，同时保留介入区间；报告纯自主成功时应独立筛无介入尝试并声明协议。通信断开、安全中断和自然任务失败也不能随意合并为同一奖励标签。\n\n今天交付一个十步虚构episode的归因表，不采集客户图像也不运行机械臂。将reset动作与任务动作分开，记录策略与标注版本，保留原始失败；明天才能讨论从终局回填回报时，缺失的尾段、截断和不同任务时长如何影响价值目标。",
          "sourceIds": [
            "pi"
          ]
        }
      ],
      "points": [
        "演示",
        "执行",
        "介入",
        "采样"
      ],
      "codeTitle": "foundation_recap_provenance.py",
      "code": "def shares(counts, balanced=False):\n    if not counts or any(type(n)!=int or n<=0 for n in counts):\n        raise ValueError('positive stratum counts required')\n    return [1/len(counts)]*len(counts) if balanced else [n/sum(counts) for n in counts]\na=shares([600,300,100]);b=shares([600,300,100],True)\nassert a==[.6,.3,.1]\nassert abs(b[2]/a[2]-10/3)<1e-12\nfor bad in [[],[1,0],[1,-1]]:\n    try: shares(bad)\n    except ValueError: pass\n    else: raise AssertionError('invalid strata accepted')\nprint('frame sampling',a,'source sampling',b)\n",
      "codeNotes": [
        "counts是互斥帧执行来源的教学统计，不是三个可能重叠的episode文件夹。",
        "检查零样本来源并拒绝；实际允许空来源时应另定采样策略，不能除以零。"
      ],
      "exercise": {
        "prompt": "600/300/100帧改为按来源等概率采样，纠正帧曝光如何变化？",
        "steps": [
          "先手算样本分母和标签归属，再核对运行输出。",
          "说明教学夹具省略的上游训练与执行环节。"
        ],
        "solution": "从100/1000=.1变1/3，单条纠正帧曝光约增3.33倍。该变化是采样分布变化，不证明advantage改善或真机成功率提升。"
      },
      "quiz": {
        "question": "为什么一条最终成功的rollout仍不能全部标为策略自主动作？",
        "hint": "从今天的具体记录、采样比例或源码副作用出发。",
        "reference": "终局成功不说明每个动作由谁执行。逐帧介入标志、实际执行动作和策略提议必须保留；人工救回的结果属于混合执行。失败可用于价值学习，异常终止需另标，来源重采样也须明确按帧还是按episode。",
        "keywords": [
          "演示",
          "执行",
          "介入",
          "采样"
        ]
      },
      "sources": [
        {
          "id": "pi",
          "label": "Physical Intelligence RECAP原论文",
          "url": "https://www.pi.website/download/pistar06.pdf",
          "reading": "2026-12-03实读§IV数据循环/advantage conditioning、§V数据采集与§VII限制；博客原始发布2025-11-17，非今日新增。"
        },
        {
          "id": "evo",
          "label": "Evo-RL固定数据集实现",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/datasets/lerobot_dataset.py",
          "reading": "固定b1009248；create_episode_buffer/add_frame/save_episode/__getitem__/finalize。main页面行号不同，按函数名定位；不把此开源recipe冒称PI生产实现。"
        }
      ]
    },
    "code": {
      "title": "精读Evo-RL数据集：把逐帧归因保存到可读取字段",
      "minutes": 40,
      "prerequisites": "12月1—7日HIL-SERL的演示/在线replay、介入信号与安全评审；了解观测动作配对。",
      "connection": "今天先保证RECAP数据来源可信，12月9日再把轨迹结局转为时间步价值，12月10日讨论advantage条件。",
      "intro": "沿数据缓冲、落盘与读取路径，找出必须自行保存的动作归因。",
      "outcomes": [
        "精读Evo-RL数据集：把逐帧归因保存到可读取字段",
        "产出带正负例与独立结局的可复查数据记录"
      ],
      "sections": [
        {
          "heading": "从缓冲区入口核对可写字段",
          "body": "固定Evo-RL数据集类的create_episode_buffer为声明的features建立列表，add_frame先检查frame契约，再追加frame_index、timestamp与task。timestamp缺省时用frame_index除以fps，因此这个时间是约定采样时钟，不自动等于传感器硬件采集时间。\n\nadd_frame会从传入字典pop掉timestamp和task；张量还会转numpy。调用方若随后复用同一个字典作审计，字段可能已经消失，宜明确复制策略。不能不声明feature就附加字符串来源并期待保存；本课用独立离线记录解释语义，不直接改上游schema。",
          "sourceIds": [
            "evo"
          ]
        },
        {
          "heading": "save_episode的元数据不是逐帧掩码",
          "body": "save_episode校验缓冲后分配全局index，把各帧的episode_index展开，再按features堆叠数组，计算统计与保存数据；extra_episode_metadata进入episode元信息。一个episode_success适合放这里，但介入在第几帧发生不能压成单一成功布尔值。\n\n读取__getitem__通过index与episode范围查询时间偏移，再解码对应视频、应用图像变换、恢复task文本。要让后训练得到逐帧executed action和介入mask，就必须使它们进入已声明、可对齐读取的数据路径；只给episode起名“人工救回”不足以构造准确监督。",
          "sourceIds": [
            "evo"
          ]
        },
        {
          "heading": "原创配对器验证执行语义",
          "body": "下面pair接收虚构的字典记录，动作简化为一维无量纲标量，输出长度T的一维监督列表；不编码图像、写parquet或实现RECAP训练。它先完整验证顺序、标志、数值和无介入时提议与执行相等，再返回实际动作；顺序中断时整个调用失败，不返回半条轨迹。\n\n当m为一时允许executed不同于proposed，保留差值供审计；当m为零却不同，示例将其拒绝。真实控制器裁剪可能造成合法差异，生产应额外保存accepted action、裁剪原因与反馈，不能照搬这一简化一致性规则，把所有裁剪帧误当坏数据。",
          "sourceIds": [
            "evo",
            "pi"
          ]
        },
        {
          "heading": "让反例暴露静默归因错误",
          "body": "正例两帧分别由策略和人执行，监督应为.1与-.2，第二帧原提议.6只留审计。故意失败例覆盖缺帧、非法mask、NaN和未经解释的动作替换；若把第二帧监督换回提议，数值检查即失败，比只断言张量shape正确更能识别因果配对问题。\n\n每条轨迹还应绑定策略checkpoint、控制器版本、标注版本与数据修订号。上游finalize关闭parquet writer才完成footer，进程退出前看见文件不代表它可重新加载；本教学函数只验证内存契约，不声称测试了真实文件恢复或Evo-RL完整训练。",
          "sourceIds": [
            "evo"
          ]
        },
        {
          "heading": "选读：缺失分数与零分的接口区别",
          "body": "LeRobot本窗新增load_episode_scores，按episode长度建立NaN数组，再用frame_index回填实际分数；可视化跳过NaN，因此未评分帧不会被画成真实零分。若在价值训练前把缺失统一补零，就可能把未知当作任务末端成功值，数据契约应保留有效掩码。\n\n这是离线分数读取和展示的工程更新，不是RECAP官方训练器或新的机器人成功率。作者测试用四帧中第零、二帧有分数，检查其余位置为NaN；本轮实读函数与测试差异，未运行上游可视化、视频编码和Foxglove服务，课堂配对器也没有覆盖这些依赖。",
          "sourceIds": [
            "scores"
          ]
        }
      ],
      "points": [
        "feature",
        "mask",
        "pop",
        "finalize"
      ],
      "codeTitle": "code_recap_provenance.py",
      "code": "import math\n\ndef pair(rows):\n    if not rows: raise ValueError('empty episode')\n    targets=[]\n    for t,r in enumerate(rows):\n        if r['t']!=t or type(r['m'])!=int or r['m'] not in (0,1):\n            raise ValueError('frame identity')\n        p,a=r['proposed'],r['executed']\n        if not all(type(x) in (int,float) and math.isfinite(x) for x in (p,a)):\n            raise ValueError('bad action')\n        if r['m']==0 and a!=p: raise ValueError('unexplained replacement')\n        targets.append(a)\n    return targets\nrows=[dict(t=0,m=0,proposed=.1,executed=.1),dict(t=1,m=1,proposed=.6,executed=-.2)]\nassert pair(rows)==[.1,-.2]\nassert pair(rows)!=[r['proposed'] for r in rows]\nfor field,value in [('t',3),('m',2),('executed',float('nan'))]:\n    bad=[dict(r) for r in rows];bad[1][field]=value\n    try: pair(bad)\n    except ValueError: pass\n    else: raise AssertionError('corrupt frame accepted')\nbad=[dict(rows[0],executed=.2)]\ntry: pair(bad)\nexcept ValueError: pass\nelse: raise AssertionError('replacement accepted')\nprint('executed supervision and corrupt provenance rejected')\n",
      "codeNotes": [
        "逐帧验证后才返回targets；不把被否决的proposed作为人工接管后的监督。",
        "一维动作与连续帧号为教学约束，不覆盖限幅器、异步队列、视频编码或设备反馈。"
      ],
      "exercise": {
        "prompt": "若介入帧提议.6实际-.2，监督应取哪个？episode_success能代替mask吗？",
        "steps": [
          "先手算样本分母和标签归属，再核对运行输出。",
          "说明教学夹具省略的上游训练与执行环节。"
        ],
        "solution": "取-.2并保留.6供误差分析；episode_success只描述结局，无法定位逐帧执行权。mask和动作要成为可读取字段，不能仅塞入单个episode布尔元数据。"
      },
      "quiz": {
        "question": "为什么只在extra_episode_metadata写成功，仍不能正确训练介入动作？",
        "hint": "从今天的具体记录、采样比例或源码副作用出发。",
        "reference": "save_episode把额外元数据写为episode信息；介入是逐帧执行权，必须有对应feature和时间对齐。add_frame还会pop字段，要注意调用方字典副作用。监督取实际执行而非被否决提议，finalize完成writer不等于训练或真机验证。",
        "keywords": [
          "feature",
          "mask",
          "pop",
          "finalize"
        ]
      },
      "sources": [
        {
          "id": "pi",
          "label": "Physical Intelligence RECAP原论文",
          "url": "https://www.pi.website/download/pistar06.pdf",
          "reading": "2026-12-03实读§IV数据循环/advantage conditioning、§V数据采集与§VII限制；博客原始发布2025-11-17，非今日新增。"
        },
        {
          "id": "evo",
          "label": "Evo-RL固定数据集实现",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/datasets/lerobot_dataset.py",
          "reading": "固定b1009248；create_episode_buffer/add_frame/save_episode/__getitem__/finalize。main页面行号不同，按函数名定位；不把此开源recipe冒称PI生产实现。"
        },
        {
          "id": "scores",
          "label": "LeRobot逐帧分数接口固定提交",
          "url": "https://github.com/huggingface/lerobot/commit/51d8341111b07a7a57e5b27efd8bdea993aa50dd",
          "reading": "2026-12-03核读scores.py/load_episode_scores及test_scores.py；限定接口、Rerun/Foxglove接线与作者测试，不宣称视频全流程复现。"
        }
      ]
    },
    "insight": {
      "title": "异构经验进入同一VLA：先做可归因的小规模数据实验",
      "minutes": 25,
      "prerequisites": "12月1—7日HIL-SERL的演示/在线replay、介入信号与安全评审；了解观测动作配对。",
      "connection": "今天先保证RECAP数据来源可信，12月9日再把轨迹结局转为时间步价值，12月10日讨论advantage条件。",
      "intro": "以固定预算比较混合数据选择，避免把数据量和模态收益混在一起。",
      "outcomes": [
        "异构经验进入同一VLA：先做可归因的小规模数据实验",
        "产出带正负例与独立结局的可复查数据记录"
      ],
      "sections": [
        {
          "heading": "多来源统一不是消除差异",
          "body": "把三类经验转换成相同观测动作接口，收益是能共享视觉语言表征、恢复经验和任务语义；代价是动作频率、标定、指令和执行者差异容易被隐藏。统一张量shape仅是接口条件，不能证明不同机器人关节的同一数字代表相同物理运动。\n\n个人SO-101先固定单臂、一个任务和一个控制版本，比较纯演示与追加已归因rollout，比直接混入多个本体更容易定位收益。云端4090预算优先用于可复现的小模型训练；本课不承诺PI的大模型recipe能在个人设备原样复现，也不把开源Evo-RL视为其生产代码。",
          "sourceIds": [
            "pi"
          ]
        },
        {
          "heading": "帧很多不意味着独立证据多",
          "body": "连续相邻帧高度相关。同一episode前半进训练、后半进验证时，相机背景、物体和动作阶段可能几乎相同，验证误差会过度乐观。应先按episode分组，再按场景、物体或采集会话留出，所有来源必须遵循同一个切分定义。\n\n若有20条轨迹各100帧，拿出5条完整轨迹就有500验证帧，但独立轨迹只有5条。可分别报告帧误差与episode结果，别把2000帧当2000次任务成功试验；回收失败的收益要在未用于选择数据的场景上检查，否则是在训练集里挑胜者。",
          "sourceIds": [
            "pi"
          ],
          "formulas": [
            {
              "latex": "N_{frames}=\\sum_{e=1}^{E}T_e,\\quad N_{heldout}=\\sum_{e\\in H}T_e",
              "explanation": "E为轨迹数，T_e为每条帧数，H为留出轨迹集合。20条各100帧、留出5条，验证500帧但只有5个episode，不等于500次独立试验。"
            }
          ]
        },
        {
          "heading": "双团队路线对应不同数据对象",
          "body": "StanfordVL的BEHAVIOR把任务定义、环境状态和可审计成功条件联系起来，适合借鉴数据的任务与结局字段；World Labs的R2S2R从真实任务重建并变化外观、物理和视角，适合研究生成经验的覆盖。后者的合成记录应保留sim来源，不冒充真实rollout，也不因人物关联就归入Stanford。\n\nMeta/FAIR的V-JEPA先学视频表征，再让动作条件预测服务目标图像规划；训练对象和RECAP的价值条件动作分布不同。AMI当前公开方向是表征空间预测与可靠性，不能据此填一个已发布checkpoint。四者都需交代观测、动作怎样进入、谁执行和闭环裁判，今天借鉴数据契约而非互换性能结论。",
          "sourceIds": [
            "stanford",
            "world",
            "meta",
            "ami"
          ]
        },
        {
          "heading": "RAW实验与Agent标签分开控制",
          "body": "RAW可能改善高动态光照下的状态辨识，但如果RAW组同时获得更多人工纠正，成功率差异就不能单独归因于传感器。先固定执行者比例、场景切分、训练步数和裁判；第一轮仅比较同一离线数据协议，再由学习者在独立安全验收后另行计划物理验证。\n\n上层Agent若分解任务并调用VLA，只记录Agent计划并不足以解释动作。需把技能调用、策略版本、实际动作、执行失败与新观测关联，失败时才知道应重规划还是请人接管。Agent离线分析日志不算真机实验；今天交付的分组清单也不是上线许可，明天的value标签继续使用独立结局和可追溯版本。",
          "sourceIds": [
            "pi"
          ]
        }
      ],
      "points": [
        "RAW",
        "episode",
        "归因",
        "sim"
      ],
      "codeTitle": "insight_recap_provenance.py",
      "code": "def grouped_split(episodes,holdout):\n    ids=[e['id'] for e in episodes]\n    if len(ids)!=len(set(ids)) or not set(holdout)<=set(ids):\n        raise ValueError('episode identity')\n    train=[(e['id'],t) for e in episodes if e['id'] not in holdout for t in range(e['n'])]\n    val=[(e['id'],t) for e in episodes if e['id'] in holdout for t in range(e['n'])]\n    assert not {e for e,t in train}&{e for e,t in val}\n    return train,val\nepisodes=[dict(id=i,n=100) for i in range(20)]\na,b=grouped_split(episodes,set(range(5)))\nassert (len(a),len(b))==(1500,500)\n# Deliberately wrong frame-level split leaks all episode identities.\nflat=a+b;wrong_train=flat[::2];wrong_val=flat[1::2]\nassert {e for e,t in wrong_train}&{e for e,t in wrong_val}==set(range(20))\ntry: grouped_split(episodes,{99})\nexcept ValueError: pass\nelse: raise AssertionError('unknown episode accepted')\nprint('500 held-out frames represent 5 episodes; frame split leaks 20')\n",
      "codeNotes": [
        "按episode身份切分再展开帧，保证同一轨迹不跨集合；未覆盖跨episode同场景泄漏。",
        "故意错误的逐帧奇偶切分会泄漏全部20个episode，直接验证反例而非只查数量。"
      ],
      "exercise": {
        "prompt": "20条各100帧，留出5条后可否声称有500个独立成功样本？",
        "steps": [
          "先手算样本分母和标签归属，再核对运行输出。",
          "说明教学夹具省略的上游训练与执行环节。"
        ],
        "solution": "不可以；500是帧数，独立轨迹至多5条，且同场景仍相关。还需固定来源比例和场景分组，避免把RAW组更多人工纠正误记为模态收益。"
      },
      "quiz": {
        "question": "为什么RAW加rollout比RGB演示更好，仍不足以证明RAW有效？",
        "hint": "从今天的具体记录、采样比例或源码副作用出发。",
        "reference": "两组同时改变了模态、经验来源和人工介入，无法单独归因。固定任务、episode切分、执行者比例和更新预算，再对比模态；成功由独立裁判记录。合成sim与真实经验保留来源，Agent计划和底层执行也要关联，不能靠帧级低误差代替闭环成功。",
        "keywords": [
          "RAW",
          "episode",
          "归因",
          "sim"
        ]
      },
      "sources": [
        {
          "id": "pi",
          "label": "Physical Intelligence RECAP原论文",
          "url": "https://www.pi.website/download/pistar06.pdf",
          "reading": "2026-12-03实读§IV数据循环/advantage conditioning、§V数据采集与§VII限制；博客原始发布2025-11-17，非今日新增。"
        },
        {
          "id": "evo",
          "label": "Evo-RL固定数据集实现",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/datasets/lerobot_dataset.py",
          "reading": "固定b1009248；create_episode_buffer/add_frame/save_episode/__getitem__/finalize。main页面行号不同，按函数名定位；不把此开源recipe冒称PI生产实现。"
        },
        {
          "id": "stanford",
          "label": "StanfordVL BEHAVIOR任务与更新",
          "url": "https://behavior.stanford.edu/challenge/updates.html",
          "reading": "2026-12-03核读官方任务/评测入口；最新日期10/9，未作为今日数据发布。"
        },
        {
          "id": "world",
          "label": "World Labs R2S2R",
          "url": "https://worldlabs.ai/blog/real-to-sim-to-real",
          "reading": "2026-12-03读Real-to-Sim与Sim-to-Real分节，任务变体与配对交互验证；厂商报告非本站复现。"
        },
        {
          "id": "meta",
          "label": "Meta V-JEPA官方",
          "url": "https://ai.meta.com/research/vjepa/",
          "reading": "2026-12-03读two-phase training与goal-image robotic planning；历史Meta/FAIR不归AMI。"
        },
        {
          "id": "ami",
          "label": "AMI Labs官方",
          "url": "https://amilabs.xyz/",
          "reading": "2026-12-03核表征空间预测、动作条件与可靠性方向，未核本窗新模型。"
        }
      ]
    }
  }
};
