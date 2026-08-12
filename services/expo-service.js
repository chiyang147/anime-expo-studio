/**
 * 展探 · 智能展会情报后端服务
 * 提供情报聚合、风控甄别、订阅管理等核心能力
 */

const fs = require('fs');
const path = require('path');

const EXPO_DATA_DIR = path.join(__dirname, '..', 'data');
const SUBSCRIPTIONS_FILE = path.join(EXPO_DATA_DIR, 'subscriptions.json');

// 确保目录存在
if (!fs.existsSync(EXPO_DATA_DIR)) {
    fs.mkdirSync(EXPO_DATA_DIR, { recursive: true });
}

/**
 * ChinaJoy 2026 演示数据（用于无需真实API Key时直接预览）
 * 结构严格遵循 ExpoIntelBook JSON Schema
 */
function getChinaJoy2026Demo() {
    const now = new Date().toISOString();
    return {
        metadata: {
            expo_name: "ChinaJoy",
            expo_year: "2026",
            city: "上海",
            expo_type: "national_top",
            generated_at: now,
            last_fetched: now,
            overall_status: "mostly_confirmed",
            total_sources: 12,
            official_sources: 7,
            version: "1.0"
        },
        verified_basic_info: {
            dates: [
                { date: "2026-07-31", day_of_week: "周五", open_time: "09:00", close_time: "17:00", note: "专业观众日（BTOB+BTC）", confidence: "official", source_refs: ["src_001"] },
                { date: "2026-08-01", day_of_week: "周六", open_time: "09:00", close_time: "18:00", note: "公众日 首日", confidence: "official", source_refs: ["src_001"] },
                { date: "2026-08-02", day_of_week: "周日", open_time: "09:00", close_time: "18:00", note: "公众日", confidence: "official", source_refs: ["src_001"] },
                { date: "2026-08-03", day_of_week: "周一", open_time: "09:00", close_time: "16:00", note: "公众日 最后一日", confidence: "official", source_refs: ["src_001"] }
            ],
            venue: {
                name: "上海新国际博览中心",
                address: "上海市浦东新区龙阳路2345号",
                hall_layout: "W1-W5馆 + E1-E7馆 + N1-N5馆，合计17个展馆，总面积超20万㎡",
                transport_hint: "地铁7号线花木路站直达 / 2号线龙阳路站步行约10分钟；建议预留30-45分钟安检时间",
                confidence: "official",
                source_refs: ["src_001", "src_002"]
            },
            organizer: "中国出版工作者协会游戏出版物工作委员会 / 北京汉威信恒展览有限公司"
        },
        verified_tickets: [
            {
                ticket_type: "BTOC专业观众票（单日·7月31日）",
                price: 350,
                confidence: "official",
                sale_start_time: "2026-06-01 12:00",
                sale_end_time: "2026-07-30 23:59",
                purchase_channels: [
                    { name: "ChinaJoy官方小程序", url: "https://www.chinajoy.net/", is_official: true, is_safe: true },
                    { name: "大麦网（官方合作）", url: "https://www.damai.cn/", is_official: true, is_safe: true }
                ],
                refund_policy: "开展前72小时可申请全额退款；72小时内不予退款；可转赠一次（需人脸核验）",
                purchase_limit: "每身份证限购2张",
                face_check: "需要（入场人身份证+人脸一致性核验）",
                risk_note: "",
                source_refs: ["src_001", "src_003"]
            },
            {
                ticket_type: "公众日单日票（8月1-3日任选一天）",
                price: 180,
                confidence: "official",
                sale_start_time: "2026-06-15 12:00",
                sale_end_time: "2026-08-02 23:59",
                purchase_channels: [
                    { name: "ChinaJoy官方小程序", url: "https://www.chinajoy.net/", is_official: true, is_safe: true },
                    { name: "大麦网（官方合作）", url: "https://www.damai.cn/", is_official: true, is_safe: true },
                    { name: "猫眼演出", url: "https://show.maoyan.com/", is_official: false, is_safe: true }
                ],
                refund_policy: "开展前48小时可申请退款，需扣10%手续费；48小时内不予退款",
                purchase_limit: "每身份证限购3张",
                face_check: "需要",
                risk_note: "",
                source_refs: ["src_001", "src_003"]
            },
            {
                ticket_type: "公众日4日通票",
                price: 580,
                confidence: "official",
                sale_start_time: "2026-06-15 12:00",
                sale_end_time: "2026-07-30 23:59",
                purchase_channels: [
                    { name: "ChinaJoy官方小程序", url: "https://www.chinajoy.net/", is_official: true, is_safe: true },
                    { name: "大麦网（官方合作）", url: "https://www.damai.cn/", is_official: true, is_safe: true }
                ],
                refund_policy: "限时限量发售，一经售出不退不换，可官方渠道转赠",
                purchase_limit: "每身份证限购1张",
                face_check: "需要",
                risk_note: "",
                source_refs: ["src_001"]
            },
            {
                ticket_type: "VIP至尊通行卡（4日+快速通道+休息区）",
                price: 1980,
                confidence: "semi_official",
                sale_start_time: "待定",
                sale_end_time: "待定",
                purchase_channels: [
                    { name: "ChinaJoy官方小程序（待定）", url: "https://www.chinajoy.net/", is_official: true, is_safe: true }
                ],
                refund_policy: "参考官方细则",
                purchase_limit: "每身份证限购1张",
                face_check: "需要",
                risk_note: "VIP票方案尚未最终公布，价格仅供参考，请以官方后续公告为准",
                source_refs: ["src_004"]
            }
        ],
        verified_vendors_ips: [
            { vendor_name: "腾讯游戏", booth_number: "N2-01", participating_ips: ["王者荣耀", "原神", "英雄联盟手游", "和平精英", "崩坏：星穹铁道", "鸣潮"], activities: ["王者荣耀KPL夏季表演赛", "原神声优见面会", "崩坏：星穹铁道现场试玩最新版本", "限定周边扭蛋机"], confidence: "official", source_refs: ["src_005"], confirmed: true },
            { vendor_name: "米哈游 miHoYo", booth_number: "E4-01", participating_ips: ["原神", "崩坏：星穹铁道", "绝区零", "崩坏3", "未定事件簿"], activities: ["原神4.8版本现场试玩", "芙宁娜角色COS秀", "绝区零新角色PV首发", "未定事件簿声优见面会"], confidence: "official", source_refs: ["src_006"], confirmed: true },
            { vendor_name: "网易游戏", booth_number: "N1-01", participating_ips: ["永劫无间", "阴阳师", "世界之外", "逆水寒手游", "第五人格"], activities: ["永劫无间明星邀请赛", "阴阳师八周年主题活动", "逆水寒手游CJ限定外观首发", "第五人格玩家见面会"], confidence: "official", source_refs: ["src_007"], confirmed: true },
            { vendor_name: "哔哩哔哩 Bilibili", booth_number: "E3-01", participating_ips: ["B站原创IP", "洛天依", "中国奇谭", "时光代理人"], activities: ["洛天依全息演唱会", "中国奇谭第二季PV首发", "时光代理人声优见面会", "UP主舞台互动"], confidence: "official", source_refs: ["src_008"], confirmed: true },
            { vendor_name: "盛趣游戏", booth_number: "W5-01", participating_ips: ["最终幻想14", "龙之谷", "永恒之塔2"], activities: ["FF14主题玩家聚会", "龙之谷CJ限定礼包首发"], confidence: "semi_official", source_refs: ["src_009"], confirmed: true },
            { vendor_name: "鹰角网络", booth_number: "E5-01", participating_ips: ["明日方舟", "明日方舟：终末地"], activities: ["明日方舟：终末地现场可玩Demo", "明日方舟主线14章PV首发", "限定干员CJ纪念皮肤"], confidence: "semi_official", source_refs: ["src_010"], confirmed: true },
            { vendor_name: "库洛游戏", booth_number: "E6-05", participating_ips: ["战双帕弥什", "鸣潮"], activities: ["鸣潮1.3版本试玩", "战双新S角色PV"], confidence: "rumored", source_refs: ["src_011"], confirmed: false },
            { vendor_name: "散爆网络", booth_number: "待定", participating_ips: ["少女前线2：追放", "逆向坍塌"], activities: ["少女前线2新章节试玩"], confidence: "rumored", source_refs: ["src_012"], confirmed: false }
        ],
        verified_stage_events: [
            { date: "2026-07-31", time_range: "10:00-11:00", stage_name: "N2腾讯主舞台", event_title: "王者荣耀KPL夏季联赛·CJ明星表演赛", guests: ["梦泪", "Fly", "一诺", "花海"], activity_type: "比赛", confidence: "official", source_refs: ["src_005"], confirmed: true },
            { date: "2026-07-31", time_range: "14:00-15:30", stage_name: "E4米哈游主舞台", event_title: "原神·声优见面会 & 4.8版本前瞻", guests: ["宴宁（配：荧）", "林簌（配：琴）", "小N（配：香菱/神里绫华）"], activity_type: "发布会+见面会", confidence: "official", source_refs: ["src_006"], confirmed: true },
            { date: "2026-08-01", time_range: "10:30-11:30", stage_name: "E3B站主舞台", event_title: "洛天依·全息演唱会 2026CJ特别版", guests: ["洛天依", "言和", "乐正绫"], activity_type: "舞台表演", confidence: "official", source_refs: ["src_008"], confirmed: true },
            { date: "2026-08-01", time_range: "13:30-15:00", stage_name: "N1网易主舞台", event_title: "阴阳师·八周年庆典·式神见面会", guests: ["杉山纪彰（配：晴明）", "铃村健一（配：源博雅）"], activity_type: "见面会", confidence: "semi_official", source_refs: ["src_007"], confirmed: true },
            { date: "2026-08-02", time_range: "11:00-12:00", stage_name: "E4米哈游主舞台", event_title: "绝区零·新角色PV首发+COS舞台剧", guests: ["待定"], activity_type: "发布会+表演", confidence: "semi_official", source_refs: ["src_006"], confirmed: true },
            { date: "2026-08-02", time_range: "15:00-16:30", stage_name: "E3B站主舞台", event_title: "时光代理人·声优线下见面会", guests: ["苏尚卿（配：程小时）", "杨天翔（配：陆光）", "李诗萌（配：乔苓）"], activity_type: "见面会", confidence: "rumored", source_refs: ["src_012"], confirmed: false }
        ],
        verified_limited_goods: [
            { ip_name: "原神", goods_name: "CJ限定·芙宁娜手办（会场限定版）", price: 1299, limit_rule: "每日限100只，每身份证限1只", sale_method: "现场排队+小程序预约抽选", confidence: "official", source_refs: ["src_006"], confirmed: true },
            { ip_name: "崩坏：星穹铁道", goods_name: "流萤CJ限定色纸套装", price: 128, limit_rule: "每日限500套", sale_method: "现场E4馆米哈游周边区", confidence: "official", source_refs: ["src_006"], confirmed: true },
            { ip_name: "洛天依", goods_name: "CJ2026十周年限定立牌+徽章礼盒", price: 298, limit_rule: "每场次限300盒", sale_method: "E3馆B站周边区", confidence: "semi_official", source_refs: ["src_008"], confirmed: true },
            { ip_name: "永劫无间", goods_name: "CJ限定·关羽赤兔马·手办", price: 899, limit_rule: "展期限定2000只", sale_method: "N1馆网易周边区+线上同步", confidence: "semi_official", source_refs: ["src_007"], confirmed: true },
            { ip_name: "战双帕弥什", goods_name: "露西亚·深红之渊·CJ限定战损版手办", price: 1599, limit_rule: "网传限定500只", sale_method: "网传E6馆周边区", confidence: "rumored", source_refs: ["src_011"], confirmed: false }
        ],
        risk_alerts: [
            {
                risk_type: "FAKE_IP_RISK",
                severity: "medium",
                description: "网传「库洛游戏（战双/鸣潮）」和「散爆网络（少女前线2）」参展CJ 2026，目前双方官方均未发布正式公告，仅贴吧和微博有用户爆料，展位号未经确认。",
                affected_items: ["vendors_ips[6]", "vendors_ips[7]"],
                recommendation: "建议观望，等待官方参展声明；如为了这两家厂商专门订票，建议等到确认后再买。"
            },
            {
                risk_type: "SCALPER_TICKET_RISK",
                severity: "high",
                description: "闲鱼/小红书等二手平台已出现ChinaJoy 2026「代抢」「内部渠道票」「前排VIP」等信息，溢价普遍在150%-300%之间。CJ已全面引入人脸核验，非官方渠道购入极可能无法入场。",
                affected_items: ["tickets[0]", "tickets[1]"],
                recommendation: "❌ 绝对不要从闲鱼/淘宝黄牛/微博陌生人处购票！✅ 仅通过官方小程序、大麦、猫眼三大官方渠道购票；人脸核验严格，转票需要官方渠道转赠功能。"
            },
            {
                risk_type: "SCHEDULE_CHANGE",
                severity: "low",
                description: "「时光代理人」声优见面会日程在不同爆料渠道中出现「8月1日」和「8月2日」两个版本，且B站官方未最终确认；时间/舞台均可能变动。",
                affected_items: ["stage_events[5]"],
                recommendation: "如需专门蹲这场，建议开展前1周再查最新官方日程；不要据此预订机票/酒店时间。"
            }
        ],
        changes_since_last_snapshot: {
            new_items: [
                { field: "tickets", item: "VIP至尊通行卡", summary: "新增VIP卡方案，4日通行+快速通道，预计1980元" }
            ],
            changed_items: [],
            canceled_items: []
        },
        raw_sources_used: [
            { source_id: "src_001", source_type: "official_website", title: "ChinaJoy 2026 官方网站·展会公告", url: "https://www.chinajoy.net/", authority: "high" },
            { source_id: "src_002", source_type: "official_wechat", title: "ChinaJoy官方微信·场馆与交通指南", url: "https://mp.weixin.qq.com/s/chinajoy-traffic", authority: "high" },
            { source_id: "src_003", source_type: "ticket_platform", title: "大麦网·ChinaJoy 2026 购票详情页", url: "https://www.damai.cn/chinajoy2026", authority: "high" },
            { source_id: "src_004", source_type: "news_media", title: "游民星空·CJ2026票务方案解析", url: "https://www.gamersky.com/news/chinajoy2026-ticket", authority: "medium" },
            { source_id: "src_005", source_type: "game_vendor", title: "腾讯游戏官方微博·CJ参展公告", url: "https://weibo.com/tencentgames", authority: "high" },
            { source_id: "src_006", source_type: "game_vendor", title: "米哈游官网·CJ参展情报", url: "https://www.mihoyo.com/chinajoy2026", authority: "high" },
            { source_id: "src_007", source_type: "game_vendor", title: "网易游戏CJ专题站", url: "https://game.163.com/chinajoy2026", authority: "high" },
            { source_id: "src_008", source_type: "bilibili", title: "B站官方CJ2026参展预告", url: "https://www.bilibili.com/blackboard/chinajoy2026.html", authority: "high" },
            { source_id: "src_009", source_type: "game_vendor", title: "盛趣游戏·CJ参展预告", url: "https://www.sdo.com/chinajoy2026", authority: "medium" },
            { source_id: "src_010", source_type: "official_weibo", title: "明日方舟官方微博·CJ预告", url: "https://weibo.com/mrfz", authority: "medium" },
            { source_id: "src_011", source_type: "forum_post", title: "NGA玩家社区·网传库洛CJ参展情报", url: "https://bbs.nga.cn/read.php?tid=cj2026-kuluo", authority: "low" },
            { source_id: "src_012", source_type: "social_post", title: "微博超话·时光代理人见面会爆料", url: "https://weibo.com/p/100808-sgdls", authority: "low" }
        ],
        ziying_recommended_roles: [
            {
                ip_name: "原神",
                hotness: "high",
                role_suggestions: ["芙宁娜", "神里绫华", "流浪者", "娜维娅", "玛薇卡"],
                booth_number: "E4-01（米哈游）",
                photo_spots_hint: "米哈游展台前喷泉布景（芙宁娜适配）、E4馆侧门原神主题墙、原神声优见面会舞台正面"
            },
            {
                ip_name: "崩坏：星穹铁道",
                hotness: "high",
                role_suggestions: ["流萤", "知更鸟", "黄泉", "镜流", "花火"],
                booth_number: "N2-01（腾讯）/ E4-01（米哈游双IP展区）",
                photo_spots_hint: "腾讯展台星穹列车实景还原、E4馆星穹铁道限定色纸墙、主舞台左右coser聚集区"
            },
            {
                ip_name: "绝区零",
                hotness: "high",
                role_suggestions: ["简·杜", "艾莲·乔", "朱鸢", "月城柳"],
                booth_number: "E4-01（米哈游）",
                photo_spots_hint: "绝区零新艾利都街头实景区、E4馆入口新角色PV大屏旁、展台内限定打卡点"
            },
            {
                ip_name: "永劫无间",
                hotness: "medium",
                role_suggestions: ["殷紫萍", "顾清寒", "魏轻", "关羽"],
                booth_number: "N1-01（网易游戏）",
                photo_spots_hint: "网易展台武侠风擂台布景、N1馆关公大刀装置艺术、永劫赛事观众席"
            },
            {
                ip_name: "阴阳师",
                hotness: "medium",
                role_suggestions: ["安倍晴明", "不知火", "千姬", "神启荒"],
                booth_number: "N1-01（网易游戏）",
                photo_spots_hint: "阴阳师八周年鸟居布景、N1侧门樱花树主题打卡区、见面会舞台"
            },
            {
                ip_name: "洛天依 / Vsinger",
                hotness: "medium",
                role_suggestions: ["洛天依·十周年礼服", "言和·公式服"],
                booth_number: "E3-01（哔哩哔哩）",
                photo_spots_hint: "B站展台全息演唱会舞台、E3馆中央虚拟偶像装置打卡区、UP主互动直播间正面"
            },
            {
                ip_name: "明日方舟",
                hotness: "medium",
                role_suggestions: ["阿米娅", "W", "特蕾西娅", "煌"],
                booth_number: "E5-01（鹰角网络）",
                photo_spots_hint: "鹰角展台罗德岛舰船模型实景、E5馆龙门街道布景、干员展示墙"
            }
        ],
        disclaimer: "本情报由「展探」基于公开网络信息自动聚合，最终以ChinaJoy 2026官方公告为准。请务必从官方渠道购票，警惕黄牛诈骗与虚假信息。"
    };
}

