    const canvas = document.getElementById("game-canvas");
    const ctx = canvas.getContext("2d");
    const leftBtn = document.getElementById("leftBtn");
    const rightBtn = document.getElementById("rightBtn");
    const gameOverlay = document.getElementById("gameOverlay");
    const overlayTitle = document.getElementById("overlayTitle");
    const overlayMessage = document.getElementById("overlayMessage");
    const continueBtn = document.getElementById("continueBtn");

    class Ball {
        constructor(x,y,c,r,speed) {
            this.x = x;
            this.y = y;
            this.c = c;
            this.r = r;
            
            //constant velocity 
            this.dx = speed
            this.dy = speed
        }
        
        draw() {
            //start a new drawing path first;
            ctx.beginPath()
            ctx.arc(this.x,this.y,this.r,0,Math.PI * 2)
            ctx.fillStyle = this.c
            ctx.fill()
            ctx.closePath();
        }
        
        move() {
            this.x += this.dx
            this.y += this.dy
            
            if(this.x + this.r > canvas.width || this.x - this.r < 0) {
                this.dx = -this.dx
            }
            
            if(this.y - this.r < 0) {
                this.dy = -this.dy
            }
        }
    }
    
    class Paddle {
        constructor(x,y,w,h,c,speed=12) {
            this.x = x;
            this.y = y;
            this.w = w;
            this.h = h;
            this.c = c;
            this.speed = speed
        }
        
        move(keys) {
            if(keys.left) {
                this.x -= this.speed
            }
            
            if(keys.right) {
                this.x += this.speed
            }
            
            if(this.x < 0) this.x = 0;
            if(this.x + this.w > canvas.width) this.x = canvas.width - this.w;
        }
        
        draw() {
            ctx.beginPath()
            ctx.roundRect(this.x,this.y,this.w,this.h,4)
            ctx.fillStyle = this.c
            ctx.fill()
            ctx.closePath()
        }
    }
    
    class Brick {
        constructor(x,y,w,h,c,v=true) {
            this.x = x;
            this.y = y;
            this.w = w;
            this.h = h;
            this.c = c
            this.visible = v
        }
        
        draw() {
            if (!this.visible) return;
            ctx.beginPath()
            ctx.roundRect(this.x,this.y,this.w,this.h,5)
            ctx.fillStyle = this.c
            ctx.fill()
            ctx.closePath()
        }
    }
    
    let keys = {
        left: false,
        right: false
    }
    
    
    const bricks = [];
    const BRICK_ROWS = 4;
    const BRICK_COLS = 8;
    const BRICK_WIDTH = 95;
    const BRICK_HEIGHT = 22;
    const GAP = 10;
    const START_X = 35;
    const START_Y = 45;
    
    const rowColors = [
        "#ff595e", // Red
        "#ffca3a", // Yellow
        "#8ac926", // Green
        "#1982c4", // Blue
        "#9b5de5", // Purple
        "#f15bb5", // Pink
        "#00bbf9", // Cyan
        "#fb8500", // Orange
        "#06d6a0", // Mint
        "#ef476f"  // Rose
    ];
    
    let combo = 0;
    let comboText = ""
    let showCombo = false;
    let popupY = 0;
    let popupOpacity = 0;
    
    let score = 0;
    let lives = 3;
    let level = 1;
    let levelComplete = false;
    let gameOver = false
    let waitingToContinue = false;
    let gameWon = false;
    let levelIntro = false;
    let gameStarted = false;
    
    let tapCount = 0;
    let tapTimer;

    
    function createBricks(layout) {
        for (let row = 0; row < layout.length; row++) {
            for (let col = 0; col < layout[row].length; col++) {
                if(layout[row][col] === 1) {
                    const x = START_X + col * (BRICK_WIDTH + GAP);
                    const y = START_Y + row * (BRICK_HEIGHT + GAP);
                    
                    bricks.push(
                        new Brick(
                            x,
                            y,
                            BRICK_WIDTH,
                            BRICK_HEIGHT,
                            rowColors[row % rowColors.length]
                        )
                    )
                }
            }
        }
    }
    
    const levelLayouts = [
        myLayout,
        level2Layout,
        level3Layout,
        level4Layout,
        level5Layout,
        level6Layout,
        level7Layout,
        level8Layout,
        level9Layout,
        level10Layout,
        level11Layout,
        level12Layout
    ];
    
    console.log("TOTAL LEVELS:", levelLayouts.length);
    
    const levelNames = [
        "CLASSIC",
        "FORMATION",
        "LOVE ❤️",
        "PERSON 🧍",
        "DIAMOND 💎",
        "STAR ⭐",
        "CROWN 👑",
        "HOUSE 🏠",
        "SKULL",
        "BUTTERFLY 🦋",
        "ARROW ➡️",
        "INFINITY ♾️"
    ];
    
    let audioCtx = null;
    
    function initAudio() {
        console.log("Audio initialized")
        
        if(!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        
        if(audioCtx.state === "suspended") {
            audioCtx.resume()
        }
    }
    
    document.addEventListener("pointerdown",initAudio,{
        once: true
    })
    
    // document.addEventListener("click", () => {
    //     playHitSound();
    //     playPaddleSound()
    // });

    
    function playHitSound() {
        if (!audioCtx) return;
        
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        oscillator.type = "sine";
        oscillator.frequency.value = 600;
        
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        gainNode.gain.setValueAtTime(0.5, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(
            0.001,
            audioCtx.currentTime + 0.2
        );
        
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.2);
    }
    
    function playPaddleSound() {
        if (!audioCtx) return;
        
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        oscillator.type = "square";
        oscillator.frequency.value = 250;
        
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        gainNode.gain.setValueAtTime(0.4, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(
            0.001,
            audioCtx.currentTime + 0.12
        );
        
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.12);
    }

    
    window.addEventListener("keydown",(e) => {
        if(e.key === "ArrowLeft" || e.key.toLowerCase() === "a") keys.left = true
        
        if(e.key === "ArrowRight" || e.key.toLowerCase() === "d") keys.right = true;
    })
    
    window.addEventListener("keyup",(e) => {
        if(e.key === "ArrowLeft" || e.key.toLowerCase() === "a") keys.left = false
        
        
        if(e.key === "ArrowRight" || e.key.toLowerCase() === "d") keys.right = false;
    })
    
    leftBtn.addEventListener("touchstart",(e) => {
        e.preventDefault()
        keys.left = true
    })
    
    leftBtn.addEventListener("touchend",() => {
        keys.left = false
    })
    
    rightBtn.addEventListener("touchstart",(e) => {
        e.preventDefault()
        keys.right = true
    })
    
    rightBtn.addEventListener("touchend",() => {
        keys.right = false
    })
    
    const ball = new Ball(450,280,"#35e6e6",10,3)
    const paddle = new Paddle(400,canvas.height-30,100,14,"#ffffff")
    
    ball.x = paddle.x + paddle.w / 2;
    ball.y = paddle.y - ball.r;
    
    function checkPaddleCollision(pad, ball) {
        const hit =
            ball.x + ball.r > pad.x &&
            ball.x - ball.r < pad.x + pad.w &&
            ball.y + ball.r > pad.y &&
            ball.y - ball.r < pad.y + pad.h;
            
        if (hit && ball.dy > 0) {
            ball.y = pad.y - ball.r;
            ball.dy = -ball.dy;
            
            playPaddleSound();
            combo = 0;
        }
    }

    
    function checkBrickCollision() {
        for(const bk of bricks) {
            //skip the one that has visibility of false
            if(!bk.visible) continue;
            
            const hit = ball.x + ball.r > bk.x && ball.x - ball.r < bk.x + bk.w && ball.y + ball.r > bk.y && ball.y - ball.r < bk.y + bk.h
            
            if(hit) {
                bk.visible = false;
                spawnPowerUp(bk.x + bk.w / 2, bk.y + bk.h / 2);
                ball.dy = -ball.dy
                playHitSound()
                combo++
                score+= 100
                
                if(combo >= 2) {
                    comboText = `x${combo}`
                    popupY = canvas.height / 2
                    popupOpacity = 1
                    showCombo = true;
                }
                
                break; //stops after first hit
            }
        }
    }
    
    function godMode() {
        lives += 10;
    }
    
    canvas.addEventListener("click", () => {
        if (gameOver || waitingToContinue) return;
        
        tapCount++;
        
        clearTimeout(tapTimer);
        
        if (tapCount === 6 ) {
            godMode();
            tapCount = 0;
            return;
        }
        
        tapTimer = setTimeout(() => {
            tapCount = 0;
        }, 1000);
    });
    
    canvas.addEventListener("click", () => {
        if (!gameStarted && !gameOver && !waitingToContinue) {
            gameStarted = true;
        }
    });
    
    function getComboMessage() {
        if (combo === 2) return "DOUBLE HIT!";
        if (combo === 3) return "TRIPLE HIT!";
        if (combo === 4) return "QUAD HIT!";
        if (combo >= 5) return "AMAZING!";
        return "";
    }

    
    function drawCombo() {
        if(!showCombo) return;
        
        ctx.save()
        ctx.globalAlpha = popupOpacity
        
        if (combo >= 10) {
            ctx.fillStyle = "#ff2d55";
        } else if (combo >= 5) {
            ctx.fillStyle = "#ff9500";
        } else {
            ctx.fillStyle = "#ffca3a";
        }
        
        ctx.font = "bold 40px Arial";
        ctx.textAlign = "center";
        ctx.fillText(`${comboText} ${getComboMessage()}`, canvas.width / 2, popupY);
        ctx.restore()
        
        popupY -= 1.2
        popupOpacity -= 0.02
        
        if(popupOpacity <= 0) {
            showCombo = false
        }
    }
    
    function checkLifeLost() {
        if(ball.y + ball.r > canvas.height) {
            lives--
            
            ball.x = canvas.width / 2 
            ball.y = canvas.height / 2 + 200
            ball.dx = getBallSpeed()
            ball.dy = getBallSpeed()
            gameStarted = false;
            combo = 0
            keys.left = false;
            keys.right = false;
            
            if(lives <= 0) {
                gameOver = true
                overlayTitle.textContent = "GAME OVER";
                overlayMessage.textContent = "You've run out of lives!";
                continueBtn.textContent = "RESTART";
                gameOverlay.classList.add("show");
            }else {
                waitingToContinue = true
                overlayTitle.textContent = "LIFE LOST";
                overlayMessage.textContent = "Ready for another round?";
                continueBtn.textContent = "CONTINUE";
                gameOverlay.classList.add("show");
            }
        }
    }
    
    function checkLevelComplete() {
        const remainingBricks = bricks.filter(bk => bk.visible);
    
        if (remainingBricks.length === 0 && !levelComplete) {
            levelComplete = true;
            overlayTitle.textContent = "Completed!";
            overlayMessage.textContent = "You've cleared all the bricks!";
            continueBtn.textContent = "NEXT LEVEL";
            gameOverlay.classList.add("show");
        }
    }
    
    function clearBricks() {
        bricks.length = 0
    }
    
    continueBtn.addEventListener("click", () => {
        if(gameOver) {
            restartGame()
            gameOverlay.classList.remove("show");
            continueBtn.textContent = "CONTINUE";
            overlayTitle.textContent = "LIFE LOST";
            overlayMessage.textContent = "Ready for another round?";
            return;
        }
        
        if(gameWon) {
            restartGame()
            gameWon = false
            continueBtn.textContent = "CONTINUE";
            gameOverlay.classList.remove("show");
            return
        }
        
        if(levelComplete) {
            if(level === levelLayouts.length) {
                gameWon = true;
                overlayTitle.textContent = "YOU WIN";
                overlayMessage.textContent = "you've completed all levels!";
                continueBtn.textContent = "PLAY AGAIN";
                gameOverlay.classList.add("show");
                return
            }
            
            level++;
            startLevelIntro();
            loadLevel()
            
            levelComplete = false;
            gameOverlay.classList.remove("show");
            ball.x = paddle.x + paddle.w / 2;
            ball.y = paddle.y - ball.r;
            ball.dx = getBallSpeed();
            ball.dy = getBallSpeed();
            return;
        }
        
        ball.x = paddle.x + paddle.w / 2;
        ball.y = paddle.y - ball.r;
        
        waitingToContinue = false;
        gameOverlay.classList.remove("show");
    });
    
    function restartGame() {
        score = 0;
        level = 1;
        loadLevel()
        
        lives = 3;
        gameOver = false;
        waitingToContinue = false;
        combo = 0;
        showCombo = false;
        
        ball.x = 450;
        ball.y = 280;
        ball.dx = getBallSpeed();
        ball.dy = getBallSpeed();
        
        paddle.x = 400;
        levelComplete = false;
        gameWon = false
        gameStarted = false;
    }
    
    function loadLevel() {
        clearBricks()
        
        const currentLayout = levelLayouts[level - 1];
        createBricks(currentLayout)
    }
    
    function getBallSpeed() {
        return 2 + level
    }
    
    function checkPowerUpCollision(pw) {
        const hit = pw.x + pw.r > paddle.x && pw.x - pw.r < paddle.x + paddle.w && pw.y + pw.r > paddle.y && pw.y - pw.r < paddle.y + paddle.h
        
            
        return hit
    }
    
    
    let speedTimer = null;
    let widthTimer = null;
    
    function applyPowerUp(pw) {
        switch (pw.type) {
            case "life":
                lives++;
                break;
                
            case "speed":
                paddle.speed = 11;
                
                clearTimeout(speedTimer);
                speedTimer = setTimeout(() => {
                    paddle.speed = 7;
                }, 5000);
                break;
                
            case "width":
                paddle.w = 150;
                
                clearTimeout(widthTimer);
                widthTimer = setTimeout(() => {
                    paddle.w = 100;
                    
                    if (paddle.x + paddle.w > canvas.width) {
                        paddle.x = canvas.width - paddle.w;
                    }
                }, 5000);
                break;
                
            case "crusher":
                let destroyed = 0;
                
                for (const bk of bricks) {
                    if (bk.visible && destroyed < 5) {
                        bk.visible = false;
                        score += 100;
                        destroyed++;
                    }
                }
                break;
        }
    }


    
    function animate() {
        //clear previous frame
        ctx.clearRect(0,0,canvas.width,canvas.height)
        
        
        if(!waitingToContinue && !gameOver && !levelComplete && !levelIntro) {
            paddle.move(keys)
            
            if (!gameStarted) {
                ball.x = paddle.x + paddle.w / 2;
                ball.y = paddle.y - ball.r;
            }
            
            if (gameStarted) {
                ball.move();
            }
            
            powerUps.forEach(pw => {
                pw.move();
            });
            
            powerUps.forEach(pw => {
                if (checkPowerUpCollision(pw)) {
                    applyPowerUp(pw);
                }
            });
            
            powerUps.splice(0, powerUps.length, ...powerUps.filter(pw => !checkPowerUpCollision(pw)));
            checkLifeLost()
            
            if(!waitingToContinue && !gameOver) {
                checkPaddleCollision(paddle, ball)
                checkBrickCollision()
                checkLevelComplete()
            }
        }
        
        ctx.fillStyle = "#ffffff";
        ctx.font = "20px Arial";
        ctx.textAlign = "left";
        ctx.fillText(`Score: ${score}`, 20, 30);
        ctx.fillText(`Lives: ${lives}`, 150, 30);
        ctx.fillText(`Level ${level}: ${levelNames[level - 1]}`,280,30)
        
        if(levelIntro) {
            ctx.textAlign = "center"
            ctx.font = "bold 30px Arial"
            ctx.fillText(`LEVEL ${level}`,canvas.width/2,canvas.height/2)
            ctx.fillText(levelNames[level - 1],canvas.width / 2,canvas.height / 2 + 45)
        }
        
        if (!gameStarted && !waitingToContinue &&
            !gameOver && !levelComplete && !levelIntro) {
                
            ctx.save();
            
            ctx.textAlign = "center";
            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 24px Arial";
            ctx.fillText("GET READY", canvas.width / 2, canvas.height / 2 - 35);
            
            ctx.font = "16px Arial";
            ctx.fillStyle = "#35e6e6";
            ctx.fillText("TAP TO START", canvas.width / 2, canvas.height / 2);
            
            ctx.restore();
        }
        
        paddle.draw()
        ball.draw()
        bricks.forEach(b => b.draw())
        powerUps.forEach(pw => {
            pw.draw();
        });
        
        drawCombo()
        requestAnimationFrame(animate)
    }
    
    function startLevelIntro() {
        levelIntro = true
        
        setTimeout(() => {
            levelIntro = false
        },3000)
    }
    
    loadLevel();
    animate()