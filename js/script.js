document.addEventListener('DOMContentLoaded', function() {
    const grid = document.getElementById('calendar-grid');
    const prizeModalEl = document.getElementById('prizeModal');
    // Usamos opciones para que el modal tenga una entrada más agresiva
    const prizeModal = new bootstrap.Modal(prizeModalEl, { backdrop: 'static', keyboard: false });
    
    const modalTitle = document.getElementById('modalPrizeText');
    const modalSubtext = document.getElementById('modalPrizeSubtext');
    
    // SONIDOS
    const popSound = document.getElementById('sound-pop');
    const winSound = document.getElementById('sound-win');
    // Bajamos un poco el volumen de la victoria para que no aturda
    winSound.volume = 0.4; 

    // Lista de premios "Dopamínicos"
    const rewards = [
        { title: "¡20% EXTRA!", sub: "Cupón: FLASH20" },
        { title: "¡ENVÍO GRATIS!", sub: "Solo próximos 15 min" },
        { title: "¡🎁 REGALO MISTERIOSO!", sub: "Con tu pedido de hoy" },
        { title: "¡500 PUNTOS!", sub: "Nivel Oro desbloqueado" },
        { title: "¡ACCESO VIP!", sub: "Ofertas secretas activadas" },
    ];

    // Generar 24 días
    for (let i = 1; i <= 24; i++) {
        const col = document.createElement('div');
        col.className = 'col-4 col-md-3 col-lg-2'; 
        
        const isOpened = localStorage.getItem(`day-${i}`) === 'true';
        const openedClass = isOpened ? 'opened' : '';

        col.innerHTML = `
            <div class="day-box ${openedClass}" data-day="${i}">
                <div class="day-content">
                    <i class="fas fa-gift icon-gift animate__animated"></i>
                    <span class="day-number">${i}</span>
                </div>
            </div>
        `;

        grid.appendChild(col);

        const box = col.querySelector('.day-box');
        box.addEventListener('click', function() {
            if (!this.classList.contains('opened')) {
                // Iniciamos la secuencia de dopamina
                startOpeningSequence(this, i);
            }
        });
    }

    function startOpeningSequence(element, day) {
        // 1. SONIDO INICIAL (Pop/Click)
        // Los navegadores a veces bloquean esto si no hay interacción previa, 
        // pero al hacer click debería funcionar.
        popSound.currentTime = 0;
        popSound.play().catch(e => console.log("Audio bloqueado por el navegador, interacción necesaria"));

        // 2. ANTICIPACIÓN VISUAL (Agitar violentamente)
        element.classList.add('shake-hard');

        // Esperamos 500ms mientras se agita antes de revelar
        setTimeout(() => {
            revealGift(element, day);
        }, 600);
    }

    function revealGift(element, day) {
        // Quitamos agite y marcamos como abierto
        element.classList.remove('shake-hard');
        element.classList.add('opened');
        localStorage.setItem(`day-${day}`, 'true');

        // Preparar textos del modal
        const reward = rewards[(day - 1) % rewards.length];
        modalTitle.innerText = reward.title;
        modalSubtext.innerText = reward.sub;

        // 3. SONIDO DE VICTORIA Y CONFETI
        winSound.currentTime = 0;
        winSound.play();
        triggerMegaConfetti();

        // 4. MOSTRAR MODAL (con un pequeño retraso para que se vea el confeti primero)
        setTimeout(() => {
            // Añadimos una clase de animación de entrada al modal justo antes de mostrarlo
            prizeModalEl.querySelector('.modal-content').classList.add('animate__animated', 'animate__bounceIn');
            prizeModal.show();
        }, 300);
    }

    // Confeti más intenso para la versión dopamina
    function triggerMegaConfetti() {
        var count = 200;
        var defaults = {
            origin: { y: 0.7 },
            zIndex: 9999 /* Encima del modal si hace falta */
        };

        function fire(particleRatio, opts) {
            confetti(Object.assign({}, defaults, opts, {
                particleCount: Math.floor(count * particleRatio)
            }));
        }

        fire(0.25, { spread: 26, startVelocity: 55, colors: ['#ffcc00', '#e00e5c'] });
        fire(0.2, { spread: 60, colors: ['#ffffff', '#ff357a'] });
        fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
        fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
        fire(0.1, { spread: 120, startVelocity: 45 });
    }

    // Limpiar animación del modal al cerrarlo para que se repita la próxima vez
    prizeModalEl.addEventListener('hidden.bs.modal', () => {
        prizeModalEl.querySelector('.modal-content').classList.remove('animate__animated', 'animate__bounceIn');
        // Detener sonido de victoria si sigue sonando
        winSound.pause();
        winSound.currentTime = 0;
    });
});