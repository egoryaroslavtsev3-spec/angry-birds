class AngryBirdsGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.score = 0;
        this.stars = 0;
        this.birds = 5;
        this.level = 1;
        this.gameActive = true;
        this.currentBird = null;
        this.isDragging = false;
        this.power = 0.5;
        this.angle = 30;
        this.slingshot = { x: 100, y: 400 };
        this.upgrades = {
            extraBird: false,
            explosion: false,
            freeze: false,
            rainbow: false
        };
        
        this.init();
        this.createLevel();
        this.animate();
    }
    
    init() {
        // Инициализация элементов управления
        document.getElementById('launchBtn').addEventListener('click', () => this.launchBird());
        document.getElementById('shopBtn').addEventListener('click', () => this.toggleShop());
        document.getElementById('closeShopBtn').addEventListener('click', () => this.toggleShop());
        document.getElementById('restartBtn').addEventListener('click', () => this.restartGame());
        document.getElementById('nextLevelBtn').addEventListener('click', () => this.nextLevel());
        document.getElementById('buyStarsBtn').addEventListener('click', () => this.openStarsModal());
        
        // Ползунок угла
        const angleSlider = document.getElementById('angleSlider');
        const angleValue = document.getElementById('angleValue');
        angleSlider.addEventListener('input', (e) => {
            this.angle = parseInt(e.target.value);
            angleValue.textContent = `${this.angle}°`;
        });
        
        // Покупки в магазине
        document.querySelectorAll('.btn-buy').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const item = e.target.closest('.shop-item').dataset.item;
                this.buyUpgrade(item);
            });
        });
        
        // Модальное окно звёзд
        document.querySelectorAll('.btn-buy-stars').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const amount = parseInt(e.target.closest('.stars-package').dataset.amount);
                this.buyStars(amount);
            });
        });
        
        document.querySelector('.close-modal').addEventListener('click', () => {
            document.getElementById('starsModal').style.display = 'none';
        });
        
        // Обработка нажатий на canvas
        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        
        // Для мобильных устройств
        this.canvas.addEventListener('touchstart', (e) => this.handleTouchStart(e));
        this.canvas.addEventListener('touchmove', (e) => this.handleTouchMove(e));
        this.canvas.addEventListener('touchend', (e) => this.handleTouchEnd(e));
        
        // Загрузка сохранённых данных
        this.loadGameData();
    }
    
    createLevel() {
        this.blocks = [];
        this.pigs = [];
        this.birdsAvailable = this.birds + (this.upgrades.extraBird ? 1 : 0);
        
        // Создаём замок в зависимости от уровня
        const castleX = 500;
        const castleY = 350;
        
        // Добавляем блоки замка
        for(let i = 0; i < 3 + this.level; i++) {
            for(let j = 0; j < 2; j++) {
                const type = Math.random() > 0.7 ? 'stone' : (Math.random() > 0.5 ? 'glass' : 'wood');
                this.blocks.push(new Block(
                    castleX + i * 60,
                    castleY - j * 40,
                    50,
                    30,
                    type
                ));
            }
        }
        
        // Добавляем свиней
        for(let i = 0; i < 2 + this.level; i++) {
            this.pigs.push(new Pig(
                castleX + Math.random() * 200,
                castleY + Math.random() * 100
            ));
        }
        
        // Создаём текущую птичку
        this.createNewBird();
    }
    
    createNewBird() {
        if (this.birdsAvailable > 0) {
            const birdType = this.getBirdType();
            this.currentBird = new Bird(this.slingshot.x, this.slingshot.y, birdType);
            this.birdsAvailable--;
            this.updateUI();
        }
    }
    
    getBirdType() {
        if (this.upgrades.rainbow) return 'rainbow';
        if (this.upgrades.freeze) return 'freeze';
        if (this.upgrades.explosion) return 'explosion';
        return 'normal';
    }
    
    launchBird() {
        if (!this.currentBird || !this.gameActive) return;
        
        const power = this.power * 20;
        const angleRad = (this.angle * Math.PI) / 180;
        const velocityX = Math.cos(angleRad) * power;
        const velocityY = Math.sin(angleRad) * -power;
        
        this.currentBird.launch(velocityX, velocityY);
        this.currentBird = null;
        
        // Создаём новую птичку через 2 секунды
        setTimeout(() => {
            this.createNewBird();
            this.checkGameStatus();
        }, 2000);
    }
    
    handleMouseDown(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        if (this.currentBird && this.distance(x, y, this.currentBird.x, this.currentBird.y) < 20) {
            this.isDragging = true;
        }
    }
    
    handleMouseMove(e) {
        if (!this.isDragging) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const dx = this.slingshot.x - x;
        const dy = this.slingshot.y - y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        this.power = Math.min(distance / 150, 1);
        this.angle = Math.atan2(-dy, dx) * (180 / Math.PI);
        
        document.getElementById('angleSlider').value = this.angle;
        document.getElementById('angleValue').textContent = `${Math.round(this.angle)}°`;
        document.getElementById('powerFill').style.width = `${this.power * 100}%`;
    }
    
    handleMouseUp() {
        this.isDragging = false;
    }
    
    // Touch события для мобильных устройств
    handleTouchStart(e) {
        e.preventDefault();
        const touch = e.touches[0];
        this.handleMouseDown(touch);
    }
    
    handleTouchMove(e) {
        e.preventDefault();
        const touch = e.touches[0];
        this.handleMouseMove(touch);
    }
    
    handleTouchEnd(e) {
        e.preventDefault();
        this.handleMouseUp();
    }
    
    distance(x1, y1, x2, y2) {
        return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    }
    
    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('birdsCount').textContent = this.birdsAvailable;
        document.getElementById('starsCount').textContent = this.stars;
    }
    
    checkGameStatus() {
        // Проверяем, уничтожены ли все свиньи
        const allPigsDestroyed = this.pigs.length === 0;
        
        if (allPigsDestroyed) {
            this.winLevel();
        } else if (this.birdsAvailable === 0 && !this.currentBird) {
            this.gameOver();
        }
    }
    
    winLevel() {
        this.gameActive = false;
        const starsEarned = 10 * this.level;
        this.stars += starsEarned;
        
        alert(`🎉 Уровень ${this.level} пройден!\nВы получили ⭐ ${starsEarned} звёзд!`);
        document.getElementById('nextLevelBtn').style.display = 'block';
        
        this.saveGameData();
        this.updateUI();
    }
    
    gameOver() {
        this.gameActive = false;
        alert('😢 Игра окончена!\nПопробуйте купить улучшения в магазине!');
    }
    
    nextLevel() {
        this.level++;
        this.gameActive = true;
        document.getElementById('nextLevelBtn').style.display = 'none';
        this.createLevel();
    }
    
    restartGame() {
        this.score = 0;
        this.birdsAvailable = this.birds + (this.upgrades.extraBird ? 1 : 0);
        this.gameActive = true;
        document.getElementById('nextLevelBtn').style.display = 'none';
        this.createLevel();
        this.updateUI();
    }
    
    toggleShop() {
        const shopPanel = document.getElementById('shopPanel');
        shopPanel.style.display = shopPanel.style.display === 'block' ? 'none' : 'block';
    }
    
    buyUpgrade(item) {
        const prices = {
            extraBird: 50,
            explosion: 100,
            freeze: 150,
            rainbow: 200
        };
        
        const price = prices[item];
        
        if (this.stars >= price && !this.upgrades[item]) {
            this.stars -= price;
            this.upgrades[item] = true;
            alert(`🎊 Улучшение "${item}" куплено!`);
            this.updateUI();
            this.saveGameData();
        } else if (this.upgrades[item]) {
            alert('✅ Это улучшение уже куплено!');
        } else {
            alert('❌ Недостаточно звёзд!');
        }
    }
    
    openStarsModal() {
        document.getElementById('starsModal').style.display = 'block';
    }
    
    buyStars(amount) {
        // Здесь будет интеграция с Telegram Payments
        if (window.Telegram && Telegram.WebApp) {
            Telegram.WebApp.openInvoice(
                `invoice_${amount}_stars`,
                (status) => {
                    if (status === 'paid') {
                        this.stars += amount;
                        this.updateUI();
                        this.saveGameData();
                        alert(`✅ Куплено ⭐ ${amount} звёзд!`);
                    }
                }
            );
        } else {
            // Для отладки вне Telegram
            this.stars += amount;
            this.updateUI();
            this.saveGameData();
            alert(`✅ Куплено ⭐ ${amount} звёзд! (тестовый режим)`);
            document.getElementById('starsModal').style.display = 'none';
        }
    }
    
    saveGameData() {
        const data = {
            score: this.score,
            stars: this.stars,
            level: this.level,
            upgrades: this.upgrades
        };
        localStorage.setItem('angryBirdsSave', JSON.stringify(data));
    }
    
    loadGameData() {
        const saved = localStorage.getItem('angryBirdsSave');
        if (saved) {
            const data = JSON.parse(saved);
            this.score = data.score || 0;
            this.stars = data.stars || 0;
            this.level = data.level || 1;
            this.upgrades = data.upgrades || this.upgrades;
            this.updateUI();
        }
    }
    
    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Рисуем фон
        this.drawBackground();
        
        // Рисуем рогатку
        this.drawSlingshot();
        
        // Обновляем и рисуем блоки
        this.blocks.forEach(block => block.draw());
        
        // Обновляем и рисуем свиней
        this.pigs.forEach(pig => pig.draw());
        
        // Обновляем и рисуем текущую птичку
        if (this.currentBird) {
            this.currentBird.draw();
        }
        
        // Рисуем полёт птичек
        this.birdsInFlight.forEach(bird => {
            bird.update();
            bird.draw();
            
            // Проверяем столкновения
            this.checkCollisions(bird);
        });
        
        requestAnimationFrame(() => this.animate());
    }
    
    drawBackground() {
        // Небо
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(1, '#E0F6FF');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Земля
        this.ctx.fillStyle = '#8B4513';
        this.ctx.fillRect(0, this.canvas.height - 50, this.canvas.width, 50);
        
        // Трава
        this.ctx.fillStyle = '#228B22';
        this.ctx.fillRect(0, this.canvas.height - 50, this.canvas.width, 10);
    }
    
    drawSlingshot() {
        this.ctx.strokeStyle = '#8B4513';
        this.ctx.lineWidth = 5;
        
        // Стойки рогатки
        this.ctx.beginPath();
        this.ctx.moveTo(this.slingshot.x - 20, this.slingshot.y + 40);
        this.ctx.lineTo(this.slingshot.x - 20, this.slingshot.y - 20);
        this.ctx.stroke();
        
        this.ctx.beginPath();
        this.ctx.moveTo(this.slingshot.x + 20, this.slingshot.y + 40);
        this.ctx.lineTo(this.slingshot.x + 20, this.slingshot.y - 20);
        this.ctx.stroke();
        
        // Резинка
        if (this.currentBird && this.isDragging) {
            this.ctx.strokeStyle = '#FF6B6B';
            this.ctx.beginPath();
            this.ctx.moveTo(this.slingshot.x - 20, this.slingshot.y - 20);
            this.ctx.lineTo(this.currentBird.x, this.currentBird.y);
            this.ctx.lineTo(this.slingshot.x + 20, this.slingshot.y - 20);
            this.ctx.stroke();
        }
    }
    
    checkCollisions(bird) {
        // Проверяем столкновения с блоками
        for(let i = this.blocks.length - 1; i >= 0; i--) {
            const block = this.blocks[i];
            if (bird.collidesWith(block)) {
                const destroyed = block.takeDamage(bird.power);
                if (destroyed) {
                    this.blocks.splice(i, 1);
                    this.score += 10;
                    
                    // Взрывной эффект
                    if (bird.type === 'explosion') {
                        this.explode(block.x, block.y);
                    }
                    
                    // Ледяной эффект
                    if (bird.type === 'freeze') {
                        this.freezeNearbyBlocks(block.x, block.y);
                    }
                }
            }
        }
        
        // Проверяем столкновения со свиньями
        for(let i = this.pigs.length - 1; i >= 0; i--) {
            const pig = this.pigs[i];
            if (bird.collidesWith(pig)) {
                this.pigs.splice(i, 1);
                this.score += 50;
                this.stars += 5; // Звёзды за убийство свиньи
                this.updateUI();
            }
        }
    }
    
    explode(x, y) {
        // Взрывной эффект
        this.blocks.forEach(block => {
            const distance = this.distance(x, y, block.x, block.y);
            if (distance < 100) {
                block.takeDamage(2);
            }
        });
    }
    
    freezeNearbyBlocks(x, y) {
        // Эффект заморозки
        this.blocks.forEach(block => {
            const distance = this.distance(x, y, block.x, block.y);
            if (distance < 80) {
                block.freeze();
            }
        });
    }
}

