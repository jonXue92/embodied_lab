import type { AuthoredDay } from './types';

export const day94: AuthoredDay = {
  "reviewedAt": "2026-11-28",
  "revision": "逐课编写 1.0",
  "deliverable": "奖励混淆与基率账、图像分类契约夹具、独立误报验收计划；35+40+25=100分钟。",
  "question": {
    "title": "高奖励、低独立成功时该先查阈值、采样还是视觉证据？",
    "summary": "连接奖励误报、图像轴与replay放大。",
    "keywords": [
      "假阳性",
      "基率",
      "末轴",
      "独立",
      "版本"
    ],
    "reference": "先冻结版本并回放高奖失败事件，核实物理成功定义、相机预处理与labels末轴。低成功基率下.9召回/.02假阳性仍可能仅.3125精确率；重复半半采样会放大错误而非纠正。按独立episode切分和评测，再在验证集调阈值并检查终止语义，最终成功由独立裁判给出，不能用奖励器给自己验收。"
  },
  "lessons": {
    "foundation": {
      "title": "Reward classifier：从视觉判定到有偏的学习目标",
      "minutes": 35,
      "prerequisites": "12月2日混合replay、SAC的Bellman target和二分类交叉熵。",
      "connection": "昨天固定奖励研究抽样；今天分析标签如何偏移；12月4日再记录人工介入与执行动作。",
      "intro": "奖励器是在观测上学习的测量仪器，测错会改变策略优化方向。",
      "outcomes": [
        "推导奖励误差",
        "计算精确率"
      ],
      "sections": [
        {
          "heading": "成功定义先于分类标签",
          "body": "假设SO-101要把方块放进盒子，成功要求方块位于盒内且夹爪已释放。相机只看到遮挡下的投影，模型看到“像已放入”的图像并不代表物理谓词成立。应先由独立标注规范规定哪些边界状态算成功，再挑能看清释放和位置的视角，不能从网络输出倒推成功定义。\n\nHIL-SERL采用任务级离线二分类奖励；本文只借这一接口讨论观测误差，并不照搬其机械臂动作空间。部分任务使用人工终局标注，不能概括为所有任务都用相同奖励器。今天产出是奖励混淆账，已有演示的整段成功标签也不能自动赋给每个中间帧。",
          "sourceIds": [
            "hil"
          ]
        },
        {
          "heading": "同一个零一预测包含两种代价",
          "body": "设真实成功变量Y属于零一，奖励器在固定阈值下输出预测值。假阳性是在未完成时给奖，假阴性是在完成后漏奖。两者都会影响学习，但前者可能引诱策略主动寻找漏洞，如让夹爪遮住盒口；后者可能延长停留或导致成功状态被过早放弃，不能只报一个总体准确率。\n\n以下假设标签是可识别真值、分类条件分布在评测域固定。全失败策略只要始终预测失败，在成功稀少的集合也能拿到高准确率。例：成功先验.01、召回.9、假阳性率.02，精确率为.009/(.009+.0198)=.3125；预测成功中约七成其实失败，说明基率不可忽略。",
          "sourceIds": [
            "hil"
          ],
          "formulas": [
            {
              "latex": "P(Y=1\\mid\\hat Y=1)=\\frac{\\pi\\,\\mathrm{TPR}}{\\pi\\,\\mathrm{TPR}+(1-\\pi)\\,\\mathrm{FPR}}",
              "explanation": "pi是真实成功比例，TPR为召回，FPR为失败中误报比例；假设分母非零，结果为无量纲精确率，算例.3125。"
            }
          ]
        },
        {
          "heading": "奖励噪声如何沿价值传播",
          "body": "在真实失败状态上若误报概率为.02，预测零一奖励的条件期望就是.02。固定策略、相同状态转移及无穷折扣下，每步持续同方向奖励误差epsilon，会累积为epsilon/(1-gamma)。gamma=.98、epsilon=.02时上界为1，不是因为策略学会任务，而是误差通过自举不断传播。\n\n这个上界假定每状态动作的期望奖励误差都不超过epsilon，且两任务共享动力学；不是从有限验证集就能保证的现实上界。终止门若也由分类器决定，转移和bootstrap mask随之改变，上述推导的前提不成立。阈值修改必须同时检查终止语义，不能只换一个reward数值。",
          "sourceIds": [
            "hil"
          ],
          "formulas": [
            {
              "latex": "|V^\\pi_{\\hat r}-V^\\pi_r|\\leq\\sum_{t=0}^{\\infty}\\gamma^t\\epsilon=\\frac{\\epsilon}{1-\\gamma}",
              "explanation": "固定策略、共享动力学和终止规则下，每步期望奖励误差绝对值至多epsilon；取三角不等式再求等比级数，gamma在[0,1)。"
            }
          ]
        },
        {
          "heading": "拆开训练诊断与独立验收",
          "body": "平衡正负batch能防止少数类被训练损失淹没，却改变训练先验；sigmoid分数不自动是部署成功概率。验证应按episode与采集会话切分，近邻帧随机拆分会泄漏背景、光照及夹爪姿态。每次改裁剪、相机曝光或RAW到显示图的管线，都要重查边界负例，而不只看训练loss下降。\n\n教学代码只算混淆与传播，不训练视觉模型，拒绝无效概率及gamma等于一。对SO-101先用公开或自制合成数据回放，把“悬停但未释放”“夹爪挡住盒口”等反例单列；自主策略成功仍由独立标注统计。奖励器性能和机器人性能是两张表，二者不能用同一分数替代。",
          "sourceIds": [
            "train"
          ]
        }
      ],
      "points": [
        "假阳性",
        "基率",
        "精确率",
        "自举"
      ],
      "codeTitle": "reward_noise.py",
      "code": "import math\n\ndef precision(prior,tpr,fpr):\n    if any(not math.isfinite(v) or not 0<=v<=1 for v in (prior,tpr,fpr)):\n        raise ValueError('probability')\n    den=prior*tpr+(1-prior)*fpr\n    if den==0: raise ValueError('no predicted positives')\n    return prior*tpr/den\nassert math.isclose(precision(.01,.9,.02),.3125)\ndef value_bound(epsilon,gamma):\n    if not math.isfinite(epsilon) or epsilon<0 or not math.isfinite(gamma) or not 0<=gamma<1:\n        raise ValueError('finite epsilon and discount below one')\n    return epsilon/(1-gamma)\nassert math.isclose(value_bound(.02,.98),1)\nfor e,g in [(.02,1),(-1,.98),(.02,float('nan'))]:\n    try: value_bound(e,g)\n    except ValueError: pass\n    else: raise AssertionError('invalid bound accepted')\nfor args in [(.01,.9,-.1),(0,0,0),(float('nan'),1,0)]:\n    try: precision(*args)\n    except ValueError: pass\n    else: raise AssertionError('bad probability accepted')\nprint('base-rate precision and fixed-dynamics bound passed')\n",
      "codeNotes": [
        "先由全概率求预测阳性质量，分子只取真实成功且检出的质量。",
        "负例覆盖越界、无预测阳性与NaN；价值上界只用于固定动力学的期望奖励误差。"
      ],
      "exercise": {
        "prompt": "若成功先验提高到.1，TPR=.9、FPR=.02，精确率多少？",
        "steps": [
          "列出独立事件、输入轴、假设及单位，再做计算。",
          "运行代码正负测试，写出结果不能证明的结论。"
        ],
        "solution": "分子.09，失败误报质量.9×.02=.018，精确率.09/.108=5/6。分类条件性能相同而精确率不同，说明不能将平衡验证集精确率直接套到低成功率部署域。"
      },
      "quiz": {
        "question": "为何99%准确率的奖励器仍可能让机器人追逐错误目标？",
        "hint": "把观测判定、奖励目标与物理事实分开。",
        "reference": "成功极少时全判失败也可高准确；假阳性会给未完成状态正奖励，并通过critic传播。应按真实基率报告召回、假阳性率和精确率，单列遮挡负例，用独立物理成功标签评测策略而非复用奖励器。",
        "keywords": [
          "假阳性",
          "基率",
          "精确率",
          "自举"
        ]
      },
      "sources": [
        {
          "id": "hil",
          "label": "HIL-SERL原论文v1",
          "url": "https://arxiv.org/html/2410.21845v1",
          "reading": "2026-11-28实读§3.3 Reward Function、附录B及任务表；论文训练配置与当前main源码分开。"
        },
        {
          "id": "train",
          "label": "作者奖励器训练入口",
          "url": "https://github.com/rail-berkeley/hil-serl/blob/main/examples/train_reward_classifier.py",
          "reading": "2026-11-28实读main、data_augmentation_fn、train_step：labels增末轴、按类别半半采样、BCE；移动分支。"
        }
      ]
    },
    "code": {
      "title": "成功与失败图像如何成为可反传的奖励batch",
      "minutes": 40,
      "prerequisites": "已会PyTorch张量、BCE与12月2日来源batch拼接。",
      "connection": "把基础课的预测器落实为输入契约；明天为介入事件记录动作来源，不让标签跟着动作提案误配。",
      "intro": "精读真实JAX入口，写一个不依赖相机与权重下载的PyTorch契约夹具。",
      "outcomes": [
        "定位真实函数",
        "验证图像和标签轴"
      ],
      "sections": [
        {
          "heading": "从文件标签追到网络参数",
          "body": "train_reward_classifier.py的main分别读取文件名含success与failure的pickle，将labels设为一或零并送入两个buffer，再各抽半batch。动作字段随机填充是为满足buffer模式；图像分类网络没有因此学到随机控制动作。代码还会跳过observations含images键的记录，说明旧模式兼容条件必须读实，而不是看到“图像数据”就认为都能直接喂入。\n\n这里仅阅读作者文件，不加载网上未知pickle。main由exp_name选环境配置，fake_env且classifier=False用来取得空间与相机键。教程必须检查自己的classifier_keys，明确选哪些视角、时间堆叠如何保留；训练奖励器不能无意调用已有奖励器给自己标注。新增课程不运行任何硬件环境构造。",
          "sourceIds": [
            "train"
          ]
        },
        {
          "heading": "标签末轴决定BCE是否逐样本对齐",
          "body": "循环先concat_batches沿零轴合并正负样本，对指定相机做random crop，再把labels由[B]增加为[B,1]。train_step使用sigmoid_binary_cross_entropy后取均值，网络末层Dense(1)产生logit。若拿[B,1]和[B]直接做手写运算，广播可能产生[B,B]，训练会比较每条图像与所有标签。\n\ncreate_classifier使用图像编码器与EncodingWrapper，use_proprio=False；BinaryClassifier在编码后接隐藏层、dropout、归一化、激活与单logit头，加载函数在train=False返回logit。末层不是概率，调用者需要显式sigmoid及任务阈值。论文附录与当前main的学习率/迭代数不同，不能拼成一个所谓标准配方。",
          "sourceIds": [
            "train",
            "net"
          ]
        },
        {
          "heading": "原创夹具用小图像验证而不冒充视觉复现",
          "body": "下面固定输入为uint8的[B,T,H,W,C]，选T=1、C=3；转换到浮点、除255、取唯一时刻并将通道移前。两路图像分别做空间均值再拼为[B,6]，线性头输出[B,1]。均值会丢失物体位置，无法判断放入盒内，这正是教学简化的边界；这里只验证输入与梯度，绝不把它称为ResNet奖励器。\n\n夹具要求两相机batch与空间尺寸一致，labels严格为[B,1]且为零一。二分类损失用BCEWithLogits而不先sigmoid，避免不稳定的对数计算。反传后确认参数梯度有限，只能证明该合成batch可优化；它不能证明冻结骨干策略、裁剪增强或实际图像分布正确。",
          "sourceIds": [
            "net",
            "train"
          ]
        },
        {
          "heading": "故意破坏契约才知道检查保护了什么",
          "body": "正例用零图和全亮图组成两条事件，验证输出和label同形、损失有限并成功反传；负例把label压成[B]、相机转float或删掉相机键，必须拒绝。由于脚本不训练到收敛，测试不绑定随机初值带来的分类结果，也不把一次梯度存在误当成视觉识别成功。\n\n源训练脚本打印的是训练准确率，未在该入口展示独立episode留出评测。因此项目应另建按会话切分的验证表，保留相机schema、预处理版本、阈值和reward checkpoint身份。换版本时重跑固定图像集并对照差异，避免replay中奖励来自不同规则而无人知晓。",
          "sourceIds": [
            "train"
          ]
        },
        {
          "heading": "今日仿真更新提醒先固定任务身份",
          "body": "LeRobot在3a42b4af提交把env.task原串传给仓库，先选请求suite再描述环境；作者新增测试覆盖far/near和非法suite。奖励图像验证也要固定任务身份：若两套任务成功定义不同，把它们混为一个标签池，会让相同视觉状态得到矛盾监督，网络再强也无法修复数据契约。\n\n该更新是仿真适配工程证据，不是奖励分类精度新成绩。其后712d75a8还重构sim_settings，尚未在本轮逐文件完整验收，不把新旧接口命令混抄成可执行教程。今天只把任务名、相机schema与reward版本写入验证清单，扩展阅读不增加核心100分钟。",
          "sourceIds": [
            "suite"
          ]
        }
      ],
      "points": [
        "logit",
        "末轴",
        "相机",
        "反传"
      ],
      "codeTitle": "classifier_contract.py",
      "code": "import torch\nimport torch.nn.functional as F\ntorch.manual_seed(3)\n\ndef features(obs,labels):\n    if set(obs)!={'wrist','side'}: raise ValueError('camera keys')\n    views=[]; shape=None\n    for key in ('wrist','side'):\n        x=obs[key]\n        if x.dtype!=torch.uint8 or x.ndim!=5 or x.shape[1]!=1 or x.shape[-1]!=3:\n            raise ValueError('uint8 B,T=1,H,W,C=3')\n        if x.shape[0]==0 or min(x.shape[2:4])==0: raise ValueError('empty image')\n        if shape is not None and x.shape!=shape: raise ValueError('paired views')\n        shape=x.shape\n        views.append((x[:,0].float()/255).permute(0,3,1,2).mean((2,3)))\n    if labels.shape!=(shape[0],1) or not torch.isfinite(labels).all() or not ((labels==0)|(labels==1)).all():\n        raise ValueError('binary labels B,1')\n    return torch.cat(views,dim=1)\nx=torch.stack([torch.zeros(1,4,4,3,dtype=torch.uint8),torch.full((1,4,4,3),255,dtype=torch.uint8)])\ny=torch.tensor([[0.],[1.]])\nobs={'wrist':x,'side':x.clone()}\nhead=torch.nn.Linear(6,1)\nz=head(features(obs,y))\nassert z.shape==y.shape==(2,1)\nloss=F.binary_cross_entropy_with_logits(z,y)\nloss.backward()\nassert torch.isfinite(loss) and torch.isfinite(head.weight.grad).all()\nfor bad,lab in [(obs,y[:,0]),({'wrist':x.float(),'side':x},y),({'wrist':x},y), (obs,torch.tensor([[0.],[2.]]))]:\n    try: features(bad,lab)\n    except ValueError: pass\n    else: raise AssertionError('invalid classifier batch accepted')\nprint('paired images, Bx1 targets and backward passed')\n",
      "codeNotes": [
        "两视角拼接在特征维，batch轴始终为2；T=1只是教学约束，不代表上游只支持一帧。",
        "四种故意失败输入被拦截；均值特征与线性层省略上游ResNet、空间池化、dropout与增强。"
      ],
      "exercise": {
        "prompt": "若B=8、两个视角各提取256维，拼接特征与logit、label应是什么shape？",
        "steps": [
          "列出独立事件、输入轴、假设及单位，再做计算。",
          "运行代码正负测试，写出结果不能证明的结论。"
        ],
        "solution": "视角特征各为[8,256]，按特征轴拼为[8,512]，单logit头输出[8,1]，label也应[8,1]。按零轴拼会把同一事件拆成两条并丢失配对，label为[8]则需显式扩末轴。"
      },
      "quiz": {
        "question": "为何奖励网络返回一个数还不能直接把它当成功概率？",
        "hint": "把观测判定、奖励目标与物理事实分开。",
        "reference": "源码末层Dense(1)返回无界logit，损失在内部做稳定sigmoid交叉熵。推理需sigmoid及阈值，且平衡采样改变先验；概率校准、独立会话泛化与真实成功定义都需另外验证。",
        "keywords": [
          "logit",
          "末轴",
          "相机",
          "反传"
        ]
      },
      "sources": [
        {
          "id": "hil",
          "label": "HIL-SERL原论文v1",
          "url": "https://arxiv.org/html/2410.21845v1",
          "reading": "2026-11-28实读§3.3 Reward Function、附录B及任务表；论文训练配置与当前main源码分开。"
        },
        {
          "id": "train",
          "label": "作者奖励器训练入口",
          "url": "https://github.com/rail-berkeley/hil-serl/blob/main/examples/train_reward_classifier.py",
          "reading": "2026-11-28实读main、data_augmentation_fn、train_step：labels增末轴、按类别半半采样、BCE；移动分支。"
        },
        {
          "id": "net",
          "label": "作者奖励网络",
          "url": "https://github.com/rail-berkeley/hil-serl/blob/main/serl_launcher/serl_launcher/networks/reward_classifier.py",
          "reading": "2026-11-28实读create_classifier、BinaryClassifier.__call__及load_classifier_func；末层输出logit，use_proprio=False。"
        },
        {
          "id": "suite",
          "label": "LeRobot EnvHub任务透传修复",
          "url": "https://github.com/huggingface/lerobot/commit/3a42b4af3f36a239b1b327388f62eb36f8c6ce75",
          "reading": "2026-11-27T15:53:00Z；2026-11-28实读全部5文件差异及suite/served测试，未执行上游仿真。"
        }
      ]
    },
    "insight": {
      "title": "奖励误判怎样伤害策略：从RAW切片到独立裁判",
      "minutes": 25,
      "prerequisites": "基础课的假阳性及代码课的图像契约；已有离线公平评测。",
      "connection": "今天先冻结奖励版本分析漏洞；12月4日把失败回流到人工介入记录。",
      "intro": "利用传感器经验设计能揭露奖励漏洞的离线对照。",
      "outcomes": [
        "设计边界负例",
        "区分奖励与裁判"
      ],
      "sections": [
        {
          "heading": "像素改进未必改善任务证据",
          "body": "对RAW经验最直接的用途，是定位成功判据依赖的可见信息。高光饱和遮住盒边、暗部吞掉夹爪释放细节时，RGB奖励器可能不可辨；增加动态范围可能让边界更清楚，也可能改变网络熟悉的颜色统计。应固定几何、时间戳、标注与训练预算，比较不同成像管线对同一失败类型的误报。\n\n选择一是先用现有RGB加相机位置或ROI约束，收益是预训练兼容与低成本，代价是遮挡与饱和上限。选择二是引入RAW编码和对齐，收益是假设上保留更多信号，代价是配对数据、编码器训练和时延增加。先做离线成对切片，再决定是否值得占用4090预算；今天不下真机结论。",
          "sourceIds": [
            "hil"
          ]
        },
        {
          "heading": "边界负例与独立事件数量",
          "body": "把同一失败片段抽出一百帧不是一百个独立反例。应按复位后的episode计独立事件，并将未释放、半进入、遮挡、光照变动分桶；每桶都要有明确真值及不确定标签的处理规则。提高阈值通常减少误报却可能漏掉真实成功，选择须根据代价与验证集，不能偷偷在最终测试集调参。\n\n若n个独立失败episode均无误报，用二项模型零事件概率(1-p)^n反解，可得单侧95%上界。n=100时约2.95%，仍不能声称误报率小于1%；至少299个同分布独立失败事件才能使此上界低于1%。这些是采样假设下的统计证据，不是对所有遮挡分布的安全保证。",
          "sourceIds": [
            "hil"
          ],
          "formulas": [
            {
              "latex": "p_{\\rm upper}=1-\\alpha^{1/n},\\quad P(K=0\\mid p)=(1-p)^n",
              "explanation": "K为独立失败episode中误报次数，alpha=.05对应单侧95%；n100零误报上界约.0295，n299约.00997。"
            }
          ]
        },
        {
          "heading": "两条研究谱系怎样帮助定义裁判",
          "body": "StanfordVL的BEHAVIOR/OmniGibson把任务目标落实为对象状态与谓词，可借此建立独立于视觉奖励器的仿真裁判，但仿真真值与SO-101现实标签仍需映射。World Labs的Marble、Atlas与R2S2R研究空间生成和变体，适合提出视角与外观扰动候选；生成画面里像成功不能替代接触与释放事实，不能把它们归为StanfordVL同一基准结论。\n\nMeta/FAIR历史V-JEPA及动作条件预测模型在表征空间预测后果，可设计遮挡敏感性探针，但预测一致不等于任务已完成。AMI当前强调抽象预测与可靠性的研究方向，不能写成已有奖励器性能。四来源的共同课程问题是输入含什么证据、预测什么、动作怎样进入及谁验证闭环，来源边界比人物叙述更有教学价值。",
          "sourceIds": [
            "stanford",
            "world",
            "meta",
            "ami"
          ]
        },
        {
          "heading": "Agent调用和奖励验收保持职责清楚",
          "body": "若上层大模型负责分解“抓取—放入—释放”，它可以调用下游VLA或技能，实际电机动作仍由控制器执行。视觉观测及状态回流后，奖励器给出任务完成信号，Agent才能据此考虑重试或请求人工复核；语言模型自行声称成功没有增加物理证据。此处是教学架构设想，不是本窗已验证新增系统。\n\n毕业项目报告应分别列自主闭环成功、奖励误报、端到端延迟、失败恢复和接管次数，并固定reward版本与独立裁判。发现奖励曲线上升而独立成功不升时，先冻结训练并回放高奖失败片段，修标签或视角后重新验收；不要把所有高奖样本自动放入demo成功池，昨天的混合采样会进一步放大这些错误。",
          "sourceIds": [
            "hil"
          ]
        }
      ],
      "points": [
        "独立事件",
        "误报上界",
        "RAW",
        "裁判"
      ],
      "codeTitle": "reward_audit_budget.py",
      "code": "import math\n\ndef zero_fp_upper(n,alpha=.05):\n    if type(n) is not int or n<=0 or not math.isfinite(alpha) or not 0<alpha<1:\n        raise ValueError('independent episodes and tail probability')\n    return -math.expm1(math.log(alpha)/n)\nassert .029<zero_fp_upper(100)<.030\nassert zero_fp_upper(298)>.01 and zero_fp_upper(299)<.01\nfor n,a in [(0,.05),(True,.05),(100,1),(100,float('nan'))]:\n    try: zero_fp_upper(n,a)\n    except ValueError: pass\n    else: raise AssertionError('invalid audit count accepted')\nprint('zero-event bound and 299-episode planning passed')\n",
      "codeNotes": [
        "expm1稳定计算1-alpha**(1/n)，输入是独立episode数而非帧数。",
        "区间只覆盖给定同分布抽样模型；不能用此数替代真机安全评估或时间预算。"
      ],
      "exercise": {
        "prompt": "同一episode的300帧全部无误报，能据此报告误报率95%上界低于1%吗？",
        "steps": [
          "列出独立事件、输入轴、假设及单位，再做计算。",
          "运行代码正负测试，写出结果不能证明的结论。"
        ],
        "solution": "不能。300帧强相关且来自一次复位，不满足独立二项事件假设。应预先定义episode级误报、跨独立失败复位抽样并保留会话分组；若只有一个独立事件，上界极宽，不能把帧数填入n。"
      },
      "quiz": {
        "question": "若Agent和奖励器都说成功，为什么毕业项目还要独立裁判？",
        "hint": "把观测判定、奖励目标与物理事实分开。",
        "reference": "Agent可能依据奖励器信号而非独立证据，两者错误相关。应固定物理成功谓词，由独立标注或可审计环境状态评测；按独立episode统计成功、误报、延迟与恢复，不让奖励漏洞经replay重复采样变成伪进步。",
        "keywords": [
          "独立事件",
          "误报上界",
          "RAW",
          "裁判"
        ]
      },
      "sources": [
        {
          "id": "hil",
          "label": "HIL-SERL原论文v1",
          "url": "https://arxiv.org/html/2410.21845v1",
          "reading": "2026-11-28实读§3.3 Reward Function、附录B及任务表；论文训练配置与当前main源码分开。"
        },
        {
          "id": "stanford",
          "label": "BEHAVIOR官方任务与评测",
          "url": "https://behavior.stanford.edu/challenge/evaluation.html",
          "reading": "2026-11-28查评测入口：对象状态与任务指标；不当真机奖励标签。"
        },
        {
          "id": "world",
          "label": "World Labs官方研究",
          "url": "https://worldlabs.ai/blog",
          "reading": "2026-11-28复核Atlas/R2S2R归属与空间生成目标；未见本窗新奖励器结果。"
        },
        {
          "id": "meta",
          "label": "Meta V-JEPA",
          "url": "https://ai.meta.com/research/vjepa/",
          "reading": "2026-11-28读表征预测/机器人控制目标；Meta/FAIR历史不归AMI当前发布。"
        },
        {
          "id": "ami",
          "label": "AMI Labs官方",
          "url": "https://amilabs.xyz/",
          "reading": "2026-11-28读abstract representations与预测方向；没有将愿景当实验成绩。"
        }
      ]
    }
  }
};
