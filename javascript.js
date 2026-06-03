const canvas = document.getElementById('mazeCanvas');
const ctx = canvas.getContext('2d');

// --- AUDIO SYSTEM ---
let hasUserActivatedAudio = false;
let hasStartedAudio = false;
let hasPlayedGameOverSound = false;
let soundTimers = {};

const gameSounds = {
    startMusic: new Audio('./audio/02-Start-Music.mp3'),
    waka: new Audio('./audio/03-PAC-MAN-Eating-dots.mp3'),
    gameover: new Audio('./audio/15-Fail.mp3'),
    theme: new Audio('./audio/16-Coffee-Break-Music.mp3')
};

Object.values(gameSounds).forEach(sound => {
    sound.preload = 'auto';
    sound.volume = 0.3;
});

function markAudioActivated() {
    hasUserActivatedAudio = true;
}

function stopSound(soundName) {
    const sound = gameSounds[soundName];
    if (!sound) return;

    clearTimeout(soundTimers[soundName]);
    sound.pause();
    sound.currentTime = 0;
}

function playSound(soundName, maxDurationMs) {
    if (!hasUserActivatedAudio) return false;

    const sound = gameSounds[soundName];
    if (!sound) return false;

    stopSound(soundName);
    sound.currentTime = 0;
    sound.play().catch(() => {});

    if (maxDurationMs) {
        soundTimers[soundName] = setTimeout(() => {
            stopSound(soundName);
        }, maxDurationMs);
    }

    return true;
}

window.addEventListener('keydown', markAudioActivated, { capture: true });
window.addEventListener('pointerdown', markAudioActivated, { capture: true });

// --- 1. GAME SETTINGS ---
const tileSize = 25;
const topMargin = 60;
let score = 0;
let moveSpeed = 100; // Delay in ms (Lower = Pac-Man moves faster)
let lastMove = 0;

// Let game over be false.
let isGameOver = false;

// --- POWERUP SYSTEM ---
const baseMoveSpeed = 100; // Store original speed for resets
let pointMultiplier = 1; // For 2x or 3x points
let isGhostEater = false; // Can eat ghosts
let ghostEaterEndTime = 0; // When ghost eater mode ends
let speedBoostEndTime = 0; // When speed boost ends
let speedDebuffEndTime = 0; // When speed debuff ends

// --- POWERUP ANIMATION (SLOT MACHINE) ---
const powerupNames = ['Speed Boost', 'Speed Debuff', 'Ghost Eater', '2x Points', '3x Points'];
const powerupEmojis = ['🚀', '🐢', '👻', '⭐', '⭐⭐⭐'];
let isAnimatingPowerup = false;
let powerupAnimationStart = 0;
let selectedPowerupIndex = 0;
let animationDuration = 6600; // 6.6 seconds for animation

// --- 2. THE MAZE DATA ---
// 1 = Wall, 0 = Dot, null = Empty
const maze = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1],
    [1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // TUNNEL
    [1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1],
    [1, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 1],
    [1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
];

canvas.width = maze[0].length * tileSize;
canvas.height = (maze.length * tileSize) + topMargin;

// --- 3. THE CHARACTERS ---
let pacman = { x: 1, y: 1, radius: 10 };

let ghosts = [
    { x: 14, y: 10, color: "red", speed: 210, lastMove: 0 },
    { x: 13, y: 10, color: "cyan", speed: 230, lastMove: 0 },
    { x: 15, y: 10, color: "pink", speed: 190, lastMove: 0 }
];

// --- 4. PAC-MAN CONTROLS ---
window.addEventListener("keydown", (e) => {
    // Safety: If the game is over, don't let Pac-Man move anymore
    if (isGameOver) return;
    // Pause during powerup animation
    if (isAnimatingPowerup) return;
    
    const now = Date.now();
    if (now - lastMove < moveSpeed) return;

    let nextX = pacman.x;
    let nextY = pacman.y;


    // Use "||" (which means or) to check for both keys
    if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        nextY--;
    }
    if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
        nextY++;
    }
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        nextX--;
    }
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        nextX++;
    }

    // Tunneling
    if (nextX < 0) nextX = maze[0].length - 1;
    if (nextX >= maze[0].length) nextX = 0;

    // Collision & Movement
    if (maze[nextY] !== undefined && maze[nextY][nextX] !== 1) {
        let startedAudioThisMove = false;

        if (!hasStartedAudio) {
            startedAudioThisMove = playSound('startMusic');
            hasStartedAudio = startedAudioThisMove;
        }

        pacman.x = nextX;
        pacman.y = nextY;
        lastMove = now;

        // Eat Dot
        if (maze[pacman.y][pacman.x] === 0) {
            maze[pacman.y][pacman.x] = null;
            score += pointMultiplier;
            if (!startedAudioThisMove) {
                playSound('waka', 250);
            }
        }
        
        // Eat Big Ball (Powerup)
        if (maze[pacman.y][pacman.x] === 2) {
            maze[pacman.y][pacman.x] = null;
            triggerRandomPowerup();
        }
    }
});

