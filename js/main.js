// 游戏主入口文件

import { Game } from './game.js';

/**
 * 初始化游戏
 */
function initGame() {
    // 获取Canvas元素
    const canvas = document.getElementById('game-canvas');
    
    if (!canvas) {
        console.error('无法找到Canvas元素');
        return;
    }
    
    // 创建游戏实例
    const game = new Game(canvas);
    
    // 全局访问（用于调试）
    window.game = game;
    
    console.log('坦克大战游戏已初始化');
}

// 等待DOM加载完成后初始化
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGame);
} else {
    // DOM已经加载完成
    initGame();
}
