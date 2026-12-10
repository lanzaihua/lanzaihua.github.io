# GitHub 错题本与间隔复习项目复看

2026-12-08

在 GitHub 检索「错题本」和「mistake notebook」，按采集、重做、反馈和排程选择项目。逐个查阅 README，并复核与本轮改动直接相关的实现。下表链接固定到所阅提交。

| 项目 | 观察与本站取舍 |
|---|---|
| [margrop/wrong-notebook](https://github.com/margrop/wrong-notebook/blob/28862f52efed173d36ec01efc6156b5daa09410d/src/lib/hooks/use-practice-question-session.ts) | 查看复习排程与逐题作答源码。原题、当前作答与反馈分别呈现。本站采用题面与答案分步展示，保留大学数学推导的自评方式。 |
| [lciop123/recall-ai-mistake-notebook](https://github.com/lciop123/recall-ai-mistake-notebook/blob/235cb140e7706c1752c83a2323245fb7749310d5/%E9%A2%84%E8%A7%88%E7%89%88/frontend/src/views/ReviewView.vue) | 查看 ReviewView。选择题与主观题都能在展开反馈前输入。本站增加可选作答框，并使用已有的 Markdown 与公式渲染。 |
| [ankitects/anki](https://github.com/ankitects/anki/blob/c0067b0c30fc456964a376629e58b6df3c840cf2/qt/aqt/reviewer.py#L919-L960) | 查看 reviewer.py。自评按钮的间隔提示由调度器生成。本站把已有调度器的结果显示为本地日期。 |
| [Nightow114514/obsidian-mistake-notebook](https://github.com/Nightow114514/obsidian-mistake-notebook/blob/5e226d063802e75378c7ffc38380d84e0695c471/%E8%84%9A%E6%9C%AC/update-mastery.js) | 查看掌握度脚本。掌握程度变化后会给出明确日期，原笔记可查阅复盘。本站将原错解放在揭晓后的对照区。 |
| [Jasmine-Coder-Dev/error-notebook](https://github.com/Jasmine-Coder-Dev/error-notebook/blob/c343f1f2be608b17fec3997fc7838f27655f7713/README.md) | 项目把试卷切题、人工选择和今日复习串成一条流程。对照本站现有错题来源，题面与解析的配图都应随题到达复习页。 |
| [tjunsh/ai-wrong-notebook](https://github.com/tjunsh/ai-wrong-notebook/blob/d4dd8203e5c39d5028cb3823d92db331159c2fc9/README.md) | 图片录入会提取错因和关键步骤，另有复习与统计。本站沿用原题、错因、标准解答三个内容层，逐题展开查看。 |
| [wttwins/wrong-notebook](https://github.com/wttwins/wrong-notebook/blob/2d319531b64f1caa0ca3f58a2bf81102756b2982/README.md) | 按知识点、掌握状态和时间筛选，并提供相似题练习。专题练习的价值在于定位反复出错的具体考点。 |
| [350306878/Kuai-Shua-Questions](https://github.com/350306878/Kuai-Shua-Questions/blob/0488cc7afdb8328447c5624e1d6aabc24cc99513/README.md) | 把答题、错题和收藏放在同一入口体系，学习浏览可以继续上次进度。审视本站流程时，重点检查切换题目后作答状态是否串题。 |
| [jackli01030/shiyi-math-practice](https://github.com/jackli01030/shiyi-math-practice/blob/75e9ca2c044f9cce05551b41c9c02387d624cfa2/README.md) | 错题再练明确区分待练与答对，打印时将题目和答案分页。原题图和答案图的显示时机应与这一区分一致。 |
| [jangviktor-web/GongkaoNaoku](https://github.com/jangviktor-web/GongkaoNaoku/blob/848061d0ebcfc671e6fd68efd03d495352b8c406/README.md) | 用 SM-2 驱动到期队列，并汇总薄弱考点。适合借鉴的是到期队列与反馈的关联。 |
| [sallowayma-git/IELTS-practice](https://github.com/sallowayma-git/IELTS-practice/blob/14bdc589b8f2c1cfe7f2bd4b991f38c30d048bcc/README.md) | 练习、答案回顾和学习统计形成连续流程。其记录模式适合对照本站的复习入口和完成反馈。 |
| [zhaoqianbiao/ElectronicCorrectionNotebook](https://github.com/zhaoqianbiao/ElectronicCorrectionNotebook/blob/058bcf9f3708f906bed62b2bd478db4ea34fd601/README.md) | 支持图像批注与附件预览。复习中直接查看原题图片，能省去来回切换错题详情。 |
| [FanqieFrisk/MistakeBookWeb](https://github.com/FanqieFrisk/MistakeBookWeb/blob/bf75d7358ea49123515916d96f5bed70e5c02a98/README.md) | 以标签、全文检索与可视化管理错题。它提供的是归档视角，和这轮聚焦的逐题重做是不同的使用需求。 |
| [open-spaced-repetition/fsrs4anki](https://github.com/open-spaced-repetition/fsrs4anki/blob/ff7c85cee735472d1c9cec0b9252d184087f74d8/README.md) | 调度器利用有记录的复习历史，优化器再估计记忆参数。未来如评估算法升级，应先检验本站历史数据能否支持可重复的比较。 |

## 本轮落实

- 在现有「期末复习 → 开始逐题复习」中，可先写思路并看原题图，主动展开答案后再看本次作答、原错解和解析附件。
- 按题目和复习节点管理临时草稿。跳过再返回时带回该题草稿，切到另一题会重新遮住答案。
- 四档自评直接展示当前调度器算出的日期。预测只模拟本次记录，确认自评时沿用原有打卡流程。
- 新内容和界面在本仓库独立实现。项目链接用于复核交互和设计依据。

## 2026-12-09 · 统计定位与筛选重练

重新查看上表 14 个项目，并补看以下 10 个公开仓库。第二轮复核了 PonyNote 的队列实现、Recall 的专题复习服务，以及 Obsidian 方案的错因筛选。几种实现都把查看分布与选择练习范围联系起来。

| 新查看的项目 | 观察与本站取舍 |
|---|---|
| [aizhang453-hash/wengu](https://github.com/aizhang453-hash/wengu/blob/ba224d4e80ce8cd546ecc062afadf3c9a789fd1d/js/stats.js) | 统计按卡片集或文件夹取数。本站从科目划分开始，避免同名章节混在一起。 |
| [lengthlong/exercise_arena](https://github.com/lengthlong/exercise_arena/blob/08423350ac9823f3a8948e0ba9e715f1429b935e/discuss/0001-exercise-arena-v1.md) | 区分固定节奏的重做和独立检验，并给错因用统一词表。本站使用五种既有错因筛选。 |
| [murez/Error-Practice-System](https://github.com/murez/Error-Practice-System/blob/7f3ef549853dcc85c434a59100a314b5f61418bb/linux/qt/mainw.cpp) | 桌面版有明确的错题模式入口与空态。本站将练习入口放在已筛选的列表旁。 |
| [ERRRC/kaogong-shuati](https://github.com/ERRRC/kaogong-shuati/blob/12cf8e73be8fd18f615782e7a5748b0ca7f39ce2/README.md) | 提供错题、单题重做及趋势统计。复盘后直接开始练习，比再进入一套模拟卷更轻。 |
| [JingHao-Leon/study-flashcards](https://github.com/JingHao-Leon/study-flashcards/blob/9c6391e695abf7454ee8b0f7b7c7a3df42cfa54b/README.md) | 题库练习与错题本、进度联动，客观题有逐选项解析。本站重练继续复用题目原有解析。 |
| [yuhaoxuan2016/yuntu-shuati](https://github.com/yuhaoxuan2016/yuntu-shuati/blob/4718775b3e0b10179b8cc03989ae7c4cd3baa03c/README.md) | 顺序、随机、错题重练是独立可选择的练习方式。本站按列表当前顺序练完所筛出的题。 |
| [scade1/exam-study-lab](https://github.com/scade1/exam-study-lab/blob/737006cdd27e89e5099992f76b402d23590c7f10/app.js) | 小测结束可以直接进入错题重做，空队列也有明确信息。本站在一轮结束后显示完成与跳过数量。 |
| [zhlwjane/cfa-l1-quiz](https://github.com/zhlwjane/cfa-l1-quiz/blob/539bd3c8ffeeb2bb92c3e3266e290664817b45fb/index.html) | 易错题、错题库和统计分别有入口。本站把对应筛选结果连接到重练。 |
| [code-hunter/Answer](https://github.com/code-hunter/Answer/blob/772a41279b99af3fcbe354c1498ca8c3035cbadf/README.md) | 交卷错题可再次演练，题库随机练习另有入口。本站保留个人错题中的原题、原错解与附件。 |
| [zqdwinding-create/edustar](https://github.com/zqdwinding-create/edustar/blob/0a32a7a83dbfbca8bbbf6c0f45d50699e694d415/README.md) | 薄弱知识点排行接练习生成。本站先用可从本机数据核对的错因和章节，把统计落到对应原题。 |

本轮将「学习统计 → 对应科目的错题 → 重练筛选结果」连起来。同名章节归到各自科目，同一条错题在同一错因中只计一次。专题重练沿用题面、草稿和答案对照区，结束后回到原筛选。练习进度只在当前轮次内保留，按日期的正式自评由复习计划中的打卡记录。

## 2026-12-09 · 错因归档与发布

重新核对前两轮的 24 个项目，补查以下 8 个仓库。对照中发现，本网站编辑器已有数学分析「条件」、解析几何「公式」等标签，但统计和筛选曾使用固定的五个词。

| 新查看的项目 | 观察与本站取舍 |
|---|---|
| [Hokkaidoooo/quiz-hub](https://github.com/Hokkaidoooo/quiz-hub/blob/f347f6834429cf25dd23073e37d7f992f5dfd929/README.md) | 把本机错题、题目笔记与继续练习串在一起。本站把易错标注和筛选集中到现有错题页。 |
| [KevinLin-Luozhidong/Linverse](https://github.com/KevinLin-Luozhidong/Linverse/blob/8aa9c1cea50526fd4ebe3af0ab5f6b2074807475/README.md) | 题目、正确答案和错因按科组织。本站统计与编辑采用同一套各科标签入口。 |
| [zsc5725216-hub/408-quiz](https://github.com/zsc5725216-hub/408-quiz/blob/289b59885278bf216270a9cf60731abe3c5cd149/README.md) | 错题入库后可以本地展开解析与导出。本站让题面展开后能立即补上错因。 |
| [XiaoRui114514/english-grammar-lab](https://github.com/XiaoRui114514/english-grammar-lab/blob/2274bcec57cff54859f741d793d428e569bc3fb4/README.md) | 提供即时核对和一轮后核对的练习方式。本站用揭晓答案的动作保留自主作答阶段。 |
| [xuyuandong/MistakeNotebook](https://github.com/xuyuandong/MistakeNotebook/blob/e24a1b89f6686849d3e1fff4722d05ebd0dbe78b/README.md) | 把错因归因接入间隔复习和出题。本站允许学生亲自补标和修正分类。 |
| [XXYxiexieyu/ai-mistake-notebook](https://github.com/XXYxiexieyu/ai-mistake-notebook/blob/7b73c1361ff4dfecc229ca2178330030e49fea8e/README.md) | 错因分析紧邻题目内容，便于回看理由。本站原错解和错因标记可各自查看。 |
| [duozi2015/mistake_notebook](https://github.com/duozi2015/mistake_notebook/blob/3402ae4c4ca58644b5fbe112c9f9886b403cf1e9/README.md) | 使用多级标签关联知识点与掌握度。本站保留导入的历史标签，使统计能查到原题。 |
| [ZhiyuanLck/wrongquestion](https://github.com/ZhiyuanLck/wrongquestion/blob/f1019c0cfcc49c8bcfd47aabe77685ed7fe3f7da/README.md) | 用交叉引用把错题与复盘内容建立联系。本站通过按科筛选连接统计、记录和练习。 |

这次在错题展开区加了可点选的错因标签。统计会提示各科未标错因的数量，点开可补录；数学分析与解析几何的专用标签和已导入的标签可直接筛选。
