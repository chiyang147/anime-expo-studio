#!/usr/bin/env node
/**
 * 九宫格叠加后处理脚本
 *
 * 用途：在已生成的拆解图上统一叠加 3×3 标准九宫格，保证 4 张图（头/身/手/脚）
 *       网格位置、线宽、颜色 100% 像素级一致。由姿影 Skill 在 Stage 5B
 *       图片下载完成后调用。
 *
 * 依赖：sharp（Seedream Skill 已自带）
 *
 * 用法：
 *   node overlay-grid.js --image "<图片绝对路径>"
 *   node overlay-grid.js --images "<img1.jpg>" "<img2.jpg>" ...
 *   node overlay-grid.js --dir "<包含图片的目录>" --pattern "seedream_xxx_*.jpg"
 *
 * 可选参数：
 *   --color "#CCCCCC"   网格线颜色（默认 #CCCCCC 浅灰）
 *   --opacity 0.6       网格线透明度 0-1（默认 0.6）
 *   --thickness 2       网格线宽（像素，默认 2）
 *   --dash 14 8         虚线样式：实线段长度 间隔长度（默认 14 8）；传 "0" 为实线
 *   --margin 0          网格距画面边缘的留白（像素，默认 0，网格铺满全图）
 *   --suffix ""         输出文件名后缀，默认直接覆盖原图；如传 "_grid" 则另存
 */

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

function parseArgs(argv) {
  const args = {
    images: [],
    color: '#CCCCCC',
    opacity: 0.6,
    thickness: 2,
    dash: [14, 8],
    margin: 0,
    suffix: '',
  };

  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    const next = () => argv[++i];
    if (k === '--image' || k === '-i') {
      args.images.push(next());
    } else if (k === '--images') {
      // 收集后续所有非 -- 开头的参数
      while (i + 1 < argv.length && !argv[i + 1].startsWith('--')) {
        args.images.push(argv[++i]);
      }
    } else if (k === '--dir') {
      args.dir = next();
    } else if (k === '--pattern') {
      args.pattern = next();
    } else if (k === '--color') {
      args.color = next();
    } else if (k === '--opacity') {
      args.opacity = parseFloat(next());
    } else if (k === '--thickness') {
      args.thickness = parseInt(next(), 10);
    } else if (k === '--dash') {
      const a = parseInt(next(), 10);
      const b = argv[i + 1] && !argv[i + 1].startsWith('--') ? parseInt(argv[++i], 10) : a;
      args.dash = [a, b];
    } else if (k === '--margin') {
      args.margin = parseInt(next(), 10);
    } else if (k === '--suffix') {
      args.suffix = next();
    }
  }
  return args;
}

/**
 * 把 #RRGGBB + opacity 转成 rgba(r,g,b,a)
 */
function hexToRgba(hex, alpha) {
  const h = hex.replace('#', '');
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  return { r, g, b, alpha: Math.max(0, Math.min(1, alpha)) };
}

/**
 * 生成九宫格 SVG 叠加层
 *
 * 关键点：preserveAspectRatio="none"，viewBox 与图片同尺寸，
 * 让 4 张尺寸相同的图上，两条线的 x/y 坐标完全一致。
 */
