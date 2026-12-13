import type { AuthoredDay } from './types';

export const day109: AuthoredDay = {
  "reviewedAt": "2026-12-13",
  "revision": "authored-2026-12-13-hidden-physics",
  "deliverable": "隐藏实例合同 + 摩擦反事实表 + 固定源码L1探针 + RAW交互效应预算",
  "question": {
    "title": "隐藏光照下RAW胜出且latent误差更低，能否同时证明物理理解与全面泛化？",
    "summary": "连接隐藏集合、候选排序、交互效应与闭环执行证据。",
    "keywords": [
      "隐藏",
      "摩擦",
      "排序",
      "交互",
      "闭环"
    ],
    "reference": "不能。隐藏光照只支持相应分布覆盖，未证明新任务或动力学泛化；低latent误差可能遗漏控制相关位移。需冻结开发测试边界，在固定动作候选与预测时距下核对实际终态排序，再由独立裁判测闭环成功、时延与接管。RAW比较还应固定训练预算和执行条件，按光照分层并给计数与不确定性；合成25个百分点交互效应不是设备实测。"
  },
  "lessons": {
    "foundation": {
      "title": "隐藏实例与物理推理：同像不同摩擦的反事实",
      "minutes": 35,
      "prerequisites": "完成12/17回合统计，理解张量轴、动作条件预测与开发测试隔离。",
      "connection": "承接12/17的抽样不确定性，转向分布覆盖；12/19继续安全近失指标，12/20再做版本回归。",
      "intro": "隐藏实例与物理推理：同像不同摩擦的反事实：用可证伪探针与分层实验约束泛化主张。",
      "outcomes": [
        "隐藏实例",
        "动力学",
        "摩擦",
        "可证伪"
      ],
      "sections": [
        {
          "heading": "隐藏的是实例，还是影响成功的变量",
          "body": "12月17日解决了重复回合的抽样不确定性，今天追问试验分布是否真的覆盖目标变化。任务是目标规则，例如把物体放入盒中；实例则具体到哪只盒、初始位姿和机器人姿态。把同一录像换文件名不能创造新实例，给同一物体换光照也不能证明跨物体泛化。必须先写清准备推广到哪一类变化。\n\nBEHAVIOR官方把公开自测与最终保留实例区分，禁止逐实例挑最好结果。我们借用这种隔离思想设计个人扰动网格，不把自制网格叫官方隐藏测试。隐藏集合应在开发前冻结，控制器、成功容差、感知预处理和环境版本同样冻结；若看过隐藏失败后调参，该集合就成为开发资料，下一轮需要新的保留集。",
          "sourceIds": [
            "rules"
          ]
        },
        {
          "heading": "同一幅图像可以对应两种动力学",
          "body": "用水平面滑块作为原创教学反例。两个物体起始图像完全一样，质量也相同，但表面摩擦系数分别为0.2与0.5。只看静态RGB不一定能区分它们；短时轻推后的运动提供额外证据。这个例子说明主动观测为什么有价值，并不意味着任何视频表征都已识别真实摩擦。\n\n假设滑块初速度v、之后只有恒定库仑动摩擦，减速度为μg。由末速度平方等于初速度平方减二倍减速度乘距离，停止距离为v平方除以2μg。取v为0.4米每秒、g为9.8米每二次方秒，距离约4.08厘米与1.63厘米，相差2.45厘米；倾斜面、粘滑、碰撞或持续施力时此简式不再适用。",
          "sourceIds": [
            "paper"
          ],
          "formulas": [
            {
              "latex": "d=\\frac{v^2}{2\\mu g}",
              "explanation": "d是停止距离，单位米；v为初速度米/秒，μ为无量纲动摩擦系数，g取9.8米/秒平方；假设水平且恒定动摩擦。"
            }
          ]
        },
        {
          "heading": "物理预判探针必须先定义可判错的输出",
          "body": "探针可以要求模型在两个候选动作下分别预测终态，再判断哪个更接近目标。这比询问物体是否会动更具体，因为答案能被后续观测证伪。需固定初态、候选动作和预测时距，并保留预测前的观测；若把执行后的画面输入模型再问未来，就把答案泄漏进了题目。\n\nV-JEPA 2-AC的论文规划环节用动作条件预测表征并按目标距离选动作。课程把预测误差、候选排序和最终任务结果分列：表征若遗漏滑块位移，可以有很小的预测损失却无法选速度；排序正确也可能被执行器延迟破坏。因此低特征误差不能充当物理理解或闭环成功的充分证据。",
          "sourceIds": [
            "paper",
            "obj"
          ]
        },
        {
          "heading": "从单轴到交叉扰动，保留未测格子",
          "body": "第一轮先单独改变光照、物体姿态和摩擦以定位失败来源；第二轮加入交叉项，比如暗光同时低摩擦。单轴测试容易解释却看不到组合失效，全因子覆盖更好但预算按各轴取值数相乘增长。网格中每格都写单位、版本、试验数和失败口径，未运行的格子用缺失值，不填成零成功或一百成功。\n\n今日35分钟只交付摩擦手算和两动作反事实表，不启动仿真或真机。下节用源码明确时间与候选轴，再把扰动网格与排序探针连接。次日的安全课会说明某些物理组合即使统计上想测试，也必须先受风险约束；隐藏测试不意味着可以越过已知执行边界。",
          "sourceIds": [
            "rules",
            "obj"
          ]
        }
      ],
      "points": [
        "隐藏实例",
        "动力学",
        "摩擦",
        "可证伪"
      ],
      "codeTitle": "friction_counterfactual_probe.py",
      "code": "import math\nimport torch\n\ndef stop_distance(v, mu):\n    if not math.isfinite(mu) or mu<=0 or not torch.isfinite(v).all() or (v<0).any():\n        raise ValueError(\"finite nonnegative speed, positive friction\")\n    return v.square()/(2*mu*9.8)\nv=torch.tensor([.2,.4],dtype=torch.float64)\nd_low=stop_distance(v,.2); d_high=stop_distance(v,.5)\nassert abs(d_low[1].item()-.04081632653)<1e-10\nassert abs(d_high[1].item()-.01632653061)<1e-10\ngoal=.02\nassert int((d_low-goal).abs().argmin())==0\nassert int((d_high-goal).abs().argmin())==1\n# A feature that discards displacement cannot distinguish either candidate.\ncollapsed=torch.zeros(2)\nassert collapsed[0]==collapsed[1]\nfor bad in [0.,-.1,float('nan')]:\n    try: stop_distance(v,bad)\n    except ValueError: pass\n    else: raise AssertionError(\"bad friction accepted\")\ntry: stop_distance(torch.tensor([float('inf')]),.2)\nexcept ValueError: pass\nelse: raise AssertionError(\"bad speed accepted\")\nprint(\"friction changes the best candidate; identical initial pixels do not identify dynamics\")\n",
      "codeNotes": [
        "用库仑滑动模型构造两种隐含动力学，全部数值为教学假设，未调用作者仿真。",
        "正例核距离与排序翻转；负例拒非正摩擦、NaN和非有限速度，未模拟碰撞或机械臂。"
      ],
      "exercise": {
        "prompt": "0.4米/秒在μ为0.2与0.5时停止距离为何不同？目标2厘米应选哪个候选速度？",
        "steps": [
          "先手算本课给出的代价、距离或预算，标明单位与轴。",
          "执行正负输入并说明合成结果与真实机器人结论之间还缺什么。"
        ],
        "solution": "距离分别约4.08厘米与1.63厘米。候选0.2/0.4米每秒下，低摩擦选0.2、高摩擦选0.4更接近2厘米；初始图像相同并不识别摩擦，需交互或额外观测。"
      },
      "quiz": {
        "question": "为何预测编码全部为零仍可能得到低误差却不能选动作？",
        "hint": "说明目标分布、预测对象与实际执行的区别。",
        "reference": "如果编码丢弃控制相关位移，预测和目标都可接近零，但两个候选无可区分代价。需用真实位移或任务裁判检查排序，不能从表征损失单独证明物理推理或闭环成功。",
        "keywords": [
          "隐藏实例",
          "动力学",
          "摩擦",
          "可证伪"
        ]
      },
      "sources": [
        {
          "id": "rules",
          "label": "StanfordVL BEHAVIOR评测协议",
          "url": "https://behavior.stanford.edu/challenge/evaluation.html",
          "reading": "2026-12-13实读Running Evaluations、Evaluation Protocol and Logistics、观测限制；页面索引0—19公开/20—39隐藏与末段隐藏10实例表述粒度不同，按具体赛事版本复核，不自行补齐。"
        },
        {
          "id": "paper",
          "label": "V-JEPA 2原论文v1",
          "url": "https://arxiv.org/html/2506.09985v1",
          "reading": "2026-12-13实读§3.2目标能量/CEM、§4.1机器人执行器与§4.3相机/长程限制；2025历史成果，非今日新增。"
        },
        {
          "id": "obj",
          "label": "JEPA-WMs固定目标函数源码",
          "url": "https://github.com/facebookresearch/jepa-wms/blob/13cf1d9c7e476f53c17714d2e0f1dc239a883ce0/evals/simu_env_planning/planning/planning/objectives.py",
          "reading": "2026-12-13经GitHub contents解码全文实读ReprTargetDistL1MPCObjective.__call__，包括TensorDict、keepdims与sum_all_diffs分支。"
        }
      ]
    },
    "code": {
      "title": "固定JEPA目标函数：扰动网格中的终点与全程排序",
      "minutes": 40,
      "prerequisites": "完成12/17回合统计，理解张量轴、动作条件预测与开发测试隔离。",
      "connection": "承接12/17的抽样不确定性，转向分布覆盖；12/19继续安全近失指标，12/20再做版本回归。",
      "intro": "固定JEPA目标函数：扰动网格中的终点与全程排序：用可证伪探针与分层实验约束泛化主张。",
      "outcomes": [
        "时间轴",
        "候选轴",
        "L1",
        "终点"
      ],
      "sections": [
        {
          "heading": "先定位真实入口，再画数据路径",
          "body": "固定JEPA-WMs提交13cf1d9。GC_Agent.set_goal给目标图像增加batch轴并调用model.encode，按配置选择L1、L2或余弦目标，随后把目标函数交给planner。GC_Agent.act编码新观测，plan委托规划器返回动作，最终搬回CPU；act本身没有向机械臂发送指令，也不证明底层执行成功。\n\nPlanner.cost_function先调用unroll得到预测编码，再把编码和候选动作交给objective。CEMPlanner.plan反复采样动作、选低成本精英并更新均值方差，最终只返回num_act_stepped指定的前缀。完整环境执行和下一次观测在外层循环；不能仅看到Agent类名就宣称有长程任务分解、记忆管理或自动故障恢复。",
          "sourceIds": [
            "agent"
          ]
        },
        {
          "heading": "时间轴和候选轴不能被一次mean吃掉",
          "body": "ReprTargetDistL1MPCObjective把编码解释为时间T、候选B、其余特征维度。这里B在规划中是候选序列数，不是独立真实回合数。它对索引2之后的维度取绝对差均值，留下T乘B的代价表；TensorDict路径分别计算视觉与本体项，再以alpha加权相加。\n\nkeepdims为假且sum_all_diffs为假时，源码只取末时间切片；开启sum_all_diffs则沿时间求和。keepdims为真还有累计分支，本课不复制它。原创实现只接收CPU浮点三维张量T乘K乘D及一维目标D，拒绝空轴、非有限值和错目标维度，避免广播把错误目标悄悄扩展成看似合法的比较。",
          "sourceIds": [
            "obj"
          ]
        },
        {
          "heading": "用排序翻转证明终点和全程目标不同",
          "body": "合成两步、两候选、单特征预测：候选甲依次为0与1，候选乙为0.6与0.6，目标为0。只看终点，乙的0.6小于甲的1，所以选乙；全程求和，甲为1而乙为1.2，所以选甲。这是两种目标的真实差异，不是哪个算法实现更高级。\n\n若把所有维度一起mean，会输出一个数而丢失候选排名；若把T与K互换，甚至会把不同候选当时间串起来。测试显式检查输出长度及两个排名，并增加NaN、目标长度错和四维输入负例。这里不训练编码器、不做CEM、不加载作者权重，合成排序只能证明教学函数行为符合所述分支。",
          "sourceIds": [
            "obj",
            "agent"
          ]
        },
        {
          "heading": "将候选代价接到可审计探针表",
          "body": "每条探针保存初态ID、扰动值、候选动作、预测终态代价、实际终态代价以及环境版本。实际代价必须由独立裁判依据执行后的观测计算，不能用模型自己的预测替自己判成功。先对比动作排序是否一致，再查被选动作的闭环成功与耗时，才能区分模型预测、搜索和执行器的问题。\n\nBEHAVIOR网格在本课只是预定实验清单，不使用隐藏实例权限，也没有连接OmniGibson。实际适配时要核对官方可见模态与控制器动作维度；自制摩擦标签可以供分析分层，但若协议不允许，就不能送进策略。40分钟产出函数定位笔记与正负测试日志，为后续回归提供明确的轴和版本合同。",
          "sourceIds": [
            "rules",
            "obj"
          ]
        }
      ],
      "points": [
        "时间轴",
        "候选轴",
        "L1",
        "终点"
      ],
      "codeTitle": "latent_objective_axis_probe.py",
      "code": "import torch\n\ndef repr_cost(pred, goal, all_steps=False):\n    if pred.ndim!=3 or goal.ndim!=1 or pred.shape[-1]!=goal.numel() or min(pred.shape)<1:\n        raise ValueError(\"expected T,K,D and D\")\n    if not pred.is_floating_point() or not goal.is_floating_point(): raise ValueError(\"float features\")\n    if not torch.isfinite(pred).all() or not torch.isfinite(goal).all(): raise ValueError(\"finite features\")\n    costs=(pred-goal).abs().mean(-1)\n    return costs.sum(0) if all_steps else costs[-1]\npred=torch.tensor([[[0.],[.6]],[[1.],[.6]]])\ng=torch.tensor([0.])\nterminal=repr_cost(pred,g); path=repr_cost(pred,g,True)\nassert terminal.shape==(2,) and path.shape==(2,)\nassert int(terminal.argmin())==1 and int(path.argmin())==0\nassert torch.allclose(path,torch.tensor([1.,1.2]))\nfor p,q in [(pred,torch.zeros(2)),(pred.unsqueeze(0),g),(pred*float('nan'),g),(pred[:0],g)]:\n    try: repr_cost(p,q)\n    except ValueError: pass\n    else: raise AssertionError(\"invalid probe accepted\")\nprint(\"terminal chooses candidate 1; path sum chooses candidate 0; axes preserved\")\n",
      "codeNotes": [
        "先验证T,K,D与目标D，约减特征后保留每时刻每候选代价，按选项取末步或时间和。",
        "正例核两种排序；负例拒错目标、四维张量、空时间轴与NaN，未复制TensorDict或keepdims累计分支。"
      ],
      "exercise": {
        "prompt": "为何两候选序列(0,1)与(0.6,0.6)在目标0时排名翻转？",
        "steps": [
          "先手算本课给出的代价、距离或预算，标明单位与轴。",
          "执行正负输入并说明合成结果与真实机器人结论之间还缺什么。"
        ],
        "solution": "终点代价1与0.6选择乙；全程和1与1.2选择甲。要保留候选轴，只约减特征轴；终点目标与路径目标回答不同问题，不能把排名差归为代码随机性。"
      },
      "quiz": {
        "question": "GC_Agent.act返回CPU动作后，哪些环节仍未证明成功？",
        "hint": "说明目标分布、预测对象与实际执行的区别。",
        "reference": "还需外层执行器发送动作、环境推进、观测回流以及独立目标裁判；类名不证明记忆或恢复。固定源码支持目标函数与规划调用链定位，教学脚本只测代价轴和排序，未运行真实模型或环境。",
        "keywords": [
          "时间轴",
          "候选轴",
          "L1",
          "终点"
        ]
      },
      "sources": [
        {
          "id": "rules",
          "label": "StanfordVL BEHAVIOR评测协议",
          "url": "https://behavior.stanford.edu/challenge/evaluation.html",
          "reading": "2026-12-13实读Running Evaluations、Evaluation Protocol and Logistics、观测限制；页面索引0—19公开/20—39隐藏与末段隐藏10实例表述粒度不同，按具体赛事版本复核，不自行补齐。"
        },
        {
          "id": "obj",
          "label": "JEPA-WMs固定目标函数源码",
          "url": "https://github.com/facebookresearch/jepa-wms/blob/13cf1d9c7e476f53c17714d2e0f1dc239a883ce0/evals/simu_env_planning/planning/planning/objectives.py",
          "reading": "2026-12-13经GitHub contents解码全文实读ReprTargetDistL1MPCObjective.__call__，包括TensorDict、keepdims与sum_all_diffs分支。"
        },
        {
          "id": "agent",
          "label": "JEPA-WMs固定Agent入口",
          "url": "https://github.com/facebookresearch/jepa-wms/blob/13cf1d9c7e476f53c17714d2e0f1dc239a883ce0/evals/simu_env_planning/planning/gc_agent.py",
          "reading": "2026-12-13实读GC_Agent.set_goal/act/plan；同SHA planner.py的Planner.cost_function与CEMPlanner.plan，非仅函数名。"
        }
      ]
    },
    "insight": {
      "title": "泛化预算：用RAW光照交互效应选择下一项实验",
      "minutes": 25,
      "prerequisites": "完成12/17回合统计，理解张量轴、动作条件预测与开发测试隔离。",
      "connection": "承接12/17的抽样不确定性，转向分布覆盖；12/19继续安全近失指标，12/20再做版本回归。",
      "intro": "泛化预算：用RAW光照交互效应选择下一项实验：用可证伪探针与分层实验约束泛化主张。",
      "outcomes": [
        "交互效应",
        "RAW",
        "预算",
        "分布覆盖"
      ],
      "sections": [
        {
          "heading": "把泛化承诺拆成可以逐项失败的格子",
          "body": "对SO-101作品，未见任务通常意味着目标规则变化，未见环境意味着背景、相机或布局变化，未见动力学意味着接触与执行响应变化。三者不能由一张总成功率表代替。先固定一个已知任务，再分别保留物体姿态与光照组合，比较RAW和RGB；这样能把你的传感器经验转成具体失败归因。\n\n全因子网格的代价是格子数相乘：两种感知方案、两档光照、两种姿态、两档摩擦、每格三次，共48回合。若家庭硬件时间有限，可以先在离线或合成探针筛掉明显错误，再把真机预算留给最有信息的格子；这种筛选只能用于开发，不能事后删掉最终测试里难看的条件。",
          "sourceIds": [
            "rules",
            "world"
          ]
        },
        {
          "heading": "用交互效应判断RAW是否专门帮助暗光",
          "body": "原创合成比例设RGB在亮暗两格为0.8与0.4，RAW为0.85与0.7。亮光收益是5个百分点，暗光收益是30个百分点，差中差为25个百分点。它刻画收益随光照变化的程度，比只说RAW平均更好更接近传感机制；但这些数字是假设数据，不是用户设备上的结果。\n\n把模型、训练样本、ISP、曝光、执行顺序和目标判据共同固定，才能进一步讨论模态贡献。若RAW方案还换了更大编码器，观察到的差就包含容量变化；若每格只有少数回合，25个百分点也可能很不稳定。此处差中差是描述性量，不自动附带因果识别或统计显著性。",
          "sourceIds": [
            "rules"
          ],
          "formulas": [
            {
              "latex": "I=(p_{R,d}-p_{C,d})-(p_{R,b}-p_{C,b})",
              "explanation": "R表示RAW方案、C表示RGB方案，d/b表示暗/亮条件；p为对应格子成功比例，I无量纲，例0.30减0.05为0.25即25个百分点。"
            }
          ]
        },
        {
          "heading": "双团队方案需要不同中间指标和共同终点",
          "body": "StanfordVL提供任务及交互裁判，关注环境状态经动作改变后是否满足目标。World Labs的R2S2R生成可变场景供策略训练和筛选，评价时仍需单列真实测试；场景外观、动力学对齐和策略排名各是不同证据。我们的扰动网格用来发现这些证据之间是否断开，不把生成世界数量当成功回合数。\n\nMeta/FAIR历史JEPA-WM用表征预测支持动作搜索；AMI当前也声明动作条件世界模型方向，但不能把这一声明当新权重的评测结果。若高层大模型负责分解任务，可让它调用VLA技能或规划器，再由控制器执行并回传观测；日志还要区分模型决策耗时、搜索耗时、技能失败和人工接管，不能把它们合并为一句智能体成功。",
          "sourceIds": [
            "obj",
            "world",
            "ami"
          ]
        },
        {
          "heading": "在个人预算内选择有解释力的下一步",
          "body": "选择一是广泛仿真扰动，收益是低成本搜索失败区，代价是仿真误差可能制造假失败或漏掉真实失效；必须用少量配对真实结果校准它。选择二是少量真实条件内重复，收益是直接看到传感噪声与接触波动，代价是环境覆盖窄。两种设计对应不同问题，预算表应先写目标再分配次数。\n\nMac先运行本课合成表与CPU探针，无需租卡；云端4090只有在需加载固定编码器提取特征时才估算显存和吞吐，不承诺完整模型都可运行。25分钟交付48回合清单与交互效应说明；安全课前只形成方案，不控制机械臂。毕业项目先报告已测格与空格，缺口本身比未经验证的全面泛化主张更有工程价值。",
          "sourceIds": [
            "paper",
            "world"
          ]
        }
      ],
      "points": [
        "交互效应",
        "RAW",
        "预算",
        "分布覆盖"
      ],
      "codeTitle": "raw_lighting_interaction_budget.py",
      "code": "import torch\nfrom itertools import product\n\ndef interaction(p):\n    if p.shape!=(2,2) or not torch.isfinite(p).all() or ((p<0)|(p>1)).any():\n        raise ValueError(\"2 schemes by 2 lighting conditions, probabilities\")\n    gain=p[1]-p[0]\n    return gain[1]-gain[0]\n# columns bright,dark; rows RGB,RAW; synthetic proportions only\np=torch.tensor([[.8,.4],[.85,.7]],dtype=torch.float64)\nassert abs(interaction(p).item()-.25)<1e-12\ngrid=list(product([\"RGB\",\"RAW\"],[\"bright\",\"dark\"],[\"pose0\",\"pose1\"],[.2,.5],range(3)))\nassert len(grid)==len(set(grid))==48\nassert sum(row[0]==\"RAW\" and row[1]==\"dark\" for row in grid)==12\nfor bad in [torch.ones(3,2),torch.full((2,2),1.1),torch.full((2,2),float('nan'))]:\n    try: interaction(bad)\n    except ValueError: pass\n    else: raise AssertionError(\"invalid grid accepted\")\nprint(\"synthetic interaction: 25 percentage points; planned budget: 48 episodes, not executed\")\n",
      "codeNotes": [
        "合成2乘2比例矩阵按行区分模态、列区分光照，先求模态收益再求跨光照差。",
        "构造模态、光照、姿态、摩擦与重复编号的48格回合清单，核RAW暗光12条；另拒错shape/越界/NaN。清单仅为方案，未连接BEHAVIOR或设备。"
      ],
      "exercise": {
        "prompt": "两模态两光照两姿态两摩擦、各三次需几回合？RAW亮暗收益不同如何描述？",
        "steps": [
          "先手算本课给出的代价、距离或预算，标明单位与轴。",
          "执行正负输入并说明合成结果与真实机器人结论之间还缺什么。"
        ],
        "solution": "需48回合。合成亮暗收益分别0.05和0.30，交互效应为0.25即25个百分点；它是描述性差中差，仍需固定模型与采集执行条件并报告格子计数，不能直接当因果或显著性证明。"
      },
      "quiz": {
        "question": "为何增加同一姿态重复不能填补未知摩擦格子？",
        "hint": "说明目标分布、预测对象与实际执行的区别。",
        "reference": "重复只改善该条件内稳定性的估计，未增加新动力学覆盖。应把已测与未测格分开，先开发筛选再冻结隐藏测试；仿真广覆盖与真机条件内重复各有成本和证据边界，不能凭总回合数相互替代。",
        "keywords": [
          "交互效应",
          "RAW",
          "预算",
          "分布覆盖"
        ]
      },
      "sources": [
        {
          "id": "rules",
          "label": "StanfordVL BEHAVIOR评测协议",
          "url": "https://behavior.stanford.edu/challenge/evaluation.html",
          "reading": "2026-12-13实读Running Evaluations、Evaluation Protocol and Logistics、观测限制；页面索引0—19公开/20—39隐藏与末段隐藏10实例表述粒度不同，按具体赛事版本复核，不自行补齐。"
        },
        {
          "id": "paper",
          "label": "V-JEPA 2原论文v1",
          "url": "https://arxiv.org/html/2506.09985v1",
          "reading": "2026-12-13实读§3.2目标能量/CEM、§4.1机器人执行器与§4.3相机/长程限制；2025历史成果，非今日新增。"
        },
        {
          "id": "obj",
          "label": "JEPA-WMs固定目标函数源码",
          "url": "https://github.com/facebookresearch/jepa-wms/blob/13cf1d9c7e476f53c17714d2e0f1dc239a883ce0/evals/simu_env_planning/planning/planning/objectives.py",
          "reading": "2026-12-13经GitHub contents解码全文实读ReprTargetDistL1MPCObjective.__call__，包括TensorDict、keepdims与sum_all_diffs分支。"
        },
        {
          "id": "world",
          "label": "World Labs R2S2R原始报告",
          "url": "https://worldlabs.ai/blog/real-to-sim-to-real",
          "reading": "2026-12-13实读Real-to-Sim对齐与Simulation predicts real-world performance；2026-07-28报告，不计当日新增。"
        },
        {
          "id": "ami",
          "label": "AMI Labs当前研究方向",
          "url": "https://amilabs.xyz/",
          "reading": "2026-12-13阅读表征空间预测和动作条件规划声明；无当前已发布模型评测可替代Meta历史结果。"
        }
      ]
    }
  }
};
