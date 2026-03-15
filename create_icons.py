#!/usr/bin/env python3
"""
创建 Chrome Extension 所需的图标文件
"""

from PIL import Image, ImageDraw

def create_icon(size, output_path):
    """创建指定尺寸的图标"""
    # 创建图像（使用透明背景）
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # 使用渐变色（从深紫色到亮蓝色）
    # 简化版本：使用渐变的中间色
    primary_color = (102, 126, 234)  # #667eea - 亮紫色

    # 绘制圆角矩形背景
    padding = size // 8
    corner_radius = size // 4
    draw.rounded_rectangle(
        [padding, padding, size - padding, size - padding],
        radius=corner_radius,
        fill=primary_color
    )

    # 绘制 "C" 字母
    text_color = (255, 255, 255, 255)
    font_size = int(size * 0.6)

    # 使用默认字体绘制 "C"
    # Pillow 的默认字体在不同系统上可能不同，但基本可用
    try:
        from PIL import ImageFont
        font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", font_size)
    except:
        font = ImageFont.load_default()

    # 计算文本位置（居中）
    bbox = draw.textbbox((0, 0), "C", font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]
    text_x = (size - text_width) // 2
    text_y = (size - text_height) // 2 - bbox[1]

    draw.text((text_x, text_y), "C", fill=text_color, font=font)

    # 保存图像
    img.save(output_path, 'PNG')
    print(f"✓ 创建图标: {output_path} ({size}x{size})")

def main():
    """创建所有尺寸的图标"""
    sizes = [16, 48, 128]
    base_path = "/Users/feng/Desktop/claude/claude-viewer-extension/icons"

    for size in sizes:
        output_path = f"{base_path}/icon{size}.png"
        create_icon(size, output_path)

    print("\n✓ 所有图标创建完成！")

if __name__ == "__main__":
    main()
