class BoosterSoccer {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.gameTime = 90;
        this.score = { team1: 0, team2: 0 };
        this.gameRunning = true;
        this.particles = [];
        this.goalEffect = [];
        
        this.ball = {
            x: 400,
            y: 300,
            vx: 0,
            vy: 0,
            radius: 12,
            trail: []
        };
        
        this.players = this.createPlayers();
        this.keys = {};
        
        this.setupEventListeners();
        this.gameLoop();
        this.startTimer();
    }
    
    createPlayers() {
        return [
            // Team 1 (Orange Tigers) - User controlled
            { x: 100, y: 250, team: 1, controlled: true, color: '#ff4500', role: 'player1', size: 18, glow: '#ff6600' },
            { x: 200, y: 200, team: 1, controlled: true, color: '#ff4500', role: 'player2', size: 18, glow: '#ff6600' },
            { x: 200, y: 350, team: 1, controlled: true, color: '#ff4500', role: 'player3', size: 18, glow: '#ff6600' },
            
            // Team 2 (Blue Tigers) - Smart AI
            { x: 700, y: 250, team: 2, controlled: false, color: '#0080ff', role: 'defender', size: 18, glow: '#00ccff' },
            { x: 600, y: 300, team: 2, controlled: false, color: '#0080ff', role: 'attacker', size: 18, glow: '#00ccff' }
        ];
    }
    
    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });
    }
    
    update() {
        if (!this.gameRunning) return;
        
        this.updatePlayer();
        this.updateAI();
        this.updateBall();
        this.checkCollisions();
        this.checkGoals();
    }
    
    updatePlayer() {
        const speed = 3;
        
        // Control all Team 1 players
        this.players.forEach(player => {
            if (player.team !== 1) return;
            
            let moveX = 0, moveY = 0;
            
            if (player.role === 'player1') {
                if (this.keys['w']) moveY = -speed;
                if (this.keys['s']) moveY = speed;
                if (this.keys['a']) moveX = -speed;
                if (this.keys['d']) moveX = speed;
            } else if (player.role === 'player2') {
                if (this.keys['i']) moveY = -speed;
                if (this.keys['k']) moveY = speed;
                if (this.keys['j']) moveX = -speed;
                if (this.keys['l']) moveX = speed;
            } else if (player.role === 'player3') {
                if (this.keys['arrowup']) moveY = -speed;
                if (this.keys['arrowdown']) moveY = speed;
                if (this.keys['arrowleft']) moveX = -speed;
                if (this.keys['arrowright']) moveX = speed;
            }
            
            player.x += moveX;
            player.y += moveY;
            
            // Keep player in bounds
            player.x = Math.max(20, Math.min(780, player.x));
            player.y = Math.max(20, Math.min(580, player.y));
            
            // Kick ball
            const kickKey = player.role === 'player1' ? ' ' : 
                           player.role === 'player2' ? 'u' : 'enter';
            
            if (this.keys[kickKey]) {
                const dx = this.ball.x - player.x;
                const dy = this.ball.y - player.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 30) {
                    this.ball.vx = dx * 0.3;
                    this.ball.vy = dy * 0.3;
                }
            }
        });
    }
    
    updateAI() {
        this.players.forEach(player => {
            if (player.team !== 2) return; // Only AI team
            
            const speed = 2.5;
            const ballDx = this.ball.x - player.x;
            const ballDy = this.ball.y - player.y;
            const ballDistance = Math.sqrt(ballDx * ballDx + ballDy * ballDy);
            
            if (player.role === 'defender') {
                // Defender stays back and intercepts
                const targetX = Math.min(650, this.ball.x + 100);
                const targetY = this.ball.y;
                
                const dx = targetX - player.x;
                const dy = targetY - player.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance > 10) {
                    player.x += (dx / distance) * speed;
                    player.y += (dy / distance) * speed;
                }
            } else {
                // Attacker goes for ball aggressively
                if (ballDistance > 5) {
                    player.x += (ballDx / ballDistance) * speed;
                    player.y += (ballDy / ballDistance) * speed;
                }
            }
            
            // Keep AI in bounds
            player.x = Math.max(20, Math.min(780, player.x));
            player.y = Math.max(20, Math.min(580, player.y));
            
            // Smart AI kick
            if (ballDistance < 25) {
                const goalDx = 0 - this.ball.x; // Aim for left goal
                const goalDy = 300 - this.ball.y;
                
                this.ball.vx += goalDx * 0.015;
                this.ball.vy += goalDy * 0.015;
            }
        });
    }
    
    updateBall() {
        // Add to trail
        this.ball.trail.push({ x: this.ball.x, y: this.ball.y });
        if (this.ball.trail.length > 8) this.ball.trail.shift();
        
        this.ball.x += this.ball.vx;
        this.ball.y += this.ball.vy;
        
        // Create speed particles
        if (Math.abs(this.ball.vx) > 1 || Math.abs(this.ball.vy) > 1) {
            this.particles.push({
                x: this.ball.x - this.ball.vx * 2,
                y: this.ball.y - this.ball.vy * 2,
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2,
                life: 20,
                color: '#ffffff'
            });
        }
        
        // Friction
        this.ball.vx *= 0.98;
        this.ball.vy *= 0.98;
        
        // Bounce off walls
        if (this.ball.x <= this.ball.radius || this.ball.x >= 800 - this.ball.radius) {
            this.ball.vx *= -0.8;
            this.createBounceEffect(this.ball.x, this.ball.y);
        }
        if (this.ball.y <= this.ball.radius || this.ball.y >= 600 - this.ball.radius) {
            this.ball.vy *= -0.8;
            this.createBounceEffect(this.ball.x, this.ball.y);
        }
        
        // Keep ball in bounds
        this.ball.x = Math.max(this.ball.radius, Math.min(800 - this.ball.radius, this.ball.x));
        this.ball.y = Math.max(this.ball.radius, Math.min(600 - this.ball.radius, this.ball.y));
    }
    
    checkCollisions() {
        this.players.forEach(player => {
            const dx = this.ball.x - player.x;
            const dy = this.ball.y - player.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 20) {
                this.ball.vx += dx * 0.1;
                this.ball.vy += dy * 0.1;
            }
        });
    }
    
    checkGoals() {
        // Left goal (Team 2 scores)
        if (this.ball.x <= 0 && this.ball.y > 200 && this.ball.y < 400) {
            this.score.team2++;
            this.createGoalEffect(50, 300, '#00ccff');
            this.resetBall();
        }
        
        // Right goal (Team 1 scores)
        if (this.ball.x >= 800 && this.ball.y > 200 && this.ball.y < 400) {
            this.score.team1++;
            this.createGoalEffect(750, 300, '#ff6600');
            this.resetBall();
        }
        
        document.getElementById('score').textContent = `🏆 Score: ${this.score.team1}-${this.score.team2}`;
    }
    
    resetBall() {
        this.ball.x = 400;
        this.ball.y = 300;
        this.ball.vx = 0;
        this.ball.vy = 0;
    }
    
    drawTiger(x, y, player) {
        const ctx = this.ctx;
        
        // Glow effect
        ctx.shadowColor = player.glow;
        ctx.shadowBlur = 15;
        
        // Tiger body with gradient
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, player.size);
        gradient.addColorStop(0, player.color);
        gradient.addColorStop(1, player.color + '80');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, player.size, 0, Math.PI * 2);
        ctx.fill();
        
        // Tiger stripes with glow
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        ctx.shadowBlur = 5;
        ctx.beginPath();
        for (let i = 0; i < 3; i++) {
            const angle = (i * Math.PI * 2) / 3;
            const sx = x + Math.cos(angle) * 8;
            const sy = y + Math.sin(angle) * 8;
            ctx.arc(sx, sy, 4, 0, Math.PI);
        }
        ctx.stroke();
        
        // Tiger ears
        ctx.fillStyle = player.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(x - 12, y - 15, 6, 0, Math.PI * 2);
        ctx.arc(x + 12, y - 15, 6, 0, Math.PI * 2);
        ctx.fill();
        
        // Glowing eyes
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(x - 6, y - 4, 3, 0, Math.PI * 2);
        ctx.arc(x + 6, y - 4, 3, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#ff0000';
        ctx.shadowBlur = 5;
        ctx.beginPath();
        ctx.arc(x - 6, y - 4, 1.5, 0, Math.PI * 2);
        ctx.arc(x + 6, y - 4, 1.5, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.shadowBlur = 0;
    }
    
    render() {
        // Clear with gradient background
        const gradient = this.ctx.createLinearGradient(0, 0, 0, 600);
        gradient.addColorStop(0, '#2d5a3d');
        gradient.addColorStop(1, '#1a3d26');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, 800, 600);
        
        // Draw field with glow
        this.ctx.strokeStyle = '#00ff88';
        this.ctx.lineWidth = 3;
        this.ctx.shadowColor = '#00ff88';
        this.ctx.shadowBlur = 10;
        
        // Center line
        this.ctx.beginPath();
        this.ctx.moveTo(400, 0);
        this.ctx.lineTo(400, 600);
        this.ctx.stroke();
        
        // Center circle
        this.ctx.beginPath();
        this.ctx.arc(400, 300, 60, 0, Math.PI * 2);
        this.ctx.stroke();
        
        // Goals with glow
        this.ctx.strokeRect(0, 200, 60, 200);
        this.ctx.strokeRect(740, 200, 60, 200);
        
        // Draw ball trail
        this.ball.trail.forEach((pos, i) => {
            const alpha = i / this.ball.trail.length;
            this.ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.5})`;
            this.ctx.beginPath();
            this.ctx.arc(pos.x, pos.y, this.ball.radius * alpha, 0, Math.PI * 2);
            this.ctx.fill();
        });
        
        // Draw particles
        this.updateParticles();
        
        // Draw goal effects
        this.updateGoalEffects();
        
        // Draw players (tigers)
        this.players.forEach(player => {
            this.drawTiger(player.x, player.y, player);
        });
        
        // Draw ball with glow
        this.ctx.shadowColor = '#ffffff';
        this.ctx.shadowBlur = 20;
        
        const ballGradient = this.ctx.createRadialGradient(
            this.ball.x - 4, this.ball.y - 4, 0,
            this.ball.x, this.ball.y, this.ball.radius
        );
        ballGradient.addColorStop(0, '#ffffff');
        ballGradient.addColorStop(1, '#cccccc');
        
        this.ctx.fillStyle = ballGradient;
        this.ctx.beginPath();
        this.ctx.arc(this.ball.x, this.ball.y, this.ball.radius, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Ball pattern
        this.ctx.strokeStyle = '#000';
        this.ctx.lineWidth = 2;
        this.ctx.shadowBlur = 0;
        this.ctx.beginPath();
        this.ctx.arc(this.ball.x, this.ball.y, this.ball.radius * 0.6, 0, Math.PI * 2);
        this.ctx.moveTo(this.ball.x - this.ball.radius * 0.6, this.ball.y);
        this.ctx.lineTo(this.ball.x + this.ball.radius * 0.6, this.ball.y);
        this.ctx.moveTo(this.ball.x, this.ball.y - this.ball.radius * 0.6);
        this.ctx.lineTo(this.ball.x, this.ball.y + this.ball.radius * 0.6);
        this.ctx.stroke();
    }
    
    gameLoop() {
        this.update();
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
    
    startTimer() {
        const timer = setInterval(() => {
            this.gameTime--;
            document.getElementById('timer').textContent = `⏱️ Time: ${this.gameTime}s`;
            
            if (this.gameTime <= 0) {
                this.gameRunning = false;
                clearInterval(timer);
                this.endGame();
            }
        }, 1000);
    }
    
    createBounceEffect(x, y) {
        for (let i = 0; i < 8; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 6,
                vy: (Math.random() - 0.5) * 6,
                life: 30,
                color: '#00ff88'
            });
        }
    }
    
    createGoalEffect(x, y, color) {
        for (let i = 0; i < 20; i++) {
            this.goalEffect.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                life: 60,
                color: color,
                size: Math.random() * 8 + 4
            });
        }
    }
    
    updateParticles() {
        this.particles = this.particles.filter(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.life--;
            p.vx *= 0.98;
            p.vy *= 0.98;
            
            const alpha = p.life / 30;
            this.ctx.fillStyle = p.color + Math.floor(alpha * 255).toString(16).padStart(2, '0');
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
            this.ctx.fill();
            
            return p.life > 0;
        });
    }
    
    updateGoalEffects() {
        this.goalEffect = this.goalEffect.filter(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.life--;
            p.vx *= 0.95;
            p.vy *= 0.95;
            
            const alpha = p.life / 60;
            this.ctx.shadowColor = p.color;
            this.ctx.shadowBlur = 15;
            this.ctx.fillStyle = p.color + Math.floor(alpha * 255).toString(16).padStart(2, '0');
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
            this.ctx.fill();
            
            return p.life > 0;
        });
        this.ctx.shadowBlur = 0;
    }
    
    endGame() {
        const ctx = this.ctx;
        
        // Animated background
        const gradient = ctx.createRadialGradient(400, 300, 0, 400, 300, 400);
        gradient.addColorStop(0, 'rgba(0, 0, 0, 0.9)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0.7)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 800, 600);
        
        // Glowing text
        ctx.shadowColor = '#00ff88';
        ctx.shadowBlur = 20;
        ctx.fillStyle = '#00ff88';
        ctx.font = '56px Orbitron';
        ctx.textAlign = 'center';
        ctx.fillText('⚡ GAME OVER! ⚡', 400, 200);
        
        ctx.shadowBlur = 15;
        ctx.font = '36px Orbitron';
        const winner = this.score.team1 > this.score.team2 ? '🔥 Orange Tigers Win! 🔥' : 
                      this.score.team2 > this.score.team1 ? '❄️ Blue Tigers Win! ❄️' : '🤝 Epic Tie Game! 🤝';
        ctx.fillStyle = this.score.team1 > this.score.team2 ? '#ff6600' : 
                       this.score.team2 > this.score.team1 ? '#00ccff' : '#ffffff';
        ctx.fillText(winner, 400, 280);
        
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#ffffff';
        ctx.font = '28px Orbitron';
        ctx.fillText(`🏆 Final Score: ${this.score.team1} - ${this.score.team2} 🏆`, 400, 350);
        
        ctx.font = '20px Orbitron';
        ctx.fillText('🔄 Refresh to play again 🔄', 400, 420);
        
        ctx.shadowBlur = 0;
    }
}

// Start the game
new BoosterSoccer();