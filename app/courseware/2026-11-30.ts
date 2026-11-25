import type { AuthoredDay } from './types';

export const day91: AuthoredDay = {
  "reviewedAt": "2026-11-25",
  "revision": "逐课编写 1.0",
  "deliverable": "参考分数手算、任务分层bootstrap夹具、RAW四格预算表；35+40+25=100分钟。",
  "question": {
    "title": "归一化1.2、分层区间与RAW交互.05分别能说明什么，怎样防止在线预算混杂？",
    "summary": "将分数坐标、独立性假设与数据/表示贡献连成评测协议。",
    "keywords": [
      "参考",
      "任务轴",
      "预算",
      "RAW",
      "接管"
    ],
    "reference": "1.2是超参考回报非成功概率；分层区间固定任务并按列重采独立run，若共享多任务训练须保留run相关结构。四格差中差.05需固定数据和预算才可解释交互。算法比较同时列在线交互、训练更新、墙钟、独立run、任务成功/接管/延迟，调参不偷看最终评测。"
  },
  "lessons": {
    "foundation": {
      "title": "公平评测：参考分数、独立run与区间",
      "minutes": 35,
      "prerequisites": "已学11月29日双池与UTD，能读均值、矩阵轴及SAC/IQL的输入输出。",
      "connection": "承接offline-to-online资源记账，完成本周评测；次日进入HIL-SERL介入成本与闭环。",
      "intro": "把算法分数放回数据、预算与随机性条件中解释。",
      "outcomes": [
        "归一化",
        "独立run"
      ],
      "sections": [
        {
          "heading": "先固定比较对象，再谈谁的算法更好",
          "body": "11月29日双池学习可以用更多交互、更多梯度更新换取提升，今天要把这些额外资源拆出来。比较单位是一组训练种子在固定数据版本和交互预算下生成的策略，不能把同一策略的连续视频帧当作独立训练重复。先写数据哈希、任务实例切分、动作定义、奖励版本、交互次数和选模规则，再运行算法。\n\n例子：A用100条演示、零在线步，B用100条演示加5000步交互。B成功率高只支持带额外经验的系统更好，不能证明离线目标更好。应补A同样5000步或把结论限制为资源不同的方案对比。原数据中有失败恢复片段也应单列，不能仅用总帧数声明覆盖一致。",
          "sourceIds": [
            "course"
          ]
        },
        {
          "heading": "归一化是参考坐标，不是成功概率",
          "body": "不同任务回报尺度可能相差百倍，先指定每项任务固定的参考低分l与高分h，将原始回报R减l再除h−l。D4RL的接口返回这个比例；论文图表可能另乘100，记录时必须写清。参考来自哪版环境、哪种专家和奖励定义同样属于协议。\n\n教学任务甲参考0和100，R=50得.5；乙参考−10和10，R=0也得.5，两个任务等权均值.5。R=120在甲得到1.2，不应裁剪成1；这是超过参考高分而非120%成功。若h=l分母为零，则拒绝比较；奖励语义改了也不能沿用旧参考来制造提升。",
          "sourceIds": [
            "d4rl"
          ],
          "formulas": [
            {
              "latex": "z_{n,k}=\\frac{R_{n,k}-l_k}{h_k-l_k},\\qquad \\bar z=\\frac{1}{NK}\\sum_{n=1}^N\\sum_{k=1}^K z_{n,k}",
              "explanation": "N为独立训练run数、K为固定任务数，回报与参考同单位，z无单位；假设每任务等权、每项run数相同，参考跨度严格为正。"
            }
          ]
        },
        {
          "heading": "不确定性沿独立实验层级传播",
          "body": "设三个训练run在两个任务的归一化分数为[.2,.8]、[.4,.6]、[.6,.4]，均值都是.5。若把每行作为一个整体重采样，均值永远.5；若每个任务独立重采run，结果可以偏离.5。这两个程序在回答不同问题：前者保留跨任务的同种子相关性，后者把任务内run视为独立。\n\nrliable的分层模式默认固定任务，在每个任务列内重采run；如果实验确实共享一次多任务训练，应按训练run保留整行相关，不能机械套默认接口。本课独立列的夹具只对应每任务独立训练的假设。只有三个run时区间可能漏掉真实尾部，增加bootstrap次数不会产生新的训练证据。",
          "sourceIds": [
            "paper",
            "src"
          ]
        },
        {
          "heading": "分数摘要不能吞掉失败结构",
          "body": "均值对极大离群回报敏感，可以同时报告分层明细与IQM。手算八个分数[0,1,2,3,4,5,6,100]，均值15.125，去掉两端各两个后，IQM为(2+3+4+5)/4=3.5。这里四分之一恰好整数，非整数裁剪需要明确定义权重，不能随意取整冒充同一统计量。\n\n机器人评测还要独立报告成功判据、接管率、动作越界和P95等待。一个任务回报高可能来自频繁接管或奖励漏洞，不等于自主完成。今天形成统一资源的结果表和区间假设，明天HIL-SERL开始把人类介入也纳入经验与成本；本课不执行任何真实设备测试。",
          "sourceIds": [
            "paper",
            "course"
          ]
        }
      ],
      "points": [
        "归一化",
        "独立run",
        "区间",
        "覆盖"
      ],
      "codeTitle": "reference_score.py",
      "code": "import math\n\ndef normalized(r,lo,hi):\n    if not all(math.isfinite(x) for x in (r,lo,hi)) or hi<=lo:\n        raise ValueError('invalid reference')\n    return (r-lo)/(hi-lo)\nassert normalized(50,0,100)==normalized(0,-10,10)==.5\nassert normalized(120,0,100)==1.2\nx=[0,1,2,3,4,5,6,100]\nassert sum(x)/8==15.125 and sum(sorted(x)[2:6])/4==3.5\nfor args in [(1,0,0),(1,2,1),(float('nan'),0,1)]:\n    try: normalized(*args)\n    except ValueError: pass\n    else: raise AssertionError('bad reference accepted')\nprint('reference scale .5; no clipping 1.2; IQM 3.5')\n",
      "codeNotes": [
        "归一化比例不乘100不裁剪，额外拒绝无效参考。",
        "八元素IQM只示范整齐四分位，非上游通用实现。"
      ],
      "exercise": {
        "prompt": "参考上界从100改为200，R=50的归一化分数怎样变化？",
        "steps": [
          "手算后运行原创夹具。",
          "注入负例并解释被破坏的实验假设。"
        ],
        "solution": "归一化由(50−0)/(100−0)=.5变为(50−0)/(200−0)=.25。参考版本属于协议，必须对所有方法统一；这个坐标变化不代表策略成功率下降，也不能只修改一方后比较。"
      },
      "quiz": {
        "question": "将甲任务R=120截断为100分会丢失什么？三条run变三千帧可否缩窄训练区间？",
        "hint": "先写清比较单位和固定项。",
        "reference": "甲参考0/100时1.2是超过参考，不是成功概率；截断丢失超参考收益。三千相邻帧不是三千独立训练run，不能替代重复训练。",
        "keywords": [
          "归一化",
          "独立run",
          "区间",
          "覆盖"
        ]
      },
      "sources": [
        {
          "id": "paper",
          "label": "可靠RL评测原论文v2",
          "url": "https://arxiv.org/html/2108.13264v2",
          "reading": "2026-11-25实读§4.1–4.3：按任务分层重采样、IQM与少量独立run的局限；旧论文不是今日新增。"
        },
        {
          "id": "src",
          "label": "rliable作者源码",
          "url": "https://github.com/google-research/rliable/blob/master/rliable/library.py",
          "reading": "2026-11-25读取master移动分支；get_interval_estimates→StratifiedBootstrap→update_indices，形状[num_runs,num_tasks,...]；未安装上游。"
        },
        {
          "id": "d4rl",
          "label": "D4RL官方分数接口",
          "url": "https://github.com/Farama-Foundation/D4RL/blob/master/d4rl/offline_env.py",
          "reading": "OfflineEnv.get_normalized_score返回比例，不乘100，不裁剪；本课额外检查分母是教学保护。"
        },
        {
          "id": "course",
          "label": "Spinning Up公开研究课程",
          "url": "https://spinningup.openai.com/en/latest/spinningup/spinningup.html",
          "reading": "Doing Rigorous Research：基线预算、随机种子、调参与最终实验分开、逐项消融。"
        }
      ]
    },
    "code": {
      "title": "精读rliable：任务分层索引与统计假设",
      "minutes": 40,
      "prerequisites": "已学11月29日双池与UTD，能读均值、矩阵轴及SAC/IQL的输入输出。",
      "connection": "承接offline-to-online资源记账，完成本周评测；次日进入HIL-SERL介入成本与闭环。",
      "intro": "从真实统计库调用链追到每个任务列的采样索引。",
      "outcomes": [
        "任务轴",
        "重采样"
      ],
      "sections": [
        {
          "heading": "真实调用链从矩阵到区间",
          "body": "rliable.library.get_interval_estimates接受方法名到分数矩阵的字典。对ndarray输入，它创建StratifiedBootstrap，先对原始scores调用func得点估计，再让conf_int重复调用同一统计函数形成区间。列表输入则走StratifiedIndependentBootstrap，适于不同run数的多数组统计，不能仅凭变量名认定它是在做配对差。\n\n矩阵约定为[N,K,...]，第0轴是run，第1轴是任务。若误传转置，程序可能仍给数值，却把两个任务当两次训练，区间回答了错误问题。教学函数因此要求权重长度等于任务列数、至少两行且全部有限；真实项目还应以manifest核对任务名和run身份。",
          "sourceIds": [
            "src"
          ]
        },
        {
          "heading": "update_indices的广播保持任务列",
          "body": "StratifiedBootstrap._get_strata_indices为任务及后续轴构造网格；update_indices产生与输入同形的run索引，配上固定任务列完成有放回采样。task_bootstrap=False保留任务集合，True另外重采任务，以检查对任务选择的敏感性。不能把后者区间解释成固定SO-101任务的运行波动。\n\n下面原创PyTorch实现只保留二维矩阵、固定任务、加权均值和percentile区间。它没有复现arch库的BCa、任务重采样、任意高阶输入或不同run数列表；随机生成器独立可复现也不等于与上游逐样本相同。它用于理解索引，不能作为上游性能复现报告。",
          "sourceIds": [
            "src"
          ]
        },
        {
          "heading": "先用可手算矩阵检验，再引入随机数",
          "body": "代码先创建[3,2]示例，权重[.5,.5]，point=.5；torch.randint产生[reps,N,K]索引，列索引通过广播只选择对应任务，得到每个重采样的列均值，再按预设权重归约。所有原始值在.2到.8，因此任意重采样均值也必须在这一区间。\n\n正例重复使用seed7检查输出完全相同，并用每列常数[.2,.8]验证区间必退化为.5。这个退化不表示研究系统毫无不确定性，只表明合成样本没有呈现run差异。负例加入NaN、单行、错误权重及负权重，必须在采样前拒绝，避免静默生成漂亮结果。",
          "sourceIds": [
            "src"
          ]
        },
        {
          "heading": "配对差和独立比较须分开实现",
          "body": "同一组固定评测场景可以减少两策略差值噪声，但相同整数seed并不保证训练轨迹配对有效。若确有共同随机数设计，计算两策略差值应共享重采索引；若两组训练独立，需分别重采，不能相减后再宣称配对。今日夹具只对一个策略的聚合均值估区间，没有两算法显著性测试。\n\n运行顺序为shape和有限性、任务权重、索引广播、点估计、percentile。用flatten后全局抽样的错误版本会让容易任务出现得更多，破坏固定任务比例；用整行采样则保留另一种相关结构，不能笼统称任何行采样都是bug。解释差别比记住API名称更重要。",
          "sourceIds": [
            "src",
            "paper"
          ]
        }
      ],
      "points": [
        "任务轴",
        "重采样",
        "相关性",
        "percentile"
      ],
      "codeTitle": "stratified_fixture.py",
      "code": "import torch\n\ndef interval(x,w,seed=7,reps=1000):\n    x=torch.as_tensor(x,dtype=torch.float64)\n    w=torch.as_tensor(w,dtype=torch.float64)\n    if x.ndim!=2 or x.shape[0]<2 or x.shape[1]<1 or not torch.isfinite(x).all():\n        raise ValueError('need finite runs x tasks')\n    if w.shape!=(x.shape[1],) or not torch.isfinite(w).all() or (w<0).any() or not torch.isclose(w.sum(),torch.tensor(1.,dtype=w.dtype)):\n        raise ValueError('invalid task weights')\n    if reps<2: raise ValueError('too few draws')\n    g=torch.Generator().manual_seed(seed)\n    idx=torch.randint(x.shape[0],(reps,*x.shape),generator=g)\n    draws=(x[idx,torch.arange(x.shape[1])].mean(1)*w).sum(-1)\n    return (x.mean(0)*w).sum(),torch.quantile(draws,torch.tensor([.025,.975],dtype=x.dtype))\nx=torch.tensor([[.2,.8],[.4,.6],[.6,.4]],dtype=torch.float64)\np,ci=interval(x,[.5,.5]);p2,ci2=interval(x,[.5,.5])\nassert torch.isclose(p,torch.tensor(.5,dtype=p.dtype)) and torch.equal(ci,ci2)\nassert .2<=ci[0]<=ci[1]<=.8\n_,flat=interval([[.2,.8],[.2,.8],[.2,.8]],[.5,.5])\nassert torch.allclose(flat,torch.tensor([.5,.5],dtype=flat.dtype))\nfor a,b in [([[1,2]],[.5,.5]),([[1,2],[3,float('nan')]],[.5,.5]),(x,[1.]),(x,[-1.,2.])]:\n    try: interval(a,b)\n    except ValueError: pass\n    else: raise AssertionError('bad design accepted')\nprint('stratified point',p.item(),'interval',ci.tolist())\n",
      "codeNotes": [
        "二维固定任务均值夹具，省略arch和其他区间方法。",
        "局部Generator验证自身重现；不声称复现上游随机流。"
      ],
      "exercise": {
        "prompt": "把输入转置为[2,3]但仍传两个任务权重会怎样？",
        "steps": [
          "手算后运行原创夹具。",
          "注入负例并解释被破坏的实验假设。"
        ],
        "solution": "转置后夹具把3列当3个任务，与原来两个权重不匹配而拒绝。若同时错误传三个权重仍可能运行，因此还要核对manifest中的任务名、独立run身份和训练设计；shape检查不证明统计含义。"
      },
      "quiz": {
        "question": "为何三行均值全.5，按任务分层重采样仍可产生非退化区间？",
        "hint": "先写清比较单位和固定项。",
        "reference": "分层索引在每列独立重采run，组合不再对应原来整行。整行重采保留跨任务相关性，适用于另一种设计；先声明独立层级。",
        "keywords": [
          "任务轴",
          "重采样",
          "相关性",
          "percentile"
        ]
      },
      "sources": [
        {
          "id": "paper",
          "label": "可靠RL评测原论文v2",
          "url": "https://arxiv.org/html/2108.13264v2",
          "reading": "2026-11-25实读§4.1–4.3：按任务分层重采样、IQM与少量独立run的局限；旧论文不是今日新增。"
        },
        {
          "id": "src",
          "label": "rliable作者源码",
          "url": "https://github.com/google-research/rliable/blob/master/rliable/library.py",
          "reading": "2026-11-25读取master移动分支；get_interval_estimates→StratifiedBootstrap→update_indices，形状[num_runs,num_tasks,...]；未安装上游。"
        },
        {
          "id": "d4rl",
          "label": "D4RL官方分数接口",
          "url": "https://github.com/Farama-Foundation/D4RL/blob/master/d4rl/offline_env.py",
          "reading": "OfflineEnv.get_normalized_score返回比例，不乘100，不裁剪；本课额外检查分母是教学保护。"
        },
        {
          "id": "course",
          "label": "Spinning Up公开研究课程",
          "url": "https://spinningup.openai.com/en/latest/spinningup/spinningup.html",
          "reading": "Doing Rigorous Research：基线预算、随机种子、调参与最终实验分开、逐项消融。"
        }
      ]
    },
    "insight": {
      "title": "隔离数据、表示与调度贡献的实验账",
      "minutes": 25,
      "prerequisites": "已学11月29日双池与UTD，能读均值、矩阵轴及SAC/IQL的输入输出。",
      "connection": "承接offline-to-online资源记账，完成本周评测；次日进入HIL-SERL介入成本与闭环。",
      "intro": "用四格消融把传感器经验转为可检验的项目证据。",
      "outcomes": [
        "预算",
        "RAW"
      ],
      "sections": [
        {
          "heading": "同数据预算与同算力预算分别回答问题",
          "body": "为个人项目做两个表：固定100条演示与5000步仿真交互的性能表，和固定单卡两小时训练的性能表。高UTD方案可能在前表占优，在后表因计算昂贵而落后。两表保留墙钟、梯度更新、数据解码时间和GPU型号，不能把云卡型号差异写成算法优势。\n\nMac上先运行合成矩阵和数据审计，租用4090时只比较两个最有解释力的假设，例如固定encoder的BC与IQL；重复run成本不足时宁可报告证据不足，也不选最优一次。调参试验与最终隐藏评测分开，避免多次看同一测试集后挑checkpoint。",
          "sourceIds": [
            "course"
          ]
        },
        {
          "heading": "把RAW价值分成表示收益和采集收益",
          "body": "设计二维消融：输入RGB/RAW与数据常规覆盖/增加反光恢复覆盖。四格都使用相同轨迹切分、动作、在线步和评测权重，RAW额外存储与预处理耗时单列。只有同数据格之间的差异才接近表示贡献；增加恢复日志的差异反映数据贡献，交互项则提示两者相互依赖。\n\n教学四格成功率依次为.50、.60、.65、.80。RAW在常规覆盖上增.10，在扩充覆盖上增.15；差中差为.05。该量在成功率尺度上是交互，不是自动证明物理因果；仍要控制曝光、标定、任务实例和训练预算，并报告每格独立run区间。",
          "sourceIds": [
            "course"
          ],
          "formulas": [
            {
              "latex": "\\Delta_{\\rm int}=(S_{\\rm RAW,rich}-S_{\\rm RGB,rich})-(S_{\\rm RAW,base}-S_{\\rm RGB,base})",
              "explanation": "S为相同协议成功比例，无单位；示例(.80−.65)−(.60−.50)=.05，即5个百分点；是预设合成算例。"
            }
          ]
        },
        {
          "heading": "双研究路线必须先对齐输出对象",
          "body": "StanfordVL的BEHAVIOR/OmniGibson提供交互任务与谓词评测，World Labs的R2S2R扩展真实任务的仿真变体；生成空间本身不是策略成功率。今日StanfordVL启用Newton子集测试的更新也不意味着全后端数值一致，需要报告具体测试覆盖与排除项。给后续毕业项目保留physics/render/task版本字段。\n\nMeta/FAIR V-JEPA动作条件预测以未来表征代价选择动作，评测时应把预测误差与执行成功分列；AMI Labs当前方向强调表征预测和可靠性，官网愿景不能填入模型成绩表。比较世界模型与直接策略时，必须统一动作执行者、感知输入、规划次数与交互预算，不能比较一边目标图距离和另一边真实成功。",
          "sourceIds": [
            "behavior",
            "world",
            "meta",
            "ami"
          ]
        },
        {
          "heading": "Agent闭环要记账到每次工具与接管",
          "body": "高层Agent可读失败摘要并调用VLA技能或世界模型规划，低层控制器实际执行，观测再回流状态记忆。评测需把任务分解时间、工具调用延迟、重规划和人工接管全部计入；人类代为纠错后成功要明确标记 assisted，不能和全自主成功混合。浏览器Agent或离线日志分析不属于机器人闭环实测。\n\n一个可评审方案是固定任务实例与总时限，分别比较无Agent技能策略和带Agent调度的系统，记录成功、P95决策等待、失败恢复与越界。新增调度器也许提高恢复却拖慢简单任务，先报告代价再决定采用。明天HIL-SERL用介入日志细化这一成本账，本课只输出实验设计，不代替学习者采集或打卡。",
          "sourceIds": [
            "course",
            "meta"
          ]
        }
      ],
      "points": [
        "预算",
        "RAW",
        "交互项",
        "接管"
      ],
      "codeTitle": "raw_factorial.py",
      "code": "import math\n\ndef interaction(rgb_base,raw_base,rgb_rich,raw_rich):\n    v=(rgb_base,raw_base,rgb_rich,raw_rich)\n    if not all(math.isfinite(x) and 0<=x<=1 for x in v):\n        raise ValueError('invalid success proportions')\n    return (raw_rich-rgb_rich)-(raw_base-rgb_base)\nassert math.isclose(interaction(.5,.6,.65,.8),.05)\nassert math.isclose(interaction(.5,.6,.7,.8),0,abs_tol=1e-12)\ntry: interaction(.5,.6,.7,1.1)\nexcept ValueError: pass\nelse: raise AssertionError('rate > 1 accepted')\nbudget={'A':(100,0),'B':(100,5000)}\nassert budget['A']!=budget['B']\nprint('interaction .05; unequal online budgets cannot isolate algorithm')\n",
      "codeNotes": [
        "仅合成成功率四格，未运行机器人实验。",
        "负例拒绝概率越界，预算断言提醒结论范围。"
      ],
      "exercise": {
        "prompt": "若RAW常规.60、RGB常规.50，丰富数据两者.80/.70，交互项多少？",
        "steps": [
          "手算后运行原创夹具。",
          "注入负例并解释被破坏的实验假设。"
        ],
        "solution": "交互项(.80−.70)−(.60−.50)=0。RAW在两种数据覆盖下都提升10个百分点，因此零交互表示加性收益，并非RAW无价值；还需重复run和相同曝光/预算，才能评估稳定性。"
      },
      "quiz": {
        "question": "四格成功率.50/.60/.65/.80中的.05，何时不能解释成RAW物理因果？",
        "hint": "先写清比较单位和固定项。",
        "reference": "差中差.05是成功率尺度交互；若曝光、轨迹、在线步或控制器改变，就有混杂。需固定四格预算、独立run、闭环成功与接管成本。",
        "keywords": [
          "预算",
          "RAW",
          "交互项",
          "接管"
        ]
      },
      "sources": [
        {
          "id": "paper",
          "label": "可靠RL评测原论文v2",
          "url": "https://arxiv.org/html/2108.13264v2",
          "reading": "2026-11-25实读§4.1–4.3：按任务分层重采样、IQM与少量独立run的局限；旧论文不是今日新增。"
        },
        {
          "id": "src",
          "label": "rliable作者源码",
          "url": "https://github.com/google-research/rliable/blob/master/rliable/library.py",
          "reading": "2026-11-25读取master移动分支；get_interval_estimates→StratifiedBootstrap→update_indices，形状[num_runs,num_tasks,...]；未安装上游。"
        },
        {
          "id": "d4rl",
          "label": "D4RL官方分数接口",
          "url": "https://github.com/Farama-Foundation/D4RL/blob/master/d4rl/offline_env.py",
          "reading": "OfflineEnv.get_normalized_score返回比例，不乘100，不裁剪；本课额外检查分母是教学保护。"
        },
        {
          "id": "course",
          "label": "Spinning Up公开研究课程",
          "url": "https://spinningup.openai.com/en/latest/spinningup/spinningup.html",
          "reading": "Doing Rigorous Research：基线预算、随机种子、调参与最终实验分开、逐项消融。"
        },
        {
          "id": "behavior",
          "label": "StanfordVL Newton测试固定更新",
          "url": "https://github.com/StanfordVL/BEHAVIOR-1K/commit/b625f6ac7d17dea53a2a63546dde9ee69f803cca",
          "reading": "2026-11-25实读补丁；后端子集测试，不代表全量物理/渲染等价。"
        },
        {
          "id": "world",
          "label": "World Labs研究索引",
          "url": "https://worldlabs.ai/blog",
          "reading": "2026-11-25核对Atlas11月12及R2S2R7月28；与StanfordVL分属。"
        },
        {
          "id": "meta",
          "label": "Meta V-JEPA 2官方页",
          "url": "https://ai.meta.com/research/vjepa/",
          "reading": "动作条件预测与目标图规划，历史Meta/FAIR谱系，不写作AMI新模型。"
        },
        {
          "id": "ami",
          "label": "AMI Labs官方方向",
          "url": "https://amilabs.xyz/",
          "reading": "表征空间预测、动作条件世界模型、安全与可靠性；本轮无可核新模型成绩。"
        }
      ]
    }
  }
};
