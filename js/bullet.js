// 子弹类模块

import { 
    DIRECTION, 
    BULLET_SPEED, 
    BULLET_DAMAGE,
    DIRECTION_VELOCITY,
    TILE_SIZE,
    TERRAIN_TYPE,
    TANK_TYPE
} from './constants.js';
import { pixelToTile } from './utils.js';

// 子弹尺寸
const BULLET_SIZE = 4;

// 子弹颜色
const BULLET_COLORS = {
    player: '#FFFF00',  // 玩家子弹：黄色
    enemy: '#FF00FF'    // 敌人子弹：紫色
};

export class Bullet {
    constructor(x, y, direction, owner = 'player') {
        // 位置（中心点）
        this.x = x;
        this.y = y;
        
        // 方向
        this.direction = direction;
        
        // 所属方（'player' 或 'enemy'）
        this.owner = owner;
        
        // 属性
        this.speed = BULLET_SPEED;
        this.damage = BULLET_DAMAGE;
        
        // 状态
        this.isActive = true;
        
        // 颜色
        this.color = BULLET_COLORS[owner];
        
        // 碰撞检测用的矩形
        this.rect = {
            x: this.x - BULLET_SIZE / 2,
            y: this.y - BULLET_SIZE / 2,
            width: BULLET_SIZE,
            height: BULLET_SIZE
        };
    }

    /**
     * 更新子弹位置
     */
    update() {
        if (!this.isActive) return;

        // 获取方向对应的速度向量
        const velocity = DIRECTION_VELOCITY[this.direction];
        
        // 更新位置
        this.x += velocity.x * this.speed;
        this.y += velocity.y * this.speed;
        
        // 更新碰撞矩形
        this.rect.x = this.x - BULLET_SIZE / 2;
        this.rect.y = this.y - BULLET_SIZE / 2;
    }

    /**
     * 检查子弹是否出界
     * @param {number} canvasWidth - 画布宽度
     * @param {number} canvasHeight - 画布高度
     * @returns {boolean} 是否出界
     */
    isOutOfBounds(canvasWidth, canvasHeight) {
        return this.x < 0 || this.x > canvasWidth ||
               this.y < 0 || this.y > canvasHeight;
    }

    /**
     * 矩形碰撞检测
     * @param {Object} rect1 - 第一个矩形
     * @param {Object} rect2 - 第二个矩形
     * @returns {boolean} 是否碰撞
     */
    rectCollision(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }

    /**
     * 检测与坦克的碰撞
     * @param {Tank} tank - 坦克对象
     * @returns {boolean} 是否碰撞
     */
    checkTankCollision(tank) {
        if (!tank.isAlive || !this.isActive) return false;
        
        // 检查所属方：玩家子弹只能打敌人，敌人子弹只能打玩家
        if (this.owner === 'player' && tank.type === TANK_TYPE.PLAYER) {
            return false;
        }
        if (this.owner === 'enemy' && tank.type !== TANK_TYPE.PLAYER) {
            return false;
        }
        
        return this.rectCollision(this.rect, tank.rect);
    }

    /**
     * 检测与另一颗子弹的碰撞
     * @param {Bullet} otherBullet - 另一颗子弹
     * @returns {boolean} 是否碰撞
     */
    checkBulletCollision(otherBullet) {
        if (!otherBullet.isActive || !this.isActive) return false;
        
        // 只有不同方的子弹才能碰撞
        if (this.owner === otherBullet.owner) return false;
        
        return this.rectCollision(this.rect, otherBullet.rect);
    }

    /**
     * 检测与地图地形的碰撞
     * @param {GameMap} gameMap - 游戏地图对象
     * @returns {Object} 碰撞结果 { collided: boolean, terrainType: number, tileX: number, tileY: number }
     */
    checkTerrainCollision(gameMap) {
        // 计算子弹当前位置对应的格子
        const { tileX, tileY } = pixelToTile(this.x, this.y, TILE_SIZE);
        
        // 获取地形类型
        const terrainType = gameMap.getTerrain(tileX, tileY);
        
        // 检查是否与不可穿越的地形碰撞
        if (terrainType === TERRAIN_TYPE.BRICK || 
            terrainType === TERRAIN_TYPE.STEEL || 
            terrainType === TERRAIN_TYPE.WATER ||
            terrainType === TERRAIN_TYPE.BASE) {
            return {
                collided: true,
                terrainType: terrainType,
                tileX: tileX,
                tileY: tileY
            };
        }
        
        return {
            collided: false,
            terrainType: TERRAIN_TYPE.EMPTY,
            tileX: tileX,
            tileY: tileY
        };
    }

