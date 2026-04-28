// 地图系统模块

import { TILE_SIZE, TERRAIN_TYPE, MAP_WIDTH, MAP_HEIGHT } from './constants.js';
import { pixelToTile } from './utils.js';

// 地形颜色定义
const TERRAIN_COLORS = {
    [TERRAIN_TYPE.EMPTY]: 'transparent',
    [TERRAIN_TYPE.BRICK]: '#B87333',  // 棕色（砖墙）
    [TERRAIN_TYPE.STEEL]: '#808080',  // 灰色（钢墙）
    [TERRAIN_TYPE.GRASS]: '#228B22',  // 绿色（草地）
    [TERRAIN_TYPE.WATER]: '#1E90FF',  // 蓝色（水域）
    [TERRAIN_TYPE.BASE]: '#FFD700'    // 金色（基地）
};

// 预设地图数据（第一关）
const LEVEL_1_MAP = [
    // 行0
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    // 行1
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    // 行2
    [1,1,0,1,1,0,1,1,0,1,1,0,1,1,0,1,1,0,1,1,0,1,1,0,1],
    // 行3
    [1,1,0,1,1,0,1,1,0,1,1,0,1,1,0,1,1,0,1,1,0,1,1,0,1],
    // 行4
    [1,1,0,1,1,0,1,1,0,1,1,0,1,1,0,1,1,0,1,1,0,1,1,0,1],
    // 行5
    [1,1,0,1,1,0,1,1,0,1,1,0,1,1,0,1,1,0,1,1,0,1,1,0,1],
    // 行6
    [1,1,0,1,1,0,1,1,0,1,1,0,1,1,0,1,1,0,1,1,0,1,1,0,1],
    // 行7
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    // 行8
    [0,1,1,0,0,1,1,0,2,2,0,0,0,0,0,2,2,0,1,1,0,0,1,1,0],
    // 行9
    [0,1,1,0,0,1,1,0,2,2,0,0,0,0,0,2,2,0,1,1,0,0,1,1,0],
    // 行10
    [0,1,1,0,0,1,1,0,2,2,0,0,0,0,0,2,2,0,1,1,0,0,1,1,0],
    // 行11
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    // 行12
    [4,4,0,4,4,0,4,4,0,0,0,3,3,3,0,0,0,4,4,0,4,4,0,4,4],
    // 行13
    [4,4,0,4,4,0,4,4,0,0,0,3,3,3,0,0,0,4,4,0,4,4,0,4,4],
    // 行14
    [4,4,0,4,4,0,4,4,0,0,0,3,3,3,0,0,0,4,4,0,4,4,0,4,4],
    // 行15
    [4,4,0,4,4,0,4,4,0,0,0,0,0,0,0,0,0,4,4,0,4,4,0,4,4],
    // 行16
    [0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0],
    // 行17
    [0,0,0,0,0,0,0,0,0,0,0,1,5,1,0,0,0,0,0,0,0,0,0,0,0],
    // 行18（超出可见区域，用于碰撞检测）
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
];

export class GameMap {
    constructor() {
        // 初始化地图数据（使用预设的第一关地图）
        this.mapData = this.createMap();
        // 地图在画布上的偏移（用于居中显示）
        this.offsetX = 0;
        this.offsetY = (600 - (MAP_HEIGHT - 1) * TILE_SIZE) / 2;
    }

    /**
     * 创建地图数据
     * @returns {Array<Array<number>>} 二维数组表示的地图
     */
    createMap() {
        // 使用预设地图
        return JSON.parse(JSON.stringify(LEVEL_1_MAP));
    }

    /**
     * 重置地图（用于新关卡）
     */
    reset() {
        this.mapData = this.createMap();
    }

    /**
     * 获取指定位置的地形类型
     * @param {number} tileX - 格子X坐标
     * @param {number} tileY - 格子Y坐标
     * @returns {number} 地形类型
     */
    getTerrain(tileX, tileY) {
        if (tileX < 0 || tileX >= MAP_WIDTH || tileY < 0 || tileY >= MAP_HEIGHT) {
            return TERRAIN_TYPE.STEEL;  // 边界外视为钢墙（不可穿越）
        }
        return this.mapData[tileY][tileX];
    }

