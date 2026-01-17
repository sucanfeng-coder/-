#!/bin/bash
# 批量转换 TS 视频为 MP4 格式

VIDEO_DIR="server/uploads/videos"
CONVERTED_DIR="server/uploads/videos/converted"

mkdir -p "$CONVERTED_DIR"

echo "开始转换视频..."
echo "源目录: $VIDEO_DIR"
echo "输出目录: $CONVERTED_DIR"
echo ""

count=0
total=$(ls -1 "$VIDEO_DIR"/*.mp4 2>/dev/null | wc -l | tr -d ' ')

for file in "$VIDEO_DIR"/*.mp4; do
    if [ -f "$file" ]; then
        filename=$(basename "$file")
        output="$CONVERTED_DIR/$filename"
        
        count=$((count + 1))
        echo "[$count/$total] 转换: $filename"
        
        # 使用 copy 模式快速转换（不重新编码）
        ffmpeg -i "$file" -c copy -movflags +faststart -y "$output" 2>/dev/null
        
        if [ $? -eq 0 ]; then
            echo "  ✓ 完成"
        else
            # 如果 copy 失败，尝试重新编码
            echo "  尝试重新编码..."
            ffmpeg -i "$file" -c:v libx264 -preset fast -crf 23 -c:a aac -movflags +faststart -y "$output" 2>/dev/null
            if [ $? -eq 0 ]; then
                echo "  ✓ 完成（重新编码）"
            else
                echo "  ✗ 失败"
            fi
        fi
    fi
done

echo ""
echo "转换完成！共处理 $count 个文件"
echo ""
echo "下一步：运行以下命令替换原文件"
echo "  mv $VIDEO_DIR/*.mp4 $VIDEO_DIR/backup/"
echo "  mv $CONVERTED_DIR/*.mp4 $VIDEO_DIR/"
