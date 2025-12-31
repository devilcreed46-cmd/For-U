// Fungsi bantuan untuk mendapatkan data titik koordinat dari teks
function getTextPoints(text, x, y, fontSize = 150) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 1500;
    canvas.height = 300;
    
    // Font tebal dan besar
    ctx.font = `900 ${fontSize}px Arial`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);

    const points = [];
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    const step = 5; 

    for (let i = 0; i < canvas.height; i += step) {
        for (let j = 0; j < canvas.width; j += step) {
            const index = (i * canvas.width + j) * 4;
            if (data[index + 3] > 128) { 
                points.push({
                    x: x + (j - canvas.width / 2),
                    y: y + (i - canvas.height / 2)
                });
            }
        }
    }
    return points;
}

class Firework {
    constructor(canvasWidth, canvasHeight, text) {
        this.canvas = {
            width: canvasWidth,
            height: canvasHeight
        };
        this.text = text;
        this.x = Math.random() * (canvasWidth - 800) + 400; 
        this.y = canvasHeight;
        this.targetX = this.x;
        this.targetY = canvasHeight * 0.15 + Math.random() * 50; 
        
        this.trail = [];
        this.trailLength = 10;
        
        // --- MODIFIKASI KECEPATAN ---
        // Angka pembagi diperbesar (80) agar roket naik lebih LAMBAT (Slow Motion)
        this.speed = {
            x: 0, 
            y: (this.targetY - this.y) / 80 
        };
        
        this.particles = [];
        this.exploded = false;
        
        this.colors = [
            '#FF004D', '#00FF00', '#4DEEEA', 
            '#FFE700', '#F000FF', '#74EE15',
            '#FF3F34', '#FFD700', '#FF4500'
        ];
        this.currentColor = this.colors[Math.floor(Math.random() * this.colors.length)];
    }
    
    createTextExplosion() {
        const points = getTextPoints(this.text, this.x, this.y);

        points.forEach(point => {
            this.particles.push({
                x: point.x,
                y: point.y,
                vx: 0, 
                vy: 0,
                color: this.currentColor,
                alpha: 1,
                // Durasi disesuaikan dengan interval baru (sekitar 3-4 detik)
                life: 200 + Math.random() * 50, 
                maxLife: 250,
                size: 2.5,
                isText: true
            });
        });

        // Sparkles hiasan
        for (let i = 0; i < 50; i++) {
            const angle = Math.random() * Math.PI * 2;
            const velocity = 1 + Math.random() * 6; // Sparkles juga lebih slow
            this.particles.push({
                x: this.x,
                y: this.y,
                vx: Math.cos(angle) * velocity,
                vy: Math.sin(angle) * velocity,
                color: '#FFFFFF',
                alpha: 1,
                life: 60 + Math.random() * 40,
                maxLife: 100,
                size: 1.5,
                isText: false
            });
        }
    }

    update(ctx) {
        if (!this.exploded) {
            this.trail.push({x: this.x, y: this.y});
            if (this.trail.length > this.trailLength) {
                this.trail.shift();
            }

            this.x += this.speed.x;
            this.y += this.speed.y;

            if (Math.abs(this.y - this.targetY) < 10) {
                this.exploded = true;
                this.createTextExplosion();
            }

            // Trail
            this.trail.forEach((pos, index) => {
                const alpha = (index / this.trailLength) * 0.5;
                ctx.beginPath();
                ctx.arc(pos.x, pos.y, 3, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
                ctx.fill();
            });

            ctx.beginPath();
            ctx.arc(this.x, this.y, 4, 0, Math.PI * 2);
            ctx.fillStyle = this.currentColor;
            ctx.fill();

            return true;
        } else {
            this.particles.forEach(p => {
                if (p.isText) {
                    // Partikel teks tetap diam (frozen) sampai life < 60
                    if (p.life < 60) {
                        p.y += 0.5; // Jatuh pelan
                        p.alpha = (p.life / 60);
                    }
                    
                    // Efek shimmer
                    if (Math.random() > 0.95) {
                        p.alpha = 0.5 + Math.random() * 0.5;
                    }

                    p.life--;
                } else {
                    // Partikel hiasan slow motion
                    p.x += p.vx * 0.9; // Perlambat gerak horizontal
                    p.y += p.vy * 0.9; // Perlambat gerak vertikal
                    p.vy += 0.03; // Gravitasi sangat ringan
                    p.life--;
                    p.alpha = (p.life / p.maxLife);
                }

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fillStyle = p.color;
                ctx.globalAlpha = p.alpha;
                ctx.fill();

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
                ctx.fillStyle = p.color;
                ctx.globalAlpha = p.alpha * 0.2;
                ctx.fill();

                ctx.globalAlpha = 1;
            });

            this.particles = this.particles.filter(p => p.life > 0);
            return this.particles.length > 0;
        }
    }
}

class FireworkShow {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.fireworks = [];
        this.lastLaunch = 0;
        