// Классы игровых объектов
class Bird {
    constructor(x, y, type = 'normal') {
        this.x = x;
        this.y = y;
        this.radius = 15;
        this.type = type;
        this.colors = {
            normal: '#FF6B6B',
            explosion: '#FF4500',
            freeze: '#87CEEB',
            rainbow: '#FF1493'
        };
        this.color = this.colors[type];
        this.velocity = { x: 0, y: 0 };
        this.gravity = 0.3;
        this.launched = false;
        this.trail = [];
    }
    
    launch(vx, vy) {
        this.velocity.x = vx;
        this.velocity.y = vy;
        this.launched = true;
    }
    
    update() {
        if (!this.launched) return;
        
        this.velocity.y += this.gravity;
        this.x += this.velocity.x;
        this.y += this.velocity.y;
        
        // Добавляем след
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > 10) {
            this.trail.shift();
        }
        
        // Проверяем границы
        if (this.x < 0 || this.x > 800 || this.y > 500) {
            return false;
        }
        return true;
    }
    
    draw() {
        // Рисуем след
        this.trail.forEach((point, i) => {
            const alpha = i / this.trail.length;
            this.ctx.beginPath();
            this.ctx.arc(point.x, point.y, this.radius * alpha, 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(255, 107, 107, ${alpha * 0.3})`;
            this.ctx.fill();
        });
        
        // Рисуем птичку
        this.ctx.beginPath();
        this.ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        this.ctx.fillStyle = this.color;
        this.ctx.fill();
        
        // Особые эффекты
        if (this.type === 'rainbow') {
            this.ctx.strokeStyle = 'white';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
        }
        
        // Глаз
        this.ctx.beginPath();
        this.ctx.arc(this.x + 5, this.y - 5, 4, 0, Math.PI * 2);
        this.ctx.fillStyle = 'white';
        this.ctx.fill();
        
        // Зрачок
        this.ctx.beginPath();
        this.ctx.arc(this.x + 6, this.y - 5, 2, 0, Math.PI * 2);
        this.ctx.fillStyle = 'black';
        this.ctx.fill();
        
        // Клюв
        this.ctx.beginPath();
        this.ctx.moveTo(this.x + 10, this.y);
        this.ctx.lineTo(this.x + 20, this.y);
        this.ctx.lineTo(this.x + 10, this.y + 5);
        this.ctx.fillStyle = '#FFD700';
        this.ctx.fill();
    }
    
    collidesWith(obj) {
        if (obj.radius) {
            // Столкновение с кругом (свинья)
            const dx = this.x - obj.x;
            const dy = this.y - obj.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            return distance < this.radius + obj.radius;
        } else {
            // Столкновение с прямоугольником (блок)
            return this.x + this.radius > obj.x &&
                   this.x - this.radius < obj.x + obj.width &&
                   this.y + this.radius > obj.y &&
                   this.y - this.radius < obj.y + obj.height;
        }
    }
}

class Block {
    constructor(x, y, width, height, type) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.type = type;
        this.health = type === 'stone' ? 3 : 1;
        this.frozen = false;
    }
    
    draw() {
        const colors = {
            wood: '#8B4513',
            stone: '#A9A9A9',
            glass: 'rgba(135, 206, 235, 0.7)'
        };
        
        // Основной цвет
        this.ctx.fillStyle = this.frozen ? '#87CEEB' : colors[this.type];
        this.ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Границы
        this.ctx.strokeStyle = this.frozen ? '#4682B4' : '#333';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(this.x, this.y, this.width, this.height);
        
        // Текстура для дерева
        if (this.type === 'wood' && !this.frozen) {
            this.ctx.strokeStyle = '#654321';
            this.ctx.lineWidth = 1;
            for(let i = 0; i < this.height; i += 5) {
                this.ctx.beginPath();
                this.ctx.moveTo(this.x, this.y + i);
                this.ctx.lineTo(this.x + this.width, this.y + i);
                this.ctx.stroke();
            }
        }
        
        // Трещины для повреждённого камня
        if (this.type === 'stone' && this.health < 3) {
            this.ctx.strokeStyle = 'rgba(0,0,0,0.5)';
            this.ctx.lineWidth = 1;
            this.ctx.beginPath();
            this.ctx.moveTo(this.x + 10, this.y + 5);
            this.ctx.lineTo(this.x + this.width - 10, this.y + this.height - 5);
            this.ctx.stroke();
        }
    }
    
    takeDamage(damage = 1) {
        if (this.frozen) {
            this.health = 0;
        } else {
            this.health -= damage;
        }
        return this.health <= 0;
    }
    
    freeze() {
        this.frozen = true;
        setTimeout(() => {
            this.frozen = false;
        }, 3000);
    }
}

class Pig {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 20;
        this.health = 1;
    }
    
    draw() {
        // Тело
        this.ctx.beginPath();
        this.ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        this.ctx.fillStyle = '#32CD32';
        this.ctx.fill();
        
        // Глаза
        this.ctx.beginPath();
        this.ctx.arc(this.x - 8, this.y - 5, 5, 0, Math.PI * 2);
        this.ctx.arc(this.x + 8, this.y - 5, 5, 0, Math.PI * 2);
        this.ctx.fillStyle = 'white';
        this.ctx.fill();
        
        // Зрачки
        this.ctx.beginPath();
        this.ctx.arc(this.x - 9, this.y - 5, 2, 0, Math.PI * 2);
        this.ctx.arc(this.x + 7, this.y - 5, 2, 0, Math.PI * 2);
        this.ctx.fillStyle = 'black';
        this.ctx.fill();
        
        // Ноздри
        this.ctx.beginPath();
        this.ctx.arc(this.x - 4, this.y + 5, 2, 0, Math.PI * 2);
        this.ctx.arc(this.x + 4, this.y + 5, 2, 0, Math.PI * 2);
        this.ctx.fillStyle = 'black';
        this.ctx.fill();
        
        // Улыбка
        this.ctx.beginPath();
        this.ctx.arc(this.x, this.y + 10, 8, 0, Math.PI, false);
        this.ctx.strokeStyle = '#228B22';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
    }
}

// Добавляем ctx в прототипы
Bird.prototype.ctx = document.getElementById('gameCanvas').getContext('2d');
Block.prototype.ctx = document.getElementById('gameCanvas').getContext('2d');
Pig.prototype.ctx = document.getElementById('gameCanvas').getContext('2d');

// Запуск игры при загрузке
window.addEventListener('load', () => {
    window.game = new AngryBirdsGame();
});