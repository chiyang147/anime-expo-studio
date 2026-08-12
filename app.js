let currentExpo = null;
const quickItems = [
  { key: 'chinajoy', name: 'ChinaJoy 2026', city: '上海', tag: '游戏/泛娱乐' },
  { key: 'bw', name: 'BilibiliWorld', city: '巡展', tag: 'ACG/UP主' },
  { key: 'cp', name: 'ComicUp', city: '上海', tag: '同人/漫展' },
  { key: 'hejubian', name: '核聚变 Tour', city: '多城', tag: '玩家聚会' }
];

function confLabel(conf) {
  const map = { official: '官方确认', semi_official: '半官方待核', rumored: '网传待证', high: '高可信', mid: '中可信', low: '低可信' };
  return map[conf] || conf || '待确认';
}

function confClass(conf) {
  if (conf === 'official' || conf === 'high') return 'official high';
  if (conf === 'semi_official' || conf === 'mid') return 'semi_official mid';
  return 'rumored low';
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}

function renderQuickList() {
  document.getElementById('quick-list').innerHTML = quickItems.map(q => `
    <div class="quick-item" onclick="loadDemo('${q.key}')">
      <div><strong>${q.name}</strong><br><span>${q.tag}</span></div>
      <span>${q.city}</span>
    </div>`).join('');
}

async function loadDemo(key) {
  const nameMap = { chinajoy: 'ChinaJoy', bw: 'BilibiliWorld', cp: 'ComicUp', hejubian: '核聚变 Tour' };
  document.getElementById('expo-name').value = nameMap[key] || 'ChinaJoy';
  const res = await fetch(`/api/expo/demo/${key}`);
  const data = await res.json();
  if (data.success) renderExpo(data.expo);
}

async function queryExpo() {
  const expo_name = document.getElementById('expo-name').value.trim();
  if (!expo_name) return alert('请输入展会名称');
  const btn = document.getElementById('query-btn');
  btn.disabled = true;
  btn.textContent = '聚合中...';
  const focus = Array.from(document.querySelectorAll('[data-focus]:checked')).map(x => x.dataset.focus);
  try {
    const res = await fetch('/api/expo/query', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        expo_name,
        expo_year: document.getElementById('expo-year').value,
        city: document.getElementById('expo-city').value,
        focus_areas: focus
      })
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error);
    renderExpo(data.expo);
  } catch (e) {
    alert('查询失败：' + e.message);
  } finally {
    btn.disabled = false;
    btn.textContent = '🔍 聚合情报';
  }
}

function renderExpo(expo) {
  currentExpo = expo;
  document.getElementById('welcome').classList.add('hidden');
  document.getElementById('expo-view').classList.remove('hidden');

  const m = expo.metadata || {};
  const basic = expo.verified_basic_info || {};
  const venue = basic.venue || {};
  const dates = (basic.dates || []).map(d => `${d.date} ${d.note || ''}`).join(' / ');
  document.getElementById('summary').innerHTML = `
    <div class="summary-top">
      <div>
        <h2>${esc(m.expo_name)} ${esc(m.expo_year)}</h2>
        <div class="meta">
          <span>📍 ${esc(venue.name || m.city || '待定')}</span>
          <span>🗓️ ${esc(dates || '待定')}</span>
          <span>🏙️ ${esc(m.city || '')}</span>
          <span class="conf official">官方源 ${m.official_sources || 0}/${m.total_sources || 0}</span>
        </div>
        <p style="color:#666;margin:10px 0 0">${esc(venue.address || '')}</p>
        <p style="color:#666">${esc(venue.transport_hint || '')}</p>
      </div>
      <button class="primary-btn" style="width:auto" onclick="subscribeCurrent()">🔔 订阅</button>
    </div>`;

  renderAlerts(expo.risk_alerts || []);
  renderTickets(expo);
  renderVendors(expo);
  renderStage(expo);
  renderGoods(expo);
  renderPhoto(expo);
  switchTab('tickets');
}

function renderAlerts(alerts) {
  const box = document.getElementById('alerts');
  if (!alerts.length) { box.innerHTML = ''; return; }
  box.innerHTML = alerts.map(a => `
    <div class="alert ${a.severity}">
      <strong>${a.severity === 'high' ? '🚨' : a.severity === 'medium' ? '⚠️' : 'ℹ️'} ${esc(a.risk_type)}</strong>
      <div>${esc(a.description)}</div><div style="color:#555;margin-top:6px">建议：${esc(a.recommendation)}</div>
    </div>`).join('');
}

function renderTickets(expo) {
  const tickets = expo.verified_tickets || [];
  document.getElementById('panel-tickets').innerHTML = `
    <div class="grid">${tickets.map(t => `
      <div class="ticket">
        <span class="conf ${confClass(t.confidence)}">${confLabel(t.confidence)}</span>
        <h3>${esc(t.ticket_type)}</h3>
        <div class="price">¥${t.price}</div>
        <p>开售：${esc(t.sale_start_time || '待定')}</p>
        <p>限购：${esc(t.purchase_limit || '-')}</p>
        <p>退款：${esc(t.refund_policy || '-')}</p>
        ${(t.purchase_channels || []).map(c => `<a class="buy-btn" href="${esc(c.url)}" target="_blank" rel="noopener">${c.is_official ? '✅' : '🔗'} ${esc(c.name)}</a>`).join(' ')}
        ${t.risk_note ? `<p style="color:#d32f2f">⚠️ ${esc(t.risk_note)}</p>` : ''}
      </div>`).join('')}</div>`;
}

