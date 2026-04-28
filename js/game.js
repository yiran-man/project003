// 游戏核心控制模块

import { 
    CANVAS_WIDTH, 
    CANVAS_HEIGHT, 
    GAME_STATE, 
    INITIAL_LIVES, 
    INITIAL_LEVEL,
    ENEMIES_PER_LEVEL,
    MAX_ACTIVE_ENEMIES,
    SCORES,
    TANK_TYPE,
    TERRAIN_TYPE,
    TILE_SIZE,
    DIRECTION
} from './constants.js';
import { GameMap } from './map.js';
import { PlayerTank } from './tank.js';
import { EnemyTank, createRandomEnemyTank, getAvailableSpawnPoint } from './enemyTank.js';
import { BulletManager } from './bullet.js';
import { InputManager, inputManager, KEY_CODES } from './input.js';

export class Game {
    constructor(canvas) {
        // 画布和上下文
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        
        // 游戏状态
        this.state = GAME_STATE.MENU;
        this.previousState = null;
        
        // 游戏数据
        this.score = 0;
        this.lives = INITIAL_LIVES;
        this.level = INITIAL_LEVEL;
        this.enemiesKilled = 0;
        this.enemiesLeft = ENEMIES_PER_LEVEL;
        
        // 游戏对象
        this.gameMap = null;
        this.playerTank = null;
        this.enemyTanks = [];
        this.bulletManager = null;
        
        // 输入管理器
        this.inputManager = inputManager;
        
        // 游戏循环相关
        this.lastTime = 0;
        this.animationId = null;
        
        // 暂停相关
        this.pauseKeyPressed = false;
        
        // 敌人生成相关
        this.lastEnemySpawnTime = 0;
        this.enemySpawnInterval = 3000;  // 3秒生成一个敌人
        
        // 首先获取UI元素并绑定事件（确保即使后续初始化失败，按钮也能工作）
        this.initUIElements();
        this.setupUIEvents();
        
        // 然后进行其他初始化
        this.init();
    }

    /**
     * 初始化UI元素
     */
    initUIElements() {
        this.uiElements = {
            score: document.getElementById('score'),
            lives: document.getElementById('lives'),
            level: document.getElementById('level'),
            enemiesLeft: document.getElementById('enemies-left'),
            overlay: document.getElementById('game-overlay'),
            overlayTitle: document.getElementById('overlay-title'),
            overlayMessage: document.getElementById('overlay-message'),
            overlayButton: document.getElementById('overlay-button')
        };
    }

    /**
     * 初始化游戏
     */
    init() {
        try {
            // 创建游戏对象
            this.gameMap = new GameMap();
            this.bulletManager = new BulletManager();
            
            // 设置输入事件监听
            this.setupInputEvents();
            
            // 显示开始菜单
            this.showMenu();
        } catch (error) {
            console.error('游戏初始化错误:', error);
            // 即使初始化失败，也显示一个错误消息
            this.showOverlay(
                '初始化错误',
                '请检查控制台获取详细信息',
                '重试'
            );
        }
    }

    /**
     * 设置UI事件监听
     */
    setupUIEvents() {
        if (this.uiElements.overlayButton) {
            // 按钮点击事件
            this.uiElements.overlayButton.addEventListener('click', () => {
                this.handleOverlayButtonClick();
            });
        }
    }

    /**
     * 设置输入事件监听
     */
    setupInputEvents() {
        // 暂停键事件
        this.inputManager.onKeyDown(KEY_CODES.P, () => {
            if (!this.pauseKeyPressed) {
                this.pauseKeyPressed = true;
                this.togglePause();
            }
        });
        
        this.inputManager.onKeyUp(KEY_CODES.P, () => {
            this.pauseKeyPressed = false;
        });
        
        // 回车键事件（用于菜单）
        this.inputManager.onKeyDown(KEY_CODES.ENTER, () => {
            this.handleOverlayButtonClick();
        });
    }

    /**
     * 处理覆盖层按钮点击
     */
    handleOverlayButtonClick() {
        try {
            switch (this.state) {
                case GAME_STATE.MENU:
                    this.startGame();
                    break;
                case GAME_STATE.PAUSED:
                    this.resumeGame();
                    break;
                case GAME_STATE.GAME_OVER:
                    this.restartGame();
                    break;
                case GAME_STATE.LEVEL_COMPLETE:
                    this.nextLevel();
                    break;
            }
        } catch (error) {
            console.error('按钮点击处理错误:', error);
            this.showOverlay(
                '错误',
                '操作失败，请重试',
                '确定'
            );
        }
    }

