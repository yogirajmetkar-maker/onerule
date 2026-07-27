const startBtn = document.getElementById("startBtn");
const retryBtn = document.getElementById("retryBtn");

const continueBtn = document.getElementById("continueBtn");

const usernameScreen =
    document.getElementById("usernameScreen");

const usernameInput =
    document.getElementById("usernameInput");

const usernameError =
    document.getElementById("usernameError");

let currentUsername = "";

const homeScreen = document.getElementById("homeScreen");
const gameScreen = document.getElementById("gameScreen");
const gameOverScreen = document.getElementById("gameOver");

const gameArea = document.getElementById("gameArea");
const player = document.getElementById("player");

const timerElement = document.getElementById("timer");
const finalScore = document.getElementById("finalScore");
const bestScoreElement = document.getElementById("bestScore");
const bestMessage = document.getElementById("bestMessage");

const leaderboardBtn =
    document.getElementById("leaderboardBtn");

const leaderboardScreen =
    document.getElementById("leaderboardScreen");

const leaderboardList =
    document.getElementById("leaderboardList");

const playAgainBtn =
    document.getElementById("playAgainBtn");

const globalRank =
    document.getElementById("globalRank");

let gameRunning = false;
let startTime;
let enemies = [];
let animationId;

let lastDifficultyLevel = 0;


// ================================
// BEST SCORE
// ================================

let bestScore =
    parseFloat(localStorage.getItem("bestScore")) || 0;

bestScoreElement.textContent = bestScore.toFixed(2);


// ================================
// BUTTONS
// ================================

startBtn.addEventListener("click", showUsernameScreen);
retryBtn.addEventListener("click", startGame);

leaderboardBtn.addEventListener(
    "click",
    showLeaderboard
);

playAgainBtn.addEventListener(
    "click",
    startGame
);


function showUsernameScreen() {

    homeScreen.style.display = "none";

    usernameScreen.style.display = "block";

    usernameInput.focus();
}


continueBtn.addEventListener("click", confirmUsername);


usernameInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {
        confirmUsername();
    }

});


