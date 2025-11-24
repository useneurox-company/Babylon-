// Обработка формы контактов
document.querySelector('.contact-form').addEventListener('submit', (e) => {
    e.preventDefault();

    const submitBtn = document.querySelector('.btn-send');
    const originalText = submitBtn.textContent;

    // Анимация отправки
    submitBtn.textContent = 'Отправляем...';
    submitBtn.disabled = true;
    submitBtn.style.background = 'rgba(255, 255, 255, 0.1)';

    setTimeout(() => {
        // Показываем сообщение об успехе
        showSuccessMessage();

        // Сбрасываем форму
        e.target.reset();
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        submitBtn.style.background = '';
    }, 1500);
});

// Показать сообщение об успешной отправке
function showSuccessMessage() {
    const message = document.createElement('div');
    message.className = 'success-message';
    message.innerHTML = `
        <strong>✓ Успешно отправлено!</strong><br>
        Мы свяжемся с вами в ближайшее время.
    `;
    document.body.appendChild(message);

    setTimeout(() => {
        message.style.animation = 'slideOutRight 0.5s';
        setTimeout(() => message.remove(), 500);
    }, 3000);
}

// Анимация элементов при прокрутке
const contactItems = document.querySelectorAll('.contact-item');
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateX(0)';
        }
    });
}, observerOptions);

contactItems.forEach((item, index) => {
    item.style.opacity = '0';
    item.style.transform = 'translateX(-30px)';
    item.style.transition = `all 0.6s ease ${index * 0.1}s`;
    observer.observe(item);
});

// Анимация для slideOutRight
const style = document.createElement('style');
style.textContent = `
@keyframes slideOutRight {
    from {
        transform: translateX(0);
        opacity: 1;
    }
    to {
        transform: translateX(100%);
        opacity: 0;
    }
}
`;
document.head.appendChild(style);

// Маска для телефона
const phoneInputs = document.querySelectorAll('input[type="tel"]');
phoneInputs.forEach(input => {
    input.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 0) {
            if (value[0] === '7' || value[0] === '8') {
                value = value.substring(0, 11);
                if (value.length >= 1) {
                    value = '+7' + (value.length > 1 ? ' (' + value.substring(1, 4) : '');
                }
                if (value.length >= 7) {
                    value = value.substring(0, 7) + ') ' + value.substring(7, 10);
                }
                if (value.length >= 12) {
                    value = value.substring(0, 12) + '-' + value.substring(12, 14);
                }
                if (value.length >= 15) {
                    value = value.substring(0, 15) + '-' + value.substring(15, 17);
                }
            }
        }
        e.target.value = value;
    });
});