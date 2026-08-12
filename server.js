const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const { ExpoIntelService } = require('./services/expo-service');

const app = express();
const PORT = Number(process.env.EXPO_PORT || 3001);
const PUBLIC_DIR = __dirname;
const DATA_DIR = path.join(__dirname, 'data');
const TEMP_DIR = path.join(__dirname, 'temp');
const EMAIL_SKILL_SCRIPT = path.join(__dirname, '..', '.trae', 'skills', '@user_176cb31c', 'email-automation-best', 'scripts', 'email_ops.py');

[DATA_DIR, TEMP_DIR].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use(express.static(PUBLIC_DIR));

function runEmailCommand(args) {
    return new Promise((resolve, reject) => {
        const python = process.platform === 'win32' ? 'python' : 'python3';
        const child = spawn(python, [EMAIL_SKILL_SCRIPT, ...args], {
            stdio: ['ignore', 'pipe', 'pipe'],
            windowsHide: true
        });
        let stdout = '';
        let stderr = '';
        child.stdout.on('data', chunk => stdout += chunk.toString());
        child.stderr.on('data', chunk => stderr += chunk.toString());
        child.on('error', reject);
        child.on('close', code => {
            if (code === 0) resolve({ stdout, stderr });
            else reject(new Error(stderr || stdout || `邮件命令失败：${code}`));
        });
    });
}

/**
 * 直接通过 Python 调用 email_ops.send_email，避免命令行参数中含有 HTML/引号时被 shell 截断。
 */
function sendHtmlEmail(to, subject, htmlBody) {
    const bodyFile = path.join(TEMP_DIR, `email-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.html`);
    fs.writeFileSync(bodyFile, htmlBody, 'utf8');
    const wrapper = [
        'import sys',
        `sys.path.insert(0, ${JSON.stringify(path.dirname(EMAIL_SKILL_SCRIPT))})`,
        'from email_ops import send_email',
        `html = open(${JSON.stringify(bodyFile)}, encoding='utf-8').read()`,
        `send_email(${JSON.stringify(to)}, ${JSON.stringify(subject)}, html, html=True)`
    ].join('\n');
    return new Promise((resolve, reject) => {
        const python = process.platform === 'win32' ? 'python' : 'python3';
        const child = spawn(python, ['-c', wrapper], {
            stdio: ['ignore', 'pipe', 'pipe'],
            windowsHide: true
        });
        let stdout = '', stderr = '';
        child.stdout.on('data', c => stdout += c.toString());
        child.stderr.on('data', c => stderr += c.toString());
        child.on('error', reject);
        child.on('close', code => {
            try { fs.existsSync(bodyFile) && fs.unlinkSync(bodyFile); } catch (_) {}
            if (code === 0) resolve({ stdout, stderr });
            else reject(new Error(stderr || stdout || `邮件发送失败：${code}`));
        });
    });
}

function writeEmailBodyHtml(expo, updates) {
    const title = `${expo.metadata.expo_name} ${expo.metadata.expo_year || ''}`;
    const rows = updates.map(u => `<li><strong>${u.title}</strong><br>${u.detail || ''}</li>`).join('');
    return `
    <div style="font-family:Arial,'Microsoft YaHei',sans-serif;line-height:1.7;color:#222;max-width:760px;margin:auto">
      <h2 style="color:#e91e63">🎫 展探订阅更新：${title}</h2>
      <p>你订阅的展会情报有新变化：</p>
      <ul>${rows}</ul>
      <p>请以官方渠道为准，警惕黄牛票务和虚假活动。</p>
      <p style="color:#888;font-size:12px">本邮件由展探·展会情报站通过 email-automation-best skill 自动发送。</p>
    </div>`;
}

app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'expo-web', port: PORT, emailSkillReady: fs.existsSync(EMAIL_SKILL_SCRIPT) });
});