// Function to trigger a random powerup (5 equal chances) - starts animation
function triggerRandomPowerup() {
    // Select a random powerup
    selectedPowerupIndex = Math.floor(Math.random() * powerupNames.length);
    
    // Start animation
    isAnimatingPowerup = true;
    powerupAnimationStart = Date.now();
}

// Function to actually activate the powerup after animation
function activatePowerup(index) {
    const now = Date.now();
    
    if (index === 0) {
        // Speed Boost - 2x faster for 10 seconds
        moveSpeed = baseMoveSpeed * 0.5;
        speedBoostEndTime = now + 10000;
        console.log('🚀 Speed Boost! 2x Faster for 10 seconds');
    } else if (index === 1) {
        // Speed Debuff - 1.5x slower for 5 seconds
        moveSpeed = baseMoveSpeed * 1.5;
        speedDebuffEndTime = now + 5000;
        console.log('🐢 Speed Debuff! 1.5x Slower for 5 seconds');
    } else if (index === 2) {
        // Ghost Eater - Can eat ghosts for 8 seconds
        isGhostEater = true;
        ghostEaterEndTime = now + 8000;
        console.log('👻 Ghost Eater Mode! You can eat ghosts for 8 seconds');
    } else if (index === 3) {
        // 2x points for rest of level
        pointMultiplier = 2;
        console.log('⭐ Double Points! 2x for rest of level');
    } else if (index === 4) {
        // 3x points for rest of level
        pointMultiplier = 3;
        console.log('⭐⭐⭐ Triple Points! 3x for rest of level');
    }
}

function moveGhosts() {
    const now = Date.now();
    ghosts.forEach(g => {
        if (now - g.lastMove > g.speed) {
            const dirs = [
                { x: 0, y: -1 }, { x: 0, y: 1 },
                { x: -1, y: 0 }, { x: 1, y: 0 }
            ];

            // 1. Filter out directions that hit walls
            let validDirs = dirs.filter(d => {
                let nX = g.x + d.x;
                let nY = g.y + d.y;
                return maze[nY] && maze[nY][nX] !== 1;
            });

            if (validDirs.length > 0) {
                // 2. 75% of the time, try to move toward Zac-Man
                if (Math.random() < 0.75) {
                    validDirs.sort((a, b) => {
                        let distA = Math.abs((g.x + a.x) - pacman.x) + Math.abs((g.y + a.y) - pacman.y);
                        let distB = Math.abs((g.x + b.x) - pacman.x) + Math.abs((g.y + b.y) - pacman.y);
                        return distA - distB;
                    });
                } else {
                    // 25% of the time, move randomly (makes them unpredictable)
                    validDirs.sort(() => Math.random() - 0.5);
                }

                let bestDir = validDirs[0];
                g.x += bestDir.x;
                g.y += bestDir.y;
                g.lastMove = now;
            }
        }
    });
}