function renderVendors(expo) {
  const vendors = expo.verified_vendors_ips || [];
  document.getElementById('panel-vendors').innerHTML = `
    <div class="grid">${vendors.map(v => `
      <div class="vendor">
        <span class="conf ${confClass(v.confidence)}">${confLabel(v.confidence)}</span>
        <h3>${esc(v.vendor_name)} <span class="booth">${esc(v.booth_number || '展位待定')}</span></h3>
        <div class="ip-chips">${(v.participating_ips || []).map(ip => `<button class="ip-chip ${v.confirmed ? 'confirmed' : ''}" onclick="goZiying('${esc(ip)}','${esc(v.vendor_name)}')">${esc(ip)}</button>`).join('')}</div>
        <ul>${(v.activities || []).map(a => `<li>${esc(a)}</li>`).join('')}</ul>
      </div>`).join('')}</div>`;
}

function renderStage(expo) {
  const events = expo.verified_stage_events || [];
  document.getElementById('panel-stage').innerHTML = `
    <div class="timeline">${events.map(e => `
      <div class="event">
        <span class="conf ${confClass(e.confidence)}">${confLabel(e.confidence)}</span>
        <h3>${esc(e.event_title)}</h3>
        <p>${esc(e.date)} ${esc(e.time_range)} · ${esc(e.stage_name)}</p>
        <p>嘉宾：${(e.guests || []).map(esc).join('、')}</p>
        <p style="color:#666">${esc(e.activity_type || '')}</p>
      </div>`).join('')}</div>`;
}

function renderGoods(expo) {
  const goods = expo.verified_limited_goods || [];
  document.getElementById('panel-goods').innerHTML = `
    <div class="grid">${goods.map(g => `
      <div class="goods">
        <span class="conf ${confClass(g.confidence)}">${confLabel(g.confidence)}</span>
        <h3>${esc(g.goods_name)}</h3>
        <p>IP：${esc(g.ip_name)}</p>
        <div class="price">¥${g.price}</div>
        <p>限定：${esc(g.limit_rule)}</p>
        <p>购买：${esc(g.sale_method)}</p>
      </div>`).join('')}</div>`;
}

function renderPhoto(expo) {
  const roles = expo.ziying_recommended_roles || [];
  document.getElementById('panel-photo').innerHTML = `
    <p>根据参展IP推荐可出片角色，点击后跳转姿影站并自动预填角色。</p>
    <div class="grid">${roles.map(r => `
      <div class="vendor photo-card">
        <h3>${esc(r.ip_name)}</h3>
        <p>展台：${esc(r.booth_number)}</p>
        <p>推荐：${(r.role_suggestions || []).slice(0,4).map(x => `<button class="ip-chip" onclick="goZiying('${esc(x)}','${esc(r.ip_name)}')">${esc(x)}</button>`).join(' ')}</p>
        <p style="color:#666">${esc(r.photo_spots_hint)}</p>
        <button class="primary-btn" onclick="goZiying('${esc((r.role_suggestions||[''])[0])}','${esc(r.ip_name)}')">📸 去姿影生成动作方案</button>
      </div>`).join('')}</div>`;
}

function switchTab(tab) {
  document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  ['tickets','vendors','stage','goods','photo'].forEach(name => {
    document.getElementById('panel-' + name).classList.toggle('active', name === tab);
  });
}

function goZiying(role, source) {
  const url = new URL('http://localhost:3000/');
  if (role) url.searchParams.set('role', role);
  if (source) url.searchParams.set('source', source);
  window.open(url.toString(), '_blank', 'noopener');
}

async function subscribeCurrent() {
  if (!currentExpo) return alert('请先查询或加载一个展会');
  const email = document.getElementById('sub-email').value.trim();
  if (!email) return alert('请输入订阅邮箱');
  const m = currentExpo.metadata || {};
  const res = await fetch('/api/expo/subscriptions', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ expo_name: m.expo_name, expo_year: m.expo_year, city: m.city, notify_email: email })
  });
  const data = await res.json();
  if (data.success) { alert('订阅成功'); loadSubscriptions(); }
  else alert('订阅失败：' + data.error);
}

async function loadSubscriptions() {
  const res = await fetch('/api/expo/subscriptions');
  const data = await res.json();
  const subs = data.subscriptions || [];
  document.getElementById('sub-list').innerHTML = subs.map(s => `
    <div class="sub-item">
      <strong>${esc(s.expo_name)} ${esc(s.expo_year || '')}</strong><br>
      ${esc(s.notify_email || '未设置邮箱')}<br>
      <button class="ghost-btn" onclick="checkSub('${s.sub_id}', true)">检查并邮件通知</button>
      <button class="ghost-btn" onclick="deleteSub('${s.sub_id}')">删除</button>
    </div>`).join('');
}

async function deleteSub(id) {
  await fetch('/api/expo/subscriptions/' + encodeURIComponent(id), { method: 'DELETE' });
  loadSubscriptions();
}

async function checkSub(id, sendEmail) {
  const res = await fetch('/api/expo/subscriptions/' + encodeURIComponent(id) + '/check', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ send_email: sendEmail })
  });
  const data = await res.json();
  if (data.success) {
    alert(data.result.changes_summary + (data.emailSent ? '\n邮件已发送' : (data.emailError ? '\n邮件发送失败：' + data.emailError : '')));
    loadSubscriptions();
  } else alert(data.error);
}

renderQuickList();
loadSubscriptions();