    /**
     * 设置指定位置的地形类型
     * @param {number} tileX - 格子X坐标
     * @param {number} tileY - 格子Y坐标
     * @param {number} terrainType - 地形类型
     */
    setTerrain(tileX, tileY, terrainType) {
        if (tileX >= 0 && tileX < MAP_WIDTH && tileY >= 0 && tileY < MAP_HEIGHT) {
            this.mapData[tileY][tileX] = terrainType;
        }
    }

    /**
     * 检查矩形区域是否与不可穿越地形碰撞
     * @param {Object} rect - 矩形 { x, y, width, height }
     * @returns {boolean} 是否碰撞
     */
    checkCollision(rect) {
        // 计算矩形覆盖的格子范围
        const startTile = pixelToTile(rect.x, rect.y, TILE_SIZE);
        const endTile = pixelToTile(
            rect.x + rect.width - 1,
            rect.y + rect.height - 1,
            TILE_SIZE
        );

        // 检查每个格子
        for (let y = startTile.tileY; y <= endTile.tileY; y++) {
            for (let x = startTile.tileX; x <= endTile.tileX; x++) {
                const terrain = this.getTerrain(x, y);
                // 砖墙、钢墙、水域、基地都是不可穿越的
                if (terrain === TERRAIN_TYPE.BRICK || 
                    terrain === TERRAIN_TYPE.STEEL || 
                    terrain === TERRAIN_TYPE.WATER ||
                    terrain === TERRAIN_TYPE.BASE) {
                    return true;
                }
            }
        }
        return false;
    }

