---
title: "Obsidian 高级指南"
date: 2026-12-28
description: "双链、Properties、Canvas、Dataview 查询与自动化：把文件夹+Markdown 升级为第二大脑"
---

> 关联：[[Markdown核心指南]] · [[LaTeX核心指南]] · [[Python核心指南]]
> 目标读者：已会用 Obsidian 记笔记，想掌握双链、Properties、Canvas、Dataview 等高级玩法的重度用户。
> 学习目标：把"文件夹 + Markdown"升级为可查询、可自动化、可可视化的第二大脑。

---

## 📋 快速导航

| 步骤    | 章节                               | 核心内容                        |
| ----- | -------------------------------- | --------------------------- |
| **0** | [前置：知识库模型](#一前置知识库模型)            | 文件夹/标签/双链三者分工               |
| **1** | [双链与关系图](#二双链与关系图)               | `[[]]`、反向链接、Graph View      |
| **2** | [Properties（属性）](#三属性properties) | YAML frontmatter、类型、别名      |
| **3** | [Canvas 画布](#四canvas-画布)         | 无限白板、卡片、多笔记并排               |
| **4** | [模板与 Templater](#五模板与-templater) | 内置 Templates、Templater 动态变量 |
| **5** | [Dataview 查询](#六dataview-查询)     | 把笔记当数据库                     |
| **6** | [插件推荐与工作流](#七插件推荐与工作流)           | 核心/社区插件、PARA/Zettelkasten   |

---

# 一、前置：知识库模型

Obsidian 库 = 本地一个文件夹，全部是纯文本 `.md`，**不锁死、可 Git、可迁移**。

| 手段 | 定位 | 建议 |
|------|------|------|
| 文件夹 | 粗分类（互斥） | 大类分层，别过深 |
| 标签 `#tag` | 松散、可叠加的属性 | 状态/类型，如 `#待办` `#论文` |
| **双链 `[[]]`** | 真正的知识关联 | 用链接建立概念网络，而非堆文件夹 |

# 二、双链与关系图

## 2.1 双向链接

```markdown
在笔记 A 里写：今天复习了 [[二叉搜索树]] 的插入操作。
→ 打开 [[二叉搜索树]] 时，Backlinks 面板自动显示"笔记 A 引用了我"。
```

- 别名为 `[[笔记名|显示文字]]`，链接指向真实文件但显示别的字。
- 未创建的链接显示为灰色 `[[待写的概念]]`，是**知识盲区清单**，善用它补全笔记。
- `#^区块id` 可链接到段落/引用块（块级链接）。

## 2.2 关系图（Graph View）

- 全局图：看整个知识库的网络密度；**孤立节点太多**说明笔记间缺链接。
- 局部图：只看当前笔记的邻域。
- 可按文件夹/标签设颜色分组；插件 Graph Analysis 能算中心度。

---

# 三、属性（Properties）

## 3.1 YAML 头部

```yaml
---
tags: [论文, 数据结构]
aliases: [BST, 二叉搜索树]
status: 在读
created: 2026-09-15
---
```

| 内置键 | 作用 |
|--------|------|
| `tags` | 标签（正文中 `#tag` 也会汇总到这） |
| `aliases` | 别名，`[[]]` 里用别名也能链到本文 |
| `cssclasses` | 给本笔记套自定义 CSS 类 |

## 3.2 属性类型

1.5+ 起 Properties 支持类型：**文本、列表、数字、复选框、日期、日期时间、链接**。类型化后可被 Dataview/搜索按条件筛选。

> 💡 **技巧**：用 `status: 在读/已读/归档` + `rating: 4` 这类结构化属性，才能让 Dataview 自动出书单/看板——纯正文文字查不出来。

---

# 四、Canvas 画布

- 新建 `.canvas` 文件，无限白板：可拖入**笔记卡片、图片、网页、PDF、文本便签**，自由连线。
- 用途：论文思路脑图、会议白板、多个笔记并排对照复习、把一篇长文拆成卡片排布。
- 支持分组（Frame）、缩放、导出为 PNG/PDF。

> ⚠️ **官网修正**：Canvas 在 1.1 为核心插件默认开启；其文件格式为 **JSON Canvas（开放标准）**，可被 Excalidraw/其他工具读取。高级玩法见社区插件 Advanced Canvas（来源：Obsidian Help - Canvas，https://help.obsidian.md/Canvas/Canvas ）

---

# 五、模板与 Templater

## 5.1 内置 Templates 插件

设置里指定模板文件夹，命令 "Insert template" 插入。内置变量有限：

```markdown
---
created: {{date:YYYY-MM-DD}}
---
# {{title}}

- [ ] 待办
```

## 5.2 Templater（社区插件，推荐）

支持 JS 表达式、动态日期、光标跳转：

```markdown
<%* tp.file.creation_date("YYYY-MM-DD") %>
今天是 <% moment(tp.file.title).format("dddd") %>
<% await tp.system.prompt("项目名") %>
<% tp.file.cursor(1) %>
```

> 💡 **技巧**：Templater + QuickAdd 可实现"按快捷键一键生成带日期/属性/链接的新笔记"，是 PARA 工作流的自动化核心。

---

# 六、Dataview 查询

把笔记库当数据库，用类 SQL 查询，结果自动更新。

## 6.1 常用查询

````markdown
```dataview
// 列出"在读"状态的笔记，按创建时间倒序
TABLE status, rating, created
FROM "术"
WHERE status = "在读"
SORT created DESC
```
````

```dataview
// 列出所有未完成任务，来自全库
TASK
WHERE !completed
GROUP BY file.folder
```

````markdown
```dataview
// 近 7 天修改过的笔记
LIST
FROM ""
WHERE file.mtime >= date(today) - dur(7 days)
SORT file.mtime DESC
```
````

| 关键字 | 作用 |
|--------|------|
| `TABLE/LIST/TASK` | 输出三种视图 |
| `FROM "文件夹" / #标签` | 数据来源 |
| `WHERE` | 过滤条件（可访问 Properties） |
| `SORT / GROUP BY / LIMIT` | 排序/分组/限量 |

> ⚠️ **官网修正**：Dataview 是社区插件（非核心），语法为类 SQL 的 DQL，且 0.5.x 起支持内嵌 DataviewJS（纯 JS）做更复杂计算。依赖 Properties 的结构化字段才能发挥威力（来源：Dataview 官方文档，https://blacksmithgu.github.io/obsidian-dataview/ ）

---

# 七、插件推荐与工作流

## 7.1 插件清单

| 插件 | 类型 | 作用 |
|------|------|------|
| **Dataview** | 社区 | 笔记当数据库查询 |
| **Templater** | 社区 | 动态模板 |
| **Tasks** | 社区 | 任务截止/重复/查询 |
| Calendar | 社区 | 日历视图，配合 Daily Notes |
| Excalidraw | 社区 | 手绘风图表/脑图 |
| **Obsidian Git** | 社区 | 库自动 commit/push，多设备备份 |
| QuickAdd | 社区 | 一键新建笔记/模板 |
| Canvas | **核心** | 无限白板（1.1+ 内置） |
| Properties | **核心** | 可视化元数据（1.4+ 内置） |

## 7.2 两套工作流

| 方法 | 核心 | 适合 |
|------|------|------|
| **PARA** | Projects/Areas/Resources/Archive 按可执行性分文件夹 | 任务/项目管理 |
| **Zettelkasten** | 原子笔记 + 大量双链，不堆文件夹 | 知识网络/写作 |

四阶段写作流：Daily Note 收集闪念 → Canvas/Outline 拉大纲 → 专注模式写草稿 → Dataview 汇总 + 导出 PDF/Pandoc。

> ⚠️ **官网修正**：旧教程把"标签必须放正文 `#tag`"当规则。1.5+ 起 **Properties 里的 `tags` 与正文 `#tag` 已统一**，且标签现在是层级化（`#CS/数据结构/树`）。Obsidian 1.7 进一步优化了 Properties 编辑与插件 API（来源：Obsidian Changelog，https://obsidian.md/changelog/ ）

---

# 附录：效率快捷键

| 操作 | 快捷键 |
|------|--------|
| 快速打开/搜索笔记 | `Ctrl+O` |
| 全局搜索 | `Ctrl+Shift+F` |
| 新建双链 | `[[` |
| 命令面板 | `Ctrl+P` |
| 添加文件属性 | `Ctrl+;` |
| 切换编辑/阅读模式 | `Ctrl+E` |
| 新建 Canvas | 命令面板 "Create new canvas" |

---

**最后更新时间**：2026-09-15
**参考**：Obsidian Help（help.obsidian.md）· Obsidian Changelog · Dataview 文档 · Templater 文档
**Markdown 语法基础见** → [[Markdown核心指南]]


