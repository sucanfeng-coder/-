const sharp = require('sharp')
const fs = require('fs')
const path = require('path')

const iconsDir = path.join(__dirname, '../public/icons')

// 创建一个简单的羽毛球图标
async function generateIcons() {
  // 创建 512x512 的基础图标
  const svg = `
    <svg width="512" height="512" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#4f46e5"/>
          <stop offset="100%" style="stop-color:#7c3aed"/>
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="100" fill="url(#bg)"/>
      <circle cx="256" cy="200" r="80" fill="white" opacity="0.9"/>
      <path d="M256 280 L200 420 L256 380 L312 420 Z" fill="white" opacity="0.9"/>
      <text x="256" y="480" font-size="60" text-anchor="middle" fill="white" font-family="Arial" font-weight="bold">羽智</text>
    </svg>
  `

  const svgBuffer = Buffer.from(svg)

  // 生成 512x512
  await sharp(svgBuffer)
    .resize(512, 512)
    .png()
    .toFile(path.join(iconsDir, 'icon-512.png'))
  console.log('Generated icon-512.png')

  // 生成 192x192
  await sharp(svgBuffer)
    .resize(192, 192)
    .png()
    .toFile(path.join(iconsDir, 'icon-192.png'))
  console.log('Generated icon-192.png')

  console.log('PWA icons generated successfully!')
}

generateIcons().catch(console.error)
