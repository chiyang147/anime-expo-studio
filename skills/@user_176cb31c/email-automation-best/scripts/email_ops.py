#!/usr/bin/env python3
"""Email Automation - 邮件自动化工具"""

import argparse
import sys
import json
import os
import smtplib
import imaplib
import email
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.mime.base import MIMEBase
from email import encoders
from pathlib import Path
from datetime import datetime

CONFIG_DIR = Path.home() / '.email_automation'
CONFIG_FILE = CONFIG_DIR / 'smtp_config.json'

def _load_config():
    if not CONFIG_FILE.exists():
        print("未找到SMTP配置，请先运行 setup-smtp", file=sys.stderr)
        sys.exit(1)
    with open(CONFIG_FILE, 'r') as f:
        return json.load(f)

def _save_config(config):
    CONFIG_DIR.mkdir(exist_ok=True)
    with open(CONFIG_FILE, 'w') as f:
        json.dump(config, f, indent=2, ensure_ascii=False)

def setup_smtp(host, port, user, password, sender_name=None):
    """配置SMTP"""
    import base64
    config = {
        'host': host,
        'port': port,
        'user': user,
        'password': base64.b64encode(password.encode()).decode(),
        'sender_name': sender_name or user.split('@')[0],
    }
    _save_config(config)
    print(f"SMTP配置已保存: {user}@{host}:{port}")

def test_connection():
    """测试连接"""
    config = _load_config()
    import base64
    pwd = base64.b64decode(config['password']).decode()
    try:
        if config['port'] == 465:
            server = smtplib.SMTP_SSL(config['host'], config['port'])
        else:
            server = smtplib.SMTP(config['host'], config['port'])
            server.starttls()
        server.login(config['user'], pwd)
        server.quit()
        print("✅ SMTP连接测试成功！")
    except Exception as e:
        print(f"❌ 连接失败: {e}")

def send_email(to, subject, body, html=False, attachments=None, cc=None, bcc=None):
    """发送单条邮件"""
    config = _load_config()
    import base64
    pwd = base64.b64decode(config['password']).decode()
    msg = MIMEMultipart()
    msg['From'] = f"{config['sender_name']} <{config['user']}>"
    msg['To'] = to
    msg['Subject'] = subject
    if cc:
        msg['Cc'] = cc
    content_type = 'html' if html else 'plain'
    msg.attach(MIMEText(body, content_type, 'utf-8'))
    if attachments:
        for att_path in attachments:
            with open(att_path, 'rb') as f:
                part = MIMEBase('application', 'octet-stream')
                part.set_payload(f.read())
            encoders.encode_base64(part)
            part.add_header('Content-Disposition', f'attachment; filename="{Path(att_path).name}"')
            msg.attach(part)
    recipients = [to]
    if cc:
        recipients.extend(cc.split(','))
    if bcc:
        recipients.extend(bcc.split(','))
    if config['port'] == 465:
        server = smtplib.SMTP_SSL(config['host'], config['port'])
    else:
        server = smtplib.SMTP(config['host'], config['port'])
        server.starttls()
    server.login(config['user'], pwd)
    server.sendmail(config['user'], recipients, msg.as_string())
    server.quit()
    print(f"✅ 已发送: {to} - {subject}")

def send_batch(template_path, recipients_path, subject_col=None, subject=None, attachments_dir=None, output_log=None):
    """批量发送"""
    from jinja2 import Template
    import pandas as pd
    import base64
    config = _load_config()
    pwd = base64.b64decode(config['password']).decode()
    # 读取模板
    template_content = Path(template_path).read_text(encoding='utf-8')
    template = Template(template_content)
    # 读取收件人
    ext = Path(recipients_path).suffix.lower()
    if ext == '.csv':
        df = pd.read_csv(recipients_path, encoding='utf-8')
    elif ext in ('.xlsx', '.xls'):
        df = pd.read_excel(recipients_path)
    elif ext == '.json':
        df = pd.read_json(recipients_path)
    else:
        df = pd.read_csv(recipients_path, encoding='utf-8')
    if 'email' not in df.columns:
        print("收件人列表需包含 'email' 列", file=sys.stderr)
        sys.exit(1)
    logs = []
    success, fail = 0, 0
    for idx, row in df.iterrows():
        data = row.to_dict()
        to_email = data['email']
        try:
            body = template.render(**data)
            subj = data.get(subject_col, subject or '通知')
            msg = MIMEMultipart()
            msg['From'] = f"{config['sender_name']} <{config['user']}>"
            msg['To'] = to_email
            msg['Subject'] = subj
            msg.attach(MIMEText(body, 'html', 'utf-8'))
            # 附件
            if attachments_dir:
                att_dir = Path(attachments_dir)
                for att_file in att_dir.glob(f"{to_email.split('@')[0]}*"):
                    with open(att_file, 'rb') as f:
                        part = MIMEBase('application', 'octet-stream')
                        part.set_payload(f.read())
                    encoders.encode_base64(part)
                    part.add_header('Content-Disposition', f'attachment; filename="{att_file.name}"')
                    msg.attach(part)
            if config['port'] == 465:
                server = smtplib.SMTP_SSL(config['host'], config['port'])
            else:
                server = smtplib.SMTP(config['host'], config['port'])
                server.starttls()
            server.login(config['user'], pwd)
            server.sendmail(config['user'], [to_email], msg.as_string())
            server.quit()
            print(f"  ✅ [{idx+1}/{len(df)}] {to_email}")
            logs.append({'email': to_email, 'status': 'success', 'time': datetime.now().isoformat()})
            success += 1
        except Exception as e:
            print(f"  ❌ [{idx+1}/{len(df)}] {to_email}: {e}")
            logs.append({'email': to_email, 'status': 'failed', 'error': str(e)})
            fail += 1
    print(f"\n发送完成: ✅{success}成功 ❌{fail}失败")
    if output_log:
        Path(output_log).write_text(json.dumps(logs, ensure_ascii=False, indent=2), encoding='utf-8')
        print(f"发送日志: {output_log}")