// --- 6. DRAWING LOOP ---
function draw() {
    // Clear screen
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Maze & Dots
    for (let row = 0; row < maze.length; row++) {
        for (let col = 0; col < maze[row].length; col++) {
            const x = col * tileSize;
            const y = row * tileSize + topMargin;
            if (maze[row][col] === 1) {
                ctx.strokeStyle = "#2121ff";
                ctx.lineWidth = 3;
                ctx.strokeRect(x + 4, y + 4, tileSize - 8, tileSize - 8);
            } else if (maze[row][col] === 0) {
                ctx.fillStyle = "#57ff9a";
                ctx.beginPath();
                ctx.arc(x + tileSize / 2, y + tileSize / 2, 2, 0, Math.PI * 2);
                ctx.fill();
            } else if (maze[row][col] === 2) {
                // Draw big ball (powerup) as a larger circle - orange
                ctx.fillStyle = "#ff8c00";
                ctx.beginPath();
                ctx.arc(x + tileSize / 2, y + tileSize / 2, 5, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }

    // Move & Draw JimmyBobs (Ghosts)
    if (!isGameOver && !isAnimatingPowerup) {
        moveGhosts();
    }
    
    // Update powerup timers
    const now = Date.now();
    if (speedBoostEndTime > 0 && now >= speedBoostEndTime) {
        moveSpeed = baseMoveSpeed;
        speedBoostEndTime = 0;
    }
    if (speedDebuffEndTime > 0 && now >= speedDebuffEndTime) {
        moveSpeed = baseMoveSpeed;
        speedDebuffEndTime = 0;
    }
    if (ghostEaterEndTime > 0 && now >= ghostEaterEndTime) {
        isGhostEater = false;
        ghostEaterEndTime = 0;
    }
    
    ghosts.forEach((g, index) => {
        const gx = g.x * tileSize + tileSize / 2;
        const gy = g.y * tileSize + tileSize / 2 + topMargin;

        // Draw ghost with different appearance if in ghost eater mode
        if (isGhostEater) {
            ctx.fillStyle = "rgba(100, 100, 100, 0.5)"; // Faded if edible
            ctx.fillRect(gx - 8, gy - 8, 16, 16);
            ctx.strokeStyle = "#ff00ff"; // Magenta outline for edible ghosts
            ctx.lineWidth = 2;
            ctx.strokeRect(gx - 8, gy - 8, 16, 16);
        } else {
            ctx.fillStyle = g.color;
            ctx.fillRect(gx - 8, gy - 8, 16, 16); // Skull body
        }
        
        ctx.fillStyle = "white";
        ctx.fillRect(gx - 5, gy - 4, 3, 3); // Eyes
        ctx.fillRect(gx + 2, gy - 4, 3, 3);

        // Check Collision with Pac-Man
        if (g.x === pacman.x && g.y === pacman.y) {
            if (isGhostEater) {
                // Eat the ghost - respawn it at starting position
                ghosts[index] = { x: 14, y: 10, color: g.color, speed: g.speed, lastMove: 0 };
                score += 10 * pointMultiplier; // Eating a ghost gives 10 points
            } else {
                isGameOver = true;
                if (!hasPlayedGameOverSound) {
                    stopSound('waka');
                    stopSound('startMusic');
                    playSound('gameover');
                    hasPlayedGameOverSound = true;
                }
            }
        }
    });

    // Draw Zac-Man
    ctx.fillStyle = "yellow";
    ctx.beginPath();
    ctx.arc(pacman.x * tileSize + tileSize / 2, pacman.y * tileSize + tileSize / 2 + topMargin, pacman.radius, 0, Math.PI * 2);
    ctx.fill();

    // Draw Score
    ctx.fillStyle = "yellow";
    ctx.font = "bold 24px 'Courier New'";
    ctx.fillText("SCORE: " + score, canvas.width - 180, 40);
    
    // Draw active powerup status
    ctx.fillStyle = "cyan";
    ctx.font = "bold 16px 'Courier New'";
    let powerupDisplay = "Powerups: ";
    
    if (isGhostEater) {
        const timeLeft = Math.ceil((ghostEaterEndTime - Date.now()) / 1000);
        powerupDisplay += `Ghost Eater (${timeLeft}s) `;
    }
    if (speedBoostEndTime > 0 && Date.now() < speedBoostEndTime) {
        const timeLeft = Math.ceil((speedBoostEndTime - Date.now()) / 1000);
        powerupDisplay += `Speed Boost (${timeLeft}s) `;
    }
    if (speedDebuffEndTime > 0 && Date.now() < speedDebuffEndTime) {
        const timeLeft = Math.ceil((speedDebuffEndTime - Date.now()) / 1000);
        powerupDisplay += `Speed Debuff (${timeLeft}s) `;
    }
    if (pointMultiplier > 1) {
        powerupDisplay += `${pointMultiplier}x Points `;
    }
    
    if (powerupDisplay !== "Powerups: ") {
        ctx.fillText(powerupDisplay, 10, 40);
    }
    
    // Draw powerup animation (slot machine)
    if (isAnimatingPowerup) {
        const elapsedTime = Date.now() - powerupAnimationStart;
        const progress = Math.min(elapsedTime / animationDuration, 1);
        
        // Draw semi-transparent dark overlay
        ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Calculate spinning effect - starts fast and slows down
        const spinSpeed = Math.max(10, 100 * (1 - progress)); // Slows down as progress increases
        const displayIndex = Math.floor((Date.now() / spinSpeed) % powerupNames.length);
        
        // Draw slot machine box
        const boxWidth = 300;
        const boxHeight = 150;
        const boxX = (canvas.width - boxWidth) / 2;
        const boxY = (canvas.height - boxHeight) / 2;
        
        // Draw border
        ctx.fillStyle = "#FFD700"; // Gold border
        ctx.fillRect(boxX - 5, boxY - 5, boxWidth + 10, boxHeight + 10);
        
        // Draw main box
        ctx.fillStyle = "#1a1a1a";
        ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
        
        // Draw three spinning reels
        const reelWidth = 80;
        const reelHeight = 100;
        const reelSpacing = 20;
        const startX = boxX + (boxWidth - (reelWidth * 3 + reelSpacing * 2)) / 2;
        const startY = boxY + (boxHeight - reelHeight) / 2;
        
        for (let i = 0; i < 3; i++) {
            const reelX = startX + i * (reelWidth + reelSpacing);
            const reelY = startY;
            
            // Draw reel background
            ctx.fillStyle = "#000000";
            ctx.fillRect(reelX, reelY, reelWidth, reelHeight);
            ctx.strokeStyle = "#FFD700";
            ctx.lineWidth = 3;
            ctx.strokeRect(reelX, reelY, reelWidth, reelHeight);
            
            // Calculate which powerup to show on each reel
            let showIndex = displayIndex;
            if (i === 1) {
                // Middle reel is the one that's shown
                showIndex = displayIndex;
            } else if (i === 0) {
                // Left reel shows previous
                showIndex = (displayIndex - 1 + powerupNames.length) % powerupNames.length;
            } else {
                // Right reel shows next
                showIndex = (displayIndex + 1) % powerupNames.length;
            }
            
            // Draw the powerup
            ctx.fillStyle = (i === 1) ? "#FFFF00" : "#CCCCCC"; // Yellow for center reel, gray for others
            ctx.font = "bold 40px Arial";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(powerupEmojis[showIndex], reelX + reelWidth / 2, reelY + reelHeight / 2);
        }
        
        // Draw "JACKPOT!" text above if animation ending
        if (progress > 0.8) {
            ctx.fillStyle = `rgba(255, 215, 0, ${(progress - 0.8) * 5})`; // Fade in gold
            ctx.font = "bold 40px Arial";
            ctx.textAlign = "center";
            ctx.fillText("🎰 POWERUP! 🎰", canvas.width / 2, boxY - 40);
        }
        
        // If animation is done, activate the powerup
        if (progress >= 1) {
            isAnimatingPowerup = false;
            activatePowerup(selectedPowerupIndex);
        }
    }

    // Draw Game Over message if game is over
    if (isGameOver) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "red";
        ctx.font = "bold 48px 'Courier New'";
        ctx.textAlign = "center";
        ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 30);
        ctx.fillStyle = "yellow";
        ctx.font = "bold 24px 'Courier New'";
        ctx.fillText("Press SPACEBAR to restart", canvas.width / 2, canvas.height / 2 + 30);
        ctx.textAlign = "left";
    }

    requestAnimationFrame(draw);
}

// Make space bar restarts the game after Zac-Man was touched by a JimmyBob.
window.addEventListener("keydown", (e) => {
    // Check if the key is " " (Space) AND the game is actually over
    if (e.key === " " && isGameOver) {
        location.reload(); // This refreshes the page and restarts the game
        return;
    }

    // Safety: If the game is over, don't let Pac-Man move anymore
    if (isGameOver) return;
});

// Start the game
draw();
