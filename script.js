// Ensure GSAP and ScrollTrigger are loaded and registered
gsap.registerPlugin(ScrollTrigger);

// --- Smooth Scrolling Navigation ---
document.querySelectorAll('.nav-links a, .btn').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        if (this.getAttribute('href').startsWith('#')) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            document.querySelector(targetId).scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});

// --- Animate Sections on Scroll using IntersectionObserver ---
const sections = document.querySelectorAll('.section');

sections.forEach(section => {
    const tl = gsap.timeline({ paused: true });

    if (section.id === 'home') {
        tl.from(section.querySelector('.hero-title'), { y: 50, opacity: 0, duration: 0.8, ease: 'power2.out' })
          .from(section.querySelector('.hero-subtitle'), { y: 50, opacity: 0, duration: 0.8, ease: 'power2.out' }, '-=0.5')
          .from(section.querySelector('.hero-actions'), { y: 50, opacity: 0, duration: 0.8, ease: 'power2.out' }, '-=0.5')
          .from(section.querySelector('.hero-image-container'), { x: 50, opacity: 0, duration: 0.8, ease: 'power2.out' }, '-=0.5');
    } else if (section.id === 'about') {
        tl.from(section.querySelector('.section-title'), { y: 50, opacity: 0, duration: 0.8, ease: 'power2.out' })
          .from(section.querySelectorAll('.about-content p'), {
            y: 50,
            opacity: 0,
            stagger: 0.2,
            duration: 0.8,
            ease: 'power2.out'
        }, '-=0.5');
    } else if (section.id === 'skills') {
        tl.from(section.querySelector('.section-title'), { y: 50, opacity: 0, duration: 0.8, ease: 'power2.out' })
          .from(section.querySelectorAll('.skill-item'), {
            y: 50,
            opacity: 0,
            stagger: 0.1,
            duration: 0.6,
            ease: 'power2.out'
        }, '-=0.5');
    } else if (section.id === 'projects') {
        tl.from(section.querySelector('.section-title'), { y: 50, opacity: 0, duration: 0.8, ease: 'power2.out' })
          .from(section.querySelectorAll('.project-card'), {
            y: 50,
            opacity: 0,
            stagger: 0.2,
            duration: 0.8,
            ease: 'power2.out'
        }, '-=0.5');
    } else if (section.id === 'contact') {
        tl.from(section.querySelector('.section-title'), { y: 50, opacity: 0, duration: 0.8, ease: 'power2.out' })
          .from(section.querySelector('.contact-form'), { y: 50, opacity: 0, duration: 0.8, ease: 'power2.out' }, '-=0.5');
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                tl.play();
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.3
    });

    observer.observe(section);
});

// --- Header Scroll Behavior ---
const header = document.querySelector('.header');

window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
});

// --- Animated Background ---
window.onload = function() {
    const canvas = document.getElementById('animated-background');
    const ctx = canvas.getContext('2d');
    let width, height;
    const particles = [];
    const numParticles = 75;
    
    function resizeCanvas() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.size = Math.random() * 2 + 1;
            this.speedX = Math.random() * 0.5 - 0.25;
            this.speedY = Math.random() * 0.5 - 0.25;
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            if (this.x > width || this.x < 0) this.speedX = -this.speedX;
            if (this.y > height || this.y < 0) this.speedY = -this.speedY;
        }

        draw() {
            ctx.fillStyle = `rgba(97, 218, 251, 0.4)`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function init() {
        for (let i = 0; i < numParticles; i++) {
            particles.push(new Particle());
        }
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();

            for (let j = i; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < 100) {
                    ctx.strokeStyle = `rgba(97, 218, 251, ${1 - distance / 100})`;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(animate);
    }

    init();
    animate();
};