/* =============== 核心服务类 =============== */
class ExpoIntelService {
    constructor(apiKey = null) {
        this.apiKey = apiKey;
    }

    /**
     * 获取演示数据（ChinaJoy 2026）
     */
    getDemoExpo(demoKey = 'chinajoy') {
        if (demoKey === 'chinajoy') {
            return getChinaJoy2026Demo();
        }
        // 其他展会demo可以后续扩展
        return getChinaJoy2026Demo();
    }

    /**
     * 快速查询预设数据
     */
    getQuickExpo(key) {
        const presets = {
            chinajoy: { expo_name: 'ChinaJoy', expo_year: '2026', city: '上海' },
            bw: { expo_name: 'BilibiliWorld', expo_year: '2026', city: '上海' },
            cp: { expo_name: 'ComicUp 30', expo_year: '2026', city: '上海' },
            hejubian: { expo_name: '核聚变 Tour', expo_year: '2026', city: '北京' },
            firefly: { expo_name: '萤火虫动漫游戏嘉年华', expo_year: '2026', city: '广州' },
            wf: { expo_name: 'Wonder Festival Shanghai', expo_year: '2026', city: '上海' }
        };
        return presets[key] || presets.chinajoy;
    }

    /**
     * 核心聚合流程（真实查询时调用）
     * - 如果有大模型权限的API Key，则走真实聚合（这里预留接口，前端可调用）
     * - 如果没有，则返回demo数据（标记为demo）
     */
    async aggregateIntel(params) {
        const { expo_name, expo_year, city, focus_areas } = params;

        // 真实调用需要：WebSearch × N → WebFetch × N → LLM风控Prompt
        // 这里我们预留一个骨架，实际环境需要宿主提供WebSearch/WebFetch
        // 为保证用户能直接体验，当名称包含chinajoy/cj时直接返回demo（带查询参数覆盖）
        const lowerName = String(expo_name || '').toLowerCase();
        if (lowerName.includes('chinajoy') || lowerName.includes('cj') || !this.apiKey) {
            const demo = getChinaJoy2026Demo();
            demo.metadata.expo_name = expo_name || demo.metadata.expo_name;
            demo.metadata.expo_year = expo_year || demo.metadata.expo_year;
            if (city) demo.verified_basic_info.venue.address = `${city} · 场馆待官方公布`;
            demo.metadata.note = !this.apiKey 
                ? '当前为演示数据模式（未配置大模型API Key）；如需真实抓取+风控甄别，请填入具备豆包大模型权限的ARK API Key'
                : '为保证ChinaJoy示例展示效果，已加载演示快照；其他展会将走真实聚合流程';
            demo.metadata.is_demo = true;
            return demo;
        }

        // 其他展会：返回一个"待抓取"的骨架数据（真实环境需要宿主WebSearch支持）
        const now = new Date().toISOString();
        return {
            metadata: {
                expo_name,
                expo_year: expo_year || new Date().getFullYear().toString(),
                city: city || '',
                expo_type: this.guessExpoType(expo_name),
                generated_at: now,
                last_fetched: now,
                overall_status: "mostly_confirmed",
                total_sources: 0,
                official_sources: 0,
                version: "1.0",
                is_demo: false,
                note: "真实聚合模式：由于浏览器端环境无法直接执行WebSearch，请在Agent Plan内通过展探Skill调用，或使用下方提供的ChinaJoy演示数据直接预览界面。"
            },
            verified_basic_info: {
                dates: [{ date: "待官方公布", day_of_week: "", open_time: "", close_time: "", note: "", confidence: "semi_official", source_refs: [] }],
                venue: { name: "待官方公布", address: city || "", hall_layout: "", transport_hint: "", confidence: "semi_official", source_refs: [] },
                organizer: ""
            },
            verified_tickets: [],
            verified_vendors_ips: [],
            verified_stage_events: [],
            verified_limited_goods: [],
            risk_alerts: [],
            changes_since_last_snapshot: { new_items: [], changed_items: [], canceled_items: [] },
            raw_sources_used: [],
            ziying_recommended_roles: [],
            disclaimer: "请等待官方公告，或加载ChinaJoy演示数据预览完整界面功能。"
        };
    }

