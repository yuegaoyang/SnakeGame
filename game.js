class SnakeGame {
    constructor() {
        console.log('SnakeGame constructor called');
        
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.overlay = document.getElementById('game-overlay');
        
        this.gridSize = 30;
        this.tileCount = 20;
        this.canvas.width = this.tileCount * this.gridSize;
        this.canvas.height = this.tileCount * this.gridSize;
        
        this.snake = [{ x: 10, y: 10 }];
        this.food = {};
        this.dx = 0;
        this.dy = 0;
        this.score = 0;
        this.highScore = localStorage.getItem('snakeHighScore') || 0;
        this.level = 1;
        this.gameRunning = false;
        this.gamePaused = false;
        
        this.gameSpeed = 150;
        this.baseSpeed = 150;
        this.minSpeed = 50;
        this.foodCount = 0;
        
        this.initializeGame();
        this.bindEvents();
        this.updateDisplay();
        window.gameInstance = this;
        this.canvas.__gameInstance = this;
    }
    
    initializeGame() {
        console.log('Initializing SnakeGame...');
        
        // 检查所有必需的DOM元素
        this.canvas = document.getElementById('gameCanvas');
        if (!this.canvas) {
            console.error('Canvas element not found!');
            return;
        }
        
        this.ctx = this.canvas.getContext('2d');
        this.overlay = document.getElementById('game-overlay');
        
        if (!this.ctx) {
            console.error('Canvas context not available!');
            return;
        }
        
        console.log('Canvas and context initialized successfully');
        
        // 设置画布尺寸
        this.gridSize = 30;
        this.tileCount = 20;
        this.canvas.width = this.tileCount * this.gridSize;
        this.canvas.height = this.tileCount * this.gridSize;
        
        this.generateFood();
        this.updateDisplay();
        this.draw();
        this.showOverlay('贪吃蛇游戏', '点击开始游戏按钮或使用方向键控制蛇的移动');
        console.log('Game initialization complete!');
    }
    
    bindEvents() {
        const startBtn = document.getElementById('start-btn');
        const pauseBtn = document.getElementById('pause-btn');
        const resetBtn = document.getElementById('reset-btn');
        const restartBtn = document.getElementById('restart-btn');
        const speedSlider = document.getElementById('speed-slider');
        const speedValue = document.getElementById('speed-value');
        
        // 确保按钮存在
        if (startBtn) {
            startBtn.addEventListener('click', () => {
                console.log('开始游戏按钮被点击');
                this.startGame();
            });
        }
        
        if (pauseBtn) {
            pauseBtn.addEventListener('click', () => {
                console.log('暂停按钮被点击');
                this.togglePause();
            });
        }
        
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                console.log('重置按钮被点击');
                this.resetGame();
            });
        }
        
        if (restartBtn) {
            restartBtn.addEventListener('click', () => {
                console.log('重新开始按钮被点击');
                this.resetGame();
            });
        }
        
        // 速度控制事件
        if (speedSlider) {
            speedSlider.addEventListener('input', (e) => {
                const speed = parseInt(e.target.value);
                this.setGameSpeed(speed);
                if (speedValue) {
                    speedValue.textContent = speed + 'ms';
                }
            });
        } else {
            console.warn('速度滑块元素未找到');
        }
        
        // 预设速度按钮
        const speedBtns = document.querySelectorAll('.speed-btn');
        if (speedBtns.length > 0) {
            speedBtns.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const speed = parseInt(e.target.dataset.speed);
                    this.setGameSpeed(speed);
                    if (speedSlider) speedSlider.value = speed;
                    if (speedValue) speedValue.textContent = speed + 'ms';
                });
            });
        } else {
            console.warn('预设速度按钮未找到');
        }
        
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
    }
    
    handleKeyPress(e) {
        if (!this.gameRunning || this.gamePaused) return;
        
        const key = e.key.toLowerCase();
        
        switch(key) {
            case 'arrowup':
            case 'w':
                if (this.dy !== 1) { // 不能向下时向上
                    this.dx = 0;
                    this.dy = -1;
                }
                break;
            case 'arrowdown':
            case 's':
                if (this.dy !== -1) { // 不能向上时向下
                    this.dx = 0;
                    this.dy = 1;
                }
                break;
            case 'arrowleft':
            case 'a':
                if (this.dx !== 1) { // 不能向右时向左
                    this.dx = -1;
                    this.dy = 0;
                }
                break;
            case 'arrowright':
            case 'd':
                if (this.dx !== -1) { // 不能向左时向右
                    this.dx = 1;
                    this.dy = 0;
                }
                break;
            case ' ':
                e.preventDefault();
                this.togglePause();
                break;
        }
    }
    
    startGame() {
        console.log('startGame called, gameRunning:', this.gameRunning);
        if (this.gameRunning) {
            console.log('Game already running, returning');
            return;
        }
        
        // 如果蛇没有方向，给予初始方向
        if (this.dx === 0 && this.dy === 0) {
            this.dx = 1; // 默认向右移动
            this.dy = 0;
            console.log('Set initial direction: dx=1, dy=0');
        }
        
        this.gameRunning = true;
        this.gamePaused = false;
        console.log('Starting game...');
        
        const startBtn = document.getElementById('start-btn');
        const pauseBtn = document.getElementById('pause-btn');
        if (startBtn) startBtn.classList.add('hidden');
        if (pauseBtn) pauseBtn.classList.remove('hidden');
        
        this.hideOverlay();
        console.log('Calling gameLoop...');
        this.gameLoop();
    }
    
    togglePause() {
        if (!this.gameRunning) return;
        
        this.gamePaused = !this.gamePaused;
        const pauseBtn = document.getElementById('pause-btn');
        
        if (this.gamePaused) {
            pauseBtn.textContent = '继续';
            this.showOverlay('游戏暂停', '按空格键或点击继续按钮恢复游戏');
        } else {
            pauseBtn.textContent = '暂停';
            this.hideOverlay();
            this.gameLoop();
        }
    }
    
    resetGame() {
        this.gameRunning = false;
        this.gamePaused = false;
        this.snake = [{ x: 10, y: 10 }];
        this.dx = 0;
        this.dy = 0;
        this.score = 0;
        this.level = 1;
        this.gameSpeed = this.baseSpeed;
        this.foodCount = 0;
        
        this.generateFood();
        this.updateDisplay();
        this.draw();
        
        document.getElementById('start-btn').classList.remove('hidden');
        document.getElementById('pause-btn').classList.add('hidden');
        this.hideOverlay();
    }
    
    setGameSpeed(speed) {
        this.baseSpeed = Math.max(this.minSpeed, Math.min(500, speed));
        
        // 只在游戏未运行时立即应用速度变化
        if (!this.gameRunning) {
            this.gameSpeed = this.baseSpeed;
        }
    }
    
    gameLoop() {
        console.log('gameLoop called, running:', this.gameRunning, 'paused:', this.gamePaused);
        if (!this.gameRunning || this.gamePaused) {
            console.log('Game not running or paused, returning from gameLoop');
            return;
        }
        
        console.log('Starting game loop iteration...');
        setTimeout(() => {
            console.log('Executing game tick...');
            this.clearCanvas();
            this.moveSnake();
            this.checkCollision();
            this.draw();
            
            if (this.gameRunning) {
                console.log('Scheduling next game loop');
                this.gameLoop();
            }
        }, this.gameSpeed);
    }
    
    moveSnake() {
        const head = { x: this.snake[0].x + this.dx, y: this.snake[0].y + this.dy };
        this.snake.unshift(head);
        
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            this.foodCount++;
            this.generateFood();
            
            // 每吃10个食物升级
            if (this.foodCount % 10 === 0) {
                this.level++;
                // 基于基础速度计算升级后的速度
                const speedReduction = (this.baseSpeed - this.minSpeed) / 10;
                this.gameSpeed = Math.max(this.minSpeed, this.baseSpeed - (this.level - 1) * speedReduction);
            }
            
            this.updateDisplay();
        } else {
            this.snake.pop();
        }
    }
    
    checkCollision() {
        const head = this.snake[0];
        
        // 检查墙壁碰撞
        if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
            this.endGame();
            return;
        }
        
        // 检查自身碰撞
        for (let i = 1; i < this.snake.length; i++) {
            if (head.x === this.snake[i].x && head.y === this.snake[i].y) {
                this.endGame();
                return;
            }
        }
    }
    
    generateFood() {
        let newFood;
        do {
            newFood = {
                x: Math.floor(Math.random() * this.tileCount),
                y: Math.floor(Math.random() * this.tileCount)
            };
        } while (this.snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
        
        this.food = newFood;
    }
    
    draw() {
        // 绘制食物
        this.ctx.fillStyle = '#ff4757';
        this.ctx.shadowBlur = 10;
        this.ctx.shadowColor = '#ff4757';
        this.ctx.fillRect(
            this.food.x * this.gridSize + 2,
            this.food.y * this.gridSize + 2,
            this.gridSize - 4,
            this.gridSize - 4
        );
        
        // 绘制蛇
        this.ctx.shadowBlur = 5;
        for (let i = 0; i < this.snake.length; i++) {
            if (i === 0) {
                // 蛇头
                this.ctx.fillStyle = '#2ed573';
                this.ctx.shadowColor = '#2ed573';
            } else {
                // 蛇身
                this.ctx.fillStyle = '#7bed9f';
                this.ctx.shadowColor = '#7bed9f';
            }
            
            this.ctx.fillRect(
                this.snake[i].x * this.gridSize + 1,
                this.snake[i].y * this.gridSize + 1,
                this.gridSize - 2,
                this.gridSize - 2
            );
        }
        
        this.ctx.shadowBlur = 0;
    }
    
    clearCanvas() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    updateDisplay() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('high-score').textContent = this.highScore;
        document.getElementById('level').textContent = this.level;
    }
    
    endGame() {
        this.gameRunning = false;
        
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('snakeHighScore', this.highScore);
            this.updateDisplay();
        }
        
        document.getElementById('final-score').textContent = this.score;
        document.getElementById('start-btn').classList.remove('hidden');
        document.getElementById('pause-btn').classList.add('hidden');
        this.showOverlay('游戏结束', `最终得分: ${this.score}`);
    }
    
    showOverlay(title, message) {
        document.getElementById('overlay-title').textContent = title;
        document.getElementById('overlay-message').textContent = message;
        this.overlay.classList.remove('hidden');
    }
    
    hideOverlay() {
        this.overlay.classList.add('hidden');
    }
}

// SnakeGame类定义完成，将在index.html中通过DOMContentLoaded初始化
// 触摸控制将在初始化时添加