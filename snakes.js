const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');

canvas.width = 800;
canvas.height = 600;

const GRID = 20;
let snake = [];
let bug = { x: 0, y: 0, timer: 0 };
let trails = []; // For realistic sand displacement
let direction = 'RIGHT';
let nextDir = 'RIGHT';
let score = 0;
let gameSpeed = 100;

function init() {
    snake = [
        {x: 140, y: 200}, {x: 120, y: 200}, {x: 100, y: 200}, 
        {x: 80, y: 200}, {x: 60, y: 200}
    ];
    score = 0;
    spawnBug();
    requestAnimationFrame(loop);
}

function spawnBug() {
    bug.x = Math.floor(Math.random() * (canvas.width / GRID)) * GRID;
    bug.y = Math.floor(Math.random() * (canvas.height / GRID)) * GRID;
}

function drawBug() {
    ctx.save();
    ctx.translate(bug.x + 10, bug.y + 10);
    // Subtle "jitter" to look like a nervous insect
    ctx.rotate(Math.sin(Date.now() / 40) * 0.1);

    // Body segments
    ctx.fillStyle = "#1e130c";
    ctx.beginPath();
    ctx.ellipse(-3, 0, 7, 5, 0, 0, Math.PI * 2); // Main body
    ctx.ellipse(5, 0, 4, 3, 0, 0, Math.PI * 2);  // Head
    ctx.fill();

    // Leg scuttle animation
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 1.2;
    for (let i = -1; i <= 1; i++) {
        let scuttle = Math.sin(Date.now() / 60 + i) * 4;
        ctx.moveTo(0, i * 4); ctx.lineTo(scuttle, i * 10);
    }
    ctx.stroke();
    ctx.restore();
}

function drawSnake() {
    // 1. Draw sand trails (indentations)
    trails.forEach((t, i) => {
        ctx.fillStyle = `rgba(0, 0, 0, ${t.alpha})`;
        ctx.beginPath();
        ctx.arc(t.x + 10, t.y + 10, 8, 0, Math.PI * 2);
        ctx.fill();
        t.alpha -= 0.01;
        if (t.alpha <= 0) trails.splice(i, 1);
    });

    // 2. Draw Snake segments
    snake.forEach((seg, i) => {
        const isHead = i === 0;
        // Tapering logic: body gets thinner toward the tail
        const sizeDim = isHead ? 18 : 18 - (i * 0.8);
        const radius = Math.max(4, sizeDim / 2);
        const offset = (20 - sizeDim) / 2;

        // Radial gradient for 3D skin texture
        let grad = ctx.createRadialGradient(seg.x + 10, seg.y + 10, 2, seg.x + 10, seg.y + 10, 10);
        if (isHead) {
            grad.addColorStop(0, '#4b2c11'); // Darker head
            grad.addColorStop(1, '#241408');
        } else {
            grad.addColorStop(0, '#c2a378'); // Sandy scales
            grad.addColorStop(1, '#6b4423');
        }

        // Segment Shadow
        ctx.shadowColor = "rgba(0,0,0,0.5)";
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 5;

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(seg.x + offset, seg.y + offset, sizeDim, sizeDim, radius);
        ctx.fill();
        
        ctx.shadowBlur = 0; // Reset shadow

        if (isHead) {
            // Predator Eyes (Vertical slit pupils)
            ctx.fillStyle = "#ffdf00";
            ctx.fillRect(seg.x + 13, seg.y + 5, 2, 4);
            ctx.fillRect(seg.x + 13, seg.y + 11, 2, 4);
            
            // Random tongue flick
            if (Math.random() > 0.94) {
                ctx.strokeStyle = "#aa0000";
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(seg.x + 20, seg.y + 10);
                ctx.lineTo(seg.x + 30, seg.y + 10);
                ctx.lineTo(seg.x + 34, seg.y + 7);
                ctx.moveTo(seg.x + 30, seg.y + 10);
                ctx.lineTo(seg.x + 34, seg.y + 13);
                ctx.stroke();
            }
        }
    });
}

function updateBug() {
    if (Date.now() > bug.timer) {
        // Move bug randomly to mimic a "scuttling" desert insect
        const moves = [GRID, -GRID, 0];
        let dx = moves[Math.floor(Math.random() * 3)];
        let dy = moves[Math.floor(Math.random() * 3)];
        
        if (bug.x + dx >= 0 && bug.x + dx < canvas.width) bug.x += dx;
        if (bug.y + dy >= 0 && bug.y + dy < canvas.height) bug.y += dy;
        
        bug.timer = Date.now() + (Math.random() * 1000 + 400);
    }
}

let lastTime = 0;
function loop(time) {
    if (time - lastTime > gameSpeed) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        updateBug();
        
        direction = nextDir;
        const head = {x: snake[0].x, y: snake[0].y};
        if (direction === 'UP') head.y -= GRID;
        if (direction === 'DOWN') head.y += GRID;
        if (direction === 'LEFT') head.x -= GRID;
        if (direction === 'RIGHT') head.x += GRID;

        // Leave a sand trail where the tail was
        trails.push({x: snake[snake.length-1].x, y: snake[snake.length-1].y, alpha: 0.2});

        snake.unshift(head);

        if (head.x === bug.x && head.y === bug.y) {
            score += 15;
            scoreElement.innerText = "Score: " + score;
            spawnBug();
        } else {
            snake.pop();
        }

        drawBug();
        drawSnake();

        if (checkCollision()) {
            alert("The predator has perished in the dunes. Score: " + score);
            location.reload();
            return;
        }
        lastTime = time;
    }
    requestAnimationFrame(loop);
}

function checkCollision() {
    const head = snake[0];
    if (head.x < 0 || head.x >= canvas.width || head.y < 0 || head.y >= canvas.height) return true;
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) return true;
    }
    return false;
}

document.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' && direction !== 'DOWN') nextDir = 'UP';
    if (e.key === 'ArrowDown' && direction !== 'UP') nextDir = 'DOWN';
    if (e.key === 'ArrowLeft' && direction !== 'RIGHT') nextDir = 'LEFT';
    if (e.key === 'ArrowRight' && direction !== 'LEFT') nextDir = 'RIGHT';
});

init();