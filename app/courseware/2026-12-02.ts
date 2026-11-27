import type { AuthoredDay } from './types';

export const day93: AuthoredDay = {
  "reviewedAt": "2026-11-27",
  "revision": "逐课编写 1.0",
  "deliverable": "混合分布概率账、嵌套replay夹具及演示曝光预算；35+40+25=100分钟。",
  "question": {
    "title": "两池重叠与高更新率为何会制造经验变多的错觉？",
    "summary": "连接事件身份、半半batch和曝光预算。",
    "keywords": [
      "事件",
      "重叠",
      "曝光",
      "batch",
      "覆盖"
    ],
    "reference": "两池各半只描述batch位置，同一介入事件可以经两条路径被抽。demo2条、online8条时重叠事件质量.25+.0625=.3125；独立环境事件仍按ID计。B256/U4/H500/alpha.5/ND128使单demo期望曝光2000次，不等于2000次新交互。先查覆盖、标签与留出误差，再调更新率；保持自主评测分母。"
  },
  "lessons": {
    "foundation": {
      "title": "演示经验如何进入replay分布与价值传播",
      "minutes": 35,
      "prerequisites": "已学12月1日执行动作归因、11月29日离线在线过渡与SAC的critic损失。",
      "connection": "从组件流向进入采样分布；12月3日再处理奖励分类器误判，今天先固定奖励标签。",
      "intro": "从单事件概率理解半半采样的收益与边界。",
      "outcomes": [
        "混合分布",
        "单事件"
      ],
      "sections": [
        {
          "heading": "演示初始化的是经验支持，不必等于行为预训练",
          "body": "假设夹取任务的在线策略最初总在桌面乱动，稀疏成功奖励几乎全为零。预先放入一段成功演示，让critic能见到成功前的状态、动作和后果，提供价值传播的起点。它增加可学习的支持区域，却没有保证策略已经学会复现该轨迹；把“池里有专家”说成“actor已被专家初始化”会误判上线条件。\n\nRLPD讨论无专门预训练的在线学习，HIL-SERL将演示和后续介入用于训练。今天固定合成奖励与终止标签，只看数据如何被选进batch；作者实现与LeRobot版本各自配置不可互换。交付物是可逐项算清的采样账，不是启动机械臂后观察是否碰巧成功。",
          "sourceIds": [
            "rlpd",
            "hil"
          ]
        },
        {
          "heading": "混合分布把小池事件放大到多大",
          "body": "令demo池有20条、在线池有980条。若合成一个大池均匀采样，每条demo与在线事件概率相同；若batch一半来自各池，单条demo事件的被抽概率远大于在线。这里的“偏”是有意改变训练权重，不是程序错误；它让有限成功片段在在线数据增长后仍持续参与更新。\n\n下式先均匀选来源，再在来源内均匀选事件。假设每个池内有放回采样且损失逐样本平均，则demo单事件权重为.5/20=.025，在线为.5/980，倍率49。这个倍率不等于成功率提升49倍；它只描述梯度估计的采样质量，既不改变采集数量也不创造新状态覆盖。",
          "sourceIds": [
            "rlpd"
          ],
          "formulas": [
            {
              "latex": "q(i)=\\begin{cases}\\alpha/N_D&i\\in D\\\\(1-\\alpha)/N_R&i\\in R\\end{cases},\\quad \\frac{q_D}{q_R}=\\frac{\\alpha N_R}{(1-\\alpha)N_D}",
              "explanation": "D/R分别为demo与在线来源、N为条数、alpha为demo抽样比例；两池事件暂视为不同。alpha=.5、ND=20、NR=980时，单条demo抽样质量是在线的49倍，无量纲。"
            }
          ]
        },
        {
          "heading": "介入同时入两池时必须按事件合并概率",
          "body": "12月1日已经看到人工纠偏transition进入两池。今天把事件身份带进计算：同一事件在demo池和在线池都存在时，其总抽样质量来自两条路径的相加，而不是把它当两次独立环境交互。若demo池2条、在线池8条，半半采样时某重叠事件质量是.25+.0625=.3125。\n\n池内重复与轨迹相关性也会降低有效信息量。连续20帧几乎一样的夹爪静止画面，即使抽取多次也不能替代20次独立复位。训练可允许重复抽样，评测置信区间却需要以独立episode或运行作为单位；不要把训练batch大小拿来做自主成功率的分母。",
          "sourceIds": [
            "hil",
            "train"
          ]
        },
        {
          "heading": "损失期望改变后如何解释稳定性",
          "body": "critic平方残差的均值估计的是混合分布下的目标，而不是自然在线访问频率。demo残差4、在线残差1，半半平均得到2.5；若demo比例只有.02，目标为1.06。残差更大不意味着演示更差，可能只是当前Q尚未学到稀疏成功附近的价值，两种分布下的标量loss不宜直接横比。\n\nRLPD还强调critic数值约束和更新设计，所以只照抄50/50并不能承诺稳定。教学例把事件概率、期望loss和非法空池分别测试，不训练任何神经网络。练习之后再检查成功演示有没有覆盖接近失败的恢复状态；缺少覆盖时，提升采样倍率只会反复看同一盲区。",
          "sourceIds": [
            "rlpd"
          ]
        }
      ],
      "points": [
        "混合分布",
        "单事件",
        "重叠",
        "期望损失"
      ],
      "codeTitle": "mixture_mass.py",
      "code": "import math\n\ndef mixture(nd,nr,alpha):\n    if type(nd) is not int or type(nr) is not int or nd<=0 or nr<=0:\n        raise ValueError('both pools need events')\n    if not math.isfinite(alpha) or not 0<=alpha<=1: raise ValueError('alpha')\n    return alpha/nd,(1-alpha)/nr\npd,pr=mixture(20,980,.5)\nassert math.isclose(pd/pr,49) and math.isclose(20*pd+980*pr,1)\nassert math.isclose(.5*4+.5*1,2.5)\nassert math.isclose(.02*4+.98*1,1.06)\na,b=mixture(2,8,.5)\nassert math.isclose(a+b,.3125)  # same event, two routes\nfor args in [(0,8,.5),(2,8,float('nan')),(2,8,1.1)]:\n    try: mixture(*args)\n    except ValueError: pass\n    else: raise AssertionError('invalid mixture accepted')\nprint('event mass, loss expectation and empty-pool guards passed')\n",
      "codeNotes": [
        "mixture返回每来源单事件质量，按池大小求和为1；重叠事件合并两条路径。",
        "正例验证49倍与2.5，负例拒绝空池、越界比例和NaN；不实现SAC。"
      ],
      "exercise": {
        "prompt": "demo=10、online=90，半半采样时单事件权重比是多少？",
        "steps": [
          "先写事件概率、样本轴与单位，再计算结果。",
          "运行正负例并解释拒绝输入的原因。"
        ],
        "solution": "demo为.5/10=.05，在线为.5/90，倍率9。若某事件同时在两池，应把两路径概率相加；倍率不是独立交互数或策略收益倍数。"
      },
      "quiz": {
        "question": "为何半半采样不能解释为演示和在线各贡献一半独立经验？",
        "hint": "区分采集事实、抽样分布和优化目标。",
        "reference": "半半只约束抽样来源比例，同一介入可出现在两池且重复被抽。独立经验按物理事件身份统计，轨迹内还存在相关性；混合目标不会自动消除Q高估，仍需数值稳定设计与自主闭环验证。",
        "keywords": [
          "混合分布",
          "单事件",
          "重叠",
          "期望损失"
        ]
      },
      "sources": [
        {
          "id": "rlpd",
          "label": "RLPD原论文v2",
          "url": "https://arxiv.org/html/2302.02948v2",
          "reading": "2026-11-27实读§4.1–4.3：对称采样、LayerNorm与高更新率的职责；半半采样不单独保证稳定。"
        },
        {
          "id": "hil",
          "label": "HIL-SERL原论文v1",
          "url": "https://arxiv.org/html/2410.21845v1",
          "reading": "2024-10-29版本；2026-11-27读§3.4–3.5，演示与介入双池。"
        },
        {
          "id": "train",
          "label": "作者train_rlpd入口",
          "url": "https://github.com/rail-berkeley/hil-serl/blob/main/examples/train_rlpd.py",
          "reading": "2026-11-27实读main移动分支main的demo_path/insert及learner的training_starts、get_iterator、concat_batches、cta_ratio；未执行上游。"
        },
        {
          "id": "concat",
          "label": "作者batch递归拼接",
          "url": "https://github.com/rail-berkeley/hil-serl/blob/main/serl_launcher/serl_launcher/utils/train_utils.py",
          "reading": "concat_batches沿axis递归处理dict、拼接数组；_unpack对堆叠图像拆obs/next_obs，不是沿时间拼两来源。"
        }
      ]
    },
    "code": {
      "title": "递归拼接demo与online：核验batch轴及来源",
      "minutes": 40,
      "prerequisites": "已学12月1日执行动作归因、11月29日离线在线过渡与SAC的critic损失。",
      "connection": "从组件流向进入采样分布；12月3日再处理奖励分类器误判，今天先固定奖励标签。",
      "intro": "沿真实learner调用链建立最小嵌套采样器。",
      "outcomes": [
        "batch轴",
        "concat_batches"
      ],
      "sections": [
        {
          "heading": "先找到数据加载与训练启动的两个门",
          "body": "作者main先建立demo_buffer，沿demo_path读取transition并insert，再恢复已有buffer片段。learner等待的是replay_buffer达到training_starts；“在线达到门槛”并不自动保证demo池非空。教学实现把两池都非空作为显式契约，避免直到迭代器内部才发现采样失败。\n\n原作者入口使用pickle加载本地轨迹，阅读该路径是为了理解生命周期，本课不加载网上下载的pickle，也不运行作者服务。模型参数checkpoint、demo数据文件、在线缓冲是三个恢复对象，恢复一个不能推断其他两个同步。演示的成功标签也不是文件名带demo就天然可信。\n\n今日LeRobot新增离线转换等待队列模式：demo装载之前先核视频帧数与表格长度。默认丢帧与离线背压服务不同截止要求；不能为了保住训练数据把等待模式直接塞进实时控制环。此项仅延伸阅读，本课仍只运行内存采样夹具。",
          "sourceIds": [
            "train",
            "encode"
          ]
        },
        {
          "heading": "拼接的是batch轴而不是动作时间轴",
          "body": "learner给两个get_iterator各传batch_size//2，然后调用concat_batches。train_utils中的函数递归进入observations这类嵌套字典，把叶子数组沿axis=0拼接。若每源图像为[4,1,3,8,8]，结果是[8,1,3,8,8]；其中1是示意历史长度，不能沿它拼出虚假的连续视频。\n\n本课用嵌套state和一维action替代像素，严格验证键集合、dtype、尾部shape及有限数值。PyTorch torch.cat沿首轴表达同样的数据契约，随后添加source向量说明每行来自哪里。这是教学审计扩展，上游concat并没有默认创建这个标签；不能据此声称原仓已防止数据泄漏。",
          "sourceIds": [
            "concat",
            "train"
          ]
        },
        {
          "heading": "半半batch与多次critic更新是两个旋钮",
          "body": "作者cta_ratio控制每轮先进行若干critic-only更新，再一次联合critic/actor/temperature更新；每次都重新取得两池batch。增加这个比率会增加对既有数据的消费次数，却不会增加新环境transition。本课仅执行一次合成loss反传，不实现SAC、目标网络、熵温度或JAX图像压缩。\n\n设batch为8，半半各4；每轮两次critic更新就消费16个样本位置，其中8个来自demo，但它们可能只有两个不同事件。有放回抽样允许同一条重复，不能要求unique数等于4。教学另设固定Generator使两次种子相同时重现索引；随机性可复现也不等于不同种子结果稳定。",
          "sourceIds": [
            "train"
          ]
        },
        {
          "heading": "负例检查要在拼接和反传之前",
          "body": "mix先拒绝空池、奇数batch和不一致结构；cat要求两来源每个叶子的尾部shape与dtype一致。这样避免把[4,1]动作与[4,2]动作意外拼接，或让整数动作在隐式转换后进入critic。例子只覆盖CPU内存夹具，不验证上游分布式、GPU吞吐和图像环形池正确性。\n\n正例断言输出[8,2]状态、[8,1]动作、来源4/4以及相同种子重现；合成critic损失必须有限且梯度存在。故意删键、改动作维度或传入空池都应抛ValueError，测试失败必须修契约。观察source只是检查拼接结果，不拿它作为模型输入，避免策略学到现实不存在的来源捷径。",
          "sourceIds": [
            "concat"
          ]
        }
      ],
      "points": [
        "batch轴",
        "concat_batches",
        "来源",
        "有放回"
      ],
      "codeTitle": "nested_replay_mix.py",
      "code": "import torch\n\ndef cat(a,b):\n    if isinstance(a,dict):\n        if not isinstance(b,dict) or a.keys()!=b.keys(): raise ValueError('keys')\n        return {k:cat(a[k],b[k]) for k in a}\n    if not isinstance(b,torch.Tensor) or a.dtype!=b.dtype or a.shape[1:]!=b.shape[1:]:\n        raise ValueError('leaf contract')\n    if not torch.isfinite(a).all() or not torch.isfinite(b).all(): raise ValueError('finite')\n    return torch.cat([a,b],dim=0)\ndef mix(d,r,batch,seed):\n    if type(batch) is not int or batch<=0 or batch%2: raise ValueError('even batch')\n    nd=len(d['actions']);nr=len(r['actions'])\n    if min(nd,nr)==0: raise ValueError('empty pool')\n    g=torch.Generator().manual_seed(seed)\n    di=torch.randint(nd,(batch//2,),generator=g);ri=torch.randint(nr,(batch//2,),generator=g)\n    def take(x,idx): return {k:take(v,idx) for k,v in x.items()} if isinstance(x,dict) else x[idx]\n    out=cat(take(d,di),take(r,ri))\n    out['source']=torch.tensor([1]*(batch//2)+[0]*(batch//2))\n    return out\ndef pool(n,actdim=1):\n    return {'observations':{'state':torch.arange(n*2,dtype=torch.float32).reshape(n,2)},'actions':torch.zeros(n,actdim)}\nd=pool(2);r=pool(8)\na=mix(d,r,8,7);b=mix(d,r,8,7)\nassert a['observations']['state'].shape==(8,2) and a['actions'].shape==(8,1)\nassert a['source'].sum()==4 and torch.equal(a['observations']['state'],b['observations']['state'])\nw=torch.tensor(.1,requires_grad=True)\nloss=(w*a['observations']['state'][:,0]-a['actions'][:,0]).square().mean()\nloss.backward();assert torch.isfinite(loss) and torch.isfinite(w.grad)\nfor bad,batch in [(pool(0),8),(pool(8,2),8),(r,7),({'actions':torch.zeros(8,1)},8)]:\n    try: mix(d,bad,batch,7)\n    except ValueError: pass\n    else: raise AssertionError('bad batch accepted')\nprint('nested mix, source counts, determinism and backward passed')\n",
      "codeNotes": [
        "take按统一索引取出整行嵌套字段；cat递归核键、dtype、尾shape与有限值。",
        "source仅审计不输入critic；固定seed正例和空池/奇数/错shape/缺键负例均执行。"
      ],
      "exercise": {
        "prompt": "每池采4条状态[4,2]，沿axis=1拼成[4,4]为何不符合训练语义？",
        "steps": [
          "先写事件概率、样本轴与单位，再计算结果。",
          "运行正负例并解释拒绝输入的原因。"
        ],
        "solution": "每行应是一条transition，来源增加应增加行数而非状态维度。正确沿axis=0得到[8,2]，动作与奖励也要保持相同行序；沿axis=1会伪造四维状态且丢失样本身份。"
      },
      "quiz": {
        "question": "demo只有两条时，能否无放回抽四条并保持本课采样契约？",
        "hint": "区分采集事实、抽样分布和优化目标。",
        "reference": "不能。契约采用有放回抽样，两条可被重复使用而保持四个batch位置；无放回只能至多取两条。增加来源标签用于审计不会制造新事件，固定随机种子仅保证同实现内索引复现。",
        "keywords": [
          "batch轴",
          "concat_batches",
          "来源",
          "有放回"
        ]
      },
      "sources": [
        {
          "id": "rlpd",
          "label": "RLPD原论文v2",
          "url": "https://arxiv.org/html/2302.02948v2",
          "reading": "2026-11-27实读§4.1–4.3：对称采样、LayerNorm与高更新率的职责；半半采样不单独保证稳定。"
        },
        {
          "id": "hil",
          "label": "HIL-SERL原论文v1",
          "url": "https://arxiv.org/html/2410.21845v1",
          "reading": "2024-10-29版本；2026-11-27读§3.4–3.5，演示与介入双池。"
        },
        {
          "id": "train",
          "label": "作者train_rlpd入口",
          "url": "https://github.com/rail-berkeley/hil-serl/blob/main/examples/train_rlpd.py",
          "reading": "2026-11-27实读main移动分支main的demo_path/insert及learner的training_starts、get_iterator、concat_batches、cta_ratio；未执行上游。"
        },
        {
          "id": "concat",
          "label": "作者batch递归拼接",
          "url": "https://github.com/rail-berkeley/hil-serl/blob/main/serl_launcher/serl_launcher/utils/train_utils.py",
          "reading": "concat_batches沿axis递归处理dict、拼接数组；_unpack对堆叠图像拆obs/next_obs，不是沿时间拼两来源。"
        },
        {
          "id": "encode",
          "label": "LeRobot离线无丢帧模式固定提交",
          "url": "https://github.com/huggingface/lerobot/commit/affbf201f5cc08c1e5c108777e4830c26279e4bc",
          "reading": "2026-11-27实读create/resume→_build_streaming_encoder→feed_frame及满队列测试；离线模式非当天必跑。"
        }
      ]
    },
    "insight": {
      "title": "成功经验曝光预算：何时补覆盖而非加更新",
      "minutes": 25,
      "prerequisites": "已学12月1日执行动作归因、11月29日离线在线过渡与SAC的critic损失。",
      "connection": "从组件流向进入采样分布；12月3日再处理奖励分类器误判，今天先固定奖励标签。",
      "intro": "把小演示池、个人算力与感知覆盖联系起来。",
      "outcomes": [
        "曝光",
        "覆盖"
      ],
      "sections": [
        {
          "heading": "小演示池的收益与过度曝光代价",
          "body": "少量成功轨迹让稀疏奖励不再完全缺席，固定来源比例还能防止在线失败样本越来越多后淹没成功附近的监督。但反复抽到同一视角和同一背景，会让critic把特定曝光、桌布或人工手部当成价值线索；增加更新率可能更快记住这些捷径，而非得到更强恢复能力。\n\n对拥有RAW经验的学习者，先保持动作、奖励和数据划分一致，按亮度、模糊、材质分组审计演示覆盖。第一项收益是能把感知缺陷与样本稀少分开；代价是分组以后每格独立episode更少，估计更不稳定。合成程序的通过只支持采样机制，不能证明换RAW会改善真机成功率。",
          "sourceIds": [
            "rlpd"
          ]
        },
        {
          "heading": "用曝光预算连接算力与采集预算",
          "body": "令每个新环境步做U次critic更新，每次batch大小B、demo比例alpha，演示池ND条。在均匀有放回假设下，每步每条demo期望被使用alpha乘B乘U除ND次；这叫期望曝光，单位是样本使用次数/事件/环境步，不是覆盖率，也不是有效独立样本量。\n\n教学设B=256、U=4、alpha=.5、ND=128，则每新步每条demo平均曝光4次，500新步为2000次。预算容易复用到租用4090的训练估算，却不能从该数字推断每秒吞吐。提高ND到256会减半单事件曝光，前提是真正新增不同经验，而不是把文件复制一份再自称扩充。",
          "sourceIds": [
            "rlpd"
          ],
          "formulas": [
            {
              "latex": "E_D=\\frac{\\alpha B U H}{N_D}",
              "explanation": "ED为H个新环境步内单条demo的期望使用次数，B是每次更新的batch、U是每新步critic更新次数。256×4×500×.5/128=2000；假设池大小固定且每次独立均匀抽样。"
            }
          ]
        },
        {
          "heading": "两条研究主线进入来源设计而非混写奖励",
          "body": "StanfordVL的BEHAVIOR-1K与OmniGibson提供任务定义和交互环境，可把reset状态、目标谓词与恢复阶段变成数据切片；World Labs的Marble、Atlas与R2S2R提供空间生成与环境变体思路。若将仿真片段加入demo池，必须保存来源和物理配置；图像看起来真实不能直接按真机成功计数。\n\nMeta/FAIR的I-JEPA、V-JEPA 2/2.1、2-AC和JEPA-WM属于历史表征预测与规划谱系；AMI Labs当前方向是表征空间预测和可靠决策。冻结表征做亮度探针可以研究demo覆盖，但预测目标embedding不是本课成功奖励。动作仍由策略与低层控制器执行，接触结果回流成新transition，不能以人物关联替代接口验证。",
          "sourceIds": [
            "behavior",
            "world",
            "meta",
            "ami"
          ]
        },
        {
          "heading": "设计一个能否定自己假设的离线试验",
          "body": "SO-101项目先不动作：用自有或合成日志比较合池均匀、固定半半和按阶段分层三种采样，固定总更新次数、数据清单和episode切分。记录每来源被抽次数、独立事件数、成功前窗口覆盖与留出集Q误差；若半半只降低训练loss却增大留出误差，就拒绝“重复成功经验必然稳定”的解释。\n\n高层Agent可以根据失败诊断选择重新采集哪个阶段，但不能自行把一个重复事件改成新交互。12月3日将检验奖励误判，此时若成功标签有错，本课的过采样还会放大错误。保留自主评测、人工恢复与仿真三种结果的分母，并检查延迟和接管日志；今天不把任何预算数字写成硬件成绩。",
          "sourceIds": [
            "hil",
            "train"
          ]
        }
      ],
      "points": [
        "曝光",
        "覆盖",
        "RAW",
        "来源"
      ],
      "codeTitle": "demo_exposure_budget.py",
      "code": "import math\n\ndef exposure(nd,b,u,h,alpha=.5):\n    if any(type(x) is not int or x<=0 for x in (nd,b,u,h)):\n        raise ValueError('positive integer budgets')\n    if not math.isfinite(alpha) or not 0<=alpha<=1: raise ValueError('ratio')\n    return alpha*b*u*h/nd\nassert exposure(128,256,4,500)==2000\nassert exposure(256,256,4,500)==1000\nassert exposure(128,256,2,500)==1000\nfor args in [(0,256,4,500,.5),(128,256,4,500,-.1),(128,256,4,0,.5)]:\n    try: exposure(*args)\n    except ValueError: pass\n    else: raise AssertionError('invalid exposure budget')\nprint('2000 expected uses per demo; duplication is not new coverage')\n",
      "codeNotes": [
        "预算函数返回期望使用次数，单事件重复曝光与新采集明确分开。",
        "正例对比增加数据与降低更新率；负例拒绝零条目、非法比例和零时域。"
      ],
      "exercise": {
        "prompt": "保持B/U/H不变，复制demo文件使ND翻倍，能据此声称覆盖扩大吗？",
        "steps": [
          "先写事件概率、样本轴与单位，再计算结果。",
          "运行正负例并解释拒绝输入的原因。"
        ],
        "solution": "不能。若只是复制，相同物理事件仍重复，总事件概率不因文件条数被拆分而代表新状态。独立采集扩大ND才可能改善覆盖；应按episode和事件身份去重并检查阶段分布。"
      },
      "quiz": {
        "question": "为什么降低单条demo曝光不一定意味着更好泛化？",
        "hint": "区分采集事实、抽样分布和优化目标。",
        "reference": "曝光下降可能来自真实新增多样状态，也可能来自复制或大量无关片段。泛化要在按episode留出的光照、材质和恢复状态验证；同预算比较采样方案，训练loss降低与仿真分数不能替代自主真机闭环。",
        "keywords": [
          "曝光",
          "覆盖",
          "RAW",
          "来源"
        ]
      },
      "sources": [
        {
          "id": "rlpd",
          "label": "RLPD原论文v2",
          "url": "https://arxiv.org/html/2302.02948v2",
          "reading": "2026-11-27实读§4.1–4.3：对称采样、LayerNorm与高更新率的职责；半半采样不单独保证稳定。"
        },
        {
          "id": "hil",
          "label": "HIL-SERL原论文v1",
          "url": "https://arxiv.org/html/2410.21845v1",
          "reading": "2024-10-29版本；2026-11-27读§3.4–3.5，演示与介入双池。"
        },
        {
          "id": "train",
          "label": "作者train_rlpd入口",
          "url": "https://github.com/rail-berkeley/hil-serl/blob/main/examples/train_rlpd.py",
          "reading": "2026-11-27实读main移动分支main的demo_path/insert及learner的training_starts、get_iterator、concat_batches、cta_ratio；未执行上游。"
        },
        {
          "id": "concat",
          "label": "作者batch递归拼接",
          "url": "https://github.com/rail-berkeley/hil-serl/blob/main/serl_launcher/serl_launcher/utils/train_utils.py",
          "reading": "concat_batches沿axis递归处理dict、拼接数组；_unpack对堆叠图像拆obs/next_obs，不是沿时间拼两来源。"
        },
        {
          "id": "behavior",
          "label": "StanfordVL更新与任务",
          "url": "https://behavior.stanford.edu/challenge/updates.html",
          "reading": "2026-11-27核任务/数据修订，StanfordVL归属。"
        },
        {
          "id": "world",
          "label": "World Labs R2S2R",
          "url": "https://www.worldlabs.ai/blog/real-to-sim-to-real",
          "reading": "实读环境变体与现实评测，2026-07-28历史发布；不归StanfordVL。"
        },
        {
          "id": "meta",
          "label": "Meta V-JEPA 2",
          "url": "https://ai.meta.com/research/vjepa/",
          "reading": "历史动作条件预测与规划输入，不等同奖励分类器。"
        },
        {
          "id": "ami",
          "label": "AMI Labs方向",
          "url": "https://amilabs.xyz/",
          "reading": "2026-11-27核当前表征预测方向；不把愿景写成已验证模型。"
        }
      ]
    }
  }
};
