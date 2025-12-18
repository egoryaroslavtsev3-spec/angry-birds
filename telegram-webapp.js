// Интеграция с Telegram Web App
class TelegramIntegration {
    constructor() {
        this.user = null;
        this.initStars = 0;
        this.init();
    }
    
    init() {
        if (window.Telegram && Telegram.WebApp) {
            // Инициализация Web App
            Telegram.WebApp.ready();
            Telegram.WebApp.expand();
            
            // Получаем данные пользователя
            this.user = Telegram.WebApp.initDataUnsafe?.user;
            
            // Обновляем информацию о пользователе
            if (this.user) {
                document.getElementById('telegramUser').textContent = 
                    `Telegram пользователь: ${this.user.first_name || this.user.username}`;
            }
            
            // Обработка платежей
            Telegram.WebApp.onEvent('invoiceClosed', this.handleInvoiceClosed.bind(this));
            
            // Основная кнопка
            this.setupMainButton();
        } else {
            console.log('Запущено вне Telegram');
            document.getElementById('telegramUser').textContent = 'Режим тестирования (вне Telegram)';
        }
    }
    
    setupMainButton() {
        if (Telegram.WebApp.MainButton) {
            Telegram.WebApp.MainButton.setText('🎮 Играть в Angry Birds');
            Telegram.WebApp.MainButton.show();
        }
    }
    
    openInvoice(productId, callback) {
        if (Telegram.WebApp.openInvoice) {
            Telegram.WebApp.openInvoice(productId, callback);
        } else {
            // Для тестирования вне Telegram
            setTimeout(() => callback('paid'), 1000);
        }
    }
    
    handleInvoiceClosed(eventData) {
        const { slug, status } = eventData;
        
        if (status === 'paid') {
            const amount = this.getStarsAmountFromSlug(slug);
            if (amount) {
                this.addStars(amount);
                alert(`✅ Успешно куплено ${amount} звёзд!`);
            }
        }
    }
    
    getStarsAmountFromSlug(slug) {
        const match = slug.match(/stars_(\d+)/);
        return match ? parseInt(match[1]) : null;
    }
    
    addStars(amount) {
        if (window.game) {
            window.game.stars += amount;
            window.game.updateUI();
            window.game.saveGameData();
        }
    }
    
    // Метод для покупки улучшений через Telegram Stars
    purchaseUpgrade(upgradeId, price) {
        if (!window.game) return false;
        
        if (window.game.stars >= price) {
            // Прямая покупка за внутриигровые звёзды
            window.game.stars -= price;
            return true;
        } else {
            // Предложить купить звёзды
            this.showBuyStarsModal();
            return false;
        }
    }
    
    showBuyStarsModal() {
        const modal = document.getElementById('starsModal');
        modal.style.display = 'block';
    }
}

// Инициализация Telegram интеграции
window.addEventListener('load', () => {
    window.telegramIntegration = new TelegramIntegration();
    
    // Закрытие модального окна при клике вне его
    window.addEventListener('click', (e) => {
        const modal = document.getElementById('starsModal');
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
    
    // Для отладки: добавление тестовых звёзд
    if (!window.Telegram) {
        document.addEventListener('keypress', (e) => {
            if (e.key === 't' && e.ctrlKey) {
                if (window.game) {
                    window.game.stars += 1000;
                    window.game.updateUI();
                    alert('Тестовые 1000 звёзд добавлены!');
                }
            }
        });
    }
});