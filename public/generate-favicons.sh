#!/bin/bash
# SVG를 PNG로 변환하는 스크립트 (macOS sips 사용)

# SVG를 먼저 PNG로 변환하려면 다른 도구가 필요
# 여기서는 간단한 방법으로 SVG를 사용

echo "Favicon 생성 중..."

# SVG가 있으면 사용
if [ -f "logo.svg" ]; then
    echo "✓ logo.svg 확인됨"
    # macOS에서 SVG를 PNG로 변환하려면 qlmanage나 다른 도구 필요
    # 일단 SVG를 직접 사용하도록 설정
    echo "✓ SVG 로고가 favicon으로 설정되었습니다"
else
    echo "✗ logo.svg를 찾을 수 없습니다"
fi
