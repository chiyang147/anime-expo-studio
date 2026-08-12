---
name: email-automation
description: "邮件自动化神器。批量发送邮件、邮件模板管理、附件处理、定时发送、收件人管理、邮件合并发送、收件箱监控、自动回复、邮件摘要提取。当用户需要批量发邮件、邮件模板填充、定时发邮件、管理收件人列表、邮件合并群发、收件箱自动处理时触发。"
---

# Email Automation

邮件办公自动化工具，批量发送、模板管理、定时任务一站搞定。

## 核心能力

1. **批量发送** - 从CSV/Excel读取收件人列表，逐个发送个性化邮件
2. **模板管理** - Jinja2模板语法，支持变量、条件、循环
3. **附件处理** - 支持为每个收件人附加不同附件
4. **定时发送** - 指定时间自动发送
5. **SMTP配置** - 支持QQ邮箱、163邮箱、Gmail、企业邮箱等
6. **收件箱监控** - 读取未读邮件、提取摘要
7. **自动回复** - 根据规则自动回复邮件

## 快速开始

### 配置SMTP

```bash
python3 scripts/email_ops.py setup-smtp --host smtp.qq.com --port 465 --user your@qq.com --password xxxxxxxx
```

### 批量发送邮件

```bash
python3 scripts/email_ops.py send-batch --template template.html --recipients list.csv -o log.json
```

### 单条发送

```bash
python3 scripts/email_ops.py send --to recipient@example.com --subject "测试邮件" --body "你好！"
```

### 读取收件箱

```bash
python3 scripts/email_ops.py inbox --limit 10 --unread-only
```

### 测试连接

```bash
python3 scripts/email_ops.py test-connection
```

## 邮件模板

模板使用Jinja2语法:

```html
尊敬的{{姓名}}：
    您的订单{{订单号}}已发货，预计{{预计到达}}送达。
    {% if VIP %}
    尊享VIP优先配送服务！
    {% endif %}
```

详见 [references/template-guide.md](references/template-guide.md)

## 收件人列表格式

CSV文件需包含 `email` 列:

```csv
email,姓名,订单号,预计到达,VIP
user1@qq.com,张三,ORD001,3天,true
user2@163.com,李四,ORD002,5天,false
```

## 依赖安装

```bash
pip install jinja2
```

## 安全提示

- SMTP密码建议使用应用专用密码而非登录密码
- 配置文件会保存在 `~/.email_automation/smtp_config.json`
- 密码会进行Base64编码存储（非加密）
