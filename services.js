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

/* Похожая техника */
.similar-btn {
    background: transparent;
    border: 1px solid rgba(78, 205, 196, 0.4);
    color: #4ecdc4;
    padding: 8px 16px;
    border-radius: 6px;
    font-size: 12px;
    cursor: pointer;
    transition: all 0.3s ease;
    margin-left: 10px;
}

.similar-btn:hover {
    background: rgba(78, 205, 196, 0.15);
    border-color: #4ecdc4;
}

.similar-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.85);
    z-index: 3000;
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    visibility: hidden;
    transition: all 0.3s ease;
}

.similar-overlay.show {
    opacity: 1;
    visibility: visible;
}

.similar-content {
    background: rgba(30, 40, 50, 0.98);
    border: 1px solid rgba(78, 205, 196, 0.3);
    border-radius: 16px;
    padding: 30px;
    max-width: 900px;
    width: 90%;
    max-height: 80vh;
    overflow-y: auto;
    position: relative;
}

.similar-close {
    position: absolute;
    top: 15px;
    right: 20px;
    background: transparent;
    border: none;
    color: #fff;
    font-size: 28px;
    cursor: pointer;
    opacity: 0.7;
    transition: opacity 0.3s;
}

.similar-close:hover {
    opacity: 1;
}

.similar-title {
    color: #4ecdc4;
    font-size: 20px;
    margin-bottom: 25px;
    text-align: center;
}

.similar-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 20px;
}

.similar-item {
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    overflow: hidden;
    cursor: pointer;
    transition: all 0.3s ease;
}

.similar-item:hover {
    border-color: rgba(78, 205, 196, 0.5);
    transform: translateY(-5px);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
}

.similar-item img {
    width: 100%;
    height: 120px;
    object-fit: cover;
}

.similar-item-info {
    padding: 12px;
}

.similar-item-title {
    color: #fff;
    font-size: 14px;
    font-weight: 600;
    margin-bottom: 5px;
}

.similar-item-subtitle {
    color: rgba(255, 255, 255, 0.6);
    font-size: 12px;
}

@media (max-width: 768px) {
    .similar-content {
        padding: 20px;
        width: 95%;
    }
    .similar-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;
    }
    .similar-item img {
        height: 80px;
    }
    .similar-btn {
        display: none;
    }
}
`;
document.head.appendChild(style);

// ========================================
// Похожая техника
// ========================================

// Создаём overlay для похожей техники
function createSimilarOverlay() {
    if (document.getElementById('similarOverlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'similarOverlay';
    overlay.className = 'similar-overlay';
    overlay.innerHTML = `
        <div class="similar-content">
            <button class="similar-close">&times;</button>
            <h3 class="similar-title" data-i18n="services_page.similar_equipment">Похожая техника</h3>
            <div class="similar-grid" id="similarGrid"></div>
        </div>
    `;
    document.body.appendChild(overlay);

    // Закрытие по клику на overlay или крестик
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay || e.target.classList.contains('similar-close')) {
            overlay.classList.remove('show');
        }
    });

    // Закрытие по Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay.classList.contains('show')) {
            overlay.classList.remove('show');
        }
    });
}

// Показать похожую технику
function showSimilarEquipment(card) {
    const category = card.getAttribute('data-category');
    const currentEquipment = card.getAttribute('data-equipment');

    // Находим все карточки той же категории
    const allCards = document.querySelectorAll(`.equipment-card-new[data-category="${category}"]`);
    const similarCards = Array.from(allCards).filter(c =>
        c.getAttribute('data-equipment') !== currentEquipment
    );

    if (similarCards.length === 0) return;

    createSimilarOverlay();
    const grid = document.getElementById('similarGrid');
    const overlay = document.getElementById('similarOverlay');

    // Заполняем grid похожими карточками
    grid.innerHTML = similarCards.map(c => {
        const img = c.querySelector('.card-image-container img');
        const title = c.querySelector('.card-title');
        const subtitle = c.querySelector('.card-subtitle');

        return `
            <div class="similar-item" data-scroll-to="${c.getAttribute('data-equipment')}">
                <img src="${img?.src || ''}" alt="${title?.textContent || ''}">
                <div class="similar-item-info">
                    <div class="similar-item-title">${title?.textContent || ''}</div>
                    <div class="similar-item-subtitle">${subtitle?.textContent || ''}</div>
                </div>
            </div>
        `;
    }).join('');

    // Обработчик клика по похожей карточке
    grid.querySelectorAll('.similar-item').forEach(item => {
        item.addEventListener('click', () => {
            const equipmentId = item.getAttribute('data-scroll-to');
            const targetCard = document.querySelector(`[data-equipment="${equipmentId}"]`);
            if (targetCard) {
                overlay.classList.remove('show');
                setTimeout(() => {
                    targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    // Подсветка карточки
                    targetCard.style.boxShadow = '0 0 30px rgba(78, 205, 196, 0.5)';
                    setTimeout(() => {
                        targetCard.style.boxShadow = '';
                    }, 2000);
                }, 300);
            }
        });
    });

    overlay.classList.add('show');
}

// Добавляем кнопки "Похожие" на карточки
document.addEventListener('DOMContentLoaded', () => {
    const cards = document.querySelectorAll('.equipment-card-new');

    cards.forEach(card => {
        const category = card.getAttribute('data-category');
        const sameCategory = document.querySelectorAll(`.equipment-card-new[data-category="${category}"]`);

        // Добавляем кнопку только если есть другие карточки в категории
        if (sameCategory.length > 1) {
            const actionsDiv = card.querySelector('.card-actions');
            if (actionsDiv) {
                const similarBtn = document.createElement('button');
                similarBtn.className = 'similar-btn';
                similarBtn.setAttribute('data-i18n', 'services_page.similar');
                similarBtn.textContent = 'Похожие';
                similarBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    showSimilarEquipment(card);
                });
                actionsDiv.appendChild(similarBtn);
            }
        }
    });
});
