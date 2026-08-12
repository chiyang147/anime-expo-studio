# 姿影 Agent（Ziying Agent）

> 基于角色人设的 Cosplay 专业出片动作智能生成助手 —— **Agent Skills + Web 一站式开源实现**

「姿影」是一套以 **Agent Skill** 为核心、**Web 服务**为入口的一站式智能体应用：

- **出片**：输入任意 Cosplay 角色（成熟 IP 或小说原创角色），自动生成「成套连贯动作 + 全肢体拆解 + 连贯组图」的出片方案；
- **逛展**：展会情报聚合与购票风控甄别，并可与出片能力联动（查询展位、蹲阵容、订阅更新邮件通知）。

两套自研 Skill 与 Web 前端复用**同一把火山方舟 `ARK_API_KEY`**，架构简洁、易于二次开发。

---

## ✨ 核心能力

| 模块 | 能力 |
|------|------|
| `ziying-cosplay-poses`（姿态生成 Skill） | 角色资料自动检索 / 文设角色深度解析；成套连贯动作设计（全身 + 肢体拆解）；调用 Seedream 生成连贯组图；九宫格合成后处理 |
| `expo-intel`（展会情报 Skill） | 展会信息 4 阶段流水线聚合（搜索→抓取→甄别→成书）；票务/阵容/舞台/限定周边风控甄别；生成结构化情报书 |
| `expo-web`（展探·展会情报站） | 本地 Web 服务：展会情报浏览、订阅管理、更新检测、邮件通知；未配置 API Key 时内置 ChinaJoy 2026 演示数据，开箱即可体验 |
| `email-automation-best`（邮件 Skill，第三方） | SMTP 邮件发送、批量发送、模板管理，为展探订阅通知提供发信能力 |

---

## 📁 目录结构

```
anime-expo-studio/
├── .trae/skills/                        # Agent Skills（Trae 兼容目录结构）
│   ├── ziying-cosplay-poses/            # ★ 自研：姿影姿态生成 Skill
│   │   ├── SKILL.md                     #   Skill 定义与完整工作流
│   │   └── scripts/
│   │       ├── overlay-grid.js          #   九宫格合成脚本（依赖 sharp）
│   │       └── package.json
│   ├── expo-intel/                      # ★ 自研：展会情报 Skill
│   │   ├── SKILL.md
│   │   ├── data/                        #   情报书归档目录（运行时生成）
│   │   └── scripts/                     #   流水线脚本预留目录
│   ├── byted-ark-seedream-skill/        # 第三方：火山方舟 Seedream 生图 Skill（MIT）
│   │   ├── SKILL.md
│   │   └── scripts/generate.js          #   文生图/连贯组图/图生图
│   └── @user_176cb31c/
│       └── email-automation-best/       # 第三方：邮件自动化 Skill
│           ├── SKILL.md
│           └── scripts/email_ops.py     #   纯 stdlib 实现，SMTP 配置存于用户主目录
├── expo-web/                            # ★ 展探·展会情报购票站（Express 单页应用）
│   ├── server.js                        #   后端入口（端口 3001）
│   ├── app.js / index.html / style.css  #   前端页面与逻辑
│   ├── services/expo-service.js         #   情报聚合 + 订阅管理服务
│   ├── data/subscriptions.json          #   订阅数据（运行时写入）
│   └── package.json                     #   express + cors
├── node_modules/                        # 根依赖（nodemailer，保留备用）
├── package.json                         # 根工作区脚本
├── LICENSE                              # MIT License
└── .gitignore
```

> `.trae/skills` 沿用 Trae IDE 的 Skill 目录约定；`expo-web/server.js` 通过相对路径
> `../.trae/skills/@user_176cb31c/email-automation-best/scripts/email_ops.py` 调用邮件能力，
> 因此整个仓库需保持目录相对结构一致。

---

## 🚀 快速开始

### 前置要求