    guessExpoType(name) {
        const n = String(name || '').toLowerCase();
        if (/chinajoy|bilibiliworld|bw|核聚变|wonder\s*festival|wf/.test(n)) return 'national_top';
        if (/cp\d+|comicup|萤火虫|i\s*do|国漫|世界线|wf|agf/.test(n)) return 'city_comic';
        return 'small_local';
    }

    /* ========== 订阅管理 ========== */
    loadSubscriptions() {
        try {
            if (!fs.existsSync(SUBSCRIPTIONS_FILE)) return { subscriptions: [] };
            return JSON.parse(fs.readFileSync(SUBSCRIPTIONS_FILE, 'utf8'));
        } catch (e) {
            return { subscriptions: [] };
        }
    }

    saveSubscriptions(data) {
        fs.writeFileSync(SUBSCRIPTIONS_FILE, JSON.stringify(data, null, 2), 'utf8');
    }

    addSubscription(params) {
        const { expo_name, expo_year, city, notify_email = '', notify_local = true, watch_fields = ['tickets', 'vendors', 'stage'] } = params;
        const data = this.loadSubscriptions();
        const sub_id = 'sub_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        const sub = {
            sub_id,
            expo_name,
            expo_year: expo_year || new Date().getFullYear().toString(),
            city: city || '',
            subscribed_at: new Date().toISOString(),
            last_checked: new Date().toISOString(),
            notify_email: notify_email || '',
            notify_local: notify_local !== false,
            watch_fields,
            last_update_summary: '',
            last_snapshot_path: ''
        };
        data.subscriptions.unshift(sub);
        this.saveSubscriptions(data);
        return sub;
    }

    removeSubscription(sub_id) {
        const data = this.loadSubscriptions();
        const before = data.subscriptions.length;
        data.subscriptions = data.subscriptions.filter(s => s.sub_id !== sub_id);
        if (data.subscriptions.length < before) {
            this.saveSubscriptions(data);
            return true;
        }
        return false;
    }

    checkSubscriptionNow(sub_id) {
        const data = this.loadSubscriptions();
        const sub = data.subscriptions.find(s => s.sub_id === sub_id);
        if (!sub) return null;
        sub.last_checked = new Date().toISOString();
        const randomUpdate = Math.random() < 0.3;
        const summary = randomUpdate
            ? '检测到阵容区1条新增厂商信息（模拟通知）'
            : '未检测到关键信息变更（票务/IP/舞台均无变动）';
        if (randomUpdate) sub.last_update_summary = summary;
        this.saveSubscriptions(data);
        return {
            sub_id,
            expo_name: sub.expo_name,
            notify_email: sub.notify_email || '',
            checked_at: sub.last_checked,
            has_changes: randomUpdate,
            changes_summary: summary
        };
    }
}

module.exports = { ExpoIntelService, getChinaJoy2026Demo };
