// 游戏工具函数

/**
 * 生成随机整数
 * @param {number} min - 最小值（包含）
 * @param {number} max - 最大值（包含）
 * @returns {number} 随机整数
 */
export function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * 生成随机浮点数
 * @param {number} min - 最小值
 * @param {number} max - 最大值
 * @returns {number} 随机浮点数
 */
export function randomFloat(min, max) {
    return Math.random() * (max - min) + min;
}

/**
 * 检测两个矩形是否碰撞
 * @param {Object} rect1 - 第一个矩形 { x, y, width, height }
 * @param {Object} rect2 - 第二个矩形 { x, y, width, height }
 * @returns {boolean} 是否碰撞
 */
export function rectCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

/**
 * 检测点是否在矩形内
 * @param {Object} point - 点 { x, y }
 * @param {Object} rect - 矩形 { x, y, width, height }
 * @returns {boolean} 点是否在矩形内
 */
export function pointInRect(point, rect) {
    return point.x >= rect.x &&
           point.x <= rect.x + rect.width &&
           point.y >= rect.y &&
           point.y <= rect.y + rect.height;
}

/**
 * 坐标转换：像素坐标转格子坐标
 * @param {number} pixelX - 像素X坐标
 * @param {number} pixelY - 像素Y坐标
 * @param {number} tileSize - 格子大小
 * @returns {Object} 格子坐标 { tileX, tileY }
 */
export function pixelToTile(pixelX, pixelY, tileSize) {
    return {
        tileX: Math.floor(pixelX / tileSize),
        tileY: Math.floor(pixelY / tileSize)
    };
}

/**
 * 坐标转换：格子坐标转像素坐标
 * @param {number} tileX - 格子X坐标
 * @param {number} tileY - 格子Y坐标
 * @param {number} tileSize - 格子大小
 * @returns {Object} 像素坐标 { pixelX, pixelY }
 */
export function tileToPixel(tileX, tileY, tileSize) {
    return {
        pixelX: tileX * tileSize,
        pixelY: tileY * tileSize
    };
}

/**
 * 计算两个点之间的距离
 * @param {Object} point1 - 第一个点 { x, y }
 * @param {Object} point2 - 第二个点 { x, y }
 * @returns {number} 距离
 */
export function distance(point1, point2) {
    const dx = point2.x - point1.x;
    const dy = point2.y - point1.y;
    return Math.sqrt(dx * dx + dy * dy);
}

/**
 * 限制数值在指定范围内
 * @param {number} value - 要限制的值
 * @param {number} min - 最小值
 * @param {number} max - 最大值
 * @returns {number} 限制后的值
 */
export function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

/**
 * 角度转弧度
 * @param {number} degrees - 角度
 * @returns {number} 弧度
 */
export function degreesToRadians(degrees) {
    return degrees * (Math.PI / 180);
}

/**
 * 弧度转角度
 * @param {number} radians - 弧度
 * @returns {number} 角度
 */
export function radiansToDegrees(radians) {
    return radians * (180 / Math.PI);
}

/**
 * 深拷贝对象（仅支持JSON可序列化的对象）
 * @param {Object} obj - 要拷贝的对象
 * @returns {Object} 拷贝后的对象
 */
export function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
}

/**
 * 检查数组是否包含指定值
 * @param {Array} array - 数组
 * @param {*} value - 要检查的值
 * @returns {boolean} 是否包含
 */
export function contains(array, value) {
    return array.indexOf(value) !== -1;
}

/**
 * 从数组中移除指定值的第一个出现
 * @param {Array} array - 数组
 * @param {*} value - 要移除的值
 * @returns {Array} 修改后的数组
 */
export function removeFromArray(array, value) {
    const index = array.indexOf(value);
    if (index !== -1) {
        array.splice(index, 1);
    }
    return array;
}

/**
 * 格式化数字为固定位数的字符串，不足前面补零
 * @param {number} number - 数字
 * @param {number} width - 宽度
 * @returns {string} 格式化后的字符串
 */
export function padNumber(number, width) {
    return number.toString().padStart(width, '0');
}