function confirmUsername() {

    const username = usernameInput.value.trim();

    if (username.length < 3) {

        usernameError.textContent =
            "Username must be at least 3 characters.";

        return;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {

        usernameError.textContent =
            "Use only letters, numbers and _";

        return;
    }

    currentUsername = username;

    usernameError.textContent = "";

    usernameScreen.style.display = "none";

    startGame();
}

// ================================
// START GAME
// ================================

function startGame() {

globalRank.textContent = "#--";

    homeScreen.style.display = "none";
    gameOverScreen.style.display = "none";

    gameScreen.style.display = "block";

    removeEnemies();

    resetPlayer();

    lastDifficultyLevel = 0;

    gameRunning = true;

    startTime = performance.now();

    // Start with 2 enemies
    createEnemy();
    createEnemy();

    animationId = requestAnimationFrame(gameLoop);
}


// ================================
// PLAYER MOVEMENT
// ================================

function movePlayer(clientX, clientY) {

    if (!gameRunning) return;

    const rect = gameArea.getBoundingClientRect();

    const playerSize = 22;
    const radius = playerSize / 2;

    let x = clientX - rect.left;
    let y = clientY - rect.top;


    // Keep player completely inside arena

    x = Math.max(
        radius,
        Math.min(x, gameArea.clientWidth - radius)
    );

    y = Math.max(
        radius,
        Math.min(y, gameArea.clientHeight - radius)
    );


    player.style.left = x + "px";
    player.style.top = y + "px";
}


// ================================
// DESKTOP MOUSE
// ================================

gameArea.addEventListener("mousemove", (event) => {

    movePlayer(
        event.clientX,
        event.clientY
    );

});


// ================================
// MOBILE TOUCH
// ================================

gameArea.addEventListener(
    "touchmove",
    (event) => {

        event.preventDefault();

        if (!gameRunning) return;

        const touch = event.touches[0];

        movePlayer(
            touch.clientX,
            touch.clientY
        );

    },
    { passive: false }
);


// ================================
// RESET PLAYER
// ================================

function resetPlayer() {

    player.style.left = "50%";
    player.style.top = "50%";
}


// ================================
// CREATE ENEMY
// ================================

function createEnemy() {

    const enemy = document.createElement("div");

    enemy.classList.add("enemy");

    const size = 35;

    const maxX = gameArea.clientWidth - size;
    const maxY = gameArea.clientHeight - size;


    let x;
    let y;


    // Player starts in the centre
    const centerX = gameArea.clientWidth / 2;
    const centerY = gameArea.clientHeight / 2;


    // Keep new enemies away from starting position

    do {

        x = Math.random() * maxX;
        y = Math.random() * maxY;

    } while (

        Math.abs(x - centerX) < 120 &&
        Math.abs(y - centerY) < 120

    );


    enemy.style.left = x + "px";
    enemy.style.top = y + "px";


    gameArea.appendChild(enemy);


    enemies.push({

        element: enemy,

        x: x,
        y: y,

        dx:
            (Math.random() > 0.5 ? 1 : -1) * 2.5,

        dy:
            (Math.random() > 0.5 ? 1 : -1) * 2.5

    });
}


// ================================
// DIFFICULTY SYSTEM
// ================================

function updateDifficulty(seconds) {

    // Increase difficulty every 10 seconds

    const level = Math.floor(seconds / 10);


    if (level > lastDifficultyLevel) {

        lastDifficultyLevel = level;


        // Add another red enemy

        createEnemy();


        // Increase speed of every enemy

        enemies.forEach(enemy => {

            enemy.dx *= 1.15;
            enemy.dy *= 1.15;

        });


        showWarning(level);
    }
}


// ================================
// LEVEL WARNING
// ================================

function showWarning(level) {

    const warning =
        document.createElement("div");

    warning.classList.add(
        "difficulty-warning"
    );


    warning.textContent =
        "LEVEL " + (level + 1);


    gameArea.appendChild(warning);


    setTimeout(() => {

        warning.remove();

    }, 1000);
}


// ================================
// MAIN GAME LOOP
// ================================

function gameLoop() {

    if (!gameRunning) return;


    const currentTime =
        performance.now();


    const seconds =
        (currentTime - startTime) / 1000;


    timerElement.textContent =
        seconds.toFixed(2);


    updateDifficulty(seconds);

    moveEnemies();

    checkCollision();


    animationId =
        requestAnimationFrame(gameLoop);
}


// ================================
// MOVE ENEMIES
// ================================

function moveEnemies() {

    enemies.forEach(enemy => {

        enemy.x += enemy.dx;
        enemy.y += enemy.dy;


        const size = 35;


        // Left / Right wall

        if (
            enemy.x <= 0 ||
            enemy.x >= gameArea.clientWidth - size
        ) {

            enemy.dx *= -1;

            // Prevent enemy getting outside
            enemy.x = Math.max(
                0,
                Math.min(
                    enemy.x,
                    gameArea.clientWidth - size
                )
            );
        }


        // Top / Bottom wall

        if (
            enemy.y <= 0 ||
            enemy.y >= gameArea.clientHeight - size
        ) {

            enemy.dy *= -1;

            enemy.y = Math.max(
                0,
                Math.min(
                    enemy.y,
                    gameArea.clientHeight - size
                )
            );
        }


        enemy.element.style.left =
            enemy.x + "px";

        enemy.element.style.top =
            enemy.y + "px";

    });
}


// ================================
// COLLISION DETECTION
// ================================

function checkCollision() {

    const playerRect =
        player.getBoundingClientRect();


    enemies.forEach(enemy => {

        const enemyRect =
            enemy.element.getBoundingClientRect();


        if (

            playerRect.left < enemyRect.right &&

            playerRect.right > enemyRect.left &&

            playerRect.top < enemyRect.bottom &&

            playerRect.bottom > enemyRect.top

        ) {

            endGame();

        }

    });
}


// ================================
// GAME OVER
// ================================

function endGame() {

    if (!gameRunning) return;


    gameRunning = false;


    cancelAnimationFrame(animationId);


    const score =
        (performance.now() - startTime) / 1000;


    finalScore.textContent =
        score.toFixed(2);

   saveScore(score).then(() => {
       loadPlayerRank();
   });


    // New personal record

    if (score > bestScore) {

        bestScore = score;


        localStorage.setItem(
            "bestScore",
            bestScore
        );


        bestMessage.textContent =
            "🔥 NEW PERSONAL BEST";

    }

    else {

        bestMessage.textContent =
            "BEST: " +
            bestScore.toFixed(2) +
            "s";

    }


    bestScoreElement.textContent =
        bestScore.toFixed(2);


    gameScreen.style.display =
        "none";

    gameOverScreen.style.display =
        "block";
}


// ================================
// REMOVE OLD ENEMIES
// ================================

function removeEnemies() {

    enemies.forEach(enemy => {

        enemy.element.remove();

    });


    enemies = [];
}
// ================================
// SAVE SCORE TO SERVER
// ================================

async function saveScore(score) {

    try {

        const response = await fetch("/api/scores", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                username: currentUsername,
                score: score
            })
        });

        if (!response.ok) {
            throw new Error("Failed to save score");
        }

        console.log("Score saved!");

    } catch (error) {

        console.error(
            "Could not save score:",
            error
        );
    }
}
async function showLeaderboard() {

    gameOverScreen.style.display = "none";

    leaderboardScreen.style.display = "block";

    leaderboardList.innerHTML = "Loading...";

    try {

        const response =
            await fetch("/api/leaderboard");

        if (!response.ok) {
            throw new Error("Could not load leaderboard");
        }

        const scores =
            await response.json();

        leaderboardList.innerHTML = "";

        if (scores.length === 0) {

            leaderboardList.innerHTML =
                '<div class="empty-leaderboard">No scores yet.</div>';

            return;
        }

        scores.forEach((score, index) => {

            const row =
                document.createElement("div");

            row.classList.add(
                "leaderboard-row"
            );

            row.innerHTML = `
                <span class="rank">
                    #${index + 1}
                </span>

                <span class="leaderboard-name">
                    ${escapeHtml(score.username)}
                </span>

                <span class="leaderboard-score">
                    ${Number(score.score).toFixed(2)}s
                </span>
            `;

            leaderboardList.appendChild(row);
        });

    } catch (error) {

        console.error(error);

        leaderboardList.innerHTML =
            '<div class="empty-leaderboard">Could not load leaderboard.</div>';
    }
}


function escapeHtml(text) {

    const div =
        document.createElement("div");

    div.textContent = text;

    return div.innerHTML;
}

async function loadPlayerRank() {

    try {

        const response = await fetch(
            "/api/rank/" +
            encodeURIComponent(currentUsername)
        );

        if (!response.ok) {
            throw new Error("Could not get rank");
        }

        const rank = await response.json();

        globalRank.textContent = "#" + rank;

    } catch (error) {

        console.error(error);

        globalRank.textContent = "#--";
    }
}