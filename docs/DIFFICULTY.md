# 题库难度与星级复核

本文件记录四科题库 difficulty（1–5 星）的判定口径、复核方法和当前结果。目标不是把“解答最长”直接等同于“最难”，而是把解答长度作为可量化信号之一，同时保留题型、题干复杂度、步骤数和任务类型。

## 判定口径

`tools/audit-bank-difficulty.js` 对每道题计算内容复杂度分数：

- 题型底分：选择题 2.2、填空题 2.4、主观题 3.0。
- 题干长度：最多加 1.1。
- 题干小问数（(1)、1. 等）：每个加 0.16，最多 0.8。
- 高阶任务关键词（证明、讨论、构造反例、存在性、充要、分类、参数、估计、不等式、收敛、一致连续、可微、隐函数、重积分、曲面积分、级数、对角化、若尔当、合同、相似、特征值、秩、维数、线性相关、基、度量、主方向、不变量、拉格朗日、中值定理、泰勒、洛必达、极限）：每个加 0.2，最多 1.0。
- 记忆型提示（默写、背诵、直接写出、写出公式、写出定义、判断下列、填空等）：减 0.55。
- 标准解答 + 详细解析长度：最多加 0.8（长度是其中一个信号，不是唯一信号）。
- 解答步骤数：每步加 0.06，最多 0.5。
- 四选项选择题：加 0.1。

同一 `subject|chapter|type` 组内，按该分数排序；星级顺序必须与分数顺序一致，否则记为逆序。

## 配额

`tools/qa-bank-strict.js` 要求每个 `subject|chapter|difficulty|type` 桶至少 10 道基础题（不含教材课后题），并校验全库 55 章、10 分类配额和 15010 题总量。任何难度调整不得破坏桶配额。

## 当前复核结果（2026-11-28，15010 题）

```
node tools/audit-bank-difficulty.js
{
  "baseCount": 13134,
  "groups": 165,
  "dist": { "1": 2356, "2": 2909, "3": 3543, "4": 3132, "5": 3070 },
  "inversions": 0,
  "problems": 0
}
BANK DIFFICULTY PASS
```

- 165 个 `subject|chapter|type` 组全部单调，无逆序。
- 13134 道基础题全部落在 1–5 星；另外 1876 道教材课后题不参与桶配额，但仍校验 difficulty 为 1–5。
- 纯“解答长度”与星级的 Spearman 相关不是 1，这是设计结果：题干复杂度、证明/讨论任务、步骤数都会参与评分。单用长度重排会把“短而难的证明”降星、把“长而套模板的概念题”升星，因此未采用纯长度校准。
- 全库查重、公式卫生、渲染审计和严格 QA 均通过；详见 [VERIFICATION.md](VERIFICATION.md)。

## 复现命令

```bash
node tools/audit-bank-difficulty.js
node tools/qa-bank-strict.js --strict-difficulty
npm run qa:baseline
npm run qa:py
```

任何新增题目必须先通过 `audit-bank-difficulty.js`；任何难度调整必须同时通过 `qa-bank-strict --strict-difficulty` 和 `npm run qa:baseline`。