    /**
     * 显示开始菜单
     */
    showMenu() {
        this.state = GAME_STATE.MENU;
        this.showOverlay(
            '坦克大战',
            '用WASD移动，空格射击，P暂停',
            '开始游戏'
        );
    }

    /**
     * 开始游戏
     */
    startGame() {
        try {
            // 确保游戏地图和子弹管理器已初始化
            if (!this.gameMap) {
                this.gameMap = new GameMap();
            }
            if (!this.bulletManager) {
                this.bulletManager = new BulletManager();
            }
            
            // 重置游戏数据
            this.resetGameData();
            
            // 初始化游戏对象
            this.initGameObjects();
            
            // 隐藏覆盖层
            this.hideOverlay();
            
            // 更新状态
            this.state = GAME_STATE.PLAYING;
            
            // 启动游戏循环
            this.startGameLoop();
        } catch (error) {
            console.error('游戏启动错误:', error);
            this.showOverlay(
                '启动失败',
                '游戏启动时发生错误，请检查控制台',
                '重试'
            );
        }
    }

    /**
     * 重置游戏数据
     */
    resetGameData() {
        this.score = 0;
        this.lives = INITIAL_LIVES;
        this.level = INITIAL_LEVEL;
        this.enemiesKilled = 0;
        this.enemiesLeft = ENEMIES_PER_LEVEL;
    }

    /**
     * 初始化游戏对象
     */
    initGameObjects() {
        try {
            // 重置地图
            if (this.gameMap) {
                this.gameMap.reset();
            }
            
            // 清空敌人坦克
            this.enemyTanks = [];
            
            // 清空子弹
            if (this.bulletManager) {
                this.bulletManager.clear();
            }
            
            // 创建玩家坦克（底部中间位置）
            const playerX = TILE_SIZE * 12;
            const playerY = TILE_SIZE * 17;
            this.playerTank = new PlayerTank(playerX, playerY);
            this.playerTank.lives = this.lives;
            
            // 生成初始敌人
            this.spawnInitialEnemies();
            
            // 更新UI
            this.updateUI();
        } catch (error) {
            console.error('游戏对象初始化错误:', error);
            throw error;  // 重新抛出，让上层处理
        }
    }

    /**
     * 生成初始敌人
     */
    spawnInitialEnemies() {
        // 生成最多3个初始敌人
        for (let i = 0; i < Math.min(3, this.enemiesLeft); i++) {
            this.spawnEnemy();
        }
    }

    /**
     * 生成敌人
     */
    spawnEnemy() {
        // 检查是否还需要生成敌人
        if (this.enemiesLeft <= 0) return;
        
        // 检查当前活跃敌人数量
        const activeEnemies = this.enemyTanks.filter(tank => tank.isAlive).length;
        if (activeEnemies >= MAX_ACTIVE_ENEMIES) return;
        
        // 获取可用的生成点
        const allTanks = [this.playerTank, ...this.enemyTanks];
        const spawnPoint = getAvailableSpawnPoint(this.gameMap, allTanks);
        
        if (spawnPoint) {
            // 创建随机类型的敌人
            const enemy = createRandomEnemyTank(spawnPoint.x, spawnPoint.y);
            this.enemyTanks.push(enemy);
            this.enemiesLeft--;
            this.updateUI();
        }
    }

    /**
     * 开始游戏循环
     */
    startGameLoop() {
        this.lastTime = performance.now();
        this.animationId = requestAnimationFrame(this.gameLoop.bind(this));
    }

    /**
     * 游戏主循环
     * @param {number} currentTime - 当前时间
     */
    gameLoop(currentTime) {
        // 计算时间差
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        // 根据状态处理
        if (this.state === GAME_STATE.PLAYING) {
            // 更新游戏
            this.update(currentTime);
            
            // 渲染游戏
            this.render();
        }
        
        // 继续循环
        this.animationId = requestAnimationFrame(this.gameLoop.bind(this));
    }

    /**
     * 更新游戏状态
     * @param {number} currentTime - 当前时间
     */
    update(currentTime) {
        // 处理玩家输入
        this.handlePlayerInput(currentTime);
        
        // 更新玩家坦克
        this.updatePlayerTank();
        
        // 更新敌人坦克
        this.updateEnemyTanks(currentTime);
        
        // 生成敌人
        this.maybeSpawnEnemy(currentTime);
        
        // 更新子弹
        this.updateBullets();
        
        // 检测碰撞
        this.checkCollisions();
        
        // 检查游戏状态
        this.checkGameState();
    }

