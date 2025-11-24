// Плавная прокрутка
document.querySelector('.hero-btn').addEventListener('click', () => {
    document.querySelector('.categories').scrollIntoView({
        behavior: 'smooth'
    });
});

// Анимация при прокрутке
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Анимация элементов при появлении
document.addEventListener('DOMContentLoaded', () => {
    // Анимация треугольников
    const triangles = document.querySelectorAll('.triangle-wrapper');
    triangles.forEach((triangle, index) => {
        triangle.style.opacity = '0';
        triangle.style.transform = 'translateY(30px)';
        triangle.style.transition = `all 0.8s ease ${index * 0.1}s`;
        observer.observe(triangle);
    });

    // Анимация преимуществ
    const features = document.querySelectorAll('.feature-item');
    features.forEach((feature, index) => {
        feature.style.opacity = '0';
        feature.style.transform = 'translateY(30px)';
        feature.style.transition = `all 0.6s ease ${index * 0.1}s`;
        observer.observe(feature);
    });

    // Клики по треугольникам
    triangles.forEach(triangle => {
        triangle.addEventListener('click', () => {
            window.location.href = 'services.html';
        });
    });
});

// Изменение навбара при прокрутке
let lastScroll = 0;
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    const currentScroll = window.pageYOffset;

    if (currentScroll > 100) {
        navbar.style.background = 'rgba(42, 63, 74, 0.95)';
    } else {
        navbar.style.background = 'rgba(42, 63, 74, 0.9)';
    }

    lastScroll = currentScroll;
});

// Параллакс эффект для hero
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.hero');
    hero.style.transform = `translateY(${scrolled * 0.5}px)`;
});