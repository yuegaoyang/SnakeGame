// 简化版贪吃蛇游戏
class SimpleSnakeGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        this.gridSize = 20;
        this.tileCount = 30;
        
        this.snake = [{x: 10, y: 10}];
        this.food = {x: 15, y: 15};
        this.dx = 1;
        this.dy = 0;
        this.score = 0;
        this.gameRunning = false;
        
        this.canvas.width = this.tileCount * this.gridSize;
        this.canvas.height = this.tileCount * this.gridSize;
        
        this.draw();
        this.setupControls();
    }
    
    setupControls() {
        document.getElementById('start-btn').addEventListener('click', () => {
            console.log('开始游戏！');
            this.start();
        });
        
        document.addEventListener('keydown', (e) => {
            switch(e.key) {
                case 'ArrowUp': this.dx = 0; this.dy = -1; break;
                case 'ArrowDown': this.dx = 0; this.dy = 1; break;
                case 'ArrowLeft': this.dx = -1; this.dy = 0; break;
                case 'ArrowRight': this.dx = 1; this.dy = 0; break;
            }
        });
    }
    
    start() {
        if (this.gameRunning) return;
        this.gameRunning = true;
        document.getElementById('start-btn').style.display = 'none';
        this.gameLoop();
    }
    
    gameLoop() {
        if (!this.gameRunning) return;
        
        this.update();
        this.draw();
        
        setTimeout(() => this.gameLoop(), 200);
    }
    
    update() {
        const head = {x: this.snake[0].x + this.dx, y: this.snake[0].y + this.dy};
        this.snake.unshift(head);
        
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            this.food = {
                x: Math.floor(Math.random() * this.tileCount),
                y: Math.floor(Math.random() * this.tileCount)
            };
        } else {
            this.snake.pop();
        }
        
        // 检查边界
        if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
            this.gameRunning = false;
            alert('游戏结束！得分：' + this.score);
            document.getElementById('start-btn').style.display = 'inline-block';
            return;
        }
        
        // 检查自身碰撞
        for (let i = 1; i < this.snake.length; i++) {
            if (head.x === this.snake[i].x && head.y === this.snake[i].y) {
                this.gameRunning = false;
                alert('游戏结束！得分：' + this.score);
                document.getElementById('start-btn').style.display = 'inline-block';
                return;
            }
        }
    }
    
    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制蛇
        this.ctx.fillStyle = 'green';
        this.snake.forEach(segment => {
            this.ctx.fillRect(segment.x * this.gridSize, segment.y * this.gridSize, this.gridSize - 2, this.gridSize - 2);
        });
        
        // 绘制食物
        this.ctx.fillStyle = 'red';
        this.ctx.fillRect(this.food.x * this.gridSize, this.food.y * this.gridSize, this.gridSize - 2, this.gridSize - 2);
    }
}

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    new SimpleSnakeGame();
});