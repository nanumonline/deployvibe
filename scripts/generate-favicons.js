import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');
const publicDir = join(projectRoot, 'public');
const logoPath = join(publicDir, 'logo.svg');

// SVG 로고 읽기
const svgBuffer = readFileSync(logoPath);

// 생성할 favicon 크기들
const sizes = [
  { name: 'favicon-16x16.png', size: 16 },
  { name: 'favicon-32x32.png', size: 32 },
  { name: 'apple-touch-icon.png', size: 180 },
  { name: 'android-chrome-192x192.png', size: 192 },
  { name: 'android-chrome-512x512.png', size: 512 },
];

console.log('🎨 Favicon 생성 중...\n');

// 각 크기별로 PNG 생성 (원형 보존)
for (const { name, size } of sizes) {
  try {
    await sharp(svgBuffer)
      .resize(size, size, {
        fit: 'contain',
        background: { r: 0, g: 0, b: 0, alpha: 0 }, // 투명 배경
      })
      .png()
      .toFile(join(publicDir, name));
    
    console.log(`✓ ${name} (${size}x${size}) 생성 완료`);
  } catch (error) {
    console.error(`✗ ${name} 생성 실패:`, error.message);
  }
}

// favicon.ico 생성 (16x16, 32x32, 48x48 포함)
try {
  const ico16 = await sharp(svgBuffer)
    .resize(16, 16, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  
  const ico32 = await sharp(svgBuffer)
    .resize(32, 32, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  
  const ico48 = await sharp(svgBuffer)
    .resize(48, 48, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  
  // 간단한 ICO 파일 생성 (실제로는 PNG를 ICO로 변환하는 라이브러리가 필요하지만,
  // 대부분의 브라우저는 PNG를 ICO로 인식하므로 32x32 PNG를 favicon.ico로 저장)
  writeFileSync(join(publicDir, 'favicon.ico'), ico32);
  console.log('✓ favicon.ico 생성 완료 (32x32 포함)');
} catch (error) {
  console.error('✗ favicon.ico 생성 실패:', error.message);
}

console.log('\n✨ 모든 favicon 생성 완료!');

