// Boids Animation - Background Effect
(function () {
    var image, data;
    // Canvas setup
    var canvas = document.getElementById('boids-canvas');
    if (!canvas) return; // Exit if canvas not found

    var dpr = Math.floor(window.devicePixelRatio);
    var width = window.innerWidth * dpr;
    var height = window.innerHeight * dpr;

    canvas.width = width;
    canvas.height = height;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';

    // var context = canvas.getContext('2d');
    var context = canvas.getContext('2d', { willReadFrequently: true });

    var random = Math.random;
    var boids = [];

    // Boid constructor
    var Boid = function (x, y, angle) {

        this.x = x;
        this.y = y;

        this.angle = Math.pow(random(), 20) + angle;
        this.dx = Math.cos(this.angle);
        this.dy = Math.sin(this.angle);

        this.life = random() * 100 + 100;
        this.isDead = false;

        this.update = function () {

            context.strokeStyle = '#000000';
            context.beginPath();
            context.moveTo(this.x, this.y);

            this.x += this.dx * 2;
            this.y += this.dy * 2;
            this.life -= 2;

            context.lineTo(this.x, this.y);
            context.stroke();

            var index = (Math.floor(this.x) + Math.floor(this.y) * width) * 4;

            if (this.life <= 0) this.kill();
            if (data[index + 3] > 0) this.kill();

            if (this.x < 0 || this.x > width) this.kill();
            if (this.y < 0 || this.y > height) this.kill();

        }

        this.kill = function () {
            boids.splice(boids.indexOf(this), 1);
            this.isDead = true;
        }

    };

    // Initial boid creation
    function start() {

        var x = width * 0.25 + random() * width * 0.5;
        var y = height * 0.25 + random() * height * 0.5;
        var angle = random() * 360 * Math.PI / 180;

        boids.push(new Boid(x, y, angle));

    }

    // Animation loop


    function animate() {

        image = context.getImageData(0, 0, width, height);
        data = image.data;

        for (var i = 0; i < boids.length; i++) {

            var boid = boids[i];
            boid.update();

            if (!boid.isDead && random() > 0.8 && boids.length < 500) {

                var angle = boid.angle + (random() > 0.5 ? 90 : -90) * Math.PI / 180;
                boids.push(new Boid(boid.x, boid.y, angle));

            }

        }

        requestAnimationFrame(animate);

    }

    // Handle window resize
    function handleResize() {
        dpr = Math.floor(window.devicePixelRatio);
        width = window.innerWidth * dpr;
        height = window.innerHeight * dpr;

        canvas.width = width;
        canvas.height = height;
        canvas.style.width = window.innerWidth + 'px';
        canvas.style.height = window.innerHeight + 'px';
    }

    // Click to add boids (optional, can remove if you prefer no interaction)
    window.addEventListener('pointerdown', function (event) {
        var rect = canvas.getBoundingClientRect();
        var x = (event.clientX - rect.left) * dpr;
        var y = (event.clientY - rect.top) * dpr;
        var angle = random() * 360 * Math.PI / 180;

        boids.push(new Boid(x, y, angle));
    });

    // Initialize
    window.addEventListener('load', function () {
        // Start with a few boids
        for (var i = 0; i < 10; i++) {
            start();
        }
        animate();
    });

    window.addEventListener('resize', handleResize);

})();