import type { AuthoredDay } from './types';

export const day92: AuthoredDay = {
  "reviewedAt": "2026-11-26",
  "revision": "逐课编写 1.0",
  "deliverable": "HIL组件图、实际动作内存日志和人时/容量预算；35+40+25=100分钟。",
  "question": {
    "title": "介入动作写错与网络积压会怎样共同破坏HIL-SERL？",
    "summary": "四步恢复轨迹、双池记账、target与持续吞吐一起验收。",
    "keywords": [
      "执行动作",
      "介入",
      "双池",
      "积压",
      "版本"
    ],
    "reference": "四步[自主、介入、介入、自主]是4个独立transition，RL池4条、demo池2条、1个连续接管段。Q必须使用环境实际收到的动作，否则下一状态被归因给未执行建议；终止mask与时间截断分开。10Hz每条.2MB、服务1MB/s导致1MB/s积压，600MB约600秒满。记录动作生成版本与时间，不能以异步掩盖吞吐赤字或以辅助成功替代自主评测。"
  },
  "lessons": {
    "foundation": {
      "title": "HIL-SERL：经验、奖励与人工介入的三条链",
      "minutes": 35,
      "prerequisites": "已学SAC、11月29日经验混合与11月30日公平评测，能读transition与布尔mask。",
      "connection": "承接离线到在线的资源账；开启12月HIL-SERL，次日深读演示初始化与replay混合。",
      "intro": "拆开组件职责，以执行事实建立学习闭环。",
      "outcomes": [
        "仲裁",
        "执行动作"
      ],
      "sections": [
        {
          "heading": "系统目标是让每次交互都能进入可学习的闭环",
          "body": "前一天已经建立同数据、同交互预算的公平评测，今天拆开HIL-SERL的组件，而不是再推一遍SAC。actor读取相机和本体状态、提出动作，环境包装层允许操作者覆盖，控制器执行后获得下一观测；learner使用回放数据更新网络，再把参数发送回来。奖励分类器是成功检测器，不是负责规划的语言模型。\n\n先画出三条箭头：经验从执行端流向回放池，参数从训练端回到执行端，人工输入进入动作仲裁。箭头方向画反就会误以为训练必须等每一步完成。今天只搭内存教学系统，输出组件契约与可追踪日志；12月2日再研究两池采样，12月3日细化奖励误判。",
          "sourceIds": [
            "paper",
            "guide"
          ]
        },
        {
          "heading": "实际动作决定transition的因果含义",
          "body": "设策略建议向右0.8，人工因接近边界改为向左−0.2，下一帧物体向左。若数据仍记0.8，Q函数就会学习“向右导致向左”的错误转移。介入不是一条额外文字标签，而是改变环境真正收到的动作。教学量采用无单位的一维动作；实际SO-101要明确关节角或末端增量与限幅之后的执行事实。\n\n令h为是否接管的0/1标记，u为人类动作，a为策略建议。先由仲裁选命令，再由安全映射得到实际执行值。若控制器再次裁剪，不能只保存仲裁前命令。本课线性例子省略安全投影，下一节代码保留proposed/executed两个字段作为额外审计扩展，并不声称上游默认保留了两者。",
          "sourceIds": [
            "actor"
          ],
          "formulas": [
            {
              "latex": "a_t^{cmd}=(1-h_t)a_t^{\\pi}+h_tu_t,\\qquad y_t=r_t+\\gamma m_tQ_{tar}(s_{t+1},\\tilde a_{t+1})",
              "explanation": "h为介入开关；m为可bootstrap标记，gamma为折扣；cmd是仲裁命令，Q输入应匹配实际动作。此处Qtar代表已按算法处理熵项的软目标值，省略温度与采样，不是完整SAC更新。教学令Qtar=2、r=0、gamma=.9，非终止target=1.8，终止m=0时为0。"
            }
          ]
        },
        {
          "heading": "人工恢复经验为何改变可达状态",
          "body": "离线演示多从正确起点出发，而介入发生在策略已经偏离的状态，因此提供恢复路径。作者系统把介入transition放入RL池和demo池，普通自主transition只入RL池。双池出现同一物理事件是采样设计，不是两次独立采集，不能用池大小相加声称交互量翻倍。\n\n用四步教学轨迹[自主、接管、接管、自主]手算：RL池4条、介入池2条，总插入6次，独立事件仍4个。介入占两步但只有一次连续接管段。若人类一直代做，恢复证据反而缺少策略尝试，不能据低失败数证明策略成熟；把自主评测与辅助训练分开。",
          "sourceIds": [
            "paper"
          ]
        },
        {
          "heading": "分类成功与硬件边界各有职责",
          "body": "成功分类器从图像预测任务是否完成，真实任务却可能被遮挡、反光或域外曝光误判。检测到成功可产生奖励，但不能自动证明夹具无碰撞、物体未损伤或操作者未介入。对RAW背景工程师，优先检查传感器处理链是否改变奖励输入分布，再考虑把RAW接到策略。\n\n原论文涉及接触控制器与不同机器人任务，不意味着SO-101可直接照搬阻抗控制。LeRobot教程建议从短任务开始，具体驱动、运动学与动作单位仍需适配。今天的合成正例验证target与事件计数，负例拒绝非法开关、NaN与折扣；这些测试证明记账正确，不是机械臂安全认证。",
          "sourceIds": [
            "guide",
            "paper"
          ]
        }
      ],
      "points": [
        "仲裁",
        "执行动作",
        "双池",
        "target"
      ],
      "codeTitle": "hil_target_ledger.py",
      "code": "import math\n\ndef target(r,gamma,terminal,qnext):\n    if type(terminal) is not bool or not all(math.isfinite(v) for v in (r,gamma,qnext)) or not 0<=gamma<=1:\n        raise ValueError('invalid Bellman fields')\n    return r+gamma*(1-int(terminal))*qnext\nassert target(0,.9,False,2)==1.8\nassert target(0,.9,True,2)==0\nh=[False,True,True,False]\nassert sum(h)==2 and sum(x and (i==0 or not h[i-1]) for i,x in enumerate(h))==1\nassert len(h)+sum(h)==6  # insertions, not six independent events\nfor args in [(0,1.1,False,2),(0,.9,1,2),(float('nan'),.9,False,2)]:\n    try: target(*args)\n    except ValueError: pass\n    else: raise AssertionError('invalid fields accepted')\nprint('target 1.8/0; four events, six insertions, one takeover segment')\n",
      "codeNotes": [
        "原创标量target与事件账，未训练SAC；公式中的动作仲裁无安全投影。",
        "正例手算1.8与0；负例拒绝非法折扣、非bool与NaN。"
      ],
      "exercise": {
        "prompt": "把非终止事件误写为终止，r=0、gamma=.9、Qnext=2时target变化多少？",
        "steps": [
          "先手算并说明事件或单位假设。",
          "运行夹具的正负测试，解释异常为何发生。"
        ],
        "solution": "正确target=1.8，误写终止后为0，丢失1.8的bootstrap项。应核清任务终止与时间截断；若环境本身终止则mask为0是正确行为，不能一概保留bootstrap。"
      },
      "quiz": {
        "question": "为什么四步轨迹有六次入池，却只有一次接管段？",
        "hint": "先区分物理事件、参数版本与协议字段。",
        "reference": "四个物理transition都进入RL池，其中连续两个介入transition还进demo池，所以插入6次、独立事件4个、介入步2个、连续段1个。池重复是采样策略，不能当额外交互证据。",
        "keywords": [
          "仲裁",
          "执行动作",
          "双池",
          "target"
        ]
      },
      "sources": [
        {
          "id": "paper",
          "label": "HIL-SERL原论文v1",
          "url": "https://arxiv.org/html/2410.21845v1",
          "reading": "2026-11-26读§3.2–3.5及Appendix D；原始2024-10-29，历史机制而非今日新增。"
        },
        {
          "id": "actor",
          "label": "作者actor与learner入口",
          "url": "https://github.com/rail-berkeley/hil-serl/blob/main/examples/train_rlpd.py",
          "reading": "2026-11-26实读main移动分支actor、learner、main；intervene_action覆盖、两data store、网络回调及半半batch；只读不运行上游。"
        },
        {
          "id": "store",
          "label": "作者线程安全data store",
          "url": "https://github.com/rail-berkeley/hil-serl/blob/main/serl_launcher/serl_launcher/data/data_store.py",
          "reading": "MemoryEfficientReplayBufferDataStore.insert/sample锁及latest_data_id；get_latest_data仍NotImplementedError，不把它猜作网络发送实现。"
        },
        {
          "id": "guide",
          "label": "LeRobot官方HIL-SERL教程",
          "url": "https://huggingface.co/docs/lerobot/en/hilserl",
          "reading": "配置结构、短任务建议、actor/learner与观测处理；实现版本与Berkeley JAX作者仓分开，不执行设备命令。"
        }
      ]
    },
    "code": {
      "title": "精读actor与data store：先执行再写入谁的动作",
      "minutes": 40,
      "prerequisites": "已学SAC、11月29日经验混合与11月30日公平评测，能读transition与布尔mask。",
      "connection": "承接离线到在线的资源账；开启12月HIL-SERL，次日深读演示初始化与replay混合。",
      "intro": "用真实作者调用链检验介入transition的动作语义。",
      "outcomes": [
        "intervene_action",
        "深拷贝"
      ],
      "sections": [
        {
          "heading": "从actor入口定位覆盖动作的时刻",
          "body": "作者examples/train_rlpd.py的actor在env.step(actions)返回后查看info中的intervene_action，随后覆盖局部actions，再构造transition并插入data_store；already_intervened决定是否也入intvn_data_store。观察顺序才能知道next_observations对应谁执行的动作。\n\n不要把覆盖语句移到插入之后。那样训练数据已经保存了旧建议，即使屏幕日志显示人工控制，回放语义仍错误。原创record函数在入池前完成校验和深拷贝，额外保留event_id、policy_version和proposed用于定位故障；这些是教学增强字段，不冒充作者数组schema。",
          "sourceIds": [
            "actor"
          ]
        },
        {
          "heading": "data store接口和传输队列不能混为一谈",
          "body": "作者MemoryEfficientReplayBufferDataStore继承内存高效回放与DataStoreBase，insert和sample用锁避免并发访问交错，latest_data_id返回插入索引。该文件的get_latest_data仍未实现，因此不能单凭类名猜测网络同步或可靠传输协议。\n\n教学用两个列表代替图像环形池和Agentlace队列，没有线程、网络、JAX更新、压缩或断线恢复。列表里同一事件分别深拷贝，使修改外部数组不会悄悄污染两池。真实分布式系统还需要确认ACK、缓冲容量与重传幂等性，今天只验证单进程事件所有权。",
          "sourceIds": [
            "store"
          ]
        },
        {
          "heading": "参数回调与经验插入走相反方向",
          "body": "actor的TrainerClient绑定actor_env和actor_env_intvn两个store；recv_network_callback安装新参数。learner启动TrainerServer、注册两个池并发布参数，训练从两池各取一半batch。源码中的并行是组件通信，不是要求学习者建立多个会话；本课不启动上游服务。\n\n给合成事件保存policy_version=7表示这个动作由第7版提出，不等于learner当前也停在7。观测时间、动作版本与训练步各自是独立轴。把版本号当时间戳会漏掉参数延迟；把最新版本回填旧数据则破坏复现，后面12月5日再实现同步延迟检查。",
          "sourceIds": [
            "actor"
          ]
        },
        {
          "heading": "正负测试要覆盖事实而非仅能打印",
          "body": "输入一维有限动作、布尔介入开关、奖励与终止标记，record先检查shape，再验证未介入时executed应与proposed相同，最后生成mask=1−terminated。正例的四步轨迹必须得到4/2条记录与一段介入，负例故意制造未接管却换动作及NaN，要求插入前抛错。\n\n终止与时间截断分别保存：合成截断事件的mask仍为1，表示时间上限不自动等于MDP终止；真实任务是否继续bootstrap需依据定义。代码中先前事件不受外部张量改写，证明深拷贝生效。测试没有调用相机、电机或生产数据库，输出只是可运行的日志契约。",
          "sourceIds": [
            "actor",
            "store"
          ]
        }
      ],
      "points": [
        "intervene_action",
        "深拷贝",
        "版本",
        "mask"
      ],
      "codeTitle": "executed_transition.py",
      "code": "from copy import deepcopy\nimport torch\n\ndef record(rl,demo,event,proposed,executed,h,terminal=False,truncated=False):\n    p=torch.as_tensor(proposed,dtype=torch.float32).clone()\n    a=torch.as_tensor(executed,dtype=torch.float32).clone()\n    if type(h) is not bool or type(terminal) is not bool or type(truncated) is not bool:\n        raise ValueError('flags must be bool')\n    if p.shape!=(1,) or a.shape!=p.shape or not torch.isfinite(p).all() or not torch.isfinite(a).all():\n        raise ValueError('finite one-dimensional action required')\n    if not h and not torch.equal(p,a): raise ValueError('unexplained action override')\n    t=dict(event_id=event,policy_version=7,proposed=p,executed=a,intervention=h,mask=1-int(terminal),truncated=truncated)\n    rl.append(deepcopy(t))\n    if h: demo.append(deepcopy(t))\nrl=[];demo=[]\nfor i,h in enumerate([False,True,True,False]):\n    record(rl,demo,i,[.8],[-.2] if h else [.8],h,truncated=i==3)\nassert len(rl)==4 and len(demo)==2 and rl[-1]['mask']==1\nassert demo[0]['event_id']==1 and torch.equal(demo[0]['executed'],torch.tensor([-.2]))\nx=torch.tensor([.3]); record(rl,demo,4,x,x,False,terminal=True);x[0]=99\nassert rl[-1]['mask']==0 and rl[-1]['executed'].item()<1\nfor p,a,h in [([.8],[-.2],False),([float('nan')],[0.],True),([0.,1.],[0.,1.],True)]:\n    n=len(rl)\n    try: record(rl,demo,9,p,a,h)\n    except ValueError: assert len(rl)==n\n    else: raise AssertionError('bad transition inserted')\nprint('executed-action routing and deep-copy tests passed')\n",
      "codeNotes": [
        "原创PyTorch单维列表夹具，省略JAX、图像池、Agentlace和线程。",
        "保存proposed/event/version是教学扩展；深拷贝与入池前拒绝保证合成日志可审计。"
      ],
      "exercise": {
        "prompt": "未介入时proposed=.8、executed=−.2能直接入池吗？",
        "steps": [
          "先手算并说明事件或单位假设。",
          "运行夹具的正负测试，解释异常为何发生。"
        ],
        "solution": "本夹具拒绝，因为没有说明动作为何改变。如果是安全控制器裁剪，需要额外记录控制器原因与最终命令，并调整契约；不能伪造人工介入标记来让断言通过。"
      },
      "quiz": {
        "question": "为何env.step之后才覆盖actions不属于来不及改动作的bug？",
        "hint": "先区分物理事件、参数版本与协议字段。",
        "reference": "env包装层已经执行人工覆盖，返回intervene_action说明实际命令；actor之后覆盖的是用于回放的局部变量。若先把建议写入transition才覆盖，才会污染数据；代码不证明电机反馈与命令完全一致。",
        "keywords": [
          "intervene_action",
          "深拷贝",
          "版本",
          "mask"
        ]
      },
      "sources": [
        {
          "id": "paper",
          "label": "HIL-SERL原论文v1",
          "url": "https://arxiv.org/html/2410.21845v1",
          "reading": "2026-11-26读§3.2–3.5及Appendix D；原始2024-10-29，历史机制而非今日新增。"
        },
        {
          "id": "actor",
          "label": "作者actor与learner入口",
          "url": "https://github.com/rail-berkeley/hil-serl/blob/main/examples/train_rlpd.py",
          "reading": "2026-11-26实读main移动分支actor、learner、main；intervene_action覆盖、两data store、网络回调及半半batch；只读不运行上游。"
        },
        {
          "id": "store",
          "label": "作者线程安全data store",
          "url": "https://github.com/rail-berkeley/hil-serl/blob/main/serl_launcher/serl_launcher/data/data_store.py",
          "reading": "MemoryEfficientReplayBufferDataStore.insert/sample锁及latest_data_id；get_latest_data仍NotImplementedError，不把它猜作网络发送实现。"
        },
        {
          "id": "guide",
          "label": "LeRobot官方HIL-SERL教程",
          "url": "https://huggingface.co/docs/lerobot/en/hilserl",
          "reading": "配置结构、短任务建议、actor/learner与观测处理；实现版本与Berkeley JAX作者仓分开，不执行设备命令。"
        }
      ]
    },
    "insight": {
      "title": "人机协同的成本账与世界模型接入边界",
      "minutes": 25,
      "prerequisites": "已学SAC、11月29日经验混合与11月30日公平评测，能读transition与布尔mask。",
      "connection": "承接离线到在线的资源账；开启12月HIL-SERL，次日深读演示初始化与replay混合。",
      "intro": "把恢复收益、人工成本与传输容量放入同一实验方案。",
      "outcomes": [
        "吞吐",
        "积压"
      ],
      "sections": [
        {
          "heading": "恢复收益必须连同人工分钟一起计价",
          "body": "把HIL的价值拆成更快收集成功经验与更早阻断危险动作。前者能缩短达到指定自主成功率所需的交互，后者减少暴露，但两者都依赖操作者持续关注。仅报训练一小时而不报人工操作、重置和分类器准备时间，会低估个人项目成本。\n\n教学比较A方案100次试验成功80次、人工接管20段，B成功75次却只接管5段；不能只选80%。应在无接管自主评测中重测，并单独记录训练的人时、恢复段数与耗材。连续两步介入算一段，不能把频率、步占比和注意力时长互相替代。",
          "sourceIds": [
            "paper"
          ]
        },
        {
          "heading": "把数据吞吐换成可算的容量规划",
          "body": "假设actor每秒产生10条transition，每条压缩后0.2MB，网络持续只能传1MB/s；输入2MB/s，积压每秒增1MB，600MB空缓冲约600秒耗尽。异步只让训练不阻塞动作，不能消除长期吞吐赤字；提高发布频率也不会加快经验上传。\n\n若每条大小降到0.08MB，同样10Hz只需0.8MB/s，可持续发送但压缩可能损伤小物体边缘。对于RAW尤其要保留必要位深与曝光元数据，先用离线图像检查奖励与策略的误差，再选压缩率。容量数字是合成工程假设，不是Mac或SO-101实测。",
          "sourceIds": [
            "guide"
          ],
          "formulas": [
            {
              "latex": "\\dot B=\\max(0,fS-C),\\qquad T_{full}=B_{free}/\\dot B",
              "explanation": "f为transition/s，S为MB/条，C为MB/s，Bfree为MB；仅在持续输入大于服务且无丢弃时适用。10×.2−1=1MB/s，600/1=600s；输入不超服务时不返回有限耗尽时间。"
            }
          ]
        },
        {
          "heading": "双研究路线可接入哪里，哪里仍需执行证据",
          "body": "StanfordVL的BEHAVIOR/OmniGibson可为恢复状态与任务谓词提供仿真测试场；World Labs的R2S2R用于构造任务变体，Atlas生成空间上下文，但画面生成不等于控制可达。输入场景/观测、输出环境与策略输出动作是不同契约，应把环境来源和动作执行者写进manifest。\n\nMeta/FAIR的V-JEPA动作条件模型预测未来表征，可作为规划代价或冻结特征探针；AMI Labs当前方向也关注动作条件预测，但官网愿景不能当已部署模块。先在固定回放中对比图像编码器与冻结特征，检查恢复样本识别，再谈闭环迁移；不把所有世界模型都称为HIL奖励分类器。",
          "sourceIds": [
            "behavior",
            "world",
            "meta",
            "ami"
          ]
        },
        {
          "heading": "Agent审核与人工接管不是同一可靠性来源",
          "body": "本轮核到RoboRSI的作者材料，可作为延伸思考：大模型审核VLA提议或生成末端目标代码，仍由下游执行接口运动，新的相机和机器人状态回流。高层决策有延迟、错误空间理解和未检验代码风险，人类接管记录则来自实际操作者，两种来源需分字段保存。\n\n对SO-101的今日产出是一份内存事件审计，而非把27B接上电机。先比较自主策略、人工辅助与Agent审核三组固定任务的失败恢复和等待时间，再决定是否引入大模型。RoboRSI权重与早期成绩的日期不能因今日复现工具更新而重计；12月后续项目复查其工具版本和真机小样本边界。",
          "sourceIds": [
            "sense"
          ]
        }
      ],
      "points": [
        "吞吐",
        "积压",
        "RAW",
        "人时"
      ],
      "codeTitle": "backlog_budget.py",
      "code": "import math\n\ndef fill_time(f,s,c,free):\n    if not all(math.isfinite(x) and x>=0 for x in (f,s,c,free)):\n        raise ValueError('nonnegative finite capacity fields')\n    growth=f*s-c\n    return math.inf if growth<=0 else free/growth\nassert fill_time(10,.2,1,600)==600\nassert math.isinf(fill_time(10,.08,1,600))\nassert fill_time(10,.2,1,0)==0\nfor args in [(10,-.2,1,600),(10,.2,float('nan'),600)]:\n    try: fill_time(*args)\n    except ValueError: pass\n    else: raise AssertionError('bad capacity accepted')\nprint('synthetic backlog 600s; compression removes sustained deficit')\n",
      "codeNotes": [
        "恒定速率容量模型，省略突发、重传和压缩延迟。",
        "600秒与无穷只对应给定假设，负例拒绝非有限或负参数。"
      ],
      "exercise": {
        "prompt": "相同1MB/s网络，把每条压到.08MB，耗尽时间是多少？",
        "steps": [
          "先手算并说明事件或单位假设。",
          "运行夹具的正负测试，解释异常为何发生。"
        ],
        "solution": "长期输入变为.8MB/s低于服务，不再持续增长，模型返回无穷而非负时间；这不代表零时延，突发流量、重传和压缩质量还需测量，不能由平均吞吐推断P95。"
      },
      "quiz": {
        "question": "异步系统网络只有1MB/s，10Hz×.2MB/条能长期运行吗？",
        "hint": "先区分物理事件、参数版本与协议字段。",
        "reference": "输入2MB/s超过服务1MB/s，积压1MB/s，600MB空缓冲约600秒耗尽。异步不解决持续赤字；压缩后需重查小目标和奖励识别，容量算例不是设备实测。",
        "keywords": [
          "吞吐",
          "积压",
          "RAW",
          "人时"
        ]
      },
      "sources": [
        {
          "id": "paper",
          "label": "HIL-SERL原论文v1",
          "url": "https://arxiv.org/html/2410.21845v1",
          "reading": "2026-11-26读§3.2–3.5及Appendix D；原始2024-10-29，历史机制而非今日新增。"
        },
        {
          "id": "actor",
          "label": "作者actor与learner入口",
          "url": "https://github.com/rail-berkeley/hil-serl/blob/main/examples/train_rlpd.py",
          "reading": "2026-11-26实读main移动分支actor、learner、main；intervene_action覆盖、两data store、网络回调及半半batch；只读不运行上游。"
        },
        {
          "id": "store",
          "label": "作者线程安全data store",
          "url": "https://github.com/rail-berkeley/hil-serl/blob/main/serl_launcher/serl_launcher/data/data_store.py",
          "reading": "MemoryEfficientReplayBufferDataStore.insert/sample锁及latest_data_id；get_latest_data仍NotImplementedError，不把它猜作网络发送实现。"
        },
        {
          "id": "guide",
          "label": "LeRobot官方HIL-SERL教程",
          "url": "https://huggingface.co/docs/lerobot/en/hilserl",
          "reading": "配置结构、短任务建议、actor/learner与观测处理；实现版本与Berkeley JAX作者仓分开，不执行设备命令。"
        },
        {
          "id": "behavior",
          "label": "StanfordVL任务与更新入口",
          "url": "https://behavior.stanford.edu/challenge/updates.html",
          "reading": "2026-11-26核对官方更新；任务环境/谓词归StanfordVL。"
        },
        {
          "id": "world",
          "label": "World Labs研究",
          "url": "https://worldlabs.ai/blog",
          "reading": "2026-11-26核Atlas与R2S2R入口；空间生成不等于策略闭环。"
        },
        {
          "id": "meta",
          "label": "Meta V-JEPA 2",
          "url": "https://ai.meta.com/research/vjepa/",
          "reading": "动作条件预测、目标图规划；历史Meta/FAIR谱系。"
        },
        {
          "id": "ami",
          "label": "AMI当前方向",
          "url": "https://amilabs.xyz/",
          "reading": "表征空间预测与可靠性方向，未核新部署成绩。"
        },
        {
          "id": "sense",
          "label": "RoboRSI作者模型卡",
          "url": "https://huggingface.co/sensenova/SenseNova-RoboRSI-27B",
          "reading": "2026-11-26读动作接口与Piper/Piper X小样本条件；作为非必读延伸，历史权重不按今日重计。"
        }
      ]
    }
  }
};
