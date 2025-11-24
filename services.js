// Фильтрация по категориям
const tabs = document.querySelectorAll('.tab');
const cards = document.querySelectorAll('.equipment-card');

tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        // Удаляем активный класс у всех табов
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        const category = tab.dataset.category;

        // Фильтруем карточки
        cards.forEach(card => {
            if (category === 'all' || card.dataset.category === category) {
                card.classList.remove('hidden');
                card.style.animation = 'fadeIn 0.5s';
            } else {
                card.classList.add('hidden');
            }
        });
    });
});

// Модальное окно
const modal = document.getElementById('rentModal');
const rentButtons = document.querySelectorAll('.btn-rent');
const closeModal = document.querySelector('.modal-close');

rentButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    });
});

closeModal.addEventListener('click', () => {
    modal.classList.remove('show');
    document.body.style.overflow = 'auto';
});

window.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.remove('show');
        document.body.style.overflow = 'auto';
    }
});

// Обработка формы
document.querySelector('.rent-form').addEventListener('submit', (e) => {
    e.preventDefault();

    // Анимация отправки
    const submitBtn = document.querySelector('.btn-submit');
    const originalText = submitBtn.textContent;

    submitBtn.textContent = 'Отправляем...';
    submitBtn.disabled = true;

    setTimeout(() => {
        submitBtn.textContent = 'Заявка отправлена ✓';
        submitBtn.style.background = 'rgba(76, 175, 80, 0.3)';

        setTimeout(() => {
            modal.classList.remove('show');
            document.body.style.overflow = 'auto';
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            submitBtn.style.background = '';
            e.target.reset();
        }, 1500);
    }, 1000);
});

// Добавляем CSS анимацию динамически
const style = document.createElement('style');
style.textContent = `
@keyframes fadeIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
}
`;
document.head.appendChild(style);