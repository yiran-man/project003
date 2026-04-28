// 坦克类模块

import { 
    DIRECTION, 
    TANK_TYPE, 
    TANK_COLORS, 
    TANK_SPEEDS, 
    TANK_HEALTH,
    DIRECTION_VELOCITY,
    TILE_SIZE,
    PLAYER_SHOOT_COOLDOWN,
    CANVAS_WIDTH,
    CANVAS_HEIGHT
} from './constants.js';

// 坦克尺寸
const TANK_SIZE = 32;

export class Tank {
    constructor(x, y, direction = DIRECTION.UP, type = TANK_TYPE.NORMAL) {
        this.x = x;
        this.y = y;
        this.direction = direction;
        this.type = type;
        
        // 坦克属性
        this.speed = TANK_SPEEDS[type];
        this.health = TANK_HEALTH[type];
        this.maxHealth = TANK_HEALTH[type];
        this.color = TANK_COLORS[type];
        
        // 状态标志
        this.isAlive = true;
        this.isMoving = false;
        
        // 射击相关
        this.lastShootTime = 0;
        this.shootCooldown = PLAYER_SHOOT_COOLDOWN;
        
        // 碰撞检测用的边界矩形
        this.rect = {
            x: this.x,
            y: this.y,
            width: TANK_SIZE,
            height: TANK_SIZE
        };
    }

    /**
     * 设置方向
     * @param {number} direction - 方向值
     */
    setDirection(direction) {
        this.direction = direction;
    }

    /**
     * 移动坦克
     * @param {number} deltaX - X方向移动量
     * @param {number} deltaY - Y方向移动量
     * @param {GameMap} gameMap - 游戏地图对象（用于碰撞检测）
     * @param {Array<Tank>} otherTanks - 其他坦克数组（用于坦克间碰撞检测）
     * @returns {boolean} 是否成功移动
     */
    move(deltaX, deltaY, gameMap, otherTanks = []) {
        if (!this.isAlive) return false;

        // 计算新位置
        const newX = this.x + deltaX;
        const newY = this.y + deltaY;

        // 检查边界
        if (newX < 0 || newX + TANK_SIZE > CANVAS_WIDTH ||
            newY < 0 || newY + TANK_SIZE > CANVAS_HEIGHT) {
            return false;
        }

        // 创建新的矩形用于碰撞检测
        const newRect = {
            x: newX,
            y: newY,
            width: TANK_SIZE,
            height: TANK_SIZE
        };

        // 检查与地图的碰撞
        if (gameMap.checkCollision(newRect)) {
            return false;
        }

        // 检查与其他坦克的碰撞
        for (const tank of otherTanks) {
            if (tank !== this && tank.isAlive && this.rectCollision(newRect, tank.rect)) {
                return false;
            }
        }

        // 移动成功
        this.x = newX;
        this.y = newY;
        this.isMoving = true;
        
        // 更新碰撞矩形
        this.rect.x = this.x;
        this.rect.y = this.y;

        return true;
    }

    /**
     * 矩形碰撞检测（内部方法）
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
     * 转向并尝试移动（根据当前方向）
     * @param {number} direction - 目标方向
     * @param {GameMap} gameMap - 游戏地图对象
     * @param {Array<Tank>} otherTanks - 其他坦克数组
     */
    moveInDirection(direction, gameMap, otherTanks = []) {
        if (!this.isAlive) return;

        // 设置方向
        this.setDirection(direction);

        // 获取方向对应的速度向量
        const velocity = DIRECTION_VELOCITY[direction];
        const deltaX = velocity.x * this.speed;
        const deltaY = velocity.y * this.speed;

        // 尝试移动
        this.move(deltaX, deltaY, gameMap, otherTanks);
    }

    /**
     * 停止移动
     */
    stopMoving() {
        this.isMoving = false;
    }

    /**
     * 射击
     * @param {number} currentTime - 当前时间
     * @returns {Bullet|null} 子弹对象（如果成功射击），否则返回null
     */
    shoot(currentTime) {
        if (!this.isAlive) return null;

        // 检查射击冷却
        if (currentTime - this.lastShootTime < this.shootCooldown) {
            return null;
        }

        // 更新射击时间
        this.lastShootTime = currentTime;

        // 计算子弹初始位置（坦克中心，根据方向偏移）
        const centerX = this.x + TANK_SIZE / 2;
        const centerY = this.y + TANK_SIZE / 2;

        let bulletX = centerX;
        let bulletY = centerY;

        // 根据方向计算子弹位置
        switch (this.direction) {
            case DIRECTION.UP:
                bulletY = this.y;
                break;
            case DIRECTION.DOWN:
                bulletY = this.y + TANK_SIZE;
                break;
            case DIRECTION.LEFT:
                bulletX = this.x;
                break;
            case DIRECTION.RIGHT:
                bulletX = this.x + TANK_SIZE;
                break;
        }

        // 创建子弹并返回（需要在外部传入Bullet类）
        return {
            x: bulletX,
            y: bulletY,
            direction: this.direction,
            owner: this.type === TANK_TYPE.PLAYER ? 'player' : 'enemy'
        };
    }

