// Get canvas and context
const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

// Game objects
const game = {
    width: canvas.width,
    height: canvas.height,
    running: false,
    playerScore: 0,
    computerScore: 0
};

// Paddle object
const paddle = {
    width: 10,
    height: 80,
    speed: 5,
    x: 20,
    playerY: game.height / 2 - 40,
    computerY: game.height / 2 - 40
};

// Ball object
const ball = {
    x: game.width / 2,
    y: game.height / 2,
    radius: 8,
    speedX: 5,
    speedY: 5,
    maxSpeed: 8
};

// Input handling
const keys = {
    ArrowUp: false,
    ArrowDown: false,
    w: false,
    s: false
};

// Mouse position
let mouseY = game.height / 2;

// Event listeners
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'w') keys.ArrowUp = true;
    if (e.key === 'ArrowDown' || e.key === 's') keys.ArrowDown = true;
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'w') keys.ArrowUp = false;
    if (e.key === 'ArrowDown' || e.key === 's') keys.ArrowDown = false;
});

canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseY = e.clientY - rect.top;
});

// Button controls
document.getElementById('startBtn').addEventListener('click', toggleGame);
document.getElementById('resetBtn').addEventListener('click', resetScore);

function toggleGame() {
    game.running = !game.running;
    const btn = document.getElementById('startBtn');
    btn.textContent = game.running ? 'Pause Game' : 'Start Game';
    if (game.running) {
        gameLoop();
    }
}

function resetScore() {
    game.playerScore = 0;
    game.computerScore = 0;
    updateScore();
    ball.x = game.width / 2;
    ball.y = game.height / 2;
    ball.speedX = 5;
    ball.speedY = 5;
}

// Update player paddle position
function updatePlayerPaddle() {
    if (keys.ArrowUp || keys.w) {
        paddle.playerY = Math.max(0, paddle.playerY - paddle.speed);
    }
    if (keys.ArrowDown || keys.s) {
        paddle.playerY = Math.min(game.height - paddle.height, paddle.playerY + paddle.speed);
    }
    
    // Mouse control
    if (mouseY > 0 && mouseY < game.height) {
        paddle.playerY = Math.max(0, Math.min(game.height - paddle.height, mouseY - paddle.height / 2));
    }
}

// Update computer paddle (AI)
function updateComputerPaddle() {
    const computerCenter = paddle.computerY + paddle.height / 2;
    const ballCenter = ball.y;
    const difficulty = 0.08; // Slower for easier gameplay
    
    if (computerCenter < ballCenter - 35) {
        paddle.computerY = Math.min(game.height - paddle.height, paddle.computerY + paddle.speed * 0.8);
    } else if (computerCenter > ballCenter + 35) {
        paddle.computerY = Math.max(0, paddle.computerY - paddle.speed * 0.8);
    }
}

// Update ball position
function updateBall() {
    ball.x += ball.speedX;
    ball.y += ball.speedY;

    // Wall collision (top and bottom)
    if (ball.y - ball.radius < 0 || ball.y + ball.radius > game.height) {
        ball.speedY = -ball.speedY;
        ball.y = Math.max(ball.radius, Math.min(game.height - ball.radius, ball.y));
    }

    // Paddle collision detection
    checkPaddleCollision();

    // Out of bounds - score update
    if (ball.x - ball.radius < 0) {
        game.computerScore++;
        updateScore();
        resetBall();
    } else if (ball.x + ball.radius > game.width) {
        game.playerScore++;
        updateScore();
        resetBall();
    }
}

// Paddle collision detection
function checkPaddleCollision() {
    // Player paddle collision
    if (ball.x - ball.radius < paddle.x + paddle.width &&
        ball.y > paddle.playerY &&
        ball.y < paddle.playerY + paddle.height) {
        ball.speedX = Math.abs(ball.speedX);
        ball.x = paddle.x + paddle.width + ball.radius;
        
        // Add spin based on paddle collision point
        const collidePoint = ball.y - (paddle.playerY + paddle.height / 2);
        const collideNorm = collidePoint / (paddle.height / 2);
        ball.speedY = collideNorm * ball.maxSpeed;
        
        // Increase speed slightly
        if (Math.abs(ball.speedX) < ball.maxSpeed) {
            ball.speedX *= 1.05;
        }
    }

    // Computer paddle collision
    const computerPaddleX = game.width - paddle.width - 20;
    if (ball.x + ball.radius > computerPaddleX &&
        ball.y > paddle.computerY &&
        ball.y < paddle.computerY + paddle.height) {
        ball.speedX = -Math.abs(ball.speedX);
        ball.x = computerPaddleX - ball.radius;
        
        // Add spin based on paddle collision point
        const collidePoint = ball.y - (paddle.computerY + paddle.height / 2);
        const collideNorm = collidePoint / (paddle.height / 2);
        ball.speedY = collideNorm * ball.maxSpeed;
        
        // Increase speed slightly
        if (Math.abs(ball.speedX) < ball.maxSpeed) {
            ball.speedX *= 1.05;
        }
    }
}

// Reset ball to center
function resetBall() {
    ball.x = game.width / 2;
    ball.y = game.height / 2;
    ball.speedX = (Math.random() > 0.5 ? 1 : -1) * 5;
    ball.speedY = (Math.random() > 0.5 ? 1 : -1) * 5;
}

// Update score display
function updateScore() {
    document.getElementById('playerScore').textContent = game.playerScore;
    document.getElementById('computerScore').textContent = game.computerScore;
}

// Draw functions
function drawRect(x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
}

function drawCircle(x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
}

function drawCenterLine() {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(game.width / 2, 0);
    ctx.lineTo(game.width / 2, game.height);
    ctx.stroke();
    ctx.setLineDash([]);
}

function drawGame() {
    // Clear canvas
    drawRect(0, 0, game.width, game.height, '#000');

    // Draw center line
    drawCenterLine();

    // Draw paddles
    drawRect(paddle.x, paddle.playerY, paddle.width, paddle.height, '#00ff00');
    drawRect(game.width - paddle.width - 20, paddle.computerY, paddle.width, paddle.height, '#ff0066');

    // Draw ball
    drawCircle(ball.x, ball.y, ball.radius, '#fff');
}

// Game loop
function gameLoop() {
    if (!game.running) return;

    updatePlayerPaddle();
    updateComputerPaddle();
    updateBall();
    drawGame();

    requestAnimationFrame(gameLoop);
}

// Initialize
updateScore();
drawGame();
