import type { AuthoredDay } from './types';

export const day98: AuthoredDay = {
  "reviewedAt": "2026-12-02",
  "revision": "逐课编写 1.0",
  "deliverable": "停止距离预算、离线许可锁存器、故障准入评审；35+40+25=100分钟。",
  "question": {
    "title": "离线回放全通过后，SO-101在线训练还缺哪些停止与恢复证据？",
    "summary": "结合制动预算、源码顺序与故障覆盖回答。",
    "keywords": [
      "回执",
      "制动",
      "epoch",
      "急停",
      "误停"
    ],
    "reference": "回放只证明仲裁协议，不能证明物理制动。先核最坏反馈到停止延迟、保证减速度和位置误差，区分动作发送与静止确认；验证硬件急停、边界、掉线、锁存与显式重新使能，旧epoch不续跑。固定模态和裁判记录误停、恢复和人工成本，异常轨迹正确标注后才用于后续学习。本课程与自动任务不执行任何真机验收。"
  },
  "lessons": {
    "foundation": {
      "title": "HIL-SERL安全评审：从动作许可到停止确认",
      "minutes": 35,
      "prerequisites": "12月1–6日HIL系统、介入、参数版本与SAC监控。",
      "connection": "今天完成HIL-SERL周安全评审；12月8日转入RECAP数据归因与迭代。",
      "intro": "用明确假设推导停止预算，区分软件状态与物理事实。",
      "outcomes": [
        "HIL-SERL安全评审：从动作许可到停止确认",
        "交付可核验离线记录与主题专属解答"
      ],
      "sections": [
        {
          "heading": "从训练监控转向动作许可",
          "body": "12月6日解决奖励、价值和独立成功不一致；今天问一个更靠前的问题：本次动作是否允许提交。高成功率不提供动作许可，低学习率也不能防止过期观测驱动机械臂。许可必须考虑反馈新鲜度、边界、控制器状态和停止链，训练是否收敛只是另一条证据。\n\n将系统分成上层策略、命令仲裁、底层控制和硬件停止四层。策略提出目标，仲裁拒绝不满足契约的请求，控制器负责实际跟踪，硬件保护处理其覆盖的故障。这里只写离线评审，不连接SO-101；纸面规则和测试通过都不能证明真实制动距离或安全等级。",
          "sourceIds": [
            "hil",
            "ros"
          ]
        },
        {
          "heading": "停止距离包含检测前的运动",
          "body": "设朝危险边界速度为v，观测到停止生效的最坏延迟为T，确认可保证的减速度为a，位置不确定界为e。在一维匀速等待再匀减速假设下，等待位移vT；由速度平方关系或积分得到制动距离v平方除以2a，两段加上不确定界构成预留距离。\n\n教学假设v=.2米/秒、T=.15秒、a=.5米/秒平方、e=.01米，得到.03+.04+.01=.08米。若实际剩余只有.05米，位置目标即使尚在盒内，也不满足该简化裕量。a必须是经验证的保证值而非电机标称加速度；接触、负载和重力可能使一维模型失效。",
          "sourceIds": [
            "hil"
          ],
          "formulas": [
            {
              "latex": "d_{reserve}=vT+\\frac{v^2}{2a}+e",
              "explanation": "v为米/秒，T为秒，a为米/秒平方且正，e为米；.2、.15、.5、.01得到.08米，仅作教学假设下的距离预算。"
            }
          ]
        },
        {
          "heading": "恢复并不等于重新开始运动",
          "body": "软件暂停、错误清除、重新使能和episode复位是不同动作。反馈恢复只说明可再次观察；若旧动作队列仍在，自动续跑会在操作者以为已停机时重新运动。需要明确谁确认现场、谁清空旧请求、谁授权从哪一状态恢复，并给每次重新使能新的会话身份。\n\n硬件急停的释放同样不应被解释为继续原任务；但具体复位链必须依设备厂商与现场验证决定，不能用Python布尔变量代替。ROS的fallback需要可用接口，若接口本身掉线，切一个控制器名称并不能完成制动，退化策略应覆盖无反馈和无命令通道的情形。",
          "sourceIds": [
            "ros"
          ]
        },
        {
          "heading": "以故障注入完成本周独立产出",
          "body": "先在事件回放中注入过期观测、乱序时间戳、NaN动作、执行回执缺失和停止信号，逐个验证状态锁存。再把从发现异常、请求停机到确认静止的时间分别记录；只记录stop函数返回会漏掉执行器仍在运动的阶段，也无法算出前面的T。\n\n今天交付许可条件表和故障转移记录，明天RECAP才知道哪些rollout可被可信地标为自主、人工或异常终止。SO-101的在线训练应等待独立急停、关节/工作空间边界、通信丢失和恢复流程逐项验收；本课程不代替学习者实际验收，更不执行任何设备控制。",
          "sourceIds": [
            "env",
            "hil"
          ]
        }
      ],
      "points": [
        "延迟",
        "制动",
        "锁存",
        "使能"
      ],
      "codeTitle": "foundation_stop_reserve.py",
      "code": "import math\n\ndef reserve(v,delay,a,error):\n    if not all(math.isfinite(x) for x in (v,delay,a,error)) or min(v,delay,error)<0 or a<=0:\n        raise ValueError('distance contract')\n    return v*delay+v*v/(2*a)+error\nassert math.isclose(reserve(.2,.15,.5,.01),.08)\nassert reserve(.2,.15,.5,.01)>.05\nfor args in [(.2,.15,0,.01),(.2,-1,.5,.01),(float('nan'),.15,.5,.01)]:\n    try: reserve(*args)\n    except ValueError: pass\n    else: raise AssertionError('invalid budget')\nprint('hypothetical reserve .08m exceeds .05m gap')\n",
      "codeNotes": [
        "一维模型分解等待、制动与误差三项，单位都换为米。",
        "负例拒绝非有限值、负延迟与非正减速度。"
      ],
      "exercise": {
        "prompt": "速度降为.1米/秒，其余不变，预留距离多少？",
        "steps": [
          "列明时间、分母和状态假设后手算。",
          "运行原创例子并说明真实系统尚需何种证据。"
        ],
        "solution": "等待.015米，制动.01米，误差.01米，总.035米。这是假设匀减速与时延有界的算例，不能直接指定SO-101的真实限值。"
      },
      "quiz": {
        "question": "目标在安全盒内，为什么仍可能缺少停止裕量？",
        "hint": "指出源码顺序或算例中的具体假设。",
        "reference": "位置盒只约束目标坐标，等待检测和制动期间仍有位移。应在明确速度、最坏延迟、保证减速度与位置误差假设后计算裕量；.2米/秒、.15秒、.5米/秒平方、.01米对应.08米。停止确认和重新使能还要有独立执行链证据，不能由训练成功率代替。",
        "keywords": [
          "延迟",
          "制动",
          "锁存",
          "使能"
        ]
      },
      "sources": [
        {
          "id": "hil",
          "label": "HIL-SERL v1",
          "url": "https://arxiv.org/html/2410.21845v1",
          "reading": "2026-12-02实读§3.3 Downstream Robotic System及附录D控制器，限参考机制、不移植Franka参数。"
        },
        {
          "id": "env",
          "label": "FrankaEnv固定源码",
          "url": "https://github.com/rail-berkeley/hil-serl/blob/c32939bccb65f3b8c43a9f9add3d322d4ab0264a/serl_robot_infra/franka_env/envs/franka_env.py",
          "reading": "固定版clip_safety_box、step、_recover、_send_pos_command、reset与go_to_reset；经API tree纠正初次错误路径后raw实读。"
        },
        {
          "id": "ros",
          "label": "ros2_control Controller Manager",
          "url": "https://control.ros.org/rolling/doc/ros2_control/controller_manager/doc/userdoc.html",
          "reading": "2026-12-02读fallback_controllers、enforce_command_limits、hardware lifecycle；Rolling开发文档非固定发布版本。"
        }
      ]
    },
    "code": {
      "title": "精读FrankaEnv：终止、限幅和复位的真实顺序",
      "minutes": 40,
      "prerequisites": "12月1–6日HIL系统、介入、参数版本与SAC监控。",
      "connection": "今天完成HIL-SERL周安全评审；12月8日转入RECAP数据归因与迭代。",
      "intro": "不执行设备源码，沿调用顺序识别保护边界。",
      "outcomes": [
        "精读FrankaEnv：终止、限幅和复位的真实顺序",
        "交付可核验离线记录与主题专属解答"
      ],
      "sections": [
        {
          "heading": "沿step找出检查发生的顺序",
          "body": "固定FrankaEnv的动作shape是[7]，前三维为平移增量，中间三维旋转向量，最后一维夹爪。step先对动作区间裁剪，再由当前位姿计算nextpos，先发夹爪命令，再把clip_safety_box处理后的末端位姿发出。这不是整段轨迹的碰撞检查。\n\nclip_safety_box对xyz轴分别截断，并将四元数转欧拉角后处理姿态界，再转回四元数。它会原地改传入pose；角度环绕、机器人几何与接触并未被一个坐标盒消除，故不能把合法末端位置等同于全臂关节安全，更不能把Franka米制缩放照搬到SO-101。",
          "sourceIds": [
            "env"
          ]
        },
        {
          "heading": "读到done之前已经提交动作",
          "body": "Esc监听器设置terminate标志，但固定step在发送命令、等待周期、刷新观测和算奖励后才合成done，并返回truncated=False。这个标志可以结束episode，不能从源码顺序推断它是立即截断电机命令的硬件急停。timeout或无新观测也不能靠done语义自动解决。\n\n_send_pos_command先调用_recover清错误，再发送pose；reset会清错误并执行go_to_reset，后者可能真的移动到复位姿态。这些是上游任务程序事实，不是本站推荐的通用故障处置。精读不运行源码；额外的教学仲裁器特意采用锁存与人工重新使能，避免混淆实现边界。",
          "sourceIds": [
            "env"
          ]
        },
        {
          "heading": "原创离线仲裁器只返回许可",
          "body": "下面Gate只处理整数微秒事件与一维归一化动作，不发网络请求，没有电机接口。epoch表示使能会话；停止、过期、未来观测或坏动作都会锁存halt。即便后来反馈正常，也保持关闭，必须用新的显式arm事件重新使能，且旧epoch命令继续被拒绝。\n\nage等于阈值时允许，超过阈值一微秒就拒绝，这个边界是教学约定；真实系统阈值要由时延与距离预算共同确定。数值输入必须有限且动作绝对值不超过1，检查先于更新last时间，故异常事件不会部分修改时间状态；单线程示例不声明并发或实时保证。",
          "sourceIds": [
            "ros",
            "env"
          ]
        },
        {
          "heading": "正负测试覆盖恢复而非只看主路径",
          "body": "测试先在会话1放行新鲜命令，再输入过期帧使其停机；后续正常帧仍拒绝。显式重新使能得到会话2，延迟抵达的会话1命令被拒绝；用独立实例分别试NaN、越界和倒退时间，不把一次错误后的锁存状态掩盖其他负例。\n\n真正的执行闭环仍要区分许可返回、命令发送、控制器接受与传感器确认四种事件。此代码只覆盖第一种，因此不能把输出True记为executed action或安全停止；生产还要补时间源一致性、消息认证、队列清空、物理回执与断电行为，但不在教学夹具中伪造这些能力。",
          "sourceIds": [
            "env"
          ]
        }
      ],
      "points": [
        "step",
        "terminate",
        "epoch",
        "回执"
      ],
      "codeTitle": "code_offline_permission_latch.py",
      "code": "import math\nclass Gate:\n    def __init__(self):\n        self.halt=True; self.epoch=0; self.last=-1\n    def arm(self):\n        # Explicit operator event after external checks; no physical command.\n        self.epoch+=1; self.halt=False; self.last=-1\n        return self.epoch\n    def allow(self,now,observed,action,epoch,stop=False):\n        if self.halt: return False\n        valid=(type(now)==int and type(observed)==int and now>=0 and\n               0<=observed<=now and now>=self.last and now-observed<=100000 and\n               type(action) in (float,int) and math.isfinite(action) and abs(action)<=1)\n        if stop or not valid:\n            self.halt=True; return False\n        if epoch!=self.epoch: return False\n        self.last=now\n        return True\ng=Gate();e=g.arm()\nassert g.allow(100000,0,.1,e)  # exactly threshold\nassert not g.allow(200001,100000,.1,e)\nassert not g.allow(200002,200002,.1,e)  # latched\nnew=g.arm()\nassert not g.allow(300000,300000,.1,e)\nassert g.allow(300000,300000,.1,new)\nassert not g.allow(300001,300001,.1,new,stop=True)\nfor action in [float('nan'),1.01]:\n    x=Gate();k=x.arm();assert not x.allow(1,1,action,k) and x.halt\nx=Gate();k=x.arm();assert x.allow(10,10,0,k)\nassert not x.allow(9,9,0,k) and x.halt\nassert x.last==10\nprint('offline latch, explicit rearm, stale epoch and invalid-event tests passed')\n",
      "codeNotes": [
        "整数微秒避免浮点时间边界混淆，last拒绝倒退事件。",
        "arm只是外部确认后的教学事件；无任何硬件或网络接口。"
      ],
      "exercise": {
        "prompt": "超过观测年龄阈值后，又收到健康帧，应该如何测试重新使能？",
        "steps": [
          "列明时间、分母和状态假设后手算。",
          "运行原创例子并说明真实系统尚需何种证据。"
        ],
        "solution": "先验证健康帧仍被锁存拒绝；显式arm产生新epoch，旧epoch请求必须继续拒绝，再由新epoch的新鲜请求通过。该测试只验证许可协议，不发送命令或证明真实停止。"
      },
      "quiz": {
        "question": "为什么Esc设置terminate不能当作即时硬件急停证据？",
        "hint": "指出源码顺序或算例中的具体假设。",
        "reference": "固定step发送夹爪和pose后才刷新观测并检查done；terminate结束episode的语义不证明电机即时停机。_recover只是HTTP clearerr请求，reset还可能发起复位移动。教学Gate只作离线许可，锁存和epoch避免旧请求续跑，仍需要底层确认与硬件保护。",
        "keywords": [
          "step",
          "terminate",
          "epoch",
          "回执"
        ]
      },
      "sources": [
        {
          "id": "hil",
          "label": "HIL-SERL v1",
          "url": "https://arxiv.org/html/2410.21845v1",
          "reading": "2026-12-02实读§3.3 Downstream Robotic System及附录D控制器，限参考机制、不移植Franka参数。"
        },
        {
          "id": "env",
          "label": "FrankaEnv固定源码",
          "url": "https://github.com/rail-berkeley/hil-serl/blob/c32939bccb65f3b8c43a9f9add3d322d4ab0264a/serl_robot_infra/franka_env/envs/franka_env.py",
          "reading": "固定版clip_safety_box、step、_recover、_send_pos_command、reset与go_to_reset；经API tree纠正初次错误路径后raw实读。"
        },
        {
          "id": "ros",
          "label": "ros2_control Controller Manager",
          "url": "https://control.ros.org/rolling/doc/ros2_control/controller_manager/doc/userdoc.html",
          "reading": "2026-12-02读fallback_controllers、enforce_command_limits、hardware lifecycle；Rolling开发文档非固定发布版本。"
        }
      ]
    },
    "insight": {
      "title": "在线训练准入：故障覆盖、误停与责任边界",
      "minutes": 25,
      "prerequisites": "12月1–6日HIL系统、介入、参数版本与SAC监控。",
      "connection": "今天完成HIL-SERL周安全评审；12月8日转入RECAP数据归因与迭代。",
      "intro": "以故障覆盖和误停代价制定个人项目的验证顺序。",
      "outcomes": [
        "在线训练准入：故障覆盖、误停与责任边界",
        "交付可核验离线记录与主题专属解答"
      ],
      "sections": [
        {
          "heading": "先选择能核验的实验边界",
          "body": "个人SO-101项目应把从日志回放到仿真再到真机的进入条件写清。回放成本低、可重复注入相同异常，但不包含摩擦、负载和通信真实时序；交互仿真能验证状态机与接管流程，仍需说明所用执行器、碰撞和传感器模型是否覆盖实际故障。\n\n与其增加租用GPU时间，当前更有价值的是得到同一异常下可复读的许可与停机事件链。云端训练可以异步更新，动作许可必须由本地经过验证的执行链决定；把大模型请求超时后自动切为保持上一动作，可能正好延长危险方向运动，不能视为默认安全。",
          "sourceIds": [
            "hil",
            "ros"
          ]
        },
        {
          "heading": "延迟分位数不能替代最坏情形",
          "body": "设20Hz策略每50毫秒检查一次观测，通信、判断和执行另有确定预算；只有在检查周期有保证时，才可把最长等待50毫秒纳入T。平均延迟小不代表没有偶发长尾，p99也只覆盖统计分位，剩余尾部仍需watchdog与底层停止链接住。\n\n教学将候选超时从150毫秒降为100毫秒，可能缩小等待距离，但也会提高正常抖动时的暂停率。用离线日志对阈值扫描，分别报告坏帧拦截和健康帧误停，不能把“从未放行过期帧”作为唯一目标，否则始终拒绝动作也能得到漂亮指标。",
          "sourceIds": [
            "ros"
          ],
          "formulas": [
            {
              "latex": "R_{false\\ stop}=N_{healthy,rejected}/N_{healthy}",
              "explanation": "分子是被拒绝的健康事件数，分母是全部健康事件数，均用预先独立标签；两者不是机器人成功率。"
            }
          ]
        },
        {
          "heading": "两条研究主线用于覆盖而非背书",
          "body": "StanfordVL的BEHAVIOR/OmniGibson可把任务谓词、环境状态和动作闭环连成可重复故障实例；World Labs的Marble、Atlas与R2S2R提供空间重建生成和任务变体。用生成场景评审时仍需单独确认物理、传感器与控制接口，不能用可渲染世界为安全结论背书。\n\nMeta/FAIR历史V-JEPA 2-AC与JEPA-WM预测动作条件表征，可检查模型预想后果与真实状态是否分离；AMI当前强调表征预测与可靠性方向，未发布愿景不能当现成停止控制器。RAW实验可固定控制链，注入饱和与暗部退化，比较漏检、误停及恢复，不把组织不同的工作互相归属。",
          "sourceIds": [
            "stanford",
            "world",
            "meta",
            "ami"
          ]
        },
        {
          "heading": "Agent的权限边界独立于运动边界",
          "body": "上层Agent维护任务状态、调用VLA或世界模型，随后由控制器执行动作，观测与技能结果回流后才重规划。给Agent文件和网络权限的沙箱有助于限制其改保护配置，但不能由此推导夹爪接触安全；反过来，动作限幅也不能防止它读写不该访问的数据。\n\n本周结题用一张责任表说明模型提议者、仲裁者、执行者和独立裁判，并登记延迟、恢复、人工确认与近失事件。明天RECAP回收数据时，异常中断不能被自动贴成成功，也不能把人工复位轨迹当自主策略贡献；这是可信迭代前置条件，不是多采样就能补偿的统计问题。",
          "sourceIds": [
            "hil"
          ]
        },
        {
          "heading": "选读：权限隔离的证据范围",
          "body": "Skild公开公告把Agent编写代码的工作空间与硬件服务分开，校准、限值和使能配置留在Agent不能改写的进程。对本课而言，可验证问题是普通任务代码能否绕过唯一硬件API，而不是看演示一次取饮料就认定系统整体安全；这属于权限架构的证据范围。\n\n选读只用于设计评审问题：分别测试被禁止的文件改写、未授权网络连接、越界运动请求与执行失败反馈。前三种拒绝不能证明机器人已静止，最后一种回传也不能替代人工接管流程；公告未给精确通用模型版本和完整时延协议，个人项目不据此填入虚构模型与性能。",
          "sourceIds": [
            "skild"
          ]
        }
      ],
      "points": [
        "误停",
        "RAW",
        "沙箱",
        "恢复"
      ],
      "codeTitle": "insight_false_stop_budget.py",
      "code": "def false_stops(ages,healthy,limit):\n    if len(ages)!=len(healthy) or not ages or limit<0 or any(x<0 for x in ages) or not all(type(x)==bool for x in healthy):\n        raise ValueError('event contract')\n    n=sum(healthy)\n    if n==0: raise ValueError('no healthy labels')\n    return sum(h and age>limit for age,h in zip(ages,healthy))/n\nages=[40,80,110,140,250];labels=[True,True,True,True,False]\nassert false_stops(ages,labels,150)==0\nassert false_stops(ages,labels,100)==.5\nfor args in [([],[],100),([1],[False],100),([1],[True],-1)]:\n    try: false_stops(*args)\n    except ValueError: pass\n    else: raise AssertionError('invalid assessment')\nprint('threshold 150->100ms raises labelled healthy false stops from 0 to .5')\n",
      "codeNotes": [
        "healthy标签独立于阈值，否则无法评估误停。",
        "只统计已标注事件，不能推导真实任务成功率。"
      ],
      "exercise": {
        "prompt": "四个健康事件年龄40/80/110/140ms，阈值150改100ms，误停率如何变？",
        "steps": [
          "列明时间、分母和状态假设后手算。",
          "运行原创例子并说明真实系统尚需何种证据。"
        ],
        "solution": "从0/4变2/4=.5；250ms坏事件两种阈值都拦截。不能只用坏帧拦截率选阈值，应结合延迟预算、距离与恢复成本，且所有标签在阈值选择前独立确定。"
      },
      "quiz": {
        "question": "更严格观测超时为什么可能降低任务可用性？",
        "hint": "指出源码顺序或算例中的具体假设。",
        "reference": "健康帧也可能因正常抖动超过更小阈值，因此误停率上升。应独立标健康事件，固定控制链与RAW/RGB输入条件，分别报告危险事件漏拦、健康误停、恢复与人工成本。沙箱限制权限，控制器限制运动，两者不能替代；异常轨迹进入RECAP前仍须正确归因。",
        "keywords": [
          "误停",
          "RAW",
          "沙箱",
          "恢复"
        ]
      },
      "sources": [
        {
          "id": "hil",
          "label": "HIL-SERL v1",
          "url": "https://arxiv.org/html/2410.21845v1",
          "reading": "2026-12-02实读§3.3 Downstream Robotic System及附录D控制器，限参考机制、不移植Franka参数。"
        },
        {
          "id": "env",
          "label": "FrankaEnv固定源码",
          "url": "https://github.com/rail-berkeley/hil-serl/blob/c32939bccb65f3b8c43a9f9add3d322d4ab0264a/serl_robot_infra/franka_env/envs/franka_env.py",
          "reading": "固定版clip_safety_box、step、_recover、_send_pos_command、reset与go_to_reset；经API tree纠正初次错误路径后raw实读。"
        },
        {
          "id": "ros",
          "label": "ros2_control Controller Manager",
          "url": "https://control.ros.org/rolling/doc/ros2_control/controller_manager/doc/userdoc.html",
          "reading": "2026-12-02读fallback_controllers、enforce_command_limits、hardware lifecycle；Rolling开发文档非固定发布版本。"
        },
        {
          "id": "stanford",
          "label": "StanfordVL Updates",
          "url": "https://behavior.stanford.edu/challenge/updates.html",
          "reading": "2026-12-02核读任务评测与官方导航，状态谓词不替代真实停止链。"
        },
        {
          "id": "world",
          "label": "World Labs Atlas",
          "url": "https://worldlabs.ai/atlas",
          "reading": "2026-12-02核读生成重建空间到仿真工作流，未作为物理安全实测。"
        },
        {
          "id": "meta",
          "label": "Meta V-JEPA",
          "url": "https://ai.meta.com/research/vjepa/",
          "reading": "2026-12-02核读robotic planning与动作条件预测历史成果。"
        },
        {
          "id": "ami",
          "label": "AMI Labs",
          "url": "https://amilabs.xyz/",
          "reading": "2026-12-02读representation prediction与可靠性方向，未冒称已部署控制器。"
        },
        {
          "id": "skild",
          "label": "Skild OpenShell原始公告",
          "url": "https://www.skild.ai/blogs/openshell",
          "reading": "12/2读API/沙箱与独立硬件服务边界；原始只标12/1无时分，不计严格窗新增。"
        }
      ]
    }
  }
};
