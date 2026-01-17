const fs = require('fs')
const path = require('path')

// 简单的 PNG 生成（使用纯色背景 + 文字）
// 实际生产环境建议使用专业图标

const sizes = [72, 96, 128, 144, 152, 192, 384, 512]
const iconsDir = path.join(__dirname, '../public/icons')

// 确保目录存在
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true })
}

// 生成简单的 SVG 作为各尺寸图标
sizes.forEach(size => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#4f46e5"/>
      <stop offset="100%" style="stop-color:#7c3aed"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="100" fill="url(#bg)"/>
  <text x="256" y="340" font-size="300" text-anchor="middle">🏸</text>
</svg>`
  
  // 保存为 SVG（浏览器会自动处理）
  fs.writeFileSync(path.join(iconsDir, `icon-${size}x${size}.svg`), svg)
  console.log(`Generated icon-${size}x${size}.svg`)
})

console.log('\\nIcons generated! For production, convert SVGs to PNGs using tools like:')
console.log('- https://cloudconvert.com/svg-to-png')
console.log('- sharp npm package')
console.log('- Inkscape CLI')