def read_inbox(limit=10, unread_only=False, output=None):
    """读取收件箱"""
    config = _load_config()
    import base64
    pwd = base64.b64decode(config['password']).decode()
    # 推断IMAP服务器
    domain = config['user'].split('@')[1]
    imap_hosts = {
        'qq.com': 'imap.qq.com',
        '163.com': 'imap.163.com',
        'gmail.com': 'imap.gmail.com',
        'outlook.com': 'outlook.office365.com',
        'hotmail.com': 'outlook.office365.com',
    }
    imap_host = imap_hosts.get(domain, f'imap.{domain}')
    mail = imaplib.IMAP4_SSL(imap_host)
    mail.login(config['user'], pwd)
    mail.select('INBOX')
    search_criteria = 'UNSEEN' if unread_only else 'ALL'
    _, msg_ids = mail.search(None, search_criteria)
    ids = msg_ids[0].split()
    ids = ids[-limit:] if limit else ids
    emails = []
    for mid in reversed(ids):
        _, msg_data = mail.fetch(mid, '(RFC822)')
        msg = email.message_from_bytes(msg_data[0][1])
        subject = email.header.decode_header(msg['Subject'])[0]
        subject = subject[0].decode(subject[1] or 'utf-8') if isinstance(subject[0], bytes) else subject[0]
        from_addr = msg['From']
        date = msg['Date']
        body = ''
        if msg.is_multipart():
            for part in msg.walk():
                if part.get_content_type() == 'text/plain':
                    body = part.get_payload(decode=True).decode('utf-8', errors='replace')[:500]
                    break
        else:
            body = msg.get_payload(decode=True).decode('utf-8', errors='replace')[:500]
        emails.append({'from': from_addr, 'subject': subject, 'date': date, 'preview': body[:200]})
        print(f"📧 {subject} | {from_addr} | {date}")
    mail.logout()
    if output:
        Path(output).write_text(json.dumps(emails, ensure_ascii=False, indent=2), encoding='utf-8')

def main():
    parser = argparse.ArgumentParser(description='Email Automation')
    sub = parser.add_subparsers(dest='command')

    p = sub.add_parser('setup-smtp')
    p.add_argument('--host', required=True)
    p.add_argument('--port', type=int, required=True)
    p.add_argument('--user', required=True)
    p.add_argument('--password', required=True)
    p.add_argument('--sender-name')

    p = sub.add_parser('test-connection')

    p = sub.add_parser('send')
    p.add_argument('--to', required=True)
    p.add_argument('--subject', required=True)
    p.add_argument('--body', required=True)
    p.add_argument('--html', action='store_true')
    p.add_argument('--attachments', nargs='*')
    p.add_argument('--cc')
    p.add_argument('--bcc')

    p = sub.add_parser('send-batch')
    p.add_argument('--template', required=True)
    p.add_argument('--recipients', required=True)
    p.add_argument('--subject')
    p.add_argument('--subject-col', help='使用收件人列表中的列作为邮件主题')
    p.add_argument('--attachments-dir')
    p.add_argument('-o', '--output', help='发送日志输出路径')

    p = sub.add_parser('inbox')
    p.add_argument('--limit', type=int, default=10)
    p.add_argument('--unread-only', action='store_true')
    p.add_argument('-o', '--output')

    args = parser.parse_args()
    if not args.command:
        parser.print_help()
        return
    cmds = {
        'setup-smtp': lambda: setup_smtp(args.host, args.port, args.user, args.password, args.sender_name),
        'test-connection': lambda: test_connection(),
        'send': lambda: send_email(args.to, args.subject, args.body, args.html, args.attachments, args.cc, args.bcc),
        'send-batch': lambda: send_batch(args.template, args.recipients, args.subject_col, args.subject, args.attachments_dir, args.output),
        'inbox': lambda: read_inbox(args.limit, args.unread_only, args.output),
    }
    cmds[args.command]()

if __name__ == '__main__':
    main()
