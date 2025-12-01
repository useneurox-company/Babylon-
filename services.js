// ========================================
// Фильтрация категорий по клику на шестиугольники
// ========================================

const hexagonItems = document.querySelectorAll('.hexagon-item');
const categorySections = document.querySelectorAll('.category-section');
const showAllBtn = document.getElementById('showAllBtn');

// Показать все категории
function showAllCategories() {
    categorySections.forEach(section => {
        section.style.display = 'block';
        section.style.animation = 'fadeIn 0.5s ease';
    });
    showAllBtn.style.display = 'none';

    // Убираем активное состояние со всех шестиугольников
    hexagonItems.forEach(hex => hex.classList.remove('active'));

    // Обновляем URL
    history.replaceState(null, null, window.location.pathname);
}

// Показать только выбранную категорию
function filterCategory(categoryId) {
    // Скрываем все секции
    categorySections.forEach(section => {
        if (section.id === categoryId) {
            section.style.display = 'block';
            section.style.animation = 'fadeIn 0.5s ease';
        } else {
            section.style.display = 'none';
        }
    });

    // Показываем кнопку "Показать все"
    showAllBtn.style.display = 'block';

    // Отмечаем активный шестиугольник
    hexagonItems.forEach(hex => {
        const href = hex.getAttribute('href');
        if (href === '#' + categoryId) {
            hex.classList.add('active');
        } else {
            hex.classList.remove('active');
        }
    });

    // Прокрутка к секции
    setTimeout(() => {
        const targetSection = document.getElementById(categoryId);
        if (targetSection) {
            targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }, 100);
}

// Обработка клика на шестиугольники
hexagonItems.forEach(hex => {
    hex.addEventListener('click', (e) => {
        e.preventDefault();

        const href = hex.getAttribute('href');
        const categoryId = href.replace('#', '');

        filterCategory(categoryId);

        // Обновляем URL
        history.replaceState(null, null, href);
    });
});

// Обработка клика на кнопку "Показать все"
if (showAllBtn) {
    showAllBtn.addEventListener('click', showAllCategories);
}

// Обработка хэша в URL при загрузке страницы
function handleHashNavigation() {
    const hash = window.location.hash.substring(1);
    if (hash && document.getElementById(hash)) {
        filterCategory(hash);
    }
}

// Вызываем при загрузке страницы
document.addEventListener('DOMContentLoaded', handleHashNavigation);

// Также обрабатываем изменение хэша
window.addEventListener('hashchange', handleHashNavigation);

// ========================================
// Telegram Bot Integration
// ========================================

const SERVICES_BOT_TOKEN = '8271487916:AAE3hpYXh2CZFaplsdBFQs-NhocgcQ6JLhk';
const SERVICES_CHAT_ID = '-5033369322';

async function sendToTelegramServices(formData) {
    const message = `
🔔 <b>НОВАЯ ЗАЯВКА НА АРЕНДУ</b>

👤 <b>Имя:</b> ${formData.name}
📞 <b>Телефон:</b> ${formData.phone}
📧 <b>Email:</b> ${formData.email || 'не указан'}
🚜 <b>Техника:</b> ${formData.equipment || 'не выбрана'}
📅 <b>Срок аренды:</b> ${formData.period}
💬 <b>Комментарий:</b> ${formData.comment || 'нет'}

📍 <b>Страница:</b> ${window.location.href}
🕐 <b>Время:</b> ${new Date().toLocaleString('ru-RU')}
    `.trim();

    try {
        const response = await fetch(`https://api.telegram.org/bot${SERVICES_BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: SERVICES_CHAT_ID,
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

// ========================================
// Модальное окно аренды
// ========================================

let selectedEquipment = ''; // Сохраняем выбранную технику

// Глобальная функция открытия модального окна аренды
function openRentModal(btn) {
    const modal = document.getElementById('rentModal');
    const rentForm = document.querySelector('.rent-form');
    if (!modal || !rentForm) {
        console.error('Modal or form not found!');
        return;
    }

    // Сохраняем название техники из карточки
    const card = btn.closest('.equipment-card-new');
    if (card) {
        const title = card.querySelector('.card-title');
        selectedEquipment = title ? title.textContent : '';
    } else {
        selectedEquipment = '';
    }

    // Удаляем предыдущий селектор модели/мощности, если был
    const existingSelector = rentForm.querySelector('.equipment-selector');
    if (existingSelector) {
        existingSelector.remove();
    }

    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
}

// Закрытие модального окна
document.addEventListener('click', (e) => {
    const modal = document.getElementById('rentModal');
    if (!modal) return;

    // Клик на крестик
    if (e.target.closest('.modal-close')) {
        modal.classList.remove('show');
        document.body.style.overflow = 'auto';
        return;
    }

    // Клик на оверлей (фон)
    if (e.target === modal) {
        modal.classList.remove('show');
        document.body.style.overflow = 'auto';
    }
});

// Обработка формы
document.addEventListener('submit', async (e) => {
    if (!e.target.closest('.rent-form')) return;
    e.preventDefault();

    const rentForm = e.target;
    const modal = document.getElementById('rentModal');
    const submitBtn = rentForm.querySelector('.btn-submit');
    const originalText = submitBtn.textContent;

    // Собираем данные формы
    const formData = {
        name: rentForm.querySelector('input[type="text"]')?.value || '',
        phone: rentForm.querySelector('input[type="tel"]')?.value || '',
        email: rentForm.querySelector('input[type="email"]')?.value || '',
        period: rentForm.querySelector('select')?.value || '',
        comment: rentForm.querySelector('textarea')?.value || '',
        equipment: selectedEquipment || rentForm.querySelector('.equipment-selector')?.value || ''
    };

    submitBtn.textContent = 'Отправляем...';
    submitBtn.disabled = true;

    // Отправляем в Telegram
    const success = await sendToTelegramServices(formData);

    if (success) {
        submitBtn.textContent = 'Заявка отправлена ✓';
        submitBtn.style.background = 'rgba(76, 175, 80, 0.3)';

        // Показываем сообщение об успехе
        let successMsg = rentForm.querySelector('.success-message');
        if (!successMsg) {
            successMsg = document.createElement('p');
            successMsg.className = 'success-message';
            successMsg.style.cssText = 'text-align: center; color: #4ecdc4; margin-top: 15px; font-size: 14px;';
            submitBtn.after(successMsg);
        }
        successMsg.textContent = 'В ближайшее время с вами свяжется наш специалист';
    } else {
        submitBtn.textContent = 'Ошибка отправки';
        submitBtn.style.background = 'rgba(244, 67, 54, 0.3)';
    }

    setTimeout(() => {
        if (modal) {
            modal.classList.remove('show');
            document.body.style.overflow = 'auto';
        }
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        submitBtn.style.background = '';
        rentForm.reset();
        selectedEquipment = '';
        // Удаляем сообщение об успехе
        const msg = rentForm.querySelector('.success-message');
        if (msg) msg.remove();
    }, 2500);
});

// ========================================
// CSS анимации
// ========================================

const style = document.createElement('style');
style.textContent = `
@keyframes fadeIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
}

/* Кнопка "Показать все" */
.show-all-btn {
    display: none;
    padding: 12px 24px;
    background: linear-gradient(135deg, rgba(78, 205, 196, 0.2), rgba(68, 160, 141, 0.2));
    border: 2px solid rgba(78, 205, 196, 0.5);
    color: #4ecdc4;
    font-family: 'Montserrat', sans-serif;
    font-size: 14px;
    font-weight: 600;
    letter-spacing: 1px;
    cursor: pointer;
    border-radius: 8px;
    margin-bottom: 30px;
    transition: all 0.3s ease;
}

.show-all-btn:hover {
    background: linear-gradient(135deg, rgba(78, 205, 196, 0.3), rgba(68, 160, 141, 0.3));
    border-color: #4ecdc4;
    transform: translateX(-5px);
}

/* Активный шестиугольник */
.hexagon-item.active {
    transform: scale(1.05);
}

.hexagon-item.active .hexagon-label {
    background: rgba(78, 205, 196, 0.9);
}

.hexagon-item.active .hexagon-image img {
    filter: grayscale(0%);
}
`;
document.head.appendChild(style);