function buildGridSvg(width, height, opts) {
  const { color, opacity, thickness, dash, margin } = opts;
  const c = hexToRgba(color, opacity);
  const rgba = `rgba(${c.r},${c.g},${c.b},${c.alpha})`;

  const x1 = margin;
  const x2 = width - margin;
  const y1 = margin;
  const y2 = height - margin;
  const innerW = x2 - x1;
  const innerH = y2 - y1;

  // 两条竖线在 1/3、2/3 处；两条横线同理
  const vx1 = Math.round(x1 + innerW / 3);
  const vx2 = Math.round(x1 + (innerW * 2) / 3);
  const hy1 = Math.round(y1 + innerH / 3);
  const hy2 = Math.round(y1 + (innerH * 2) / 3);

  const dashAttr =
    dash[0] === 0
      ? ''
      : ` stroke-dasharray="${dash[0]} ${dash[1]}"`;

  // SVG 坐标含 stroke-width 会让边线半裁切，这里坐标不偏移，铺满全图；
  // 4 张图同样尺寸时渲染结果必然一致。
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">
  <g stroke="${rgba}" stroke-width="${thickness}" fill="none" stroke-linecap="butt"${dashAttr}>
    <line x1="${vx1}" y1="${y1}" x2="${vx1}" y2="${y2}" />
    <line x1="${vx2}" y1="${y1}" x2="${vx2}" y2="${y2}" />
    <line x1="${x1}" y1="${hy1}" x2="${x2}" y2="${hy1}" />
    <line x1="${x1}" y1="${hy2}" x2="${x2}" y2="${hy2}" />
  </g>
</svg>`;
}

async function getImageSize(filePath) {
  const meta = await sharp(filePath).metadata();
  return { width: meta.width, height: meta.height };
}

function outputPath(inputPath, suffix) {
  if (!suffix) return inputPath; // 直接覆盖
  const ext = path.extname(inputPath);
  const base = inputPath.slice(0, -ext.length);
  return `${base}${suffix}${ext}`;
}

async function overlayOne(inputPath, opts) {
  if (!fs.existsSync(inputPath)) {
    throw new Error(`文件不存在: ${inputPath}`);
  }
  const { width, height } = await getImageSize(inputPath);
  const svg = buildGridSvg(width, height, opts);
  const out = outputPath(inputPath, opts.suffix);

  await sharp(inputPath)
    .composite([{ input: Buffer.from(svg), top: 0, left: 0 }])
    .toFile(out + '.tmp');

  // sharp 的 toFile 不能直接覆盖正在读的同一路径，所以先写临时文件再替换
  if (out === inputPath) {
    fs.renameSync(out + '.tmp', out);
  } else {
    fs.renameSync(out + '.tmp', out);
  }
  return { input: inputPath, output: out, width, height };
}

async function main() {
  const args = parseArgs(process.argv);

  let files = [...args.images];

  if (args.dir) {
    if (!fs.existsSync(args.dir)) {
      console.error(`❌ 目录不存在: ${args.dir}`);
      process.exit(1);
    }
    let entries = fs.readdirSync(args.dir).filter(f => /\.(jpe?g|png|webp)$/i.test(f));
    if (args.pattern) {
      // 简单通配：支持 * 前缀/后缀
      const p = args.pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
      const re = new RegExp('^' + p + '$', 'i');
      entries = entries.filter(f => re.test(f));
    }
    files = files.concat(entries.map(f => path.join(args.dir, f)));
  }

  if (files.length === 0) {
    console.error('用法：node overlay-grid.js --image <path>  [--color #CCCCCC --opacity 0.6 --thickness 2 --dash 14 8 --suffix _grid]');
    process.exit(1);
  }

  const opts = {
    color: args.color,
    opacity: args.opacity,
    thickness: args.thickness,
    dash: args.dash,
    margin: args.margin,
    suffix: args.suffix,
  };

  console.log('╔══════════════════════════════════════╗');
  console.log('║   九宫格后处理（100% 像素级一致）    ║');
  console.log('╚══════════════════════════════════════╝');
  console.log(`📐 颜色: ${opts.color}  透明度: ${opts.opacity}  线宽: ${opts.thickness}px  虚线: ${opts.dash[0] === 0 ? '实线' : opts.dash.join('/')}`);
  console.log(`🖼️  待处理图片: ${files.length} 张\n`);

  const results = [];
  for (const f of files) {
    try {
      const r = await overlayOne(f, opts);
      console.log(`  ✅ ${path.basename(r.output)}  (${r.width}×${r.height})`);
      results.push({ file: f, output: r.output, success: true });
    } catch (e) {
      console.error(`  ❌ ${path.basename(f)}: ${e.message}`);
      results.push({ file: f, success: false, error: e.message });
    }
  }

  const ok = results.filter(r => r.success).length;
  console.log(`\n完成：${ok}/${results.length} 张已叠加九宫格。`);
  if (ok < results.length) process.exit(1);
}

main().catch(e => {
  console.error('❌ 致命错误:', e);
  process.exit(1);
});
