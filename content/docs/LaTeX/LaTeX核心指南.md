---
title: "LaTeX 核心指南"
date: 2026-12-28
description: "文档骨架、中文支持、数学公式与图表排版，按现代引擎 XeLaTeX/LuaLaTeX 组织"
---

> 关联：[[Obsidian高级指南]] · [[Markdown核心指南]] · [[论文写作]]
> 目标读者：需要写论文/报告/公式文档，想从 Word 升级到 LaTeX 的学生与研究者。
> 学习目标：掌握文档骨架、中文支持、数学公式、图表与排版，并按现代引擎（XeLaTeX/LuaLaTeX）修正。

---

## 📂 本笔记索引

| 文件 | 内容 |
|------|------|
| [[数学公式]] | 24 类数学公式速查：上下标、积分、矩阵、希腊字母、对齐方程等 |
| [[笔记技巧]] | 文档创建、字体样式、图片插入、表格排版、文字环绕等实战技巧 |

---

## 📋 快速导航

| 步骤 | 章节 | 核心内容 |
|------|------|----------|
| **0** | [引擎选择与骨架](#一引擎选择与骨架) | pdfLaTeX/XeLaTeX/LuaLaTeX、导言区 |
| **1** | [文字、章节与列表](#二文字章节与列表) | 文档类、标题层级、列表 |
| **2** | [数学公式](#三数学公式) | 行内/行间、常用符号、矩阵 → 详见 [[数学公式]] |
| **3** | [图片与表格](#四图片与表格) | graphicx、booktabs 三线表 → 详见 [[笔记技巧]] |
| **4** | [图表绘制 pgfplots](#五图表绘制-pgfplots) | 函数曲线图 |
| **5** | [交叉引用、参考文献与长文档](#六交叉引用参考文献与长文档) | label/ref、biblatex |

---

# 一、引擎选择与骨架

## 1.1 三套引擎（先选对，少走弯路）

| 引擎           | 中文/系统字体                 | 特点      | 命令         |
| ------------ | ----------------------- | ------- | ---------- |
| pdfLaTeX     | 弱（UTF-8 麻烦）             | 老牌、快    | `pdflatex` |
| **XeLaTeX**  | ✅ 原生 Unicode、系统字体       | 中文首选，稳定 | `xelatex`  |
| **LuaLaTeX** | ✅ 原生 Unicode、可嵌入 Lua 脚本 | 最现代、可扩展 | `lualatex` |

## 1.2 最小中文文档（XeLaTeX 编译）

```latex
\documentclass[11pt]{ctexart}   % ctexart = article + 中文支持
% ===== 导言区（全局设置，不显示）=====
\title{我的第一篇 \LaTeX{} 文档}
\author{张三}
\date{\today}

\begin{document}               % ===== 正文区 =====
\maketitle                     % 生成标题

\section{引言}
这是中文正文。行内公式 $E = mc^2$ 嵌在句子里。

\section{数学}
行间公式见下一节。
\end{document}
```
---

# 二、文字、章节与列表

## 2.1 标题层级

```latex
\part{部分}        % 最高
\chapter{章}       % 仅 book/report
\section{节}       % article 的一级
\subsection{小节}
\subsubsection{小小节}
\paragraph{段标题}
```

## 2.2 列表

```latex
\begin{itemize}          % 无序
  \item 苹果
  \item 香蕉
\end{itemize}

\begin{enumerate}        % 有序，自动编号
  \item 第一步
  \item 第二步
\end{enumerate}
```

## 2.3 换行与换页

1. 双回车：生成新段落，自带首行缩进
2. `\par`：代码层面的段落分隔命令，效果同双回车
3. `\\`：强制换行，无段落缩进
4. `\newline`：强制换行，排版更稳定
5. `\hfill \break`：强制换行，当前行内容右对齐
6. `\newpage`：强制分页

---

# 三、数学公式

## 3.1 三种写法

```latex
行内：$a^2 + b^2 = c^2$  嵌在文字中间。

行间（无编号）：
\[
  \int_0^\infty e^{-x^2}\,dx = \frac{\sqrt{\pi}}{2}
\]

行间（自动编号）：
\begin{equation}
  f(x) = \sum_{i=1}^{n} x_i^2   \label{eq:sum}
\end{equation}
```

## 3.2 常用符号速查

| 写法 | 显示 | 写法 | 显示 |
|------|------|------|------|
| `\sum_{i=1}^{n}` | Σ | `\int_a^b` | ∫ |
| `\frac{a}{b}` | a/b 分式 | `x^{2}` / `x_{i}` | 上下标 |
| `\alpha \beta \gamma \theta` | αβγθ | `\leq \geq \neq \approx` | ≤≥≠≈ |
| `\rightarrow \Rightarrow` | →⇒ | `\times \div \pm` | ×÷± |
| `\partial \nabla \infty` | ∂∇∞ | `\sqrt{x}` | √ |

> 📖 **完整 24 类数学公式速查**（积分、极限、矩阵、对齐方程、行列式等）→ [[数学公式]]

---

# 四、图片与表格

## 4.1 插入图片

```latex
\usepackage{graphicx}   % 导言区加载

\begin{figure}[htbp]    % 位置: here/top/bottom/page
  \centering
  \includegraphics[width=0.8\textwidth]{fig/cat.png}
  \caption{一只猫}
  \label{fig:cat}
\end{figure}
```

## 4.2 三线表（论文标准，booktabs）

```latex
\usepackage{booktabs}   % 导言区加载

\begin{table}[htbp]
  \centering
  \begin{tabular}{lcc}
    \toprule               % 顶线
    方法 & 准确率 & 耗时(s) \\
    \midrule               % 中线
    基线 & 85.2\% & 12 \\
    本文 & 92.7\% & 8 \\
    \bottomrule            % 底线
  \end{tabular}
  \caption{实验结果对比}
  \label{tab:exp}
\end{table}
```
> 📖 **图片插入、多图并列、文字环绕、复杂表格等实战技巧** → [[笔记技巧]]

---

# 五、图表绘制 pgfplots

用代码直接画函数曲线/数据图，不依赖外部软件。

```latex
\usepackage{pgfplots}
\pgfplotsset{compat=1.18}

\begin{figure}[htbp]
  \centering
  \begin{tikzpicture}
    \begin{axis}[
      width=10cm, height=6cm,
      xlabel={$x$}, ylabel={$y$},
      legend pos=north west,
      grid=major]
      \addplot[blue, domain=0:360, samples=100] {sin(x)};
      \addlegendentry{$\sin(x)$}
      \addplot[red,  domain=0:360, samples=100] {cos(x)};
      \addlegendentry{$\cos(x)$}
    \end{axis}
  \end{tikzpicture}
  \caption{正弦与余弦曲线}
\end{figure}
```
---

# 六、交叉引用、参考文献与长文档

## 6.1 交叉引用

```latex
\section{方法}\label{sec:method}   % 给章节打标签
如第 \ref{sec:method} 节所述，见图 \ref{fig:cat}、式 \eqref{eq:sum}。
```

## 6.2 参考文献（biblatex + biber）

```latex
\usepackage[backend=biber, style=gb7714-2015]{biblatex}  % 国标样式
\addbibresource{refs.bib}          % 导入 .bib 文件

正文：\cite{knuth1986tex}

\printbibliography                  % 文末输出文献表
```

编译流程：`xelatex → biber main → xelatex → xelatex`。

## 6.3 长文档拆分

```latex
\input{chapters/intro.tex}     % 直接展开，无新页
\include{chapters/method.tex}  % 展开并强制新页（支持 \includeonly 分块编译）
```

---

# 附录：常见报错速查

| 报错 | 原因 | 解决 |
|------|------|------|
| `Undefined control sequence` | 宏包没加载 | 导言区补 `\usepackage{...}` |
| 中文乱码/不显示 | 用了 pdflatex | 换 XeLaTeX + ctex |
| 引用显示 `??` | 编译次数不够 | 再编一遍 xelatex |
| 表格/图片浮动乱跑 | 位置参数弱 | `[H]`(float) 或 `[htbp]!` |
| 字体找不到 | 未装中文字体 | 装 Noto Sans CJK / 用 ctex 默认 |

---
