// 敌方坦克类模块

import { Tank } from './tank.js';
import { 
    DIRECTION, 
    TANK_TYPE, 
    ENEMY_SHOOT_MIN, 
    ENEMY_SHOOT_MAX,
    ENEMY_TURN_INTERVAL,
    TILE_SIZE,
    CANVAS_WIDTH,
    CANVAS_HEIGHT
} from './constants.js';
import { randomInt, randomFloat, rectCollision } from './utils.js';

export class EnemyTank extends Tank {
    constructor(x, y, type = TANK_TYPE.NORMAL) {
        super(x, y, DIRECTION.DOWN, type);
        
        // AI相关属性
        this.lastTurnTime = 0;
        this.turnInterval = ENEMY_TURN_INTERVAL;
        
        // 射击相关
        this.nextShootTime = 0;
        this.updateShootInterval();
        
        // AI状态
        this.isStuck = false;
        this.stuckTime = 0;
    }

    /**
     * 更新射击间隔
     */
    updateShootInterval() {
        // 随机设置下一次射击时间（1-3秒后）
        this.nextShootTime = randomFloat(ENEMY_SHOOT_MIN, ENEMY_SHOOT_MAX);
    }

    /**
     * 随机选择一个方向（不包括当前方向）
     * @returns {number} 新方向
     */
    getRandomDirection() {
        const directions = [DIRECTION.UP, DIRECTION.RIGHT, DIRECTION.DOWN, DIRECTION.LEFT];
        // 移除当前方向
        const filteredDirections = directions.filter(dir => dir !== this.direction);
        // 随机选择一个
        return filteredDirections[randomInt(0, filteredDirections.length - 1)];
    }

    /**
     * AI更新逻辑
     * @param {number} currentTime - 当前时间
     * @param {GameMap} gameMap - 游戏地图对象
     * @param {Array<Tank>} allTanks - 所有坦克数组
     * @param {PlayerTank} playerTank - 玩家坦克（用于追踪）
     */
    update(currentTime, gameMap, allTanks, playerTank) {
        if (!this.isAlive) return;

        // 检查是否卡住（连续尝试移动失败）
        this.checkStuck(currentTime);

        // 决策：是否转向
        if (this.shouldTurn(currentTime)) {
            this.makeTurnDecision(playerTank, gameMap);
            this.lastTurnTime = currentTime;
        }

        // 尝试移动
        this.tryMove(gameMap, allTanks);

        // 决策：是否射击
        if (this.shouldShoot(currentTime)) {
            // 射击逻辑将在外部处理，这里只标记
            return true;
        }

        return false;
    }

    /**
     * 检查是否卡住
     * @param {number} currentTime - 当前时间
     */
    checkStuck(currentTime) {
        // 如果上一帧在移动但当前帧没有移动，可能是卡住了
        if (this.isMoving && !this.lastMoveSuccess) {
            this.stuckTime = currentTime;
        }
    }

    /**
     * 决策是否需要转向
     * @param {number} currentTime - 当前时间
     * @returns {boolean} 是否需要转向
     */
    shouldTurn(currentTime) {
        // 1. 定期转向
        if (currentTime - this.lastTurnTime > this.turnInterval) {
            return true;
        }

        // 2. 卡住时转向
        if (currentTime - this.stuckTime > 500) {
            this.stuckTime = currentTime;
            return true;
        }

        // 3. 随机转向（小概率）
        if (Math.random() < 0.01) {
            return true;
        }

        return false;
    }

    /**
     * 做出转向决策
     * @param {PlayerTank} playerTank - 玩家坦克
     * @param {GameMap} gameMap - 游戏地图
     */
    makeTurnDecision(playerTank, gameMap) {
        // 简单AI：有70%概率随机转向，30%概率朝向玩家
        if (Math.random() < 0.7 || !playerTank || !playerTank.isAlive) {
            // 随机转向
            this.direction = this.getRandomDirection();
        } else {
            // 朝向玩家
            this.turnTowardsPlayer(playerTank);
        }
    }

