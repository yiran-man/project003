// 键盘输入控制模块

import { DIRECTION } from './constants.js';

// 按键码映射
const KEY_CODES = {
    W: 'KeyW',
    A: 'KeyA',
    S: 'KeyS',
    D: 'KeyD',
    SPACE: 'Space',
    P: 'KeyP',
    ENTER: 'Enter'
};

// 方向键映射
const DIRECTION_KEYS = {
    [KEY_CODES.W]: DIRECTION.UP,
    [KEY_CODES.A]: DIRECTION.LEFT,
    [KEY_CODES.S]: DIRECTION.DOWN,
    [KEY_CODES.D]: DIRECTION.RIGHT
};

export class InputManager {
    constructor() {
        // 按键状态
        this.keys = {};
        
        // 按键按下事件
        this.keyDownHandlers = {};
        
        // 按键释放事件
        this.keyUpHandlers = {};
        
        // 初始化事件监听
        this.init();
    }

    /**
     * 初始化键盘事件监听
     */
    init() {
        // 绑定事件处理函数的上下文
        this.handleKeyDown = this.handleKeyDown.bind(this);
        this.handleKeyUp = this.handleKeyUp.bind(this);
        
        // 添加事件监听
        window.addEventListener('keydown', this.handleKeyDown);
        window.addEventListener('keyup', this.handleKeyUp);
        
        // 阻止默认行为（防止页面滚动等）
        window.addEventListener('keydown', (e) => {
            if ([KEY_CODES.SPACE, KEY_CODES.UP, KEY_CODES.DOWN, KEY_CODES.LEFT, KEY_CODES.RIGHT].includes(e.code)) {
                e.preventDefault();
            }
        });
    }

    /**
     * 处理按键按下事件
     * @param {KeyboardEvent} event - 键盘事件
     */
    handleKeyDown(event) {
        const keyCode = event.code;
        
        // 如果按键之前未被按下
        if (!this.keys[keyCode]) {
            this.keys[keyCode] = true;
            
            // 触发按键按下事件
            if (this.keyDownHandlers[keyCode]) {
                this.keyDownHandlers[keyCode](event);
            }
        }
    }

    /**
     * 处理按键释放事件
     * @param {KeyboardEvent} event - 键盘事件
     */
    handleKeyUp(event) {
        const keyCode = event.code;
        
        // 标记按键为未按下
        this.keys[keyCode] = false;
        
        // 触发按键释放事件
        if (this.keyUpHandlers[keyCode]) {
            this.keyUpHandlers[keyCode](event);
        }
    }

    /**
     * 检查按键是否按下
     * @param {string} keyCode - 按键码
     * @returns {boolean} 是否按下
     */
    isKeyPressed(keyCode) {
        return this.keys[keyCode] === true;
    }

    /**
     * 获取当前按下的方向
     * @returns {number|null} 方向值（DIRECTION常量），如果没有方向键按下则返回null
     */
    getPressedDirection() {
        // 检查WASD按键
        for (const [keyCode, direction] of Object.entries(DIRECTION_KEYS)) {
            if (this.isKeyPressed(keyCode)) {
                return direction;
            }
        }
        return null;
    }

    /**
     * 检查是否按下了射击键（空格）
     * @returns {boolean} 是否按下
     */
    isShootPressed() {
        return this.isKeyPressed(KEY_CODES.SPACE);
    }

    /**
     * 检查是否按下了暂停键（P）
     * @returns {boolean} 是否按下
     */
    isPausePressed() {
        return this.isKeyPressed(KEY_CODES.P);
    }

    /**
     * 检查是否按下了确认键（Enter）
     * @returns {boolean} 是否按下
     */
    isEnterPressed() {
        return this.isKeyPressed(KEY_CODES.ENTER);
    }

    /**
     * 注册按键按下事件处理器
     * @param {string} keyCode - 按键码
     * @param {Function} handler - 事件处理函数
     */
    onKeyDown(keyCode, handler) {
        this.keyDownHandlers[keyCode] = handler;
    }

    /**
     * 注册按键释放事件处理器
     * @param {string} keyCode - 按键码
     * @param {Function} handler - 事件处理函数
     */
    onKeyUp(keyCode, handler) {
        this.keyUpHandlers[keyCode] = handler;
    }

    /**
     * 移除按键按下事件处理器
     * @param {string} keyCode - 按键码
     */
    offKeyDown(keyCode) {
        delete this.keyDownHandlers[keyCode];
    }

    /**
     * 移除按键释放事件处理器
     * @param {string} keyCode - 按键码
     */
    offKeyUp(keyCode) {
        delete this.keyUpHandlers[keyCode];
    }

    /**
     * 重置所有按键状态
     */
    reset() {
        this.keys = {};
    }

    /**
     * 销毁输入管理器（移除事件监听）
     */
    destroy() {
        window.removeEventListener('keydown', this.handleKeyDown);
        window.removeEventListener('keyup', this.handleKeyUp);
    }
}

// 导出按键码常量
export { KEY_CODES, DIRECTION_KEYS };

// 单例模式：导出一个全局的输入管理器实例
export const inputManager = new InputManager();
