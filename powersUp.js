    const powerUps = [];
    
    class PowerUp {
        constructor(x,y,type,c,r,speed = 2) {
            this.x = x;
            this.y = y;
            this.type = type
            this.c = c
            this.speed = speed
            this.r = r
        }
        
        draw() {
            ctx.beginPath()
            ctx.arc(this.x,this.y,this.r,0,Math.PI * 2)
            ctx.fillStyle = this.c
            ctx.fill()
            ctx.closePath();
        }
        
        move() {
            this.y += this.speed
        }
    }
    
    
    function spawnPowerUp(x, y) {
        const types = [
            { type: "life", color: "#35e66b" },
            { type: "speed", color: "#35a7ff" },
            { type: "width", color: "#ff4fd8" },
            { type: "crusher", color: "#ff8c35" }
        ];
        
        const selected = types[
            Math.floor(Math.random() * types.length)
        ];
        
        const pw = new PowerUp(
            x,
            y,
            selected.type,
            selected.color,
            12
        );
        
        powerUps.push(pw);
    }

    
   