    /**
     * 转向朝向玩家
     * @param {PlayerTank} playerTank - 玩家坦克
     */
    turnTowardsPlayer(playerTank) {
        // 计算与玩家的位置差
        const dx = playerTank.x - this.x;
        const dy = playerTank.y - this.y;

        // 选择主要方向（水平或垂直）
        if (Math.abs(dx) > Math.abs(dy)) {
            // 水平方向更接近
            this.direction = dx > 0 ? DIRECTION.RIGHT : DIRECTION.LEFT;
        } else {
            // 垂直方向更接近
            this.direction = dy > 0 ? DIRECTION.DOWN : DIRECTION.UP;
        }
    }

    /**
     * 尝试移动
     * @param {GameMap} gameMap - 游戏地图
     * @param {Array<Tank>} allTanks - 所有坦克
     */
    tryMove(gameMap, allTanks) {
        // 保存移动前的位置，用于检查是否成功移动
        const oldX = this.x;
        const oldY = this.y;

        // 尝试在当前方向移动
        this.moveInDirection(this.direction, gameMap, allTanks);

        // 检查是否成功移动
        this.lastMoveSuccess = (this.x !== oldX || this.y !== oldY);

        if (!this.lastMoveSuccess) {
            // 移动失败，立即尝试转向
            this.direction = this.getRandomDirection();
        }
    }

    /**
     * 决策是否需要射击
     * @param {number} currentTime - 当前时间
     * @returns {boolean} 是否需要射击
     */
    shouldShoot(currentTime) {
        // 检查射击间隔
        if (currentTime - this.lastShootTime > this.nextShootTime) {
            this.lastShootTime = currentTime;
            this.updateShootInterval();
            return true;
        }
        return false;
    }

    /**
     * 绘制敌方坦克
     * @param {CanvasRenderingContext2D} ctx - 画布上下文
     */
    draw(ctx) {
        super.draw(ctx);
        
        // 可以在这里添加敌方坦克特殊的绘制效果
    }
}

// 敌方坦克工厂函数
export function createEnemyTank(x, y, type = TANK_TYPE.NORMAL) {
    return new EnemyTank(x, y, type);
}

// 生成随机类型的敌方坦克
export function createRandomEnemyTank(x, y) {
    // 权重：普通60%，快速25%，重型15%
    const rand = Math.random();
    let type;
    
    if (rand < 0.6) {
        type = TANK_TYPE.NORMAL;
    } else if (rand < 0.85) {
        type = TANK_TYPE.FAST;
    } else {
        type = TANK_TYPE.HEAVY;
    }
    
    return new EnemyTank(x, y, type);
}

// 敌方坦克生成点（地图顶部的三个位置）
export const ENEMY_SPAWN_POINTS = [
    { x: TILE_SIZE * 0, y: 0 },      // 左上角
    { x: TILE_SIZE * 12, y: 0 },     // 顶部中间
    { x: TILE_SIZE * 24, y: 0 }      // 右上角
];

// 获取可用的生成点
export function getAvailableSpawnPoint(gameMap, existingTanks) {
    // 检查每个生成点是否可用
    for (const point of ENEMY_SPAWN_POINTS) {
        // 创建临时矩形用于碰撞检测
        const rect = {
            x: point.x,
            y: point.y,
            width: 32,
            height: 32
        };

        // 检查与地图的碰撞
        if (gameMap.checkCollision(rect)) {
            continue;
        }

        // 检查与现有坦克的碰撞
        let collision = false;
        for (const tank of existingTanks) {
            if (tank && tank.isAlive && rectCollision(rect, tank.rect)) {
                collision = true;
                break;
            }
        }

        if (!collision) {
            return point;
        }
    }

    // 如果没有可用的生成点，返回null
    return null;
}
