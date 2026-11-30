import type { AuthoredDay } from './types';

export const day96: AuthoredDay = {
  "reviewedAt": "2026-11-30",
  "revision": "逐课编写 1.0",
  "deliverable": "三时钟表、离线参数快照协议与同步预算；35+40+25=100分钟。",
  "question": {
    "title": "learner训练在进步，actor成功率却下降，怎样排查版本与同步的责任？",
    "summary": "结合三时钟、原子快照、带宽和独立评测。",
    "keywords": [
      "版本",
      "快照",
      "年龄",
      "带宽",
      "独立评测"
    ],
    "reference": "先绑定每步采集策略、processor及奖励版本，检查是否使用完整快照、有无乱序包与重启session混淆；再测发布到安装的年龄和控制p99，核对数据上传是否积压。固定初态、监督规则与在线预算比较独立成功和恢复，不能把learner loss下降直接归因于部署策略改进。最后用冻结checkpoint回放隔离感知与同步因素。"
  },
  "lessons": {
    "foundation": {
      "title": "异步actor-learner：三种时钟与策略陈旧",
      "minutes": 35,
      "prerequisites": "12月1–4日actor/learner、双池、奖励器和人工介入。",
      "connection": "今天分离参数同步与动作控制权；12月6日用版本解释Q、entropy和介入率。",
      "intro": "异步系统首先需要知道每个动作由哪份参数产生。",
      "outcomes": [
        "参数年龄",
        "版本差"
      ],
      "sections": [
        {
          "heading": "两条回路各自推进什么",
          "body": "12月4日已经区分提议与有效命令。今天增加一条独立轴：产生提议的策略参数。actor消费观测、计算动作并向环境提交，learner消费replay更新网络；两者分开后，训练慢的一次梯度计算不必让控制循环等同样久。这是进程职责拆分，不能自动保证实时期限。\n\n数据向训练端流动，参数向执行端回流。网络断开时，actor可能仍能用旧参数计算，但新经验尚未进入learner；因此必须同时看经验队列长度、参数年龄与实际控制周期。明天SAC监控才有办法判断Q异常来自训练本身还是版本混杂。",
          "sourceIds": [
            "hil",
            "train"
          ]
        },
        {
          "heading": "版本差与时间年龄不是同一种单位",
          "body": "令u为learner完成的更新计数，v为某动作快照携带的计数，差值u-v以更新次数为单位；再令参数快照生成时间为t_p，当前使用时间为t，年龄t-t_p以秒为单位。没有稳定更新速率时，两个数不能互相换算，更不能当成观测年龄。\n\n教学假设learner恒定每秒20次更新，每10次发布，传输加安装耗时0.1秒，任意时刻使用的参数年龄上界近似0.5+0.1=0.6秒，对应至多约12次更新。这个上界要求无丢包、无排队、完成后立即可用；若回调卡住，上界立刻失效。",
          "sourceIds": [
            "train"
          ],
          "formulas": [
            {
              "latex": "A_{\\max}\\leq K/r_u+d,\\qquad \\Delta u\\approx r_u A",
              "explanation": "K为每次发布间隔更新数，r_u为更新/秒，d为传输安装秒数；无排队恒速假设下K=10、r_u=20、d=.1得到.6秒。"
            }
          ]
        },
        {
          "heading": "完整快照比逐层写入多解决一个问题",
          "body": "设两层标量网络输出为w2乘w1乘输入。旧参数(1,1)输出1，新参数(2,3)输出6；若逐层原地覆盖，控制线程可能读到(2,1)，输出2。即便版本号已经变新，混合参数也不对应任何完成训练的策略，无法复现动作。\n\n教学协议先验证、复制整个参数包，再在锁内交换快照引用。推理抓住旧快照后，可以在锁外计算；回调只安装下一份，不能修改已经取得的对象。这里的锁不跨越推理和网络等待，代价是一次完整复制与额外内存，生产GPU路径还需另验事件同步和缓冲复用。",
          "sourceIds": [
            "lace"
          ]
        },
        {
          "heading": "off-policy兼容不等于陈旧无害",
          "body": "SAC能从不同采集策略的数据学习，并不需要每条经验都由最新策略产生；但长期使用旧策略会改变探索覆盖，也会使“更新后介入下降”的因果解释含混。日志应携带采集策略身份、奖励器身份和动作来源，训练采样次数不能替代新增环境步数。\n\n今天产出一张观测时间、采集版本、发布版本与入池时间表。SO-101先用离线事件序列验证它，禁止把“训练没阻塞”直接写成真机安全结论；过期策略是继续、暂停还是人工接管，需要任务风险与经过验证的本地控制器共同决定。",
          "sourceIds": [
            "hil"
          ]
        }
      ],
      "points": [
        "参数年龄",
        "版本差",
        "快照",
        "off-policy"
      ],
      "codeTitle": "foundation_async_versions.py",
      "code": "import math\n\ndef age_bound(k, rate, delay):\n    if type(k) is not int or k<=0 or not math.isfinite(rate) or rate<=0 or not math.isfinite(delay) or delay<0:\n        raise ValueError('positive interval/rate and nonnegative delay')\n    return k/rate+delay\nassert math.isclose(age_bound(10,20,.1),.6)\nassert (2*1,2*3)==(2,6)\nfor args in [(0,20,.1),(10,0,.1),(10,20,-1)]:\n    try: age_bound(*args)\n    except ValueError: pass\n    else: raise AssertionError('bad timing accepted')\nprint('conditional age bound .6 seconds; mixed policy gives 2 not 6')\n",
      "codeNotes": [
        "年龄公式只在无排队恒速假设成立，负例保护输入。",
        "混合参数输出2用来说明原地修改危险，不是机器人动力学。"
      ],
      "exercise": {
        "prompt": "若网络延迟由.1增至.4秒，条件年龄上界与版本差是多少？",
        "steps": [
          "写出秒与更新数的单位，检查恒速假设。",
          "修改delay运行数值与非法输入测试。"
        ],
        "solution": "上界.5+.4=.9秒，恒速20次/秒对应约18次更新；真实积压或丢包使这个界无效，应实测版本年龄分布。"
      },
      "quiz": {
        "question": "在20次更新/秒、每10次发布、传输.1秒条件下，为什么不能无条件保证.6秒年龄？",
        "hint": "区分系统事实、教学假设与实验结论。",
        "reference": "推导依赖恒速、无排队丢包且立即安装，回调积压或learner变速就不成立。版本差以更新计数衡量、年龄以秒衡量，还要单独记录观测时间。SAC可以利用旧策略经验，但这不保证陈旧不会损害探索覆盖或控制安全。",
        "keywords": [
          "参数年龄",
          "版本差",
          "快照",
          "off-policy"
        ]
      },
      "sources": [
        {
          "id": "hil",
          "label": "HIL-SERL原论文v1",
          "url": "https://arxiv.org/html/2410.21845v1",
          "reading": "2026-11-30实读§3.2系统概览与§3.5训练过程，系统角色与本文原创时延模型区分。"
        },
        {
          "id": "train",
          "label": "HIL-SERL固定源码",
          "url": "https://github.com/rail-berkeley/hil-serl/blob/c32939bccb65f3b8c43a9f9add3d322d4ab0264a/examples/train_rlpd.py",
          "reading": "actor.update_params/recv_network_callback、episode末client.update；learner初始及steps_per_update的publish_network和block_until_ready。"
        },
        {
          "id": "lace",
          "label": "Agentlace消息与回调",
          "url": "https://github.com/youliangtan/agentlace/blob/main/agentlace/trainer.py",
          "reading": "2026-11-30实读TrainerServer.publish_network、TrainerClient.recv_network_callback/start_async_update；main移动分支，不冒充HIL固定依赖。"
        }
      ]
    },
    "code": {
      "title": "从publish_network到快照安装：版本不能只写进日志",
      "minutes": 40,
      "prerequisites": "12月1–4日actor/learner、双池、奖励器和人工介入。",
      "connection": "今天分离参数同步与动作控制权；12月6日用版本解释Q、entropy和介入率。",
      "intro": "读真实调用链，再构建不依赖网络与硬件的版本夹具。",
      "outcomes": [
        "回调",
        "快照"
      ],
      "sections": [
        {
          "heading": "从learner发布追到actor安装",
          "body": "固定作者源码的learner先等replay达到training_starts，再publish_network初始参数；训练循环仅在step大于零且整除steps_per_update时再次发布，之前调用jax.block_until_ready。这里step是训练循环编号，cta_ratio还会控制内部critic更新，不能直接叫环境步或所有梯度步。\n\nactor内部update_params通过nonlocal重绑定agent，替换state.params；它不重置环境，也不把learner优化器状态传给执行策略。当前包里没有显式单调版本或拒绝乱序逻辑，因此下方version字段是教学增强，不能写成原仓库已经提供。",
          "sourceIds": [
            "train"
          ]
        },
        {
          "heading": "数据上传与参数广播拆开核对",
          "body": "Agentlace的publish_network委托broadcast_server.broadcast，recv_network_callback创建BroadcastClient并async_start回调。start_async_update则是另起周期线程调用update的接口；同属网络功能，不代表二者的确认、丢包与重试语义完全相同。\n\nHIL-SERL固定actor片段在episode结束处显式client.update，不能只看到Agentlace存在异步上传API就推断这个调用点已使用它。数据store的last_id是上传进度，参数version是策略身份；将两者共用一个字段会让重连后的去重与动作归因一起出错。",
          "sourceIds": [
            "lace",
            "train"
          ]
        },
        {
          "heading": "原创快照夹具的轴与所有权",
          "body": "本例只用CPU浮点向量[2]表示两层标量参数，输入为一个标量；没有相机张量、SAC更新或socket。install检查有限值、维度与整型版本，先detach再clone，锁内只比较版本和交换引用。snapshot返回独立副本，让测试也无法偷偷改写当前权重。\n\ninfer取得一次快照后，整次计算使用同一份权重和版本。测试先取得旧快照，再安装新参数，验证旧结果仍为1、新结果为6；这是确定性交错测试，检查读者与安装者的所有权协议，不声称覆盖操作系统所有并发调度或GPU内存生命周期。",
          "sourceIds": [
            "lace"
          ]
        },
        {
          "heading": "乱序、重复与坏包都不能静默晋级",
          "body": "版本2装入后版本1和重复版本2应被拒绝，数据形状错误或NaN应抛出异常。更重要的是，失败安装不能使当前版本提前递增：必须先完成校验才允许交换；测试在错误包后再次查询version，防止只有报错却污染状态。\n\n生产系统还需要完整schema、配置指纹、包校验、发送时间和重启session身份。单一递增整数在learner重启归零后会拒绝全部新包，所以本例明确限定一个session；跨进程必须在认证的新session下重建比较基准，不能把拒绝乱序代码当完整网络协议。",
          "sourceIds": [
            "train"
          ]
        },
        {
          "heading": "今日延伸：参数版本之外的环境版本",
          "body": "LeRobot今日aa2cdaef支持EnvHub仓库自带仿真镜像，再安装匹配当前checkout的server。原镜像的用户、工作目录和入口会影响真实启动；已装依赖保留版本，不满足server范围就失败，避免静默升级改变仿真行为。这里是接口部署工程变化，不是异步SAC算法或模型性能新增。\n\n将此作为选读，可给actor/learner协议添加镜像摘要和接口schema；同一权重在不同环境依赖下表现变化，不能只归于策略更新。作者mock验证构建顺序与用户继承，本轮没有运行Docker和仿真，因此仍需在毕业项目复查动作、观测、终止及时间语义。",
          "sourceIds": [
            "envhub"
          ]
        }
      ],
      "points": [
        "回调",
        "快照",
        "乱序",
        "session"
      ],
      "codeTitle": "code_async_versions.py",
      "code": "import threading\nimport torch\n\nclass Snapshots:\n    def __init__(self):\n        self.lock=threading.Lock()\n        self.current=(-1,torch.ones(2))\n    def install(self, version, weights):\n        if type(version) is not int or version<0:\n            raise ValueError('version')\n        if weights.shape!=(2,) or not weights.is_floating_point() or not torch.isfinite(weights).all():\n            raise ValueError('float finite [2]')\n        candidate=weights.detach().clone()\n        with self.lock:\n            if version<=self.current[0]: return False\n            self.current=(version,candidate)\n        return True\n    def snapshot(self):\n        with self.lock:\n            v,w=self.current\n            return v,w.clone()\n    def infer(self,x):\n        v,w=self.snapshot()\n        return v,float(w[1]*w[0]*x)\ns=Snapshots(); src=torch.tensor([1.,1.])\nassert s.install(0,src)\nv,old=s.snapshot()\nnew=torch.tensor([2.,3.]); assert s.install(2,new)\nnew.zero_(); src.zero_()\nassert (v,float(old.prod()))==(0,1.)\nassert s.infer(1)==(2,6.)\nassert not s.install(1,torch.ones(2))\nassert not s.install(2,torch.ones(2))\nfor version,w in [(-1,torch.ones(2)),(3,torch.ones(3)),(3,torch.tensor([float('nan'),1.]))]:\n    try: s.install(version,w)\n    except ValueError: pass\n    else: raise AssertionError('invalid packet')\nassert s.infer(1)==(2,6.)\nprint('snapshot isolation, same-version inference, stale and malformed packets checked')\n",
      "codeNotes": [
        "参数向量[2]仅是两层标量网络，不实现SAC、socket或GPU同步。",
        "版本仅在一个session内单调；完整实现需要配置身份和重启协议。"
      ],
      "exercise": {
        "prompt": "安装版本2后用版本1坏包覆盖应发生什么？旧快照应该改变吗？",
        "steps": [
          "追踪clone前后对象所有权与锁的范围。",
          "运行旧快照、乱序、重复和坏包测试并解释版本不变。"
        ],
        "solution": "坏包先校验失败，当前仍为版本2且输出6；合法但过期包返回False，已持有的版本0副本仍输出1，不能被源张量后续修改污染。"
      },
      "quiz": {
        "question": "为什么收到版本2后推理仍应允许已取得的版本0快照算完？",
        "hint": "区分系统事实、教学假设与实验结论。",
        "reference": "已取得的完整快照对应一次确定策略，安装新快照不应原地污染它；结果须带原版本，动作是否继续执行另由时效和控制权协议决定。当前教学测试只证明CPU对象所有权，既不覆盖GPU事件，也不证明旧动作可安全执行。",
        "keywords": [
          "回调",
          "快照",
          "乱序",
          "session"
        ]
      },
      "sources": [
        {
          "id": "hil",
          "label": "HIL-SERL原论文v1",
          "url": "https://arxiv.org/html/2410.21845v1",
          "reading": "2026-11-30实读§3.2系统概览与§3.5训练过程，系统角色与本文原创时延模型区分。"
        },
        {
          "id": "train",
          "label": "HIL-SERL固定源码",
          "url": "https://github.com/rail-berkeley/hil-serl/blob/c32939bccb65f3b8c43a9f9add3d322d4ab0264a/examples/train_rlpd.py",
          "reading": "actor.update_params/recv_network_callback、episode末client.update；learner初始及steps_per_update的publish_network和block_until_ready。"
        },
        {
          "id": "lace",
          "label": "Agentlace消息与回调",
          "url": "https://github.com/youliangtan/agentlace/blob/main/agentlace/trainer.py",
          "reading": "2026-11-30实读TrainerServer.publish_network、TrainerClient.recv_network_callback/start_async_update；main移动分支，不冒充HIL固定依赖。"
        },
        {
          "id": "envhub",
          "label": "LeRobot EnvHub自带镜像固定提交",
          "url": "https://github.com/huggingface/lerobot/commit/aa2cdaeffedf0919f8a9e3ca26fa21d5fdbb3cea",
          "reading": "2026-11-30实读7文件差异，run_in_docker、envhub_image_native及mock测试；未执行Docker。"
        }
      ]
    },
    "insight": {
      "title": "同步频率如何进入个人算力与感知实验预算",
      "minutes": 25,
      "prerequisites": "12月1–4日actor/learner、双池、奖励器和人工介入。",
      "connection": "今天分离参数同步与动作控制权；12月6日用版本解释Q、entropy和介入率。",
      "intro": "频繁同步是否值得，需要把时效收益和资源成本一起量化。",
      "outcomes": [
        "带宽",
        "发布频率"
      ],
      "sections": [
        {
          "heading": "发布更频繁的收益与成本要同账比较",
          "body": "频繁同步可以缩短参数陈旧时间，帮助actor更早使用改进策略；代价是复制、序列化与传输争用。若一次参数包很大，即使网络线程独立也可能争用内存带宽或GPU，导致推理长尾上升；异步只改变等待关系，没有创造额外资源。\n\n假设只传20MB参数、每秒2次，即40MB/s，不计协议开销；每秒20次则400MB/s。这里MB是十进制字节单位，数值是预算示例，不是HIL-SERL真实包大小。个人Mac与云端应先测包字节、发布耗时和控制p99，再决定发布周期。",
          "sourceIds": [
            "train"
          ],
          "formulas": [
            {
              "latex": "B_{\\rm link}=S f_p,\\qquad A_{\\max}\\approx 1/f_p+d",
              "explanation": "S为MB/包，f_p为包/秒，B为MB/秒；无排队时频率提升降低等待，却线性增加传输预算。"
            }
          ]
        },
        {
          "heading": "按episode切换与按步切换的不同偏差",
          "body": "episode边界切换让一条轨迹只对应一个版本，复盘简单，代价是长任务参数可能滞后很久。按控制步安全边界切换更及时，但同一episode包含多个策略，不能将整段成功归因给最后一个checkpoint；必须保留每步版本及切换位置。\n\n先在离线回放比较两种调度对参数年龄分布的影响，再在有独立急停与限位的受控实验验证。选择不只看平均年龄，还要看恢复段切换、旧chunk失效和操作者是否接管；这与昨天的控制权切换是两条协议，不能因参数更新就自动释放人工控制。",
          "sourceIds": [
            "hil",
            "train"
          ]
        },
        {
          "heading": "RAW实验要冻结额外的版本轴",
          "body": "RAW encoder经常包含曝光归一化、去噪和时间窗口，更新感知编码器而不更新对应统计会产生合法shape但错误语义。若RGB条件用固定checkpoint、RAW条件却在持续训练，两组成功率差异同时包含模态、训练进度和策略年龄，无法解释传感器贡献。\n\n毕业项目应绑定encoder、processor、策略、奖励器与数据版本，先比较固定策略下的感知收益，再比较相同在线预算的迭代收益。云端训练只接收授权的个人实验数据；本课程的夹具没有连接客户POC，也不会因为研究情报里出现新模型就自动启动控制或上传。",
          "sourceIds": [
            "train"
          ]
        },
        {
          "heading": "把研究环境、空间生成和预测规划分开接入",
          "body": "StanfordVL的BEHAVIOR/OmniGibson提供交互观测与任务谓词，可为异步采集做可重复实例审计；World Labs的Marble、Atlas与R2S2R用于空间构造与变体思路，生成资产仍须验证物理接口。这两类来源分别解决环境定义与空间供给，不能互相冒充团队成果。\n\nMeta/FAIR历史V-JEPA 2-AC与JEPA-WM可在表征空间预测动作后果；AMI当前强调动作条件预测与安全，官网愿景不等于已发布执行器。上层Agent调用VLA或预测模型时也须记录模型版本，低层控制器执行动作、传感观测回流后才重规划，验收看目标完成、p99延迟、恢复和接管确认。",
          "sourceIds": [
            "stanford",
            "world",
            "meta",
            "ami"
          ]
        }
      ],
      "points": [
        "带宽",
        "发布频率",
        "RAW",
        "归因"
      ],
      "codeTitle": "insight_async_versions.py",
      "code": "import math\n\ndef link_budget(size_mb,frequency,delay):\n    if not all(math.isfinite(x) for x in (size_mb,frequency,delay)) or size_mb<=0 or frequency<=0 or delay<0:\n        raise ValueError('budget contract')\n    return size_mb*frequency,1/frequency+delay\nassert link_budget(20,2,.1)==(40,.6)\nassert math.isclose(link_budget(20,20,.1)[1],.15)\nassert link_budget(20,20,.1)[0]==400\nfor args in [(0,2,.1),(20,0,.1),(20,2,-.1)]:\n    try: link_budget(*args)\n    except ValueError: pass\n    else: raise AssertionError('bad link budget')\nprint('ten times traffic trades conditional age .6 for .15 seconds')\n",
      "codeNotes": [
        "20MB是假设包大小，需用真实序列化大小替换。",
        "带宽上升可能增加d，本算例固定d仅用于隔离频率影响。"
      ],
      "exercise": {
        "prompt": "20MB包从2Hz到20Hz，带宽和固定d=.1时的年龄如何变化？",
        "steps": [
          "计算每秒字节数，标明是否包含协议开销。",
          "固定其他条件后再讨论真实网络争用的反例。"
        ],
        "solution": "40到400MB/s，.6降到.15秒；十倍带宽只换来条件时效改善，真实d可能因争用上升，需测p99而非把示例当性能结果。"
      },
      "quiz": {
        "question": "为何RAW组采用更频繁策略同步会破坏模态收益解释？",
        "hint": "区分系统事实、教学假设与实验结论。",
        "reference": "策略同步频率改变参数年龄、带宽争用和实际采集分布，RAW组的结果就同时含感知与训练进度差异。应固定encoder/processor/策略/奖励器身份与在线预算，分别报告任务成功、时延长尾、恢复和人工介入，不能只比较汇总成功率。",
        "keywords": [
          "带宽",
          "发布频率",
          "RAW",
          "归因"
        ]
      },
      "sources": [
        {
          "id": "hil",
          "label": "HIL-SERL原论文v1",
          "url": "https://arxiv.org/html/2410.21845v1",
          "reading": "2026-11-30实读§3.2系统概览与§3.5训练过程，系统角色与本文原创时延模型区分。"
        },
        {
          "id": "train",
          "label": "HIL-SERL固定源码",
          "url": "https://github.com/rail-berkeley/hil-serl/blob/c32939bccb65f3b8c43a9f9add3d322d4ab0264a/examples/train_rlpd.py",
          "reading": "actor.update_params/recv_network_callback、episode末client.update；learner初始及steps_per_update的publish_network和block_until_ready。"
        },
        {
          "id": "lace",
          "label": "Agentlace消息与回调",
          "url": "https://github.com/youliangtan/agentlace/blob/main/agentlace/trainer.py",
          "reading": "2026-11-30实读TrainerServer.publish_network、TrainerClient.recv_network_callback/start_async_update；main移动分支，不冒充HIL固定依赖。"
        },
        {
          "id": "stanford",
          "label": "StanfordVL BEHAVIOR",
          "url": "https://behavior.stanford.edu/challenge/updates.html",
          "reading": "2026-11-30核读Updates及OmniGibson导航；任务环境不归World Labs。"
        },
        {
          "id": "world",
          "label": "World Labs研究",
          "url": "https://worldlabs.ai/blog",
          "reading": "2026-11-30核读Atlas与R2S2R索引；空间供给不等于控制实时性。"
        },
        {
          "id": "meta",
          "label": "Meta V-JEPA",
          "url": "https://ai.meta.com/research/vjepa/",
          "reading": "2026-11-30读Planning for robotic control，图像目标与机器人数据微调为历史项目机制。"
        },
        {
          "id": "ami",
          "label": "AMI Labs",
          "url": "https://amilabs.xyz/",
          "reading": "2026-11-30读representation space/action-conditioned及safety方向，未当发布结果。"
        }
      ]
    }
  }
};
