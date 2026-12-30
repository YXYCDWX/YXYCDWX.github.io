---
title: "Markdown 核心指南"
date: 2026-12-28
description: "CommonMark 基础语法 + GFM 扩展 + Obsidian 方言：从零写出结构清晰、可跨平台渲染的技术文档"
---

# Markdown 核心指南

> 关联：[[Obsidian]] · [[LaTeX核心指南]] · [[01-Python3核心指南]] · [[C语言核心指南]]
> 目标读者：有编程基础，希望用纯文本高效撰写笔记、文档、技术博客的学习者。
> 学习目标：掌握 CommonMark 基础语法 + GFM 扩展 + Obsidian 方言，能写出结构清晰、可跨平台渲染的 Markdown 文档。

---

## 📋 快速导航

| 步骤 | 章节 | 核心内容 |
|------|------|----------|
| **0** | [前置基础](#一前置基础) | Markdown 是什么、方言差异、文件结构 |
| **1** | [基础排版](#二基础排版标题文本列表) | 标题、字体、列表、引用、分割线 |
| **2** | [代码与链接](#三代码链接图片) | 行内/块级代码、链接、图片、脚注 |
| **3** | [表格](#四表格gfm) | GFM 表格、对齐方式 |
| **4** | [高级技巧](#五高级技巧) | 任务列表、删除线、高亮、自动链接、转义、注释 |
| **5** | [数学公式与图表](#六数学公式与图表) | LaTeX 公式、Mermaid 图 |
| **6** | [Obsidian 方言](#七obsidian-方言) | 双链、Callout、嵌入、标签 |
| **7** | [注意事项](#八注意事项与跨平台兼容) | 方言差异、兼容陷阱 |

---

# 一、前置基础

## 1.1 什么是 Markdown

Markdown 是一种**轻量级标记语言**，用纯文本语法编写结构化文档，可渲染为 HTML、PDF、Word 等。文件后缀 `.md` 或 `.markdown`。

## 1.2 常见方言差异

| 方言 | 说明 | 典型平台 |
|------|------|----------|
| **CommonMark** | 标准基准方言 | 多数现代渲染器 |
| **GFM** | CommonMark + 表格/任务列表/删除线/自动链接/HTML过滤 | GitHub、GitLab |
| **Obsidian** | CommonMark + 双链 `[[ ]]` + Callout + 嵌入 | Obsidian |
| **LaTeX 系** | CommonMark + MathJax/KaTeX 数学公式 | Typora、Jupyter、Obsidian |

> 💡 **经验法则**：先写 CommonMark 基础语法保证跨平台兼容，再按需加 GFM / Obsidian 扩展。

## 1.3 文档骨架

```markdown
# 一级标题（文档名）

正文段落，段落之间空一行分隔。

> 关联：[[相关笔记]]
```

---

# 二、基础排版（标题、文本、列表）

## 2.1 标题

```markdown
# 一级标题
## 二级标题
### 三级标题
#### 四级标题
##### 五级标题
###### 六级标题
```

> ⚠️ **注意**：`#` 后必须加**一个空格**才被识别为标题。文档中一级标题建议只用一个（作为文档名），章节从二级标题开始。

## 2.2 文本样式

| 效果 | 语法 | 示例 |
|------|------|------|
| **加粗** | `**文本**` 或 `__文本__` | `**重要**` → **重要** |
| *斜体* | `*文本*` 或 `_文本_` | `*强调*` → *强调* |
| ***加粗斜体*** | `***文本***` | `***重点***` |
| ~~删除线~~ | `~~文本~~`（GFM 扩展） | `~~错字~~` |
| ==高亮== | `==文本==`（Obsidian 扩展） | `==重点内容==` |
| `行内代码` | `` `代码` `` | `` `print()` `` |
| 上标/下标 | Obsidian 扩展 | `H^2^O`、`A~b~` |

```markdown
这是**加粗**、*斜体*、***加粗斜体***、~~删除线~~、==高亮==、`行内代码`。
```

> ⚠️ **官网修正**：删除线 `~~text~~` 不是 CommonMark 基础语法，而是 **GFM 扩展**。在不支持 GFM 的渲染器中不会生效。（来源：https://github.github.com/gfm/#strikethrough-extension- ）

## 2.3 列表

### 无序列表（`-` / `*` / `+`）

```markdown
- 项目一
- 项目二
  - 子项目 2.1
  - 子项目 2.2
- 项目三
```

### 有序列表（数字 + `.`）

```markdown
1. 第一步
2. 第二步
   1. 子步骤 2.1
   2. 子步骤 2.2
3. 第三步
```

> 💡 **提示**：有序列表的起始数字不影响渲染结果（从 1 开始），但建议按真实序号书写以便阅读源码。

### 任务列表（GFM 扩展）

```markdown
- [x] 已完成事项
- [ ] 待办事项
  - [ ] 子任务（缩进 2 空格）
```

> ⚠️ **官网修正**：任务列表 `- [ ]` 是 **GFM 扩展**，CommonMark 0.31.2 本身不含此语法。（来源：https://github.github.com/gfm/#task-list-items-extension- ）

## 2.4 引用块

```markdown
> 这是一段引用。
>
> > 引用可以嵌套。
>
> —— 出处
```

## 2.5 分割线

```markdown
---
***
___
```

三个及以上的 `-`、`*`、`_`（独占一行，可含空格）渲染为分割线。

---

# 三、代码、链接、图片

## 3.1 行内代码与代码块

### 行内代码

```markdown
使用 `print("hello")` 输出。
```

### 围栏代码块（推荐）

````markdown
```python
def hello(name: str) -> str:
    """带语言标识的代码块，会语法高亮"""
    return f"Hello, {name}!"

print(hello("World"))
```
````

> 💡 **最佳实践**：围栏代码块**必须标注语言**（` ```python `），否则不渲染语法高亮。常用语言标识：`python`、`c`、`cpp`、`bash`、`json`、`markdown`、`yaml`。

## 3.2 链接

### 行内链接

```markdown
[显示文本](https://www.example.com "悬停提示")
```

### 参考式链接

```markdown
[Python官网][py]

[py]: https://docs.python.org/3/ "Python 3 文档"
```

### 自动链接（GFM 扩展）

```markdown
<https://www.example.com>
https://www.example.com  ← GFM 自动识别裸链接
```

> ⚠️ **官网修正**：裸 URL 自动识别为链接是 **GFM 扩展**，CommonMark 基础语法要求用 `<...>` 包裹。（来源：https://github.github.com/gfm/#autolinks-extension- ）

### Obsidian 双链

```markdown
[[笔记名]]               → 链接到另一篇笔记
[[笔记名#标题]]          → 链接到笔记中的某个标题
[[笔记名|别名显示]]      → 显示别名
[[#标题]]                → 链接到当前笔记的标题
```

## 3.3 图片

```markdown
![替代文本](图片URL "悬停提示")
![替代文字](../assets/image.png "本地图片")
```

> 💡 **Obsidian 中**：本地图片直接拖拽即可，或用 `![[图片名.png]]` 嵌入。

## 3.4 脚注（CommonMark 0.31+）

```markdown
正文内容[^1]

[^1]: 这是脚注的详细说明。
```

> ⚠️ **官网修正**：脚注语法在不同渲染器中支持不一致。CommonMark 0.31.2 规范未正式纳入脚注，Obsidian、Typora 各自实现。跨平台时慎用。（来源：https://spec.commonmark.org/0.31.2/ ）

---

# 四、表格（GFM）

## 4.1 基本表格

```markdown
| 列1 | 列2 | 列3 |
|-----|-----|-----|
| A   | B   | C   |
| 1   | 2   | 3   |
```

## 4.2 对齐方式

```markdown
| 左对齐 | 居中 | 右对齐 |
|:------|:----:|------:|
| A     | B    | C     |
```

| 语法 | 对齐 |
|------|------|
| `:---` | 左对齐 |
| `:---:` | 居中 |
| `---:` | 右对齐 |

> ⚠️ **官网修正**：表格**不是 CommonMark 基础语法**，是 **GFM 扩展**。在纯 CommonMark 渲染器中会显示为普通文本。（来源：https://github.github.com/gfm/#tables-extension- ）

---

# 五、高级技巧

## 5.1 转义字符

```markdown
\* 这不是斜体，只是星号 \*
\# 这不是标题
```

用反斜杠 `\` 转义 Markdown 特殊字符：`\`、`` ` ``、`*`、`_`、`{}`、`[]`、`()`、`#`、`+`、`-`、`.`、`!`、`|`。

## 5.2 HTML 内嵌

```markdown
<details>
<summary>点击展开</summary>

隐藏内容（需空行分隔）

</details>
```

> ⚠️ **GFM 安全过滤**：GFM 默认会过滤部分危险 HTML 标签（如 `<script>`、`<style>`），Obsidian 默认不过滤。（来源：https://github.github.com/gfm/#disallowed-raw-html-extension- ）

## 5.3 注释

```markdown
<!-- 这是 HTML 注释，渲染时不可见 -->
```

Obsidian 中也可用 `%% 注释 %%`（渲染时不可见，编辑视图中灰色显示）。多编辑器兼容推荐用 `<!-- 文字 -->`。

---

# 六、数学公式与图表

## 6.1 LaTeX 数学公式

> ⚠️ **官网修正**：数学公式**不是 CommonMark 也不是 GFM 的标准语法**，而是 KaTeX/MathJax 扩展。Obsidian、Typora、Jupyter 支持；GitHub 原生 Markdown 不支持渲染 LaTeX。（来源：https://www.markdownguide.org/basic-syntax/#using-math ）

### 行内公式

```markdown
质能方程 $E = mc^2$ 是相对论的核心。
```

### 块级公式

```markdown
$$
\frac{-b \pm \sqrt{b^2 - 4ac}}{2a}
$$
```

常用符号参考 [[数学公式]]。

## 6.2 Mermaid 图表（Obsidian 扩展）

````markdown
```mermaid
graph TD
    A[开始] --> B{条件?}
    B -->|是| C[执行A]
    B -->|否| D[执行B]
    C --> E[结束]
    D --> E
```
````

支持流程图、时序图、甘特图等，详见 [[Obsidian]]。

---

# 七、Obsidian 方言

## 7.1 双链（核心特性）

```markdown
[[笔记名]]               → 链接到另一篇笔记
[[笔记名#标题]]          → 链接到笔记中的某个标题
[[笔记名|别名显示]]      → 显示别名
[[#标题]]                → 链接到当前笔记的标题
```

## 7.2 Callout（提示块）

```markdown
> [!note] 标题
> 内容

> [!tip] 技巧
> 这是一个提示

> [!warning] 警告
> 这是警告

> [!danger] 危险
> 这是危险操作
```

| 类型 | 用途 |
|------|------|
| `[!note]` | 普通说明 |
| `[!tip]` / `[!hint]` | 技巧 |
| `[!info]` | 信息 |
| `[!warning]` | 警告 |
| `[!danger]` / `[!error]` | 危险/错误 |
| `[!example]` | 示例 |
| `[!quote]` | 引用 |

## 7.3 嵌入

```markdown
![[另一篇笔记]]        → 嵌入笔记内容
![[图片.png]]           → 嵌入图片
![[视频.mp4]]           → 嵌入视频
```

## 7.4 标签

```markdown
#标签 #编程/python #深度学习/pytorch
```

标签支持层级（用 `/` 分隔），在 Obsidian 侧边栏可按标签筛选笔记。

---

# 八、注意事项与跨平台兼容

## 8.1 兼容性速查表

| 语法                | CommonMark | GFM | Obsidian |
| ----------------- | :--------: | :-: | :------: |
| 标题/列表/引用/代码块      |     ✅      |  ✅  |    ✅     |
| 表格                |     ❌      |  ✅  |    ✅     |
| 删除线 `~~`          |     ❌      |  ✅  |    ✅     |
| 任务列表 `- [ ]`      |     ❌      |  ✅  |    ✅     |
| 自动链接裸 URL         |     ❌      |  ✅  |    ✅     |
| 高亮 ==             |     ❌      |  ❌  |    ✅     |
| 数学公式 `$...$`      |     ❌      |  ❌  |    ✅     |
| 双链 `[[ ]]`        |     ❌      |  ❌  |    ✅     |
| Callout `[!note]` |     ❌      |  ❌  |    ✅     |
| Mermaid 图         |     ❌      |  ❌  |    ✅     |

## 8.2 常见坑

- **列表缩进**：子列表必须缩进 **2 或 4 个空格**，否则渲染错误。
- **代码块内反引号**：围栏代码块若需包含反引号，外层用更多反引号（如用 ```` 包裹含 ``` 的内容）。
- **表格内换行**：用 `<br>` 实现，不能直接换行。
- **空行**：段落之间必须空一行，否则会被合并。

## 8.3 推荐工具

| 工具 | 用途 |
|------|------|
| Obsidian | 本地知识库（双链、Graph、Canvas） |
| VS Code + Markdown All in One | 编程文档编写 |
| Typora | 所见即所得编辑器 |
| Pandoc | Markdown → PDF/Word/HTML 转换 |

---

> 📎 相关笔记：[[Obsidian]] · [[LaTeX核心指南]] · [[01-Python3核心指南]] · [[C语言核心指南]]
> 官方文档：https://www.markdownguide.org/ · https://spec.commonmark.org/ · https://github.github.com/gfm/