    /**
     * 处理玩家输入
     * @param {number} currentTime - 当前时间
     */
    handlePlayerInput(currentTime) {
        if (!this.playerTank || !this.playerTank.isAlive) return;
        
        // 获取方向输入
        const direction = this.inputManager.getPressedDirection();
        
        if (direction !== null) {
            // 有方向键按下，尝试移动
            const allTanks = [this.playerTank, ...this.enemyTanks];
            this.playerTank.moveInDirection(direction, this.gameMap, allTanks);
        } else {
            // 没有方向键按下，停止移动
            this.playerTank.stopMoving();
        }
        
        // 处理射击
        if (this.inputManager.isShootPressed()) {
            const bulletData = this.playerTank.shoot(currentTime);
            if (bulletData) {
                this.bulletManager.createBullet(
                    bulletData.x,
                    bulletData.y,
                    bulletData.direction,
                    'player'
                );
            }
        }
    }

    /**
     * 更新玩家坦克
     */
    updatePlayerTank() {
        // 玩家坦克死亡处理
        if (this.playerTank && !this.playerTank.isAlive) {
            if (this.playerTank.lives > 0) {
                // 还有生命，复活
                this.respawnPlayer();
            } else {
                // 没有生命，游戏结束
                this.gameOver();
            }
        }
    }

    /**
     * 复活玩家
     */
    respawnPlayer() {
        const playerX = TILE_SIZE * 12;
        const playerY = TILE_SIZE * 17;
        this.playerTank.respawn(playerX, playerY);
        this.lives = this.playerTank.lives;
        this.updateUI();
    }

    /**
     * 更新敌人坦克
     * @param {number} currentTime - 当前时间
     */
    updateEnemyTanks(currentTime) {
        const allTanks = [this.playerTank, ...this.enemyTanks];
        
        for (const enemy of this.enemyTanks) {
            if (!enemy.isAlive) continue;
            
            // 更新敌人AI
            const shouldShoot = enemy.update(currentTime, this.gameMap, allTanks, this.playerTank);
            
            // 处理射击
            if (shouldShoot) {
                const bulletData = enemy.shoot(currentTime);
                if (bulletData) {
                    this.bulletManager.createBullet(
                        bulletData.x,
                        bulletData.y,
                        bulletData.direction,
                        'enemy'
                    );
                }
            }
        }
        
        // 移除死亡的敌人
        this.enemyTanks = this.enemyTanks.filter(tank => tank.isAlive);
    }

    /**
     * 可能生成敌人
     * @param {number} currentTime - 当前时间
     */
    maybeSpawnEnemy(currentTime) {
        if (currentTime - this.lastEnemySpawnTime > this.enemySpawnInterval) {
            this.spawnEnemy();
            this.lastEnemySpawnTime = currentTime;
        }
    }

    /**
     * 更新子弹
     */
    updateBullets() {
        this.bulletManager.update(CANVAS_WIDTH, CANVAS_HEIGHT);
    }

    /**
     * 检测碰撞
     */
    checkCollisions() {
        const bullets = this.bulletManager.bullets;
        
        for (let i = bullets.length - 1; i >= 0; i--) {
            const bullet = bullets[i];
            if (!bullet.isActive) continue;
            
            // 1. 检测与坦克的碰撞
            this.checkBulletTankCollision(bullet);
            
            // 2. 检测与地形的碰撞
            this.checkBulletTerrainCollision(bullet);
            
            // 3. 检测与其他子弹的碰撞
            this.checkBulletBulletCollision(bullet, bullets, i);
        }
    }

    /**
     * 检测子弹与坦克的碰撞
     * @param {Bullet} bullet - 子弹对象
     */
    checkBulletTankCollision(bullet) {
        const allTanks = [this.playerTank, ...this.enemyTanks];
        
        for (const tank of allTanks) {
            if (!tank || !tank.isAlive) continue;
            
            if (bullet.checkTankCollision(tank)) {
                // 子弹命中坦克
                const isDead = tank.takeDamage(bullet.damage);
                bullet.destroy();
                
                if (isDead) {
                    // 坦克被击毁
                    if (tank.type !== TANK_TYPE.PLAYER) {
                        // 敌人被击毁，加分
                        this.score += SCORES[tank.type];
                        this.enemiesKilled++;
                        this.updateUI();
                    } else {
                        // 玩家被击毁
                        this.lives = tank.lives;
                        this.updateUI();
                    }
                }
                break;
            }
        }
    }

