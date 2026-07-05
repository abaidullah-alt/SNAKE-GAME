const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const scoreHistoryElement = document.getElementById('score-history');
const restartMessage = document.getElementById('restart-message');
const levelSelection = document.getElementById('level-selection');

// Canvas dimensions
canvas.width = 800;
canvas.height = 600;

// Snake and food images
const snakeHeadImg = new Image();
snakeHeadImg.src = 'snake-head.png'; // Replace with actual image path

const snakeBodyImg = new Image();
snakeBodyImg.src = 'snake-body.png'; // Replace with actual image path

const fruitImages = ['fruit.png']; // Replace with actual image paths
const currentFruitImg = new Image();

// Game variables
let snake = [];
let food = { x: 0, y: 0 };
let score = 0;
let direction = 'RIGHT';
let changingDirection = false;
let gameOver = false;
let gameSpeed = 150;

// Score history
let scoreHistory = [];

// Initialize the game
function initializeGame() {
  score = 0;
  direction = 'RIGHT';
  snake = [
    { x: 200, y: 200 },
    { x: 190, y: 200 },
    { x: 180, y: 200 }
  ];
  gameOver = false;
  changingDirection = false;
  restartMessage.classList.add('hidden');
  scoreElement.textContent = `Score: ${score}`;
  createFood();
  drawInitialScreen();
}

// Generate random food location
function createFood() {
  food.x = Math.floor(Math.random() * (canvas.width / 20)) * 20;
  food.y = Math.floor(Math.random() * (canvas.height / 20)) * 20;
  currentFruitImg.src = fruitImages[Math.floor(Math.random() * fruitImages.length)];
}

// Draw the initial screen
function drawInitialScreen() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawFood();
  drawSnake();
}

// Draw the snake
function drawSnake() {
  snake.forEach((segment, index) => {
    if (index === 0) {
      ctx.drawImage(snakeHeadImg, segment.x, segment.y, 20, 20);
    } else {
      ctx.drawImage(snakeBodyImg, segment.x, segment.y, 20, 20);
    }
  });
}

// Draw the food
function drawFood() {
  ctx.drawImage(currentFruitImg, food.x, food.y, 20, 20);
}

// Move the snake
function moveSnake() {
  const head = { ...snake[0] };
  switch (direction) {
    case 'UP': head.y -= 20; break;
    case 'DOWN': head.y += 20; break;
    case 'LEFT': head.x -= 20; break;
    case 'RIGHT': head.x += 20; break;
  }
  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score++;
    scoreElement.textContent = `Score: ${score}`;
    createFood();
  } else {
    snake.pop();
  }
}

// Check for collisions
function checkCollision() {
  const head = snake[0];
  if (head.x < 0 || head.x >= canvas.width || head.y < 0 || head.y >= canvas.height) return true;
  for (let i = 1; i < snake.length; i++) {
    if (head.x === snake[i].x && head.y === snake[i].y) return true;
  }
  return false;
}

// End the game
function endGame() {
  gameOver = true;
  restartMessage.classList.remove('hidden');
  scoreHistory.push(score);
  updateScoreHistory();
}

// Update score history display logic
function updateScoreHistory() {
  let historyHtml = 'Score History:<br>';
  scoreHistory.forEach((score, index) => {
    historyHtml += `Game ${index + 1}: ${score}<br>`;
  });
  scoreHistoryElement.innerHTML = historyHtml;
}

// Restart the game
function restartGame() {
  initializeGame();
  gameLoop();
}

// Set difficulty level
document.querySelectorAll('.level-button').forEach(button => {
  button.addEventListener('click', () => {
    const level = button.dataset.level;
    gameSpeed = level === 'easy' ? 200 : level === 'medium' ? 150 : 100;
    levelSelection.style.display = 'none';
    initializeGame();
    gameLoop();
  });
});

// Main game loop
function gameLoop() {
  if (gameOver) return;
  changingDirection = false;
  setTimeout(() => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawFood();
    moveSnake();
    drawSnake();
    if (checkCollision()) endGame();
    else gameLoop();
  }, gameSpeed);
}

// Handle keyboard input
document.addEventListener('keydown', event => {
  if (gameOver) {
    restartGame();
    return;
  }
  if (changingDirection) return;
  changingDirection = true;
  const key = event.key;
  if (key === 'ArrowUp' && direction !== 'DOWN') direction = 'UP';
  if (key === 'ArrowDown' && direction !== 'UP') direction = 'DOWN';
  if (key === 'ArrowLeft' && direction !== 'RIGHT') direction = 'LEFT';
  if (key === 'ArrowRight' && direction !== 'LEFT') direction = 'RIGHT';
});
