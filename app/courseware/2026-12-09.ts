import type { AuthoredDay } from './types';

export const day100: AuthoredDay = {
  "reviewedAt": "2026-12-04",
  "revision": "逐课编写 1.0",
  "deliverable": "价值标签协议、稀疏帧连接与缺失掩码、按结局分组的离线价值探针方案；35+40+25=100分钟。",
  "question": {
    "title": "成功轨迹末帧为零时，为什么缺失评分和断网末帧都不能直接补零？",
    "summary": "串联终局、经验回报、有效掩码与独立裁判。",
    "keywords": [
      "末帧",
      "截断",
      "NaN",
      "价值",
      "掩码"
    ],
    "reference": "成功末帧零是明确定义的奖励/回报结果，缺失NaN是尚无标签，断网截断没有已知任务结局。完整成功四帧回报[-3,-2,-1,0]；C=5的失败为[-8,-7,-6,-5]。按声明尺度归一化，先筛有效帧再算损失，不把NaN乘零。模型V预测行为分布的期望回报，不是成功裁判，也不是几何距离；下一课才结合动作和奖励计算优势。"
  },
  "lessons": {
    "foundation": {
      "title": "Value估计任务进展：从终局到负剩余步",
      "minutes": 35,
      "prerequisites": "12月8日经验来源契约；已知return与value基础，能读一维PyTorch索引。",
      "connection": "承接12月8日执行者/结果记录，今天产出可信逐帧价值标签；12月10日用奖励和价值构造advantage。",
      "intro": "从一次结局解释经验回报与预测期望的区别。",
      "outcomes": [
        "Value估计任务进展：从终局到负剩余步",
        "完成独立练习与反例核对"
      ],
      "sections": [
        {
          "heading": "从终局标签得到逐时刻回报",
          "body": "12月8日已区分演示、rollout和接管，今天在完整轨迹上回答“此刻距离任务完成还有多大代价”。先固定离散决策步：观测索引为0到T，T是末帧而不是帧数；每个非末帧奖励负一，成功末帧为零，失败末帧为负C。论文式5的这种设计同时偏好完成与较快完成。\n\n假设一条成功轨迹共有四帧，T等于3，奖励为[-1,-1,-1,0]。从末尾向前累加，回报为[-3,-2,-1,0]；失败惩罚取教学常数5时得到[-8,-7,-6,-5]。常数不是论文公开的统一配置，不能把失败最后一帧填成零，否则会教出“失败末端最接近成功”的错误目标。",
          "sourceIds": [
            "pi"
          ],
          "formulas": [
            {
              "latex": "R_t=\\sum_{k=t}^{T}r_k=\\begin{cases}-(T-t)&\\text{success}\\\\-(T-t)-C&\\text{failure}\\end{cases}",
              "explanation": "R是无折扣经验回报，单位是奖励步；C>0为失败惩罚。T=3、t=0，成功为-3，C=5的失败为-8。"
            }
          ]
        },
        {
          "heading": "标签是一次样本，价值是条件期望",
          "body": "R是已发生轨迹的监督，V则从当前观测与语言任务预测行为数据分布下的期望回报。同一个夹爪图像可能来自即将放稳或即将滑落的轨迹，因此价值不是把当前帧索引倒数后直接输出；模型要从多条经验学习哪些视觉状态关联更好的后续结局。\n\n论文把回报离散到201个bin，用分类交叉熵训练分布，再对bin对应值求期望。多峰预测可以表达同一可见状态的不同未来，而一个均值会掩盖这种差异。数据加入新策略与人工纠正后，参考行为混合发生变化，同一状态的目标分布也可能改变，需记录数据和标注版本。",
          "sourceIds": [
            "pi"
          ]
        },
        {
          "heading": "步数尺度与任务归一化",
          "body": "把回报除以固定任务尺度S，能让不同任务的目标数值可比较；论文说明按任务最大episode长度归一化，但没有在这里给出所有失败裁剪细节。教学例显式用S=10并限制最大四帧、C=5，故范围在[-.8,0]，不声称逐行复现PI标签器。\n\n步数不是秒。若一个动作记录在10Hz、另一个在20Hz，相同三秒过程会产生约两倍步代价；相机帧率还可能不同于策略决策频率。先统一决策时钟或改用明确时间成本，再谈跨任务进度；不能只把RAW视频帧数多解释为动作更慢。",
          "sourceIds": [
            "pi"
          ]
        },
        {
          "heading": "几何更近也可能价值更低",
          "body": "杯子向目标中心靠近，却因碰倒其他物体而不可恢复，几何距离减小而期望回报下降。反过来先退一步重新抓取，距离暂时增加却可能更有希望完成。价值应按任务、执行协议与后续行为解释，不能强制每一步单调上升。\n\n通信中断的截断轨迹没有已知终局，直接按自然失败回填会混淆系统故障与任务失败，按成功回填更严重。本课教学函数拒绝unknown/truncated，保留给人工复核或另一种明确的估计方案；明天才用价值差和奖励组合判断动作优势，今天不把高V等同于正advantage。",
          "sourceIds": [
            "pi",
            "scores"
          ]
        }
      ],
      "points": [
        "经验回报",
        "末帧",
        "尺度",
        "截断"
      ],
      "codeTitle": "foundation_value_labels.py",
      "code": "def returns(n, outcome, penalty=5, scale=10):\n    if type(n) is not int or not 1 <= n <= 4 or outcome not in ('success','failure'):\n        raise ValueError('complete short episode required')\n    if penalty != 5 or scale != 10:\n        raise ValueError('fixed teaching convention')\n    terminal=0 if outcome=='success' else -penalty\n    return [(-(n-1-t)+terminal)/scale for t in range(n)]\nassert returns(4,'success')==[-.3,-.2,-.1,0]\nassert returns(4,'failure')==[-.8,-.7,-.6,-.5]\nassert returns(1,'success')==[0]\nfor args in [(0,'success'),(4,'truncated'),(5,'failure')]:\n    try: returns(*args)\n    except ValueError: pass\n    else: raise AssertionError('ambiguous episode accepted')\nprint('complete targets; truncation rejected')\n",
      "codeNotes": [
        "代码只运行离线合成记录；变量、shape和简化边界见第三节，未调用设备。",
        "先运行正例再核故意失败断言；教学算例不是上游网络训练或机器人复现。"
      ],
      "exercise": {
        "prompt": "四帧成功与失败在C=5、S=10时各是什么标签？",
        "steps": [
          "按声明的末帧、尺度和分母手算结果。",
          "运行原创夹具，解释一个负例如何阻止静默误标。"
        ],
        "solution": "成功[-.3,-.2,-.1,0]，失败[-.8,-.7,-.6,-.5]；T=3而非4，截断拒绝，S和C为教学固定配置。"
      },
      "quiz": {
        "question": "为何夹爪离目标更近却可能预测价值更低？",
        "hint": "分别检查预测对象、索引和独立结局。",
        "reference": "价值预测后续任务回报；碰倒物体会降低完成机会。几何接近不等于任务进展，末帧结局与截断需区分，尺度和行为分布也影响数值。",
        "keywords": [
          "经验回报",
          "末帧",
          "尺度",
          "截断"
        ]
      },
      "sources": [
        {
          "id": "pi",
          "label": "PI RECAP原论文",
          "url": "https://www.pi.website/download/pistar06.pdf",
          "reading": "2026-12-04实读§IV-A分布价值/式1、§V-C奖励式5及图4；201 bins、经验回报与按任务归一化。非今日论文新增。"
        },
        {
          "id": "scores",
          "label": "LeRobot固定提交scores.py",
          "url": "https://github.com/huggingface/lerobot/blob/51d8341111b07a7a57e5b27efd8bdea993aa50dd/src/lerobot/datasets/scores.py",
          "reading": "2026-12-04读ScoreWriter.__init__/_prepare/write_episode/finalize、load_scores/load_episode_scores/load_scores_info；固定51d8341，不是PI内部训练代码。"
        }
      ]
    },
    "code": {
      "title": "精读分数存储：轨迹级结局如何对齐逐帧标签",
      "minutes": 40,
      "prerequisites": "12月8日经验来源契约；已知return与value基础，能读一维PyTorch索引。",
      "connection": "承接12月8日执行者/结果记录，今天产出可信逐帧价值标签；12月10日用奖励和价值构造advantage。",
      "intro": "沿固定源码检查身份、逐帧索引与缺失标签。",
      "outcomes": [
        "精读分数存储：轨迹级结局如何对齐逐帧标签",
        "完成独立练习与反例核对"
      ],
      "sections": [
        {
          "heading": "沿真实分数接口定位标签身份",
          "body": "固定提交的datasets/scores.py在ScoreWriter.__init__中保存数据repo、revision、总帧数、总episode数和调用者info；_prepare只在manifest相同才恢复中断计算。这个info由调用者定义，存储层比较它，却不理解奖励正负或任务尺度。标签算法、终局版本与S应由我们显式写入。\n\nwrite_episode用episode_index与严格递增frame_indices定位分数，验证范围、重复与列类型。它不是“给一个长度相近数组就行”：局部frame_index要与所选episode一致，全局index由episode起点加局部索引计算。误拿全局编号当帧内编号，会写错位置或被范围检查拒绝。",
          "sourceIds": [
            "scores"
          ]
        },
        {
          "heading": "加载得到NaN不是成功零分",
          "body": "load_scores先验证schema和episode范围，再按episode筛选；load_episode_scores得到稀疏行后，建立长度为episode帧数的NaN数组，用frame_index回填。返回每列[T]数组，缺失帧仍为NaN；load_scores_info读取标签来源说明，并不替调用者确认模型版本合理。\n\n若四帧只标了第0与第3帧，值为-.3和0，完整数组应是[-.3,NaN,NaN,0]。填零会让未知中间帧伪装成成功终局。本课保留布尔valid[T]，只在有效位置取预测和标签；不能先计算NaN残差再乘零，因为NaN乘零仍是NaN。",
          "sourceIds": [
            "scores"
          ]
        },
        {
          "heading": "原创内存实现只演示连接与损失",
          "body": "下面align实现严格的稀疏帧连接，masked_mse接收CPU浮点一维预测与标签。先验证n、索引和有限标签，再构造输出，拒绝重复、越界、NaN标签；有效集合为空时拒绝计算，避免伪造零损失。上游允许更广列类型，本例刻意缩小为标量价值。\n\n使用PyTorch的索引筛选后才做平方差，保留训练梯度。正例预测[-.2,.9,.8,-.1]，只在0与3帧有标签时损失为.01，两个未标位置不贡献损失。这段代码不读写parquet、不下载checkpoint、不实现201-bin网络，MSE只是验证数据对齐的教学损失，不冒充论文分类目标。",
          "sourceIds": [
            "scores",
            "pi"
          ]
        },
        {
          "heading": "负例必须覆盖静默错误",
          "body": "先故意把NaN补零：同一预测会把未标位置的.9和.8都算成错误，得到.3675，已改变训练问题。再测试重复帧、越界索引、NaN输入、空标注和不匹配shape，确保数据不完整时显式失败，而不是因广播得到一个看似正常的标量损失。\n\n上游finalize要求所有选中episode写完后才合成发布文件；内存函数没有实现原子替换、恢复或身份校验，因此课堂通过不表示上游落盘/断点续跑已验证。练习交付标签协议与负例输出，下一课用一致版本的V估计构造改进条件，不能把稀疏人工评分直接当完整价值。",
          "sourceIds": [
            "scores"
          ]
        }
      ],
      "points": [
        "frame_index",
        "NaN",
        "掩码",
        "manifest"
      ],
      "codeTitle": "code_value_labels.py",
      "code": "import math\nimport torch\ndef align(n,rows):\n    if type(n) is not int or n<=0: raise ValueError('length')\n    seen=set()\n    for i,v in rows:\n        if type(i) is not int or not 0<=i<n or i in seen or not math.isfinite(v):\n            raise ValueError('invalid sparse label')\n        seen.add(i)\n    y=torch.full((n,),float('nan'))\n    for i,v in rows: y[i]=v\n    return y\ndef masked_mse(p,y):\n    if p.ndim!=1 or p.shape!=y.shape or not torch.isfinite(p).all():\n        raise ValueError('prediction contract')\n    m=torch.isfinite(y)\n    if not m.any(): raise ValueError('no labels')\n    return ((p[m]-y[m])**2).mean()\ny=align(4,[(0,-.3),(3,0.)]);p=torch.tensor([-.2,.9,.8,-.1],requires_grad=True)\nloss=masked_mse(p,y);assert abs(loss.item()-.01)<1e-6\nloss.backward();assert p.grad[1:3].eq(0).all()\nwrong=((p.detach()-torch.nan_to_num(y))**2).mean()\nassert abs(wrong.item()-.3675)<1e-6\nfor rows in [[(0,0.),(0,.1)],[(4,0.)],[(1,float('nan'))]]:\n    try: align(4,rows)\n    except ValueError: pass\n    else: raise AssertionError('bad label accepted')\nfor a,b in [(p.detach(),align(4,[])),(torch.zeros(2,2),y)]:\n    try: masked_mse(a,b)\n    except ValueError: pass\n    else: raise AssertionError('bad loss accepted')\nprint('masked loss',loss.item(),'wrong zero fill',wrong.item())\n",
      "codeNotes": [
        "代码只运行离线合成记录；变量、shape和简化边界见第三节，未调用设备。",
        "先运行正例再核故意失败断言；教学算例不是上游网络训练或机器人复现。"
      ],
      "exercise": {
        "prompt": "四帧仅0和3帧有标签，正确损失与补零损失分别是多少？",
        "steps": [
          "按声明的末帧、尺度和分母手算结果。",
          "运行原创夹具，解释一个负例如何阻止静默误标。"
        ],
        "solution": "预测[-.2,.9,.8,-.1]、标签[-.3,NaN,NaN,0]，筛有效帧MSE=.01；补零得到.3675，已改变监督，两个未标帧的正确梯度为零。"
      },
      "quiz": {
        "question": "为何NaN标签先算平方差再乘valid仍会污染损失？",
        "hint": "分别检查预测对象、索引和独立结局。",
        "reference": "NaN乘零仍为NaN，需先用掩码筛选再计算；frame_index连接必须拒绝重复与越界，manifest身份防止续跑混版本。内存示例不覆盖parquet原子发布。",
        "keywords": [
          "frame_index",
          "NaN",
          "掩码",
          "manifest"
        ]
      },
      "sources": [
        {
          "id": "pi",
          "label": "PI RECAP原论文",
          "url": "https://www.pi.website/download/pistar06.pdf",
          "reading": "2026-12-04实读§IV-A分布价值/式1、§V-C奖励式5及图4；201 bins、经验回报与按任务归一化。非今日论文新增。"
        },
        {
          "id": "scores",
          "label": "LeRobot固定提交scores.py",
          "url": "https://github.com/huggingface/lerobot/blob/51d8341111b07a7a57e5b27efd8bdea993aa50dd/src/lerobot/datasets/scores.py",
          "reading": "2026-12-04读ScoreWriter.__init__/_prepare/write_episode/finalize、load_scores/load_episode_scores/load_scores_info；固定51d8341，不是PI内部训练代码。"
        }
      ]
    },
    "insight": {
      "title": "价值能否代表更近：设计可证伪的RAW与恢复探针",
      "minutes": 25,
      "prerequisites": "12月8日经验来源契约；已知return与value基础，能读一维PyTorch索引。",
      "connection": "承接12月8日执行者/结果记录，今天产出可信逐帧价值标签；12月10日用奖励和价值构造advantage。",
      "intro": "用失败反例而非漂亮曲线检验任务进展。",
      "outcomes": [
        "价值能否代表更近：设计可证伪的RAW与恢复探针",
        "完成独立练习与反例核对"
      ],
      "sections": [
        {
          "heading": "用任务结果检验价值而非自证",
          "body": "价值曲线上升是模型预测，不是任务已成功。SO-101项目可先在自有或公开许可的离线轨迹上，分别画真实结局、时间步标签和预测；按episode与采集会话留出，比较成功末端、临近失败和恢复区间的误差，避免把训练拟合当闭环可靠性。\n\n第一条选择是只用成功演示训练负剩余步：标签容易核对，但失败状态缺覆盖，可能对坏结局仍乐观。第二条是加入完整自主失败与接管经验：能学习常见错误，代价是行为混合与失败原因更复杂，必须保留介入和故障类型，不能只追求数据量。",
          "sourceIds": [
            "pi"
          ]
        },
        {
          "heading": "算力预算先花在可证伪的探针",
          "body": "论文670M价值骨干比策略小，个人4090可先估小型冻结视觉编码器加标量头的可行性，而不是立即复刻PI多任务体系。固定输入分辨率、时间上下文和训练步数，先检验模型能否在留出轨迹区分相似画面中的成功与失败，再考虑201-bin分布输出。\n\n例如相同场景100条轨迹，其中20条异常截断，只有80条已知终局；标签覆盖率为.8而不是100%。把截断强标失败会改变目标分布。小规模比较应同时报告覆盖率、成功/失败分组误差和独立任务结果，误差降低也可能只是剔除了最难样本。",
          "sourceIds": [
            "pi",
            "scores"
          ],
          "formulas": [
            {
              "latex": "c=\\frac{N_{known}}{N_{all}},\\qquad \\operatorname{MAE}_{known}=\\frac{1}{N_{known}}\\sum_{e\\in K}|\\hat V_e-R_e|",
              "explanation": "K为已知结局的留出episode集合，每条选一个预先指定时点。100条中80条已知，c=.8；MAE按80条计，不能把20条未知默认为零误差。"
            }
          ]
        },
        {
          "heading": "两条研究主线提供不同裁判",
          "body": "StanfordVL的BEHAVIOR用任务谓词与环境状态判断结局，适合借鉴独立成功标签；World Labs的R2S2R提供真实场景变体及交互仿真，能构造相似画面不同物理结果的反例。生成的漂亮场景没有自动生成可信价值，仿真标签还受物理引擎和成功规则版本影响。\n\nMeta/FAIR V-JEPA的动作条件预测把观测编码为表征，预测未来并服务目标规划；其目标距离不是RECAP的行为期望回报。AMI Labs当前表征预测与可靠性方向也不能据此称已发布价值模型。四支应分别写输入、预测对象、动作入口与裁判，不能互相替代训练结论。",
          "sourceIds": [
            "stanford",
            "world",
            "meta",
            "ami"
          ]
        },
        {
          "heading": "RAW与Agent场景的验证问题",
          "body": "RAW实验应固定结局标签与切分，再比较RGB和RAW价值探针在高动态光照、运动模糊、遮挡上的误差。收益是能检验传感器是否保留任务状态；代价是存储、同步和encoder成本，低亮度识别改善不一定能观察接触力或物体内部状态，不能保证控制收益。\n\n上层Agent可读取价值提示来决定继续、重规划或请求人，但VLA与控制器才执行动作，执行后的新观测必须回流。价值高而放置滑落的反例说明应保留释放后稳定性裁判、时间戳与恢复日志。本日不运行设备，明天再区分“当前状态好”与“这个动作比参考行为更好”。",
          "sourceIds": [
            "pi"
          ]
        },
        {
          "heading": "选读：后端更新也会改变标签依据",
          "body": "今日StanfordVL Newton流体提交增加MPM粒子槽、网格重分配与接触slack处理。接触查询新增向下最近碰撞体检查，意在避免将锅内水接触归到锅下炉具；这说明任务状态裁判依赖后端与谓词实现，价值数据应保存这些版本，而不是只固定策略checkpoint。\n\nIsaac Lab另修复合并与视频增强丢失format_version的问题：相同四维旋转shape可能分别是WXYZ与XYZW。标签表应绑定数据修订及坐标约定，旧分数不能无条件套到新格式。两项均只核公开差异与作者测试，未实跑流体或视频流程，也不能据此声称机器人成功率提升。",
          "sourceIds": [
            "newton",
            "hdf5"
          ]
        }
      ],
      "points": [
        "RAW",
        "覆盖率",
        "裁判",
        "行为分布"
      ],
      "codeTitle": "insight_value_labels.py",
      "code": "def coverage(outcomes):\n    if not outcomes or any(x not in ('success','failure','truncated') for x in outcomes):\n        raise ValueError('outcome vocabulary')\n    known=[x for x in outcomes if x!='truncated']\n    if not known: raise ValueError('no adjudicated episodes')\n    return len(known)/len(outcomes),known.count('success')/len(known)\nc,p=coverage(['success']*40+['failure']*40+['truncated']*20)\nassert c==.8 and p==.5\nwrong=40/100\nassert wrong==.4 and wrong!=p\nfor bad in [[],['truncated'],['unknown']]:\n    try: coverage(bad)\n    except ValueError: pass\n    else: raise AssertionError('bad cohort accepted')\nprint('label coverage',c,'success among known',p,'not autonomous success')\n",
      "codeNotes": [
        "代码只运行离线合成记录；变量、shape和简化边界见第三节，未调用设备。",
        "先运行正例再核故意失败断言；教学算例不是上游网络训练或机器人复现。"
      ],
      "exercise": {
        "prompt": "100条中40成功40失败20截断，报告哪些分母？",
        "steps": [
          "按声明的末帧、尺度和分母手算结果。",
          "运行原创夹具，解释一个负例如何阻止静默误标。"
        ],
        "solution": "标签覆盖80/100=.8；已知结局成功40/80=.5。若协议把截断算失败则总体.4，但必须另标协议，不能用.5冒称全部自主成功率。"
      },
      "quiz": {
        "question": "为何价值误差下降和RAW改善仍不能直接证明真机成功率提高？",
        "hint": "分别检查预测对象、索引和独立结局。",
        "reference": "标签覆盖率和行为分布可能变化，RAW也未必观察接触状态。固定留出任务与裁判，单列截断和介入，最终用独立闭环结果验证；价值是预测，不是安全许可。",
        "keywords": [
          "RAW",
          "覆盖率",
          "裁判",
          "行为分布"
        ]
      },
      "sources": [
        {
          "id": "pi",
          "label": "PI RECAP原论文",
          "url": "https://www.pi.website/download/pistar06.pdf",
          "reading": "2026-12-04实读§IV-A分布价值/式1、§V-C奖励式5及图4；201 bins、经验回报与按任务归一化。非今日论文新增。"
        },
        {
          "id": "scores",
          "label": "LeRobot固定提交scores.py",
          "url": "https://github.com/huggingface/lerobot/blob/51d8341111b07a7a57e5b27efd8bdea993aa50dd/src/lerobot/datasets/scores.py",
          "reading": "2026-12-04读ScoreWriter.__init__/_prepare/write_episode/finalize、load_scores/load_episode_scores/load_scores_info；固定51d8341，不是PI内部训练代码。"
        },
        {
          "id": "stanford",
          "label": "BEHAVIOR官方更新",
          "url": "https://behavior.stanford.edu/challenge/updates.html",
          "reading": "2026-12-04核任务与评测入口、最新10/9更新；今日Newton另列情报，非价值模型成绩。"
        },
        {
          "id": "world",
          "label": "World Labs R2S2R",
          "url": "https://worldlabs.ai/blog/real-to-sim-to-real",
          "reading": "2026-12-04读真实任务重建、变体和交互策略验证；不归Stanford。"
        },
        {
          "id": "meta",
          "label": "Meta V-JEPA",
          "url": "https://ai.meta.com/research/vjepa/",
          "reading": "2026-12-04读two-phase及目标图像规划，历史Meta/FAIR归属。"
        },
        {
          "id": "ami",
          "label": "AMI Labs",
          "url": "https://amilabs.xyz/",
          "reading": "2026-12-04核表征空间预测、动作条件和安全方向；无本窗已验证新模型。"
        },
        {
          "id": "newton",
          "label": "StanfordVL Newton流体增加粒子容量与网格边界管理",
          "url": "https://github.com/StanfordVL/BEHAVIOR-1K/commit/969fa51d152b6990f1711d321c7e89b8143bae84",
          "reading": "2026-12-04实读固定提交全部patch与所含作者测试；未运行上游Newton/GPU/视频流程。"
        },
        {
          "id": "hdf5",
          "label": "Isaac Lab修复HDF5格式身份丢失与负索引边界",
          "url": "https://github.com/isaac-sim/IsaacLab/commit/fc50af5867f0b7cb798d3dabc197abd73c067348",
          "reading": "2026-12-04实读固定提交全部patch与所含作者测试；未运行上游Newton/GPU/视频流程。"
        }
      ]
    }
  }
};
