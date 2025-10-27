// 创建基础图标数据的脚本
// 这个脚本用于生成简单的PNG图标

function createIconData(size) {
    // 创建一个简单的蓝色正方形图标作为占位符
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    // 绘制蓝色背景
    ctx.fillStyle = '#4285f4';
    ctx.fillRect(0, 0, size, size);

    // 绘制白色HTML符号
    ctx.fillStyle = 'white';
    ctx.font = `bold ${size * 0.4}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('</>', size/2, size/2);

    return canvas.toDataURL('image/png');
}

// 在控制台中运行这些命令来生成图标文件：
console.log('16x16 图标数据:', createIconData(16));
console.log('48x48 图标数据:', createIconData(48));
console.log('128x128 图标数据:', createIconData(128));