        // --- MODIFIKASI DURASI ---
        this.launchInterval = 3500; 
        
        this.countdown = 3;
        this.countdownStarted = false;
        
        this.messages = ["I Love You", "From Mas"];
        this.messageIndex = 0;
    }

    drawCountdown() {
        // Membersihkan layar untuk angka hitung mundur
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Warna putih untuk teks
        this.ctx.fillStyle = '#FFF';
        this.ctx.font = 'bold 150px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(this.countdown, this.canvas.width / 2, this.canvas.height / 2);
    }

    startCountdown() {
        this.countdownStarted = true;
        const countdownInterval = setInterval(() => {
            this.countdown--;
            if (this.countdown <= 0) {
                clearInterval(countdownInterval);
                this.start();
            }
        }, 1000);
        
        const animate = () => {
            if (this.countdown > 0) {
                this.drawCountdown();
                requestAnimationFrame(animate);
            }
        };
        animate();
    }

    launch() {
        const now = Date.now();
        if (now - this.lastLaunch > this.launchInterval) {
            const text = this.messages[this.messageIndex];
            this.fireworks.push(new Firework(this.canvas.width, this.canvas.height, text));
            this.messageIndex = (this.messageIndex + 1) % this.messages.length;
            this.lastLaunch = now;
        }
    }

    animate() {
        // Hapus background manual (fillRect) agar transparan di CSS terlihat
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // OPSI: Jika ingin efek jejak (trail) tapi background tetap transparan/gambar terlihat:
        // Gunakan globalCompositeOperation atau biarkan clearRect.
        // Namun, kode asli menggunakan fillRect dengan alpha untuk efek trail.
        // Agar background gambar terlihat, kita gunakan clearRect sepenuhnya
        // atau gunakan fillStyle transparan.
        
        // Kode di bawah ini membuat jejak sedikit gelap tapi tetap transparan agar background terlihat
        // Jika terlalu gelap, ubah alpha 0.2 menjadi 0.1 atau 0.05
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.1)'; 
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.launch();
        this.fireworks = this.fireworks.filter(firework => firework.update(this.ctx));

        requestAnimationFrame(() => this.animate());
    }

    start() {
        // === LOGIKA PLAY MUSIK ===
        // Mencari elemen audio di HTML
        const audio = document.getElementById('bgMusic');
        if (audio) {
            // Set volume (opsional)
            audio.volume = 0.8;
            // Play audio
            audio.play().catch(error => {
                console.log("Gagal memutar otomatis (browser policy):", error);
            });
        }
        
        this.animate();
    }
}

window.onload = () => {
    const show = new FireworkShow('canvas');
    const startOverlay = document.getElementById('startOverlay');
    const startButton = document.getElementById('startButton');
    const audio = document.getElementById('bgMusic');

    startButton.addEventListener('click', () => {
        // 1. Sembunyikan tombol
        startOverlay.style.display = 'none';
        
        // 2. Trik untuk "membuka kunci" audio di browser (play lalu pause super cepat)
        // Ini memberi tahu browser bahwa user sudah berinteraksi
        audio.play().then(() => {
            audio.pause();
            audio.currentTime = 0;
        }).catch(error => {
            console.log("Audio unlock error:", error);
        });

        // 3. Mulai hitungan mundur
        show.startCountdown();
    });
    
    window.addEventListener('resize', () => {
        const canvas = document.getElementById('canvas');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}