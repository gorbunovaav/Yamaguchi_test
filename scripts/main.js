class SemicircleNav {
    constructor() {
        this.icons = Array.from(document.querySelectorAll(".semicircle .icon"));
        this.sections = Array.from(document.querySelectorAll("section[id]"));

        this.centerIndex = 2;
        this.baseAngles = this.icons.map(icon => Number(icon.dataset.angle));

        this.currentOffset = 0;

        this.init();
    }

    init() {
        this.icons.forEach((icon, index) => {
            icon.addEventListener("click", () => this.onIconClick(index));
        });

        this.setupScrollObserver();
        this.applyAngles(true);
    }

    getCurrentAngle(icon) {
        const transform = getComputedStyle(icon).transform;
        if (transform === "none") return 0;

        const values = transform.match(/matrix\((.+)\)/);
        if (!values) return 0;

        const parts = values[1].split(", ");
        const a = parseFloat(parts[0]);
        const b = parseFloat(parts[1]);

        return Math.round(Math.atan2(b, a) * (180 / Math.PI));
    }

    applyAngles(skipAnimation = false) {
        this.icons.forEach((icon, i) => {
            const targetAngle =
                this.baseAngles[(i + this.currentOffset + this.icons.length) % this.icons.length];
            const currentAngle = this.getCurrentAngle(icon);
            let delta = targetAngle - currentAngle;
            if (delta > 180) delta -= 360;
            if (delta < -180) delta += 360;
            const finalAngle = currentAngle + delta;
            if (skipAnimation) {
                icon.style.transition = "none";
                requestAnimationFrame(() => {
                    icon.style.transform = `rotate(${finalAngle}deg)`;
                });
            } else {
                icon.style.transition = "transform 0.6s cubic-bezier(.25,.8,.25,1)";
                icon.style.transform = `rotate(${finalAngle}deg)`;
            }
        });
    }

    setActive(index) {
        this.icons.forEach(icon => icon.classList.remove("active"));
        this.icons[index].classList.add("active");

        this.currentOffset = this.centerIndex - index;
        this.applyAngles();
    }

    onIconClick(index) {
        this.setActive(index);

        const target = this.icons[index].dataset.target;
        const block = document.querySelector(target);

        window.scrollTo({
            top: block.offsetTop - 50,
            behavior: "smooth"
        });
    }

    setupScrollObserver() {
        const observer = new IntersectionObserver(
            entries => {
                entries.forEach(entry => {
                    if (!entry.isIntersecting) return;

                    const id = entry.target.id;

                    const index = this.icons.findIndex(
                        icon => icon.dataset.target === `#${id}`
                    );

                    if (index !== -1) this.setActive(index);
                });
            },
            {
                threshold: 0.5,
                rootMargin: "-10% 0px -10% 0px"
            }
        );

        this.sections.forEach(sec => observer.observe(sec));
    }
}

document.addEventListener("DOMContentLoaded", () => {
    new SemicircleNav();
});
