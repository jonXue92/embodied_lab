import type { AuthoredDay } from './types';

export const day95: AuthoredDay = {
  "reviewedAt": "2026-11-29",
  "revision": "逐课编写 1.0",
  "deliverable": "动作来源账、离线仲裁日志夹具、接管成本比较；35+40+25=100分钟。",
  "question": {
    "title": "介入步率减半，为什么还不能报告策略自主性提高？",
    "summary": "连接动作归因、事件边沿与监督成本。",
    "keywords": [
      "执行动作",
      "事件",
      "成本",
      "独立成功",
      "延迟"
    ],
    "reference": "先核实两次评测任务初态、操作者介入规则、监督时长与策略/奖励版本相同。介入30步8段可比60步3段更昂贵，10Hz和2秒切换假设下19秒对12秒；再检查replay保存实际有效命令而非未执行proposed，并报告独立成功、恢复、风险及接管确认延迟。步率下降也可能来自监督松懈或任务变易。"
  },
  "lessons": {
    "foundation": {
      "title": "人工介入信号：把控制权切换变成可解释数据",
      "minutes": 35,
      "prerequisites": "12月2日双池采样、12月3日奖励器及Bellman target。",
      "connection": "今天固定动作归因；明天讨论actor参数同步，不能把模型更新和接管混成一个事件。",
      "intro": "一次接管既改变实际轨迹，也改变训练数据的来源。",
      "outcomes": [
        "区分三种动作记录",
        "推导错误动作标签的损失"
      ],
      "sections": [
        {
          "heading": "介入标记必须回答谁在控制",
          "body": "策略在观测o_t上给出提议动作p_t，人工看到风险后给出h_t，仲裁器按控制权选择命令。必须区分“人在线监督”“本步接管”“发生了接管事件”三种事实：操作者在场不代表每一步都由人控制，一段连续接管也不应被统计为几十次事件。\n\nHIL-SERL把人工修正用于探索引导；这不是所有接管都最优的保证。SO-101主从臂的关节接口也不能直接复制论文Franka末端相对动作，应先规定单位、坐标与控制周期。当天独立产出是带来源与时间的动作账，而非一次真实设备操作。",
          "sourceIds": [
            "hil"
          ]
        },
        {
          "heading": "仲裁方程与反事实动作",
          "body": "令z_t为零一介入位，c_t=(1-z_t)p_t+z_t h_t，两个动作必须同维同单位。这里是假设整向量替换的教学模型；部分关节控制、夹爪按钮和安全限幅都应另记规则与版本。零向量可能是人工要求保持，因此不能用动作是否为零推断是否接管。\n\n一维教学动力学s_next=s+c下，p=.8、h=-.2、z=1时，从s=0到-.2的后果属于-.2。若错误保存p=.8，则模型把向右命令与向左后果绑定。保留p可做策略误差诊断，但它是未执行的反事实提议，不能冒充已观察的转移。",
          "sourceIds": [
            "hil"
          ],
          "formulas": [
            {
              "latex": "c_t=(1-z_t)p_t+z_t h_t,\\qquad s_{t+1}=s_t+c_t",
              "explanation": "z为介入位，p/h/c在本例均为米每控制步的位移；仅适用于无惯性一维教学环境，非机械臂模型。"
            }
          ]
        },
        {
          "heading": "为何critic和监督损失都怕错误归因",
          "body": "转移学习拟合的是观察到的条件后果，off-policy方法可以利用人工行为，但前提是动作字段与产生后果的命令相符。若环境wrapper再裁剪命令，数据应至少保留发送命令与裁剪后的有效命令；关节实测位移还受到动力学影响，不能直接叫作同一个action。\n\n以函数f(s,a)=s+a的固定世界模型算例，错标签残差为-.2-.8=-1，平方误差为1；正确动作标签误差为0。这个数只演示归因污染，并不声称真实critic误差一定为1；对于BC还需判断人工修正是否足够优质、延迟是否与当前观测匹配。",
          "sourceIds": [
            "actor"
          ]
        },
        {
          "heading": "终止、接管与成功是三条轴",
          "body": "接管本身不等于episode结束，也不等于成功奖励。记录terminated、truncated和reward可避免把人为暂停当任务终局。若超时后仍可继续同一MDP，bootstrap语义与真正吸收终止不同；作者actor目前mask使用1-done并在done或truncated时reset，阅读时要保留这一区别。\n\n介入频率降低也有反例：操作者不再认真监督，或任务已变容易。报告要同时保存独立成功、风险事件和人工监督时长，按相同初态、同一奖励版本比较。今天先检验日志语义；明天再检查策略版本变化是否让介入前后数据不可比。",
          "sourceIds": [
            "actor"
          ]
        }
      ],
      "points": [
        "仲裁",
        "反事实",
        "动作归因",
        "终止"
      ],
      "codeTitle": "人工介入信号.py",
      "code": "import math\n\ndef transition_error(state, proposed, human, intervene):\n    if type(intervene) is not bool or not all(math.isfinite(x) for x in (state,proposed,human)):\n        raise ValueError('finite scalars and explicit control bit required')\n    command = human if intervene else proposed\n    next_state = state + command\n    return (next_state-state-proposed)**2, (next_state-state-command)**2\nwrong,right=transition_error(0,.8,-.2,True)\nassert math.isclose(wrong,1) and right==0\nassert transition_error(0,.8,0,False)==(0,0)\nfor args in [(0,.8,0,1),(0,float('nan'),0,True)]:\n    try: transition_error(*args)\n    except ValueError: pass\n    else: raise AssertionError('ambiguous source accepted')\nprint('counterfactual label error=1; factual error=0')\n",
      "codeNotes": [
        "固定一维动力学只隔离动作标签误差，没有拟合真实机械臂。",
        "显式bool拒绝1与缺省控制位；有限值检查阻止NaN污染。"
      ],
      "exercise": {
        "prompt": "p=.8、h=-.2时为何不能把人工后继状态放在p的transition里？",
        "steps": [
          "先画一条带时间、动作来源及后继观测的transition。",
          "运行正负测试，用数值解释错误记录会改变哪个目标。"
        ],
        "solution": "在教学s_next=s+c下实际c=-.2，后继s-.2。写p会把未执行动作与观察后果绑定，固定模型残差-1平方为1；正确标签误差0。保留p供诊断，replay训练动作为有效命令，并保留终止与奖励的独立字段。"
      },
      "quiz": {
        "question": "连续20帧接管可否报告为20次人工救援？",
        "hint": "区分动作来源、数据用途与闭环证据。",
        "reference": "不能。帧数是介入持续量，事件数由控制位从0到1的边沿计数；连续20帧通常是一段事件。还要记录监督时长、独立成功与风险事件，不能用介入少单独证明策略更安全。",
        "keywords": [
          "仲裁",
          "反事实",
          "动作归因",
          "终止"
        ]
      },
      "sources": [
        {
          "id": "hil",
          "label": "HIL-SERL原论文v1",
          "url": "https://arxiv.org/html/2410.21845v1",
          "reading": "2026-11-29实读§3.4人工替换、双池与§3.5训练；论文不是今日新增。"
        },
        {
          "id": "actor",
          "label": "HIL-SERL作者actor源码",
          "url": "https://github.com/rail-berkeley/hil-serl/blob/c32939bccb65f3b8c43a9f9add3d322d4ab0264a/examples/train_rlpd.py",
          "reading": "2026-11-29实读actor第139–198行：intervene_action替换、两个data store、done/truncated；main可变。 固定SHA c32939bc；定位以函数为准，行号为网页main参考。"
        }
      ]
    },
    "code": {
      "title": "记录 proposed 与 executed action：从wrapper到双池",
      "minutes": 40,
      "prerequisites": "动作仲裁、张量[B,A]与双replay采样。",
      "connection": "承接基础课的因果归属，把控制位与来源写入夹具；下一课使用版本号定位异步混合。",
      "intro": "对照真实作者入口，再实现没有设备副作用的最小动作日志。",
      "outcomes": [
        "定位真实替换点",
        "检验复制、shape与事件边沿"
      ],
      "sections": [
        {
          "heading": "真实wrapper决定替换时刻",
          "body": "先读SpacemouseIntervention.action：获取六轴输入和按钮，位移范数阈值与夹爪按钮都能触发intervened；action_indices过滤在位移检测之后，因此触发接管不意味着过滤后命令必非零。不能把范数阈值当成通用安全判据，更不能照搬到SO-101关节空间。\n\nstep把new_action交给下层环境，只有replaced时在info加入intervene_action。GripperCloseEnv还会把该动作裁成六维，说明wrapper顺序能改变日志接口。这里的executed是发送给下层的命令语义，并非力矩传感器或编码器确认的实际物理位移。",
          "sourceIds": [
            "wrapper"
          ]
        },
        {
          "heading": "actor怎样把正确动作送到两个池",
          "body": "examples/train_rlpd.py的actor先调用env.step(actions)，再检查info中的intervene_action并替换actions变量。transition由旧obs、替换后actions、next_obs、reward和mask构成，全部进data_store；只有already_intervened的步骤同时进intvn_data_store。\n\n因此双池不是互斥分类，一个人工transition可同时在在线池与介入池出现。源码随后复制transition供磁盘批量保存，但没有单独保存原提议动作；本课原创夹具扩展proposed字段，只用于诊断，不能声称上游已有这一字段或已经验证了完整物理执行。",
          "sourceIds": [
            "actor"
          ]
        },
        {
          "heading": "最小张量接口如何保证可审计",
          "body": "下面使用CPU float32的[B,A]批次，B是同一episode按时间排序的步，A是动作维；z为[B]布尔，where通过增加末轴广播到每个动作分量。输出clone和detach避免日志随后被策略缓存的原地更新改写，也避免日志持有训练计算图。\n\n本例把仲裁命令直接作为executed，省略环境裁剪、通信确认与动力学。如果上游环境还有限幅，应新增effective_command和低层回执，不能拿当前夹具证明硬件安全。所有行共享动作坐标与单位是显式前提，缺少标定元数据时不应跨episode拼接。",
          "sourceIds": [
            "wrapper"
          ]
        },
        {
          "heading": "正确测试要覆盖零动作接管和坏shape",
          "body": "正例包含未介入、连续介入及重新接管，事件边沿仅在0到1时置位，reset边界需重新开始。人工零动作仍可被显式z选择；这比通过p与h是否不同来猜控制权可靠，也不会漏掉人工恰好同策略动作的情况。\n\n故意失败包括z是浮点、动作轴少一维和输入含NaN，全部在写池前拒绝。夹具还原地改写原始输入检查快照隔离；实际系统仍需episode_id、step_id、策略版本、奖励版本与单调时间戳。本节没有运行作者驱动或下载任何机器人控制程序。",
          "sourceIds": [
            "actor"
          ]
        }
      ],
      "points": [
        "快照",
        "广播",
        "双池",
        "边沿"
      ],
      "codeTitle": "记录 proposed 与 executed action.py",
      "code": "import torch\n\ndef action_log(p,h,z):\n    if p.ndim!=2 or p.shape!=h.shape or p.shape[0]==0 or p.shape[1]==0:\n        raise ValueError('nonempty [time,action] required')\n    if p.dtype!=torch.float32 or h.dtype!=p.dtype or p.device.type!='cpu' or h.device!=p.device:\n        raise ValueError('CPU float32 fixture')\n    if z.shape!=(p.shape[0],) or z.dtype!=torch.bool or z.device!=p.device:\n        raise ValueError('explicit [time] bool mask')\n    if not torch.isfinite(p).all() or not torch.isfinite(h).all():\n        raise ValueError('nonfinite command')\n    previous=torch.cat((torch.zeros(1,dtype=torch.bool),z[:-1]))\n    return {'proposed':p.detach().clone(),\n            'executed':torch.where(z[:,None],h,p).detach().clone(),\n            'intervened':z.clone(),'starts':z & ~previous}\np=torch.full((5,2),.8);h=torch.zeros_like(p)\nz=torch.tensor([False,True,True,False,True])\nr=action_log(p,h,z)\nassert r['starts'].tolist()==[False,True,False,False,True]\nassert r['executed'][1].eq(0).all() and r['executed'][0].eq(.8).all()\np.zero_();z.zero_()\nassert r['proposed'].eq(.8).all() and r['intervened'].sum()==3\nfor badp,badh,badz in [(p,h,torch.zeros(5)),(p,h[:,:1],z),(p+float('nan'),h,z)]:\n    try: action_log(badp,badh,badz)\n    except ValueError: pass\n    else: raise AssertionError('invalid log accepted')\nprint('shape, zero-human override, two edges, snapshots and negatives passed')\n",
      "codeNotes": [
        "where的z[:,None]按动作轴广播；本例整向量仲裁，不实现部分关节接管。",
        "starts假设单一episode；生产批次必须按episode分组，不能跨reset继承previous。"
      ],
      "exercise": {
        "prompt": "五步z=[0,1,1,0,1]，多少人工步、多少事件？若修改源张量日志会变吗？",
        "steps": [
          "先画一条带时间、动作来源及后继观测的transition。",
          "运行正负测试，用数值解释错误记录会改变哪个目标。"
        ],
        "solution": "人工步3、事件2。首次和最后一次1分别是0到1边沿，连续的第二个人工步不再计事件。日志clone脱离源缓存，修改输入不会回写；跨episode要reset边沿，proposed只能作诊断，不用来替代executed训练。"
      },
      "quiz": {
        "question": "为什么同一条介入transition能出现在两个replay中？",
        "hint": "区分动作来源、数据用途与闭环证据。",
        "reference": "作者actor将每条transition送入在线data_store，再把介入步送入intvn_data_store，所以两池支持重叠；采样权重会增加修正经验曝光。这不代表新获得两次独立物理转移，也不代表proposed动作曾被执行。",
        "keywords": [
          "快照",
          "广播",
          "双池",
          "边沿"
        ]
      },
      "sources": [
        {
          "id": "actor",
          "label": "HIL-SERL作者actor源码",
          "url": "https://github.com/rail-berkeley/hil-serl/blob/c32939bccb65f3b8c43a9f9add3d322d4ab0264a/examples/train_rlpd.py",
          "reading": "2026-11-29实读actor第139–198行：intervene_action替换、两个data store、done/truncated；main可变。 固定SHA c32939bc；定位以函数为准，行号为网页main参考。"
        },
        {
          "id": "wrapper",
          "label": "作者SpaceMouse介入wrapper",
          "url": "https://github.com/rail-berkeley/hil-serl/blob/c32939bccb65f3b8c43a9f9add3d322d4ab0264a/serl_robot_infra/franka_env/envs/wrappers.py",
          "reading": "2026-11-29实读SpacemouseIntervention.action/step及GripperCloseEnv.step；阈值与action_indices顺序。 固定SHA c32939bc；定位以函数为准，行号为网页main参考。"
        }
      ]
    },
    "insight": {
      "title": "介入既是护栏也是监督：怎样量出真实收益",
      "minutes": 25,
      "prerequisites": "人工动作归因、双池重采样与独立成功统计。",
      "connection": "衔接RAW感知实验，下一日用策略版本和延迟解释接管变化。",
      "intro": "少接管只有在相同任务和监督制度下才有可比性。",
      "outcomes": [
        "制定成本与质量指标",
        "设计感知和接管配对实验"
      ],
      "sections": [
        {
          "heading": "两种数据用途对应两种选择偏差",
          "body": "人工介入集中在操作者认为快失败的状态，这些状态有很高诊断价值，却不是部署状态分布的随机抽样。将修正放进demo池可以加大恢复经验权重，代价是训练分布进一步偏向少数困难区域；不能直接用这些样本平均成功率代表无人监督表现。\n\n另一条选择是只用于风险审计而不立刻监督训练，适用于动作延迟大、操作者技术不稳定的早期采集。它会减少错误标签灌入策略，却需要另行收集高质量修正。两条路线的取舍应由对齐误差、独立回放和任务风险决定，而非看到人工来源就当专家。",
          "sourceIds": [
            "hil"
          ]
        },
        {
          "heading": "按步、按事件、按分钟分开记账",
          "body": "定义介入步率R_step为人工步数除以总控制步数，事件率为0到1段数除以监督分钟数，成本可按事件设置固定切换开销，再加介入持续时间。固定开销反映人重新理解状态的代价，数值应由本人实验估计，不冒充论文指标。\n\n教学算例共600步、10Hz、60人工步和3段事件，人工持续6秒；假设每段额外2秒切换开销，总成本12秒。若另一策略只有30人工步却有8段事件，成本19秒，按步率更低但人更累。真实变频循环必须用时间戳求和，不能简单除以标称频率。",
          "sourceIds": [
            "actor"
          ],
          "formulas": [
            {
              "latex": "R_{\\rm step}=\\frac{\\sum_t z_t}{T},\\qquad C=c_{\\rm switch}N_{\\rm seg}+\\sum_t z_t\\Delta t_t",
              "explanation": "T是总步数，N_seg是接管段数；Delta t与c_switch单位秒，C单位秒。600步例R=.1、C=2×3+60/10=12秒。"
            }
          ]
        },
        {
          "heading": "把RAW优势转为可复查的恢复假设",
          "body": "用户熟悉曝光、动态范围和运动模糊，可以把介入片段按过曝、遮挡、时移与接触失败分类。比较RGB与RAW编码时，固定控制频率、奖励器、任务初态与操作者规则，并记录采集到命令的延迟；额外预处理延迟可能抵消视觉信息收益。\n\n先在离线配对回放中测目标可见性和接管请求的一致性，再设计受控闭环；未执行的动作没有真实后果，不能从日志反事实直接宣称RAW成功率提高。只有观察质量、命令合法、独立成功、恢复时长和监督成本一起改善，才构成毕业项目的有效证据。",
          "sourceIds": [
            "hil"
          ]
        },
        {
          "heading": "世界模型与Agent的接管责任边界",
          "body": "StanfordVL的BEHAVIOR/OmniGibson可用任务谓词和环境状态审计接管前后目标；World Labs的Marble、Atlas与R2S2R可提供空间变体思路，但生成世界需另外核实碰撞与动作接口。此处是后续实验设计，不把两个组织的成果或仿真指标混为一谈。\n\nMeta/FAIR历史动作条件JEPA模型预测表征后果，可作风险探针；AMI当前预测与安全方向不能写成已发布接管器。上层Agent若据风险请求人工，应暂停或取消旧VLA chunk，由人工/控制器执行命令，观测回流后重新规划；评价还须包括接管确认延迟与旧命令残留，语言回答“已接管”不是控制权证据。",
          "sourceIds": [
            "stanford",
            "world",
            "meta",
            "ami"
          ]
        },
        {
          "heading": "今日工程延伸：卸载缓存也会改变接管预算",
          "body": "LingBot-Map 2.0在11月29日00:59Z提交603cbfb6加入演示低显存路径：CUDA可用显存小于10GiB时自动启用，KV驻留CPU并逐层传回GPU，关闭compile、深度按帧分块，仍为每个输入帧预测位姿与深度。这是流式几何工程更新，不是新增机器人Agent或导航模型首发。\n\n可把它作为毕业项目延迟账的后续选读：显存压力下降可能增加传输成本，须同时测端到端延迟和接管确认等待。此处没有运行GPU模型，没有量化速度或真机恢复结论；仓库称几何基础模型不含GCR，权重访问还有许可限制，不把模型名或网页发布日期当完整系统可用证明。",
          "sourceIds": [
            "map"
          ]
        }
      ],
      "points": [
        "事件率",
        "监督成本",
        "延迟",
        "恢复"
      ],
      "codeTitle": "介入既是护栏也是监督.py",
      "code": "import math\n\ndef burden(steps,human_steps,segments,hz,switch_seconds):\n    if any(type(x) is not int or x<0 for x in (steps,human_steps,segments)) or steps==0:\n        raise ValueError('valid counts')\n    if not 0<=segments<=human_steps<=steps or (human_steps>0 and segments==0):\n        raise ValueError('inconsistent segments')\n    if not math.isfinite(hz) or hz<=0 or not math.isfinite(switch_seconds) or switch_seconds<0:\n        raise ValueError('timing contract')\n    return human_steps/steps,segments*switch_seconds+human_steps/hz\nassert burden(600,60,3,10,2)==(.1,12)\nassert burden(600,30,8,10,2)==(.05,19)\nfor args in [(0,0,0,10,2),(600,30,31,10,2),(600,30,0,10,2),(600,30,3,0,2)]:\n    try: burden(*args)\n    except ValueError: pass\n    else: raise AssertionError('invalid intervention budget')\nprint('less intervention time can still cost more human effort')\n",
      "codeNotes": [
        "恒定Hz仅用于教学；实采应累计各步时间差并保存监督总时长。",
        "切换成本2秒是假设参数，测试比较两种日志，不提供设备操作。"
      ],
      "exercise": {
        "prompt": "A介入60步3段，B30步8段，10Hz、切换成本2秒，应直接选B吗？",
        "steps": [
          "先画一条带时间、动作来源及后继观测的transition。",
          "运行正负测试，用数值解释错误记录会改变哪个目标。"
        ],
        "solution": "A成本12秒，B19秒，B步率低但事件更多。还须固定监督制度、初态和奖励版本比较独立成功、延迟及风险；仅凭步率不能选B，算例成本也不是实际操作者测量。"
      },
      "quiz": {
        "question": "Agent请求人工后为何必须处理尚未执行的VLA chunk？",
        "hint": "区分动作来源、数据用途与闭环证据。",
        "reference": "缓存动作可能在控制权转移后继续被消费，导致人工命令与旧策略争用。应有接管确认、队列取消/失效版本及恢复时重规划协议，记录执行者与观测回流；本课只设计离线契约，未验证实际控制系统。",
        "keywords": [
          "事件率",
          "监督成本",
          "延迟",
          "恢复"
        ]
      },
      "sources": [
        {
          "id": "hil",
          "label": "HIL-SERL原论文v1",
          "url": "https://arxiv.org/html/2410.21845v1",
          "reading": "2026-11-29实读§3.4人工替换、双池与§3.5训练；论文不是今日新增。"
        },
        {
          "id": "actor",
          "label": "HIL-SERL作者actor源码",
          "url": "https://github.com/rail-berkeley/hil-serl/blob/c32939bccb65f3b8c43a9f9add3d322d4ab0264a/examples/train_rlpd.py",
          "reading": "2026-11-29实读actor第139–198行：intervene_action替换、两个data store、done/truncated；main可变。 固定SHA c32939bc；定位以函数为准，行号为网页main参考。"
        },
        {
          "id": "stanford",
          "label": "StanfordVL BEHAVIOR/OmniGibson",
          "url": "https://behavior.stanford.edu/omnigibson/overview.html",
          "reading": "2026-11-29读交互环境与任务定义，结合Challenge Updates，不当真机接管结论。"
        },
        {
          "id": "world",
          "label": "World Labs Atlas与R2S2R",
          "url": "https://worldlabs.ai/blog/real-to-sim-to-real",
          "reading": "2026-11-29读R2S2R首段及Atlas Spatial Reconstruction；生成场景与可控制仿真分别验证。"
        },
        {
          "id": "meta",
          "label": "Meta V-JEPA官方",
          "url": "https://ai.meta.com/research/vjepa/",
          "reading": "2026-11-29读Planning for robotic control：图像目标和动作条件规划属Meta历史谱系。"
        },
        {
          "id": "ami",
          "label": "AMI Labs官方",
          "url": "https://amilabs.xyz/",
          "reading": "2026-11-29读action-conditioned world models、representation space及安全研究目标，不视为模型发布。"
        },
        {
          "id": "map",
          "label": "LingBot-Map2内存优化固定提交",
          "url": "https://github.com/Robbyant/lingbot-map-v2/commit/603cbfb6ef8d18d35d900eea87df63a7adbfe1bc",
          "reading": "2026-11-29实读全部7文件差异：_resolve_low_vram、PagedKVCache.run、Stream._online；非Agent性能更新。"
        }
      ]
    }
  }
};