    /**
     * 绘制单个地形格子
     * @param {CanvasRenderingContext2D} ctx - 画布上下文
     * @param {number} tileX - 格子X坐标
     * @param {number} tileY - 格子Y坐标
     * @param {number} terrainType - 地形类型
     */
    drawTerrain(ctx, tileX, tileY, terrainType) {
        const x = tileX * TILE_SIZE + this.offsetX;
        const y = tileY * TILE_SIZE + this.offsetY;

        switch (terrainType) {
            case TERRAIN_TYPE.BRICK:
                // 绘制砖墙
                ctx.fillStyle = TERRAIN_COLORS[TERRAIN_TYPE.BRICK];
                ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
                // 添加砖块纹理
                ctx.strokeStyle = '#8B4513';
                ctx.lineWidth = 1;
                // 横向分割
                ctx.beginPath();
                ctx.moveTo(x, y + TILE_SIZE / 2);
                ctx.lineTo(x + TILE_SIZE, y + TILE_SIZE / 2);
                ctx.stroke();
                // 纵向分割（上半部分）
                ctx.beginPath();
                ctx.moveTo(x + TILE_SIZE / 2, y);
                ctx.lineTo(x + TILE_SIZE / 2, y + TILE_SIZE / 2);
                ctx.stroke();
                // 纵向分割（下半部分）
                ctx.beginPath();
                ctx.moveTo(x + TILE_SIZE / 4, y + TILE_SIZE / 2);
                ctx.lineTo(x + TILE_SIZE / 4, y + TILE_SIZE);
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(x + TILE_SIZE * 3 / 4, y + TILE_SIZE / 2);
                ctx.lineTo(x + TILE_SIZE * 3 / 4, y + TILE_SIZE);
                ctx.stroke();
                break;

            case TERRAIN_TYPE.STEEL:
                // 绘制钢墙
                ctx.fillStyle = TERRAIN_COLORS[TERRAIN_TYPE.STEEL];
                ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
                // 添加金属光泽
                ctx.fillStyle = '#A0A0A0';
                ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE / 2 - 2);
                // 边框
                ctx.strokeStyle = '#606060';
                ctx.lineWidth = 2;
                ctx.strokeRect(x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2);
                break;

            case TERRAIN_TYPE.GRASS:
                // 绘制草地
                ctx.fillStyle = TERRAIN_COLORS[TERRAIN_TYPE.GRASS];
                ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
                // 添加草的纹理
                ctx.strokeStyle = '#32CD32';
                ctx.lineWidth = 1;
                for (let i = 0; i < 5; i++) {
                    const grassX = x + 4 + i * 6;
                    ctx.beginPath();
                    ctx.moveTo(grassX, y + TILE_SIZE);
                    ctx.lineTo(grassX, y + TILE_SIZE - 8);
                    ctx.lineTo(grassX + 2, y + TILE_SIZE - 6);
                    ctx.stroke();
                }
                break;

            case TERRAIN_TYPE.WATER:
                // 绘制水域
                ctx.fillStyle = TERRAIN_COLORS[TERRAIN_TYPE.WATER];
                ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
                // 添加水波纹
                ctx.strokeStyle = '#87CEEB';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(x + 4, y + 8);
                ctx.quadraticCurveTo(x + TILE_SIZE / 2, y + 4, x + TILE_SIZE - 4, y + 8);
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(x + 4, y + 16);
                ctx.quadraticCurveTo(x + TILE_SIZE / 2, y + 12, x + TILE_SIZE - 4, y + 16);
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(x + 4, y + 24);
                ctx.quadraticCurveTo(x + TILE_SIZE / 2, y + 20, x + TILE_SIZE - 4, y + 24);
                ctx.stroke();
                break;

            case TERRAIN_TYPE.BASE:
                // 绘制基地
                ctx.fillStyle = '#8B4513';  // 基地背景色
                ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
                // 绘制老鹰（简化版）
                ctx.fillStyle = TERRAIN_COLORS[TERRAIN_TYPE.BASE];
                // 身体
                ctx.beginPath();
                ctx.arc(x + TILE_SIZE / 2, y + TILE_SIZE / 2 + 4, 10, 0, Math.PI * 2);
                ctx.fill();
                // 头
                ctx.beginPath();
                ctx.arc(x + TILE_SIZE / 2, y + TILE_SIZE / 2 - 4, 6, 0, Math.PI * 2);
                ctx.fill();
                // 眼睛
                ctx.fillStyle = '#000';
                ctx.beginPath();
                ctx.arc(x + TILE_SIZE / 2 - 2, y + TILE_SIZE / 2 - 5, 1, 0, Math.PI * 2);
                ctx.arc(x + TILE_SIZE / 2 + 2, y + TILE_SIZE / 2 - 5, 1, 0, Math.PI * 2);
                ctx.fill();
                break;

            default:
                // 空地不需要绘制
                break;
        }
    }

    /**
     * 绘制整个地图
     * @param {CanvasRenderingContext2D} ctx - 画布上下文
     */
    draw(ctx) {
        // 只绘制可见区域（前18行，因为第19行超出画布）
        for (let y = 0; y < MAP_HEIGHT - 1; y++) {
            for (let x = 0; x < MAP_WIDTH; x++) {
                const terrainType = this.mapData[y][x];
                if (terrainType !== TERRAIN_TYPE.EMPTY) {
                    this.drawTerrain(ctx, x, y, terrainType);
                }
            }
        }
    }

    /**
     * 绘制草地层（在坦克之上，用于遮挡）
     * @param {CanvasRenderingContext2D} ctx - 画布上下文
     */
    drawGrassLayer(ctx) {
        for (let y = 0; y < MAP_HEIGHT - 1; y++) {
            for (let x = 0; x < MAP_WIDTH; x++) {
                const terrainType = this.mapData[y][x];
                if (terrainType === TERRAIN_TYPE.GRASS) {
                    this.drawTerrain(ctx, x, y, terrainType);
                }
            }
        }
    }

    /**
     * 检查是否是基地
     * @param {number} tileX - 格子X坐标
     * @param {number} tileY - 格子Y坐标
     * @returns {boolean} 是否是基地
     */
    isBase(tileX, tileY) {
        return this.getTerrain(tileX, tileY) === TERRAIN_TYPE.BASE;
    }

    /**
     * 检查是否是可破坏的地形（砖墙）
     * @param {number} tileX - 格子X坐标
     * @param {number} tileY - 格子Y坐标
     * @returns {boolean} 是否可破坏
     */
    isDestructible(tileX, tileY) {
        return this.getTerrain(tileX, tileY) === TERRAIN_TYPE.BRICK;
    }

    /**
     * 检查是否是不可破坏的地形（钢墙）
     * @param {number} tileX - 格子X坐标
     * @param {number} tileY - 格子Y坐标
     * @returns {boolean} 是否不可破坏
     */
    isIndestructible(tileX, tileY) {
        return this.getTerrain(tileX, tileY) === TERRAIN_TYPE.STEEL;
    }

    /**
     * 破坏地形（砖墙）
     * @param {number} tileX - 格子X坐标
     * @param {number} tileY - 格子Y坐标
     * @returns {boolean} 是否成功破坏
     */
    destroyTerrain(tileX, tileY) {
        if (this.isDestructible(tileX, tileY)) {
            this.setTerrain(tileX, tileY, TERRAIN_TYPE.EMPTY);
            return true;
        }
        return false;
    }
}
