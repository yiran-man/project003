// 游戏常量定义

// 画布尺寸
export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;

// 格子尺寸
export const TILE_SIZE = 32;

// 地图尺寸（以格子为单位）
export const MAP_WIDTH = 25;  // 25 * 32 = 800
export const MAP_HEIGHT = 19;  // 19 * 32 = 608，但我们只使用18行，高度为576，居中显示

// 方向常量
export const DIRECTION = {
    UP: 0,
    RIGHT: 1,
    DOWN: 2,
    LEFT: 3
};

// 地形类型
export const TERRAIN_TYPE = {
    EMPTY: 0,
    BRICK: 1,   // 砖墙（可毁）
    STEEL: 2,   // 钢墙（不可毁）
    GRASS: 3,   // 草地（遮挡）
    WATER: 4,   // 水域（不可穿）
    BASE: 5     // 基地
};

// 游戏状态
export const GAME_STATE = {
    MENU: 'menu',
    PLAYING: 'playing',
    PAUSED: 'paused',
    GAME_OVER: 'gameOver',
    LEVEL_COMPLETE: 'levelComplete'
};

// 坦克类型
export const TANK_TYPE = {
    PLAYER: 'player',
    NORMAL: 'normal',
    FAST: 'fast',
    HEAVY: 'heavy'
};

// 坦克颜色
export const TANK_COLORS = {
    [TANK_TYPE.PLAYER]: '#00FF00',  // 绿色
    [TANK_TYPE.NORMAL]: '#FF0000',  // 红色
    [TANK_TYPE.FAST]: '#FF6600',    // 橙色
    [TANK_TYPE.HEAVY]: '#990000'    // 深红色
};

// 坦克速度（像素/帧）
export const TANK_SPEEDS = {
    [TANK_TYPE.PLAYER]: 2,
    [TANK_TYPE.NORMAL]: 1.5,
    [TANK_TYPE.FAST]: 3,
    [TANK_TYPE.HEAVY]: 1
};

// 坦克生命值
export const TANK_HEALTH = {
    [TANK_TYPE.PLAYER]: 1,
    [TANK_TYPE.NORMAL]: 1,
    [TANK_TYPE.FAST]: 1,
    [TANK_TYPE.HEAVY]: 3
};

// 子弹速度（像素/帧）
export const BULLET_SPEED = 6;

// 子弹攻击力
export const BULLET_DAMAGE = 1;

// 玩家射击冷却时间（毫秒）
export const PLAYER_SHOOT_COOLDOWN = 300;

// 敌人射击冷却时间范围（毫秒）
export const ENEMY_SHOOT_MIN = 1000;
export const ENEMY_SHOOT_MAX = 3000;

// 敌人随机转向间隔（毫秒）
export const ENEMY_TURN_INTERVAL = 2000;

// 每关敌人数量
export const ENEMIES_PER_LEVEL = 20;

// 最大同时存在的敌人数量
export const MAX_ACTIVE_ENEMIES = 4;

// 分数
export const SCORES = {
    [TANK_TYPE.NORMAL]: 100,
    [TANK_TYPE.FAST]: 200,
    [TANK_TYPE.HEAVY]: 400
};

// 初始生命数
export const INITIAL_LIVES = 3;

// 初始关卡
export const INITIAL_LEVEL = 1;

// 方向对应的速度变化
export const DIRECTION_VELOCITY = {
    [DIRECTION.UP]: { x: 0, y: -1 },
    [DIRECTION.RIGHT]: { x: 1, y: 0 },
    [DIRECTION.DOWN]: { x: 0, y: 1 },
    [DIRECTION.LEFT]: { x: -1, y: 0 }
};

// 方向对应的角度（用于旋转绘制）
export const DIRECTION_ANGLE = {
    [DIRECTION.UP]: 0,
    [DIRECTION.RIGHT]: Math.PI / 2,
    [DIRECTION.DOWN]: Math.PI,
    [DIRECTION.LEFT]: -Math.PI / 2
};