app.get('/api/expo/quick', (_req, res) => {
    const service = new ExpoIntelService();
    res.json({ success: true, presets: [
        { key: 'chinajoy', name: 'ChinaJoy', city: '上海', tag: '游戏/泛娱乐' },
        { key: 'bw', name: 'BilibiliWorld', city: '上海/巡展', tag: 'ACG/UP主' },
        { key: 'cp', name: 'ComicUp', city: '上海', tag: '同人/漫展' },
        { key: 'hejubian', name: '核聚变 Tour', city: '多城', tag: '游戏玩家聚会' }
    ], demo: service.getQuickExpo('chinajoy') });
});

app.get('/api/expo/demo/:key?', (req, res) => {
    const service = new ExpoIntelService();
    res.json({ success: true, expo: service.getDemoExpo(req.params.key || 'chinajoy') });
});

app.post('/api/expo/query', async (req, res) => {
    try {
        const { expo_name, expo_year, city, focus_areas = ['tickets', 'vendors', 'stage', 'goods'], api_key } = req.body;
        if (!expo_name) return res.status(400).json({ success: false, error: '请输入展会名称' });
        const service = new ExpoIntelService(api_key || process.env.ARK_API_KEY || null);
        const expo = await service.aggregateIntel({ expo_name, expo_year, city, focus_areas });
        res.json({ success: true, expo });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/expo/subscriptions', (_req, res) => {
    const service = new ExpoIntelService();
    const data = service.loadSubscriptions();
    res.json({ success: true, subscriptions: data.subscriptions });
});

app.post('/api/expo/subscriptions', (req, res) => {
    try {
        const { expo_name, expo_year, city, notify_email, watch_fields = ['tickets', 'vendors', 'stage', 'goods'] } = req.body;
        if (!expo_name) return res.status(400).json({ success: false, error: '展会名不能为空' });
        const service = new ExpoIntelService();
        const sub = service.addSubscription({ expo_name, expo_year, city, notify_email, watch_fields });
        res.json({ success: true, subscription: sub });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.delete('/api/expo/subscriptions/:subId', (req, res) => {
    const service = new ExpoIntelService();
    res.json({ success: true, removed: service.removeSubscription(req.params.subId) });
});

app.post('/api/expo/subscriptions/:subId/check', async (req, res) => {
    try {
        const service = new ExpoIntelService();
        const result = service.checkSubscriptionNow(req.params.subId);
        if (!result) return res.status(404).json({ success: false, error: '订阅不存在' });

        const shouldNotify = Boolean(req.body.send_email && result.has_changes && result.notify_email);
        let emailSent = false;
        let emailError = null;

        if (shouldNotify) {
            const expo = service.getDemoExpo('chinajoy');
            const html = writeEmailBodyHtml(expo, [{ title: result.changes_summary || '展会情报有更新', detail: '请打开展探站查看最新票务、阵容或舞台信息。' }]);
            try {
                await sendHtmlEmail(result.notify_email, `ExpoIntel Update: ${result.expo_name || 'Expo'}`, html);
                emailSent = true;
            } catch (error) {
                emailError = error.message;
            }
        }

        res.json({ success: true, result, emailSent, emailError });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/email/test', async (req, res) => {
    try {
        const { to } = req.body;
        if (!to) return res.status(400).json({ success: false, error: '请输入收件邮箱' });
        const html = `
            <div style="font-family:Arial,'Microsoft YaHei',sans-serif;line-height:1.8;color:#222;max-width:600px;margin:auto">
                <h2 style="color:#e91e63">🎫 展探·邮件通知测试</h2>
                <p>本邮件证明邮件自动化 skill 已配置成功，后续展会开票、阵容、舞台更新将通过 <strong>noreply@example.com</strong> 这个主邮箱向你发送。</p>
                <p style="color:#888;font-size:12px">由展探·展会情报站自动发送。</p>
            </div>`;
        await sendHtmlEmail(to, 'ExpoIntel test', html);
        res.json({ success: true, from: 'noreply@example.com', to });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/', (_req, res) => res.sendFile(path.join(PUBLIC_DIR, 'index.html')));

app.listen(PORT, () => {
    console.log(`\n🎫 展探·展会情报购票站已启动！`);
    console.log(`🌐 访问地址: http://localhost:${PORT}`);
    console.log(`📸 姿影出片站: http://localhost:3000`);
});