    /**
     * 检测子弹与地形的碰撞
     * @param {Bullet} bullet - 子弹对象
     */
    checkBulletTerrainCollision(bullet) {
        const collisionResult = bullet.checkTerrainCollision(this.gameMap);
        
        if (collisionResult.collided) {
            const handleResult = bullet.handleTerrainCollision(collisionResult, this.gameMap);
            
            if (handleResult.destroyBullet) {
                bullet.destroy();
            }
            
            if (handleResult.destroyTerrain) {
                this.gameMap.destroyTerrain(collisionResult.tileX, collisionResult.tileY);
            }
            
            if (handleResult.hitBase) {
                // 基地被击中，游戏结束
                this.gameOver();
            }
        }
    }

    /**
     * 检测子弹与子弹的碰撞
     * @param {Bullet} bullet - 当前子弹
     * @param {Array<Bullet>} bullets - 所有子弹数组
     * @param {number} currentIndex - 当前子弹索引
     */
    checkBulletBulletCollision(bullet, bullets, currentIndex) {
        for (let j = bullets.length - 1; j > currentIndex; j--) {
            const otherBullet = bullets[j];
            if (!otherBullet.isActive) continue;
            
            if (bullet.checkBulletCollision(otherBullet)) {
                // 两颗子弹碰撞，都消失
                bullet.destroy();
                otherBullet.destroy();
                break;
            }
        }
    }

    /**
     * 检查游戏状态
     */
    checkGameState() {
        // 检查关卡是否完成
        if (this.enemiesLeft <= 0 && this.enemyTanks.filter(t => t.isAlive).length === 0) {
            this.levelComplete();
        }
    }

    /**
     * 渲染游戏
     */
    render() {
        // 清空画布
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        
        // 绘制地图
        this.gameMap.draw(this.ctx);
        
        // 绘制玩家坦克
        if (this.playerTank) {
            this.playerTank.draw(this.ctx);
        }
        
        // 绘制敌人坦克
        for (const enemy of this.enemyTanks) {
            enemy.draw(this.ctx);
        }
        
        // 绘制子弹
        this.bulletManager.draw(this.ctx);
        
        // 绘制草地层（在最上面，用于遮挡）
        this.gameMap.drawGrassLayer(this.ctx);
    }

    /**
     * 切换暂停状态
     */
    togglePause() {
        if (this.state === GAME_STATE.PLAYING) {
            this.pauseGame();
        } else if (this.state === GAME_STATE.PAUSED) {
            this.resumeGame();
        }
    }

    /**
     * 暂停游戏
     */
    pauseGame() {
        this.previousState = this.state;
        this.state = GAME_STATE.PAUSED;
        this.showOverlay(
            '游戏暂停',
            '按P键或点击按钮继续',
            '继续游戏'
        );
    }

    /**
     * 恢复游戏
     */
    resumeGame() {
        this.hideOverlay();
        this.state = GAME_STATE.PLAYING;
    }

    /**
     * 游戏结束
     */
    gameOver() {
        this.state = GAME_STATE.GAME_OVER;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        this.showOverlay(
            '游戏结束',
            `最终分数: ${this.score}`,
            '重新开始'
        );
    }

    /**
     * 关卡完成
     */
    levelComplete() {
        this.state = GAME_STATE.LEVEL_COMPLETE;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        this.showOverlay(
            `关卡 ${this.level} 完成！`,
            `当前分数: ${this.score}`,
            '下一关'
        );
    }

    /**
     * 下一关
     */
    nextLevel() {
        this.level++;
        this.enemiesKilled = 0;
        this.enemiesLeft = ENEMIES_PER_LEVEL;
        
        // 重新初始化游戏对象
        this.initGameObjects();
        
        // 隐藏覆盖层
        this.hideOverlay();
        
        // 更新状态
        this.state = GAME_STATE.PLAYING;
        
        // 启动游戏循环
        this.startGameLoop();
    }

    /**
     * 重新开始游戏
     */
    restartGame() {
        this.startGame();
    }

    /**
     * 显示覆盖层
     * @param {string} title - 标题
     * @param {string} message - 消息
     * @param {string} buttonText - 按钮文字
     */
    showOverlay(title, message, buttonText) {
        this.uiElements.overlayTitle.textContent = title;
        this.uiElements.overlayMessage.textContent = message;
        this.uiElements.overlayButton.textContent = buttonText;
        this.uiElements.overlay.classList.remove('hidden');
    }

    /**
     * 隐藏覆盖层
     */
    hideOverlay() {
        this.uiElements.overlay.classList.add('hidden');
    }

    /**
     * 更新UI
     */
    updateUI() {
        this.uiElements.score.textContent = this.score;
        this.uiElements.lives.textContent = this.lives;
        this.uiElements.level.textContent = this.level;
        this.uiElements.enemiesLeft.textContent = this.enemiesLeft;
    }
}