    /**
     * 受到伤害
     * @param {number} damage - 伤害值
     * @returns {boolean} 是否死亡
     */
    takeDamage(damage) {
        this.health -= damage;
        
        if (this.health <= 0) {
            this.isAlive = false;
            return true;
        }
        return false;
    }

    /**
     * 绘制坦克
     * @param {CanvasRenderingContext2D} ctx - 画布上下文
     */
    draw(ctx) {
        if (!this.isAlive) return;

        // 保存当前状态
        ctx.save();

        // 移动到坦克中心进行旋转
        const centerX = this.x + TANK_SIZE / 2;
        const centerY = this.y + TANK_SIZE / 2;
        ctx.translate(centerX, centerY);

        // 根据方向旋转
        switch (this.direction) {
            case DIRECTION.RIGHT:
                ctx.rotate(Math.PI / 2);
                break;
            case DIRECTION.DOWN:
                ctx.rotate(Math.PI);
                break;
            case DIRECTION.LEFT:
                ctx.rotate(-Math.PI / 2);
                break;
        }

        // 绘制坦克主体（从中心偏移）
        this.drawTankBody(ctx);

        // 恢复状态
        ctx.restore();
    }

    /**
     * 绘制坦克主体
     * @param {CanvasRenderingContext2D} ctx - 画布上下文
     */
    drawTankBody(ctx) {
        const halfSize = TANK_SIZE / 2;

        // 坦克主体（履带部分）
        ctx.fillStyle = this.color;
        ctx.fillRect(-halfSize + 2, -halfSize, 6, TANK_SIZE);  // 左履带
        ctx.fillRect(halfSize - 8, -halfSize, 6, TANK_SIZE);   // 右履带

        // 坦克车身
        ctx.fillRect(-halfSize + 10, -halfSize + 4, 12, TANK_SIZE - 8);

        // 炮塔
        ctx.fillStyle = this.darkenColor(this.color, 20);
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();

        // 炮管
        ctx.fillStyle = this.darkenColor(this.color, 40);
        ctx.fillRect(-2, -halfSize - 4, 4, 16);

        // 根据坦克类型添加特殊标识
        if (this.type === TANK_TYPE.HEAVY) {
            // 重型坦克添加额外的装甲标识
            ctx.fillStyle = '#FFD700';
            ctx.beginPath();
            ctx.arc(0, 0, 4, 0, Math.PI * 2);
            ctx.fill();
        } else if (this.type === TANK_TYPE.FAST) {
            // 快速坦克添加速度标识
            ctx.fillStyle = '#00FFFF';
            ctx.fillRect(-4, -2, 8, 4);
        }
    }

    /**
     * 使颜色变暗（用于绘制坦克的不同部分）
     * @param {string} color - 原始颜色（十六进制）
     * @param {number} amount - 变暗程度
     * @returns {string} 变暗后的颜色
     */
    darkenColor(color, amount) {
        // 解析十六进制颜色
        const hex = color.replace('#', '');
        const r = Math.max(0, parseInt(hex.substr(0, 2), 16) - amount);
        const g = Math.max(0, parseInt(hex.substr(2, 2), 16) - amount);
        const b = Math.max(0, parseInt(hex.substr(4, 2), 16) - amount);
        
        return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    }

    /**
     * 重置坦克状态
     * @param {number} x - 新X坐标
     * @param {number} y - 新Y坐标
     * @param {number} direction - 新方向
     */
    reset(x, y, direction = DIRECTION.UP) {
        this.x = x;
        this.y = y;
        this.direction = direction;
        this.health = this.maxHealth;
        this.isAlive = true;
        this.isMoving = false;
        this.lastShootTime = 0;
        
        // 更新碰撞矩形
        this.rect.x = this.x;
        this.rect.y = this.y;
    }
}

export class PlayerTank extends Tank {
    constructor(x, y) {
        super(x, y, DIRECTION.UP, TANK_TYPE.PLAYER);
        
        // 玩家额外属性
        this.lives = 3;  // 初始生命数
    }

    /**
     * 玩家死亡处理
     */
    die() {
        this.lives--;
        this.isAlive = false;
        
        return this.lives > 0;
    }

    /**
     * 复活玩家
     * @param {number} x - 复活X坐标
     * @param {number} y - 复活Y坐标
     */
    respawn(x, y) {
        if (this.lives > 0) {
            this.reset(x, y, DIRECTION.UP);
        }
    }

    /**
     * 绘制玩家坦克（添加生命指示器）
     * @param {CanvasRenderingContext2D} ctx - 画布上下文
     */
    draw(ctx) {
        super.draw(ctx);
        
        // 如果需要，可以在这里添加玩家特殊的绘制效果
    }
}