| 依赖 | 版本 | 用途 |
|------|------|------|
| [Node.js](https://nodejs.org/) | ≥ 18 | 运行 `expo-web` 与生图/九宫格脚本 |
| [Python](https://www.python.org/) | ≥ 3.8 | 邮件自动化 `email_ops.py`（Windows 用 `python`，macOS/Linux 用 `python3`） |
| 火山方舟 API Key | `ark-*` | 生图与真实情报聚合（可选，未配置则 Web 站使用内置演示数据） |

### 1. 启动展探 Web 站（最快体验方式）

```bash
# 若 expo-web 缺少依赖（仓库已内置时可直接跳过）
npm install --prefix expo-web

# 启动（默认端口 3001）
node expo-web/server.js
# 或通过根脚本
npm start
```

浏览器打开 <http://localhost:3001> 即可体验：展会情报浏览、订阅管理、更新检测与邮件通知测试。
未配置 `ARK_API_KEY` 时，展会查询会返回内置的 ChinaJoy 2026 演示数据。

### 2. 在 Agent 平台中使用 Skill

将 `.trae/skills/` 复制到你的 Agent 平台 Skills 目录（Trae / OpenClaw / Claude Code 等兼容 Skill 的宿主），即可通过自然语言触发：

- **出片**：`为《原神》神里绫华设计 4 个漫展出片姿势` → 触发 `ziying-cosplay-poses`
- **逛展**：`查一下 ChinaJoy 2026 的票务和阵容，帮忙甄别风险` → 触发 `expo-intel`

`ziying-cosplay-poses` 的九宫格后处理依赖 [sharp](https://sharp.pixelplumbing.com/)（原生二进制，按平台安装）：

```bash
npm install --prefix .trae/skills/ziying-cosplay-poses/scripts
```

### 3. 配置邮件通知（可选）

展探订阅更新通知通过 `email_ops.py` 发送，首次使用需配置 SMTP：

```bash
python .trae/skills/@user_176cb31c/email-automation-best/scripts/email_ops.py setup-smtp \
  --host smtp.qq.com --port 465 --user your@qq.com --password xxxxxxxx
```

> 配置保存在用户主目录 `~/.email_automation/smtp_config.json`（密码 Base64 编码存储，非加密，请勿使用登录密码，建议使用邮箱服务商提供的「授权码/应用专用密码」）。

然后在展探站「订阅管理」中填写收件邮箱，更新检测发现变化后即可收到通知。

---

## 🔧 环境变量

| 变量 | 默认 | 说明 |
|------|------|------|
| `ARK_API_KEY` | 无 | 火山方舟 API Key。生图 Skill 会自动从宿主平台配置读取；Web 站从该环境变量读取 |
| `EXPO_PORT` | `3001` | 展探 Web 站监听端口 |

---

## 📡 展探站 API 一览

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/health` | 健康检查（含邮件 Skill 就绪状态） |
| GET | `/api/expo/quick` | 预设展会列表 |
| GET | `/api/expo/demo/:key?` | 获取演示展会情报（默认 ChinaJoy 2026） |
| POST | `/api/expo/query` | 展会情报聚合查询（可传 `api_key` 覆盖环境变量） |
| GET / POST | `/api/expo/subscriptions` | 订阅列表 / 新增订阅 |
| DELETE | `/api/expo/subscriptions/:subId` | 删除订阅 |
| POST | `/api/expo/subscriptions/:subId/check` | 手动触发更新检测（`send_email: true` 时发通知邮件） |
| POST | `/api/email/test` | 邮件发送自测 |

---

## 🗺️ 模块依赖关系

```
                 ┌─────────────────────────────┐
                 │       Agent 宿主平台         │
                 │  (Trae / OpenClaw / Claude) │
                 └──────┬──────────────┬───────┘
                        │              │
              ┌─────────▼─────┐  ┌─────▼────────────────┐
              │ ziying-       │  │ expo-intel           │
              │ cosplay-poses │  │ (展会情报 Skill)      │
              └──────┬────────┘  └──────┬───────────────┘
                     │ WebSearch/       │ WebSearch/WebFetch
                     │ WebFetch         │ + LLM 风控甄别
              ┌──────▼────────┐  ┌──────▼───────────────┐
              │ byted-ark-    │  │  expo-web            │
              │ seedream-skill│  │ (展探站 · Express)   │
              │ (Seedream 生图)│  │  └─ email-automation │
              └───────────────┘  └──────────────────────┘
                         共用一把 ARK_API_KEY
```

- `expo-web/server.js` → `services/expo-service.js`（情报聚合 + 订阅管理）
- `expo-web/server.js` → `email_ops.py`（订阅邮件通知，通过子进程调用）
- `ziying-cosplay-poses` → `generate.js`（连贯组图）→ `overlay-grid.js`（九宫格）

---

## 🛠️ 技术栈

- **Agent Skills**：Markdown SKILL.md 协议，Node.js / Python 脚本
- **Web 后端**：Express + CORS，静态资源同目录托管
- **Web 前端**：原生 HTML/CSS/JS（无构建步骤，直接可跑）
- **生图**：火山方舟 Seedream（文生图 / 连贯组图 / 图生图）
- **图像处理**：sharp（九宫格合成）
- **邮件**：Python stdlib `smtplib`（可选 jinja2 模板）

---

## ❓ 常见问题

**Q：没有 ARK_API_KEY 能跑起来吗？**
A：能。展探站内置 ChinaJoy 2026 演示数据，生图 Skill 需要在 Agent 平台中配置火山方舟 Agent Plan 的 API Key（生图/语言模型共用）。

**Q：node_modules 是仓库内自带的吗？**
A：`expo-web/node_modules` 与根 `node_modules` 已随包提供，便于开箱即用；但 `.gitignore` 已忽略它们，建议正式发布前执行 `npm install` 重新生成。`ziying-cosplay-poses/scripts/node_modules`（sharp）为平台相关原生二进制，未随包提供，请按上文执行 `npm install`。

**Q：Skill 里的生图命令为什么是相对路径？**
A：所有命令均基于仓库根目录的相对路径（`.trae/skills/...`），不依赖机器特定绝对路径，可整仓迁移。

---

## 📄 开源协议与致谢

- 本项目自研部分基于 **MIT License** 开源（见 [LICENSE](LICENSE)）
- 生图 Skill 来源于 [volcengine/agentplan](https://github.com/volcengine/agentplan)（MIT），版本 v3.0.0
- 邮件自动化 Skill 为第三方开源 Skill，遵循其自身协议

> ⚠️ 免责声明：展探站内置的 ChinaJoy 2026 数据为**演示快照**，最终请以展会官方公告为准；请务必从官方渠道购票，警惕黄牛票务与虚假信息。
