#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
生成Chrome插件图标的脚本
"""

import os
from PIL import Image, ImageDraw

def create_icon(size, filename):
    """创建指定尺寸的图标"""
    # 创建图像
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # 绘制圆形背景 - 紫色渐变模拟
    center = size // 2
    radius = int(size * 0.45)

    # 使用简单的紫色作为背景
    draw.ellipse([center - radius, center - radius,
                  center + radius, center + radius],
                 fill=(102, 126, 234, 255))

    # 绘制文档图标
    doc_width = int(size * 0.4)
    doc_height = int(size * 0.5)
    doc_x = (size - doc_width) // 2
    doc_y = int(size * 0.15)

    # 文档背景
    draw.rectangle([doc_x, doc_y, doc_x + doc_width, doc_y + doc_height],
                   fill=(255, 255, 255, 230))

    # 文档边框
    draw.rectangle([doc_x, doc_y, doc_x + doc_width, doc_y + doc_height],
                   outline=(200, 200, 200, 255), width=1)

    # 绘制时钟
    clock_radius = int(size * 0.12)
    clock_center_y = int(size * 0.5)

    # 时钟圆圈
    draw.ellipse([center - clock_radius, clock_center_y - clock_radius,
                  center + clock_radius, clock_center_y + clock_radius],
                 outline=(255, 255, 255, 255), width=2)

    # 时钟指针
    # 垂直指针
    draw.line([center, clock_center_y - clock_radius//2, center, clock_center_y],
              fill=(255, 255, 255, 255), width=2)
    # 水平指针
    draw.line([center, clock_center_y, center + clock_radius//2, clock_center_y],
              fill=(255, 255, 255, 255), width=2)

    # 绘制下载箭头（简单的V形）
    arrow_y = int(size * 0.75)
    arrow_width = int(size * 0.15)
    arrow_height = int(size * 0.08)

    # 绘制V形箭头
    points = [
        (center - arrow_width//2, arrow_y),
        (center, arrow_y + arrow_height),
        (center + arrow_width//2, arrow_y)
    ]
    draw.polygon(points, fill=(255, 255, 255, 255))

    # 保存图像
    filepath = os.path.join('icons', filename)
    img.save(filepath, 'PNG')
    print(f"Created {filepath} ({size}x{size}px)")

def main():
    """生成所有需要的图标尺寸"""
    # 确保icons目录存在
    if not os.path.exists('icons'):
        os.makedirs('icons')

    # 生成不同尺寸的图标
    sizes = [
        (16, 'icon16.png'),
        (48, 'icon48.png'),
        (128, 'icon128.png')
    ]

    for size, filename in sizes:
        create_icon(size, filename)

    print("图标生成完成！")

if __name__ == "__main__":
    main()