    /**
     * 处理碰撞结果
     * @param {Object} collisionResult - 碰撞结果对象
     * @param {GameMap} gameMap - 游戏地图对象
     * @returns {Object} 处理结果 { destroyBullet: boolean, destroyTerrain: boolean, hitBase: boolean }
     */
    handleTerrainCollision(collisionResult, gameMap) {
        const { collided, terrainType, tileX, tileY } = collisionResult;
        
        if (!collided) {
            return {
                destroyBullet: false,
                destroyTerrain: false,
                hitBase: false
            };
        }
        
        let destroyBullet = false;
        let destroyTerrain = false;
        let hitBase = false;
        
        switch (terrainType) {
            case TERRAIN_TYPE.BRICK:
                // 打砖墙：墙毁，子弹消失
                destroyBullet = true;
                destroyTerrain = true;
                break;
                
            case TERRAIN_TYPE.STEEL:
                // 打钢墙：子弹消失，墙不毁
                destroyBullet = true;
                break;
                
            case TERRAIN_TYPE.WATER:
                // 打水域：子弹消失
                destroyBullet = true;
                break;
                
            case TERRAIN_TYPE.BASE:
                // 打基地：游戏结束
                destroyBullet = true;
                hitBase = true;
                break;
        }
        
        return {
            destroyBullet,
            destroyTerrain,
            hitBase
        };
    }

    /**
     * 销毁子弹
     */
    destroy() {
        this.isActive = false;
    }

    /**
     * 绘制子弹
     * @param {CanvasRenderingContext2D} ctx - 画布上下文
     */
    draw(ctx) {
        if (!this.isActive) return;

        // 保存状态
        ctx.save();

        // 绘制子弹（一个小矩形）
        ctx.fillStyle = this.color;
        
        // 根据方向调整子弹形状
        if (this.direction === DIRECTION.UP || this.direction === DIRECTION.DOWN) {
            // 垂直方向：细长矩形
            ctx.fillRect(this.x - 2, this.y - 4, 4, 8);
        } else {
            // 水平方向：宽短矩形
            ctx.fillRect(this.x - 4, this.y - 2, 8, 4);
        }

        // 添加发光效果
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 5;
        ctx.fill();

        // 恢复状态
        ctx.restore();
    }
}

// 子弹管理器类
export class BulletManager {
    constructor() {
        this.bullets = [];
    }

    /**
     * 创建新子弹
     * @param {number} x - X坐标
     * @param {number} y - Y坐标
     * @param {number} direction - 方向
     * @param {string} owner - 所属方
     * @returns {Bullet} 新创建的子弹
     */
    createBullet(x, y, direction, owner) {
        const bullet = new Bullet(x, y, direction, owner);
        this.bullets.push(bullet);
        return bullet;
    }

    /**
     * 更新所有子弹
     * @param {number} canvasWidth - 画布宽度
     * @param {number} canvasHeight - 画布高度
     */
    update(canvasWidth, canvasHeight) {
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bullet = this.bullets[i];
            
            // 更新子弹位置
            bullet.update();
            
            // 检查是否出界
            if (bullet.isOutOfBounds(canvasWidth, canvasHeight)) {
                bullet.destroy();
            }
            
            // 移除不活跃的子弹
            if (!bullet.isActive) {
                this.bullets.splice(i, 1);
            }
        }
    }

    /**
     * 绘制所有子弹
     * @param {CanvasRenderingContext2D} ctx - 画布上下文
     */
    draw(ctx) {
        for (const bullet of this.bullets) {
            bullet.draw(ctx);
        }
    }

    /**
     * 清空所有子弹
     */
    clear() {
        this.bullets = [];
    }

    /**
     * 获取活跃子弹数量
     * @returns {number} 活跃子弹数量
     */
    getActiveCount() {
        return this.bullets.length;
    }
}
