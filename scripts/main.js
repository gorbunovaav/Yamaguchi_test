class SemicircleNav {
    constructor() {
        this.icons = document.querySelectorAll('.semicircle .icon');
        this.sections = document.querySelectorAll('section[id]');

        // Параметры эллипса
        this.centerX = 150;
        this.centerY = 200;
        this.radiusX = 180;  // горизонтальный радиус
        this.radiusY = 110;  // вертикальный радиус

        this.activeIndex = 2; // центральная иконка (из 5)

        this.init();
        this.positionIcons();
    }

    init() {
        this.icons.forEach(icon => {
            icon.addEventListener('click', this.handleIconClick.bind(this));
        });

        this.setupScrollObserver();
    }

    /**
     * Расставляет иконки по дуге
     */
    positionIcons() {
        const total = this.icons.length;
        const startAngle = -90;
        const endAngle = 90;
    
        this.icons.forEach((icon, i) => {
            // угол для каждой иконки
            const angle = startAngle + ((endAngle - startAngle) * i) / (total - 1);
            const rad = angle * (Math.PI / 180);
    
            // центр дуги и радиусы (под CSS ::before)
            const centerX = 250; // сдвинуть чуть правее
            const centerY = 250;
            const radiusX = 180; 
            const radiusY = 250;

    
            const x = centerX + radiusX * Math.cos(rad);
            const y = centerY + radiusY * Math.sin(rad);
    
            // позиционируем центр иконки в точке (x, y)
            icon.style.left = `${x}px`;
            icon.style.top = `${y}px`;
            icon.style.transform = `translate(-50%, -50%)`;
    
            // эффект глубины
            const distanceFromCenter = Math.abs(i - this.activeIndex);
            const scale = 1 - distanceFromCenter * 0.15;
            icon.style.transform += ` scale(${scale})`;
            icon.style.zIndex = 10 - distanceFromCenter;
    
            // текст только для активной иконки
            const text = icon.querySelector('.icon-text');
            if (text) {
                if (i === this.activeIndex) {
                    icon.classList.add("active");
                    text.style.opacity = 1;
                    text.style.transform = "translateY(-50%) translateX(0)";
                } else {
                    icon.classList.remove("active");
                    text.style.opacity = 0;
                    text.style.transform = "translateY(-50%) translateX(15px)";
                }
            }
        });
    }
    

    setupScrollObserver() {
        const observer = new IntersectionObserver(
            entries => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const id = entry.target.id;
                        this.setActiveIcon(id);
                    }
                });
            },
            { threshold: 0.5, rootMargin: '-20% 0px -20% 0px' }
        );

        this.sections.forEach(section => observer.observe(section));
    }

    setActiveIcon(sectionId) {
        const activeIcon = document.querySelector(`[data-target="#${sectionId}"]`);
        if (!activeIcon) return;

        this.activeIndex = [...this.icons].indexOf(activeIcon);
        this.positionIcons();
    }

    handleIconClick(e) {
        e.preventDefault();

        const icon = e.currentTarget;
        this.activeIndex = [...this.icons].indexOf(icon);
        this.positionIcons();

        const targetId = icon.getAttribute('data-target');
        const targetSection = document.querySelector(targetId);

        window.scrollTo({
            top: targetSection.offsetTop - 30,
            behavior: 'smooth'
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new SemicircleNav();
});
