import type { AuthoredDay } from './types';

export const day101: AuthoredDay = {
  "reviewedAt": "2026-12-05",
  "revision": "逐课编写 1.0",
  "deliverable": "n步优势算表、分位二值标签夹具、RAW标签翻转与独立裁判方案；35+40+25=100分钟。",
  "question": {
    "title": "V在上升、正例达到75%，为什么仍不能判定策略改进？",
    "summary": "连接步成本、分位并列、参考行为与独立闭环。",
    "keywords": [
      "步成本",
      "并列",
      "参考行为",
      "闭环"
    ],
    "reference": "价值上升必须扣除n步奖励成本，-.6到-.5且两步各-.1时优势仍为-.1。正比例75%可由阈值并列及>=产生，并非成功率；人工介入强制正例还会改变分母含义。固定参考数据、V/阈值/奖励版本，检查支持集、终局与独立闭环结果，才能评价新策略。"
  },
  "lessons": {
    "foundation": {
      "title": "Advantage与improvement indicator：减去参考行为",
      "minutes": 35,
      "prerequisites": "12月8日经验来源与12月9日价值标签；掌握无折扣回报和一维张量索引。",
      "connection": "由12月9日V标签走向动作优势与二值条件，12月11日再读Evo-RL CLI、版本与落盘。",
      "intro": "Advantage与improvement indicator：减去参考行为",
      "outcomes": [
        "V从-.6到-.5、两步奖励各-.1，优势与价值差各多少？",
        "交付可核对的合成反例和标签协议"
      ],
      "sections": [
        {
          "heading": "从状态好坏到动作相对贡献",
          "body": "昨天的V估计当前状态在参考行为混合下的后续回报；今天要问这个动作片段是否比通常行为更好。定义Q为先执行指定动作再按参考行为继续的期望回报，A等于Q减V。高价值状态里犯错会有负优势，低价值状态中有效恢复却可能有正优势，两者不能互相替代。\n\nRECAP采用无折扣的n步估计：累加窗口内奖励，加窗口末状态价值，再减窗口初状态价值。观测暂作Markov状态是论文的简化，遮挡与接触历史可能破坏这一条件。样本估计带有随机性，不能把一次正残差当作动作的因果证明；n步还包含后续行为的影响。",
          "sourceIds": [
            "pi"
          ],
          "formulas": [
            {
              "latex": "\\widehat A_t^{(n)}=\\sum_{k=0}^{n-1}r_{t+k}+V(o_{t+n},\\ell)-V(o_t,\\ell)",
              "explanation": "A为样本优势，r和V必须同尺度，单位为归一化奖励；n是决策步窗口，ℓ为任务语言，非相机帧数。"
            }
          ]
        },
        {
          "heading": "减去步成本才能判断改进",
          "body": "教学取每步奖励-.1，初始V=-.6，两步后V=-.2。虽然价值上升.4，扣除两步成本.2后优势才是.2。若两步后V=-.5，价值仍上升.1，却不及两步正常进度，优势为-.1。这解释了为什么不能只以画面看起来更接近终点生成标签。\n\n到完整终局时窗口应停止，终局之后的价值为零，末帧奖励按昨天的成功或失败协议计入一次。本课数组约定每帧有奖励，末帧也有标签；若只余一帧就只累加一帧。断网截断或缺帧不能冒充自然终局，教学实现拒绝它们，避免跨episode借用下一条成功轨迹的V。",
          "sourceIds": [
            "pi",
            "evo"
          ]
        },
        {
          "heading": "二值条件是选择数据中的行为",
          "body": "RECAP把优势与任务阈值比较，得到改进条件I，并让策略同时学习有条件与无条件动作分布。训练中随机省略条件，推理选择正条件；这是从经验中提取行为的办法，不需要在每次控制时先试所有候选动作。负标签数据仍可训练负条件分支，不等于全部删掉。\n\n从Bayes关系看，固定状态下正条件分布按改进可能性重新分配参考动作概率。例如参考分布对两个动作各给.5，正条件出现概率分别.8和.2，归一化后为.8与.2。例子只说明重加权，真实连续flow头用flow matching训练，不能把二动作计数当成论文完整VLA实现。",
          "sourceIds": [
            "pi"
          ],
          "formulas": [
            {
              "latex": "\\pi_{\\rm ref}(a\\mid I=1,o) =\\frac{\\pi_{\\rm ref}(a\\mid o)p(I=1\\mid o,a)}{\\sum_{a^{\\prime}}\\pi_{\\rm ref}(a^{\\prime}\\mid o)p(I=1\\mid o,a^{\\prime})}",
              "explanation": "教学有限动作分母是正条件概率的归一化；两动作参考各.5、条件概率.8/.2时，结果为.8/.2。"
            }
          ]
        },
        {
          "heading": "阈值协议决定正例的实际含义",
          "body": "论文式3写A严格大于任务阈值，§V-D又描述预训练阈值取任务预测值的30百分位；不能直接把这句话改成每任务优势前30%。Evo-RL开放实现则对优势取1-positive_ratio分位并用大于等于。本课把论文与社区配方分别记录，不强行宣称两者逐项相同。\n\n参考数据从演示扩为rollout和纠正后，V、阈值与数据混合都可能变化；跨轮比较必须保存这三个版本。人工纠正强制正例依赖专家纠正优良的假设，不表示每次介入都有效。明天再审CLI和落盘流程，今天的独立交付是优势计算表、边界反例和标签协议。",
          "sourceIds": [
            "pi",
            "evo"
          ]
        }
      ],
      "points": [
        "优势",
        "步成本",
        "阈值",
        "参考行为"
      ],
      "codeTitle": "foundation_advantage_indicator.py",
      "code": "import math\ndef estimate(rewards, current, future):\n    if not rewards or not all(math.isfinite(x) for x in [*rewards,current,future]):\n        raise ValueError('finite complete window')\n    return sum(rewards)+future-current\nassert abs(estimate([-.1,-.1],-.6,-.2)-.2)<1e-9\nassert abs(estimate([-.1,-.1],-.6,-.5)+.1)<1e-9\nassert estimate([-.1],-.1,0)==0\np=[.5*.8,.5*.2];p=[x/sum(p) for x in p]\nassert p==[.8,.2]\nfor r in [[],[float('nan')]]:\n    try: estimate(r,-.6,-.2)\n    except ValueError: pass\n    else: raise AssertionError('invalid window')\nprint('cost-corrected advantages .2 and -.1; conditioned probabilities',p)\n",
      "codeNotes": [
        "基础例按同尺度奖励手算；代码例nstep循环截到终局，单条完整episode的CPU简化，未实现上游模型/分布式/写回。",
        "代码例quantile、>=与介入赋值分别测试并列与覆盖；路线例仅比较配对二值标签，均无设备或网络调用。"
      ],
      "exercise": {
        "prompt": "V从-.6到-.5、两步奖励各-.1，优势与价值差各多少？",
        "steps": [
          "先手算数值、比较算子与分母。",
          "运行正例和故意失败例，记录协议及适用边界。"
        ],
        "solution": "价值差为+.1，优势=-.2-.5+.6=-.1；动作进步小于参考正常进度。不能只看V上升，奖励与价值要同尺度，窗口不得跨episode。"
      },
      "quiz": {
        "question": "为什么低V状态中的恢复动作仍能有正优势？",
        "hint": "区分估计对象、数据身份和独立结果。",
        "reference": "优势比较指定动作与参考行为的后续回报，低V不排除恢复动作更优；n步奖励加末状态V再减初始V，扣步成本，按任务阈值生成条件，样本正残差不证明因果改进。",
        "keywords": [
          "优势",
          "步成本",
          "阈值",
          "参考行为"
        ]
      },
      "sources": [
        {
          "id": "pi",
          "label": "PI RECAP原论文",
          "url": "https://www.pi.website/download/pistar06.pdf",
          "reading": "2026-12-05实读§III n-step、§IV-B式2/3、§V-B条件与§V-D阈值；论文未公开内部标签器，本日不声称逐行复现。"
        },
        {
          "id": "evo",
          "label": "Evo-RL固定源码",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/scripts/lerobot_value_infer.py",
          "reading": "2026-12-05实读_build_episode_info、_compute_dense_rewards_from_targets、_compute_n_step_advantages、_compute_task_thresholds、_binarize_advantages及run_value_inference_pipeline，重点180—320、454—690行；另读rl/acp_hook.py的_extract_indicators/ACPPromptHook.__call__，整型契约与随机dropout。"
        },
        {
          "id": "tags",
          "label": "Evo-RL标签文本",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/rl/acp_tags.py",
          "reading": "2026-12-05实读build_acp_tagged_task与positive/negative常量；未运行上游数据落盘或训练。"
        }
      ]
    },
    "code": {
      "title": "二值改进标签源码：连续帧、分位数与接管覆盖",
      "minutes": 40,
      "prerequisites": "12月8日经验来源与12月9日价值标签；掌握无折扣回报和一维张量索引。",
      "connection": "由12月9日V标签走向动作优势与二值条件，12月11日再读Evo-RL CLI、版本与落盘。",
      "intro": "二值改进标签源码：连续帧、分位数与接管覆盖",
      "outcomes": [
        "优势[-.2,0,0,.2]，目标正比例.5，含等号与严格比较各得多少？",
        "交付可核对的合成反例和标签协议"
      ],
      "sections": [
        {
          "heading": "先按身份还原预测顺序",
          "body": "沿run_value_inference_pipeline阅读：模型在no_grad下产生价值，分布式gather之后用absolute index写lookup，再按原始absolute_indices取回。这样预测不会因batch或rank顺序错配到另一帧；prediction_seen发现缺预测就报错，而不是用初始零值冒充成功。\n\n后续函数输入是同序一维数组[N]：reward、value、episode_index、frame_index和task_index。源码先核奖励配置与checkpoint一致；非legacy路径要求checkpoint携带训练尺度，拒绝在推理数据上重新拟合尺度。教学代码只在CPU内存处理单条完整轨迹，不覆盖gather、processor、parquet和模型前向。",
          "sourceIds": [
            "evo"
          ]
        },
        {
          "heading": "奖励差分与n步窗口",
          "body": "_compute_dense_rewards_from_targets在连续同episode位置用target[i]-target[i+1]恢复一步奖励，末帧用target[i]。注意这是回报目标的差分，不能拿带噪声的预测V差分当奖励；否则再与同一个V计算残差会产生自我抵消，错以为所有动作都符合预期。\n\n_compute_n_step_advantages逐位置检查episode一致和frame连续，累加最多n项；仅窗口走满且下一个索引连续才bootstrap。变量叫discounted_sum但实际没有乘gamma。中间缺帧时它停止并置bootstrap为零，因此调用前必须确认完整轨迹；教学函数比上游局部函数更严格，直接拒绝非0起始或缺失帧。",
          "sourceIds": [
            "evo"
          ]
        },
        {
          "heading": "分位数与相等边界",
          "body": "_compute_task_thresholds逐task取np.quantile(A,1-positive_ratio)；_binarize_advantages用A大于等于阈值，再按开关覆盖intervention>0.5的位置。ACPPromptHook先用_extract_indicators要求一维整型0/1，再按固定随机源做条件dropout；build_acp_tagged_task在任务文本后追加标签。调用链因此连接数值质量、二值列与模型条件，少任何一环都不能称为完成条件化训练。\n\n下面原创PyTorch夹具令同任务优势[-.2,0,0,.2]，正例目标比例.5时阈值为0。采用源码的含等号规则得到三个正例，即75%；若采用论文严格大于则只有25%。再将第一项设人工介入并强制正例，会得到100%。这是并列与覆盖的数学结果，不能为了图表好看悄悄改成排序截取固定数量。",
          "sourceIds": [
            "evo",
            "tags"
          ]
        },
        {
          "heading": "运行反例并隔离写回",
          "body": "教学nstep先验证r和v为同长有限一维张量、n为正整数、frames为0到T连续序列；随后对每个i算到min(i+n,N)，有下一帧才bootstrap。以[-.3,-.2,-.1,0]精确价值与[-.1,-.1,-.1,0]奖励测试，两步残差全零；故意把末端接到另一episode会破坏该性质。\n\n测试还拒绝NaN、错误shape、窗口0和缺帧；量化标签测试保留torch.long类型。源码_write_columns_in_place会写数据集，课堂没有调用它，不向任何远端上传。真正训练前需另留数据副本与标签manifest，下一课再追踪CLI如何让版本可恢复，今天的运行成功仅证明这些合成断言。",
          "sourceIds": [
            "evo"
          ]
        }
      ],
      "points": [
        "frame_index",
        "分位数",
        "并列",
        "介入"
      ],
      "codeTitle": "code_advantage_indicator.py",
      "code": "import torch\ndef nstep(r,v,frames,n):\n    if type(n) is not int or n<=0 or r.ndim!=1 or r.shape!=v.shape or len(r)==0:\n        raise ValueError('shape or horizon')\n    if frames!=list(range(len(r))) or not torch.isfinite(r).all() or not torch.isfinite(v).all():\n        raise ValueError('complete finite episode required')\n    out=[]\n    for i in range(len(r)):\n        j=min(i+n,len(r))\n        boot=v[j] if j<len(r) else v.new_tensor(0.)\n        out.append(r[i:j].sum()+boot-v[i])\n    return torch.stack(out)\nr=torch.tensor([-.1,-.1,-.1,0.]);v=torch.tensor([-.3,-.2,-.1,0.])\nassert torch.allclose(nstep(r,v,[0,1,2,3],2),torch.zeros(4),atol=1e-6)\na=torch.tensor([-.2,0.,0.,.2]);q=torch.quantile(a,.5)\ny=(a>=q).long();assert y.tolist()==[0,1,1,1]\nassert (a>q).sum().item()==1\ny[torch.tensor([True,False,False,False])]=1\nassert y.sum().item()==4\nfor rr,vv,ff,nn in [(r,v,[0,1,3,4],2),(r,v,[0,1,2,3],0),(r.reshape(2,2),v,[0,1,2,3],2),(r,torch.full((4,),float('nan')),[0,1,2,3],2)]:\n    try: nstep(rr,vv,ff,nn)\n    except ValueError: pass\n    else: raise AssertionError('invalid trajectory accepted')\nprint('zero residual baseline; ties 75%, strict 25%, forced 100%')\n",
      "codeNotes": [
        "基础例按同尺度奖励手算；代码例nstep循环截到终局，单条完整episode的CPU简化，未实现上游模型/分布式/写回。",
        "代码例quantile、>=与介入赋值分别测试并列与覆盖；路线例仅比较配对二值标签，均无设备或网络调用。"
      ],
      "exercise": {
        "prompt": "优势[-.2,0,0,.2]，目标正比例.5，含等号与严格比较各得多少？",
        "steps": [
          "先手算数值、比较算子与分母。",
          "运行正例和故意失败例，记录协议及适用边界。"
        ],
        "solution": "中位阈值0；源码>=得3/4=.75，论文严格>得1/4=.25，强制第一帧介入为正则4/4。必须保存比较算子和介入覆盖协议，不能假定比例恰等配置。"
      },
      "quiz": {
        "question": "为什么positive_ratio=.5仍会写出75%甚至100%的正标签？",
        "hint": "区分估计对象、数据身份和独立结果。",
        "reference": "分位数阈值遇到并列时>=保留全部相等项，介入覆盖还会增加正例。固定数组中阈值0保留三个，强制负优势介入为正后四个；缺帧/跨episode不可充当完整终局。",
        "keywords": [
          "frame_index",
          "分位数",
          "并列",
          "介入"
        ]
      },
      "sources": [
        {
          "id": "pi",
          "label": "PI RECAP原论文",
          "url": "https://www.pi.website/download/pistar06.pdf",
          "reading": "2026-12-05实读§III n-step、§IV-B式2/3、§V-B条件与§V-D阈值；论文未公开内部标签器，本日不声称逐行复现。"
        },
        {
          "id": "evo",
          "label": "Evo-RL固定源码",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/scripts/lerobot_value_infer.py",
          "reading": "2026-12-05实读_build_episode_info、_compute_dense_rewards_from_targets、_compute_n_step_advantages、_compute_task_thresholds、_binarize_advantages及run_value_inference_pipeline，重点180—320、454—690行；另读rl/acp_hook.py的_extract_indicators/ACPPromptHook.__call__，整型契约与随机dropout。"
        },
        {
          "id": "tags",
          "label": "Evo-RL标签文本",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/rl/acp_tags.py",
          "reading": "2026-12-05实读build_acp_tagged_task与positive/negative常量；未运行上游数据落盘或训练。"
        }
      ]
    },
    "insight": {
      "title": "条件化如何选择更优动作：支持集、翻转率与闭环",
      "minutes": 25,
      "prerequisites": "12月8日经验来源与12月9日价值标签；掌握无折扣回报和一维张量索引。",
      "connection": "由12月9日V标签走向动作优势与二值条件，12月11日再读Evo-RL CLI、版本与落盘。",
      "intro": "条件化如何选择更优动作：支持集、翻转率与闭环",
      "outcomes": [
        "同一四样本只有一个标签翻转，可以声称成功率提升25%吗？",
        "交付可核对的合成反例和标签协议"
      ],
      "sections": [
        {
          "heading": "条件化收益受数据支持限制",
          "body": "对个人SO-101项目，优势条件能复用既有成功与失败经验，避免只保留成功轨迹造成状态覆盖变窄。收益是同一语言任务可学习不同质量行为，代价是额外价值推理、标签版本管理和条件token训练；没有正例覆盖的恢复状态，不会因输入positive凭空学会新技能。\n\n与直接按优势权重回归相比，条件化保留低质量样本的分支信息；与PPO相比，不必为flow动作显式求精确概率比，但也不获得无条件改进保证。模型误差、离线分布和阈值都会改变有效正例。4090阶段先冻结小编码器做离线探针，不能把PI规模实验的吞吐收益当个人硬件实测。",
          "sourceIds": [
            "pi",
            "evo"
          ]
        },
        {
          "heading": "标签稳定性是一个可量化实验",
          "body": "用同一批留出episode和两个价值checkpoint，比较任务内标签翻转率，并单列阈值附近与强制介入帧。若RAW输入仅让价值输出统一偏移，单步优势中的两端偏移可能抵消；若它改善的是遮挡结束处预测，标签才可能局部变化，需要按光照、运动模糊和接触阶段分组。\n\n设四个标签旧版[0,1,1,1]新版[0,0,1,1]，翻转率为1/4。该数值没有真机成功率含义；还要检查独立结局与错误类型。较少翻转可能只是模型都错或阈值过宽，较多翻转可能是纠错也可能是漂移。RAW优势必须通过同场景切分和固定预算验证，不能让新增模态改变裁判分母。",
          "sourceIds": [
            "pi",
            "evo"
          ],
          "formulas": [
            {
              "latex": "F=\\frac{1}{M}\\sum_{j=1}^{M}\\mathbf 1[I_j^{\\rm old}\\ne I_j^{\\rm new}]",
              "explanation": "F为同一M个有效样本的标签翻转比例，无单位。四样本一项改变得.25；剔除样本必须同步报告覆盖率。"
            }
          ]
        },
        {
          "heading": "两条世界模型线怎样提供检验",
          "body": "StanfordVL的BEHAVIOR/OmniGibson提供任务谓词和交互状态，适合验证正标签动作后是否真的满足目标；World Labs R2S2R提供真实任务重建及变体，用于形成可控扰动。二者分别是任务评测环境与空间生成流程，不能因关联李飞飞就把空间逼真视为优势标签可靠。\n\nMeta/FAIR历史V-JEPA动作条件模型预测未来表征，可用于搜索动作序列；RECAP的V预测任务回报，两者输出与训练监督不同。AMI Labs当前表征空间预测、规划与安全是研究方向，本窗无已核新模型。对SO-101可先比较预测代价与经验优势是否一致，需保存动作接口和回流观测，不将latent距离直接标成奖励。",
          "sourceIds": [
            "stanford",
            "world",
            "meta",
            "ami"
          ]
        },
        {
          "heading": "从提示到动作仍需完整闭环",
          "body": "上层Agent可根据失败日志决定换子任务或请求人，正条件VLA负责生成动作chunk，下层控制器执行限幅后的命令，摄像头与本体状态回流才形成下一次判断。标签I是训练/推理条件，不是安全放行证；尾延迟、观测过期、接管时间和恢复结果应独立记，不能用一个高优势值遮盖控制超时。\n\n今日StanfordVL流体固定5d37e4c把MPM网格改为2.5cm并调整碰撞与表面裁剪。渲染表面被拉回墙内不等于粒子不泄漏，视觉价值和状态裁判可能因此分歧。先把它列为标签鲁棒性选读，评测固定物理状态与渲染版本，未运行Newton或真机，单次热点不改已定总纲。",
          "sourceIds": [
            "fluid",
            "evo"
          ]
        }
      ],
      "points": [
        "支持集",
        "RAW",
        "翻转率",
        "裁判"
      ],
      "codeTitle": "insight_advantage_indicator.py",
      "code": "def flip_rate(old,new):\n    if not old or len(old)!=len(new) or any(type(x) is not int or x not in (0,1) for x in old+new):\n        raise ValueError('paired binary labels')\n    return sum(a!=b for a,b in zip(old,new))/len(old)\nassert flip_rate([0,1,1,1],[0,0,1,1])==.25\nassert flip_rate([1,1],[1,1])==0\nfor a,b in [([],[]),([1],[1,0]),([1],[2])]:\n    try: flip_rate(a,b)\n    except ValueError: pass\n    else: raise AssertionError('unpaired or invalid labels')\nprint('one paired label flipped: .25; requires independent outcome audit')\n",
      "codeNotes": [
        "基础例按同尺度奖励手算；代码例nstep循环截到终局，单条完整episode的CPU简化，未实现上游模型/分布式/写回。",
        "代码例quantile、>=与介入赋值分别测试并列与覆盖；路线例仅比较配对二值标签，均无设备或网络调用。"
      ],
      "exercise": {
        "prompt": "同一四样本只有一个标签翻转，可以声称成功率提升25%吗？",
        "steps": [
          "先手算数值、比较算子与分母。",
          "运行正例和故意失败例，记录协议及适用边界。"
        ],
        "solution": "不可以；1/4是标签翻转率，既可能纠错也可能价值漂移。需要固定留出episode、奖励尺度、阈值及介入协议，并用独立结局/闭环评测确认收益，RAW不改变分母。"
      },
      "quiz": {
        "question": "正条件VLA、上层Agent和控制器分别承担什么责任？",
        "hint": "区分估计对象、数据身份和独立结果。",
        "reference": "Agent分解任务并处理失败/接管，VLA在条件下生成动作chunk，控制器限幅执行，观测回流并由独立裁判验证。正标签不证明安全；支持集不足与尾延迟都可能使离线收益无法转为真机成功。",
        "keywords": [
          "支持集",
          "RAW",
          "翻转率",
          "裁判"
        ]
      },
      "sources": [
        {
          "id": "pi",
          "label": "PI RECAP原论文",
          "url": "https://www.pi.website/download/pistar06.pdf",
          "reading": "2026-12-05实读§III n-step、§IV-B式2/3、§V-B条件与§V-D阈值；论文未公开内部标签器，本日不声称逐行复现。"
        },
        {
          "id": "evo",
          "label": "Evo-RL固定源码",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/scripts/lerobot_value_infer.py",
          "reading": "2026-12-05实读_build_episode_info、_compute_dense_rewards_from_targets、_compute_n_step_advantages、_compute_task_thresholds、_binarize_advantages及run_value_inference_pipeline，重点180—320、454—690行；另读rl/acp_hook.py的_extract_indicators/ACPPromptHook.__call__，整型契约与随机dropout。"
        },
        {
          "id": "tags",
          "label": "Evo-RL标签文本",
          "url": "https://github.com/MINT-SJTU/Evo-RL/blob/b1009248c270515946b96ca90ae5a156f103c637/src/lerobot/rl/acp_tags.py",
          "reading": "2026-12-05实读build_acp_tagged_task与positive/negative常量；未运行上游数据落盘或训练。"
        },
        {
          "id": "stanford",
          "label": "BEHAVIOR官方更新",
          "url": "https://behavior.stanford.edu/challenge/updates.html",
          "reading": "2026-12-05复核任务/评测入口，更新最新10/9；无今日模型成绩。"
        },
        {
          "id": "world",
          "label": "World Labs R2S2R",
          "url": "https://worldlabs.ai/blog/real-to-sim-to-real",
          "reading": "2026-12-05读任务重建、变体和交互验证，归World Labs不归Stanford。"
        },
        {
          "id": "meta",
          "label": "Meta V-JEPA",
          "url": "https://ai.meta.com/research/vjepa/",
          "reading": "2026-12-05核视频表征与动作条件目标规划，Meta/FAIR历史谱系。"
        },
        {
          "id": "ami",
          "label": "AMI Labs",
          "url": "https://amilabs.xyz/",
          "reading": "2026-12-05核表征预测、动作条件与安全方向，无具日期本窗模型新发。"
        },
        {
          "id": "fluid",
          "label": "StanfordVL流体固定更新",
          "url": "https://github.com/StanfordVL/BEHAVIOR-1K/commit/5d37e4c872127bdae614ff59ab6a81a18fbfedcc",
          "reading": "2026-12-05实读唯一文件全部patch：_make_mpm_config/get_fluid_surface_meshes/_clip_fluid_surface；未运行上游。"
        }
      ]
    }
  }
};
