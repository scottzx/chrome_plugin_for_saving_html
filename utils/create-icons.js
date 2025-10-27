#!/usr/bin/env node

/**
 * 创建图标文件的Node.js脚本
 * 运行命令: node utils/create-icons.js
 */

const fs = require('fs');
const { createCanvas } = require('canvas');

function createIcon(size) {
    const canvas = createCanvas(size, size);
    const ctx = canvas.getContext('2d');

    // 绘制背景圆形
    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, '#4285f4');
    gradient.addColorStop(1, '#1a73e8');

    ctx.beginPath();
    ctx.arc(size/2, size/2, size/2 * 0.94, 0, 2 * Math.PI);
    ctx.fillStyle = gradient;
    ctx.fill();

    // 绘制文档背景
    const docSize = size * 0.53;
    const docX = (size - docSize) / 2;
    const docY = size * 0.16;

    ctx.fillStyle = 'white';
    ctx.fillRect(docX, docY, docSize, docSize * 1.29);

    // 绘制文档折角
    ctx.beginPath();
    ctx.moveTo(docX + docSize * 0.71, docY);
    ctx.lineTo(docX + docSize, docY + docSize * 0.29);
    ctx.lineTo(docX + docSize * 0.71, docY + docSize * 0.29);
    ctx.closePath();
    ctx.fillStyle = '#e8f0fe';
    ctx.fill();

    // 绘制HTML代码符号
    ctx.font = `bold ${size * 0.11}px monospace`;
    ctx.fillStyle = '#4285f4';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('</>', size/2, size * 0.51);

    // 绘制保存箭头
    ctx.strokeStyle = '#34a853';
    ctx.lineWidth = size * 0.023;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 箭头V形
    ctx.beginPath();
    ctx.moveTo(size * 0.43, size * 0.66);
    ctx.lineTo(size/2, size * 0.74);
    ctx.lineTo(size * 0.57, size * 0.66);
    ctx.stroke();

    // 箭头直线
    ctx.beginPath();
    ctx.moveTo(size/2, size * 0.74);
    ctx.lineTo(size/2, size * 0.59);
    ctx.stroke();

    return canvas.toBuffer('image/png');
}

// 创建图标文件
try {
    // 确保icons目录存在
    if (!fs.existsSync('icons')) {
        fs.mkdirSync('icons');
    }

    // 生成不同尺寸的图标
    const sizes = [16, 48, 128];
    sizes.forEach(size => {
        const buffer = createIcon(size);
        fs.writeFileSync(`icons/icon${size}.png`, buffer);
        console.log(`创建了 ${size}x${size} 图标: icons/icon${size}.png`);
    });

    console.log('所有图标创建完成！');
} catch (error) {
    console.error('创建图标失败:', error);
    console.log('请确保安装了canvas包: npm install canvas');
}