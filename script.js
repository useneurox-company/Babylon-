// Плавная прокрутка к категориям техники
document.addEventListener('DOMContentLoaded', () => {
    const heroBtn = document.querySelector('.hero-btn');
    if (heroBtn) {
        heroBtn.addEventListener('click', () => {
            const hexagonSection = document.querySelector('.hexagon-section');
            if (hexagonSection) {
                hexagonSection.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    }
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
    if (hero) {
        hero.style.transform = `translateY(${scrolled * 0.5}px)`;
    }
});

// ============================================
// SCROLL EFFECTS & ANIMATIONS
// ============================================

// 1. Progress Bar - отслеживание прокрутки страницы
window.addEventListener('scroll', () => {
    const progressBar = document.getElementById('progress-bar');
    if (progressBar) {
        const winScroll = document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - window.innerHeight;
        const scrolled = (winScroll / height) * 100;
        progressBar.style.width = scrolled + '%';
    }
});

// 2. Fade In Up - анимация появления элементов при прокрутке
const fadeInObserverOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const fadeInObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, fadeInObserverOptions);

// Наблюдаем за всеми элементами с классом fade-in-up
document.addEventListener('DOMContentLoaded', () => {
    const fadeInElements = document.querySelectorAll('.fade-in-up');
    fadeInElements.forEach(el => {
        fadeInObserver.observe(el);
    });
});

// 3. Counter Animation - анимация счетчика для блока статистики
function animateCounter(element, target) {
    let current = 0;
    const increment = target / 100;
    const duration = 2000; // 2 секунды
    const stepTime = duration / 100;

    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target + '+';
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current) + '+';
        }
    }, stepTime);
}

// 4. Stats Observer - запуск анимации счетчиков при появлении блока статистики
const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const counters = entry.target.querySelectorAll('.stat-number[data-target]');
            counters.forEach(counter => {
                const target = parseInt(counter.dataset.target);
                animateCounter(counter, target);
            });
            // Отключаем observer после первой анимации
            statsObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

// Наблюдаем за блоком статистики
document.addEventListener('DOMContentLoaded', () => {
    const statsSection = document.querySelector('.stats-section');
    if (statsSection) {
        statsObserver.observe(statsSection);
    }
});

// ============================================
// MOBILE MENU - Hamburger Navigation
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    const hamburgerBtn = document.querySelector('.hamburger-btn');
    const mobileMenu = document.querySelector('.mobile-menu');
    const mobileMenuClose = document.querySelector('.mobile-menu-close');
    const body = document.body;

    // Находим overlay (уже есть в HTML)
    const overlay = document.querySelector('.mobile-menu-overlay');

    // Если элементы не найдены - выходим
    if (!hamburgerBtn || !mobileMenu || !overlay) return;

    // Функция открытия меню
    function openMenu() {
        mobileMenu.classList.add('open');
        overlay.classList.add('show');
        hamburgerBtn.classList.add('active');
        body.style.overflow = 'hidden';
    }

    // Функция закрытия меню
    function closeMenu() {
        mobileMenu.classList.remove('open');
        overlay.classList.remove('show');
        hamburgerBtn.classList.remove('active');
        body.style.overflow = '';
        // Закрываем аккордеон при закрытии меню
        const accordion = document.querySelector('.mobile-nav-accordion');
        if (accordion) accordion.classList.remove('open');
    }

    // Обработчики событий
    hamburgerBtn.addEventListener('click', openMenu);

    if (mobileMenuClose) {
        mobileMenuClose.addEventListener('click', closeMenu);
    }

    overlay.addEventListener('click', closeMenu);

    // Аккордеон для услуг
    const accordionHeader = document.querySelector('.mobile-nav-accordion-header');
    const accordion = document.querySelector('.mobile-nav-accordion');

    if (accordionHeader && accordion) {
        accordionHeader.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            accordion.classList.toggle('open');
        });
    }

    // Ссылки работают нативно - не добавляем обработчики
    // При переходе на другую страницу меню само закроется

    // Закрытие меню при нажатии Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
            closeMenu();
        }
    });

    // Закрытие меню при ресайзе на десктоп
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768 && mobileMenu.classList.contains('open')) {
            closeMenu();
        }
    });
});

// ============================================
// TELEGRAM BOT INTEGRATION
// ============================================

const TELEGRAM_BOT_TOKEN = '8271487916:AAE3hpYXh2CZFaplsdBFQs-NhocgcQ6JLhk';
const TELEGRAM_CHAT_ID = '-5033369322';

async function sendToTelegram(formData) {
    const message = `
🔔 <b>НОВАЯ ЗАЯВКА С ГЛАВНОЙ</b>

👤 <b>Имя:</b> ${formData.name}
📞 <b>Телефон:</b> ${formData.phone}
📧 <b>Email:</b> ${formData.email || 'не указан'}
📅 <b>Срок аренды:</b> ${formData.period}
💬 <b>Комментарий:</b> ${formData.comment || 'нет'}

📍 <b>Страница:</b> ${window.location.href}
🕐 <b>Время:</b> ${new Date().toLocaleString('ru-RU')}
    `.trim();

    try {
        const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: TELEGRAM_CHAT_ID,
                text: message,
                parse_mode: 'HTML'
            })
        });
        return response.ok;
    } catch (error) {
        console.error('Telegram error:', error);
        return false;
    }
}

// ============================================
// MODAL WINDOW FOR REQUESTS
// ============================================

function openRequestModal() {
    const modal = document.getElementById('requestModal');
    if (modal) {
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }
}

function closeRequestModal() {
    const modal = document.getElementById('requestModal');
    if (modal) {
        modal.classList.remove('show');
        document.body.style.overflow = 'auto';
    }
}

// Close modal on overlay click
document.addEventListener('DOMContentLoaded', () => {
    const modal = document.getElementById('requestModal');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeRequestModal();
            }
        });
    }

    // Form submission handler
    const requestForm = document.getElementById('requestForm');
    if (requestForm) {
        requestForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const submitBtn = requestForm.querySelector('.btn-submit');
            const originalText = submitBtn.textContent;

            // Collect form data
            const formData = {
                name: requestForm.querySelector('input[name="name"]')?.value || '',
                phone: requestForm.querySelector('input[name="phone"]')?.value || '',
                email: requestForm.querySelector('input[name="email"]')?.value || '',
                period: requestForm.querySelector('select[name="period"]')?.value || '',
                comment: requestForm.querySelector('textarea[name="comment"]')?.value || ''
            };

            submitBtn.textContent = 'Отправляем...';
            submitBtn.disabled = true;

            // Send to Telegram
            const success = await sendToTelegram(formData);

            if (success) {
                submitBtn.textContent = 'Заявка отправлена ✓';
                submitBtn.style.background = 'rgba(76, 175, 80, 0.5)';

                // Показываем сообщение об успехе
                let successMsg = requestForm.querySelector('.success-message');
                if (!successMsg) {
                    successMsg = document.createElement('p');
                    successMsg.className = 'success-message';
                    successMsg.style.cssText = 'text-align: center; color: #4ecdc4; margin-top: 15px; font-size: 14px;';
                    submitBtn.after(successMsg);
                }
                successMsg.textContent = 'В ближайшее время с вами свяжется наш специалист';
            } else {
                submitBtn.textContent = 'Ошибка отправки';
                submitBtn.style.background = 'rgba(244, 67, 54, 0.5)';
            }

            setTimeout(() => {
                closeRequestModal();
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
                submitBtn.style.background = '';
                requestForm.reset();
                // Удаляем сообщение об успехе
                const msg = requestForm.querySelector('.success-message');
                if (msg) msg.remove();
            }, 2500);
        });
    }

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeRequestModal();
        }
    });
});