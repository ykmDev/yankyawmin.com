
const root = document.documentElement;

// ==========================================
// 1. Theme Toggle
// ==========================================

const themeButton = document.getElementById('theme');

if (themeButton) {
    themeButton.setAttribute(
        'aria-pressed',
        root.dataset.theme === 'dark'
    );

    themeButton.addEventListener('click', () => {
        const isDark = root.dataset.theme !== 'dark';
        const theme = isDark ? 'dark' : 'light';

        root.dataset.theme = theme;
        themeButton.setAttribute('aria-pressed', isDark);

        try {
            localStorage.setItem('theme', theme);
        } catch (error) {
            // Local storage may be unavailable.
        }
    });
}


// ==========================================
// 2. Scroll Reveal Animation
// ==========================================

const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
).matches;

if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.02
    });

    document.querySelectorAll('[data-reveal]').forEach((element) => {
        element.style.opacity = '0';
        element.style.transition = 'opacity 0.5s ease';

        revealObserver.observe(element);
    });
}


// ==========================================
// 3. Mobile Navigation
// ==========================================

const burger = document.querySelector('.burger');
const navLinks = [...document.querySelectorAll('header nav a')];
const outsideElements = document.querySelectorAll('header ~ *, header > a');

const setMenu = (open) => {
    if (!burger) return;

    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));

    outsideElements.forEach((element) => {
        element.inert = open;
    });
};

if (burger) {
    burger.addEventListener('click', () => {
        const isOpen = root.classList.contains('menu-open');
        setMenu(!isOpen);
    });

    navLinks.forEach((link) => {
        link.addEventListener('click', () => setMenu(false));
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && root.classList.contains('menu-open')) {
            setMenu(false);
            burger.focus();
        }
    });

    window.matchMedia('(min-width: 701px)').addEventListener('change', () => {
        setMenu(false);
    });
}


// ==========================================
// 4. Active Navigation Link
// ==========================================

const sectionLinks = navLinks.filter((link) =>
    link.getAttribute('href')?.startsWith('#')
);

const updateActiveLink = () => {
    if (!sectionLinks.length) return;

    let currentLink = sectionLinks[0];

    sectionLinks.forEach((link) => {
        const section = document.getElementById(
            link.getAttribute('href').slice(1)
        );

        if (section && section.getBoundingClientRect().top < window.innerHeight * 0.4) {
            currentLink = link;
        }
    });

    const isAtBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;

    if (isAtBottom) {
        currentLink = sectionLinks[sectionLinks.length - 1];
    }

    sectionLinks.forEach((link) => {
        if (link === currentLink) {
            link.setAttribute('aria-current', 'true');
        } else {
            link.removeAttribute('aria-current');
        }
    });
};
// ==========================================
// 5. Back to Top Button
// ==========================================

const backToTop = document.getElementById('backToTop');
const scrollThreshold = 400;

const updateBackToTop = () => {
    if (!backToTop) return;

    const scrollY = window.scrollY;
    const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(scrollY / maxScroll, 1) : 0;

    backToTop.style.setProperty('--progress', progress.toFixed(3));
    backToTop.classList.toggle('visible', scrollY > scrollThreshold);
};


// ==========================================
// 5b. Scroll Cue
// ==========================================

const scrollCue = document.querySelector('.scroll-cue');

const updateScrollCue = () => {
    if (!scrollCue) return;
    const hidden = window.scrollY > 40;
    scrollCue.style.opacity = hidden ? '0' : '1';
    scrollCue.style.pointerEvents = hidden ? 'none' : 'auto';
};


// ==========================================
// 6. Shared Scroll Listener
// ==========================================

let ticking = false;

const onScroll = () => {
    if (ticking) return;
    ticking = true;

    requestAnimationFrame(() => {
        updateActiveLink();
        updateBackToTop();
        updateScrollCue();
        ticking = false;
    });
};

window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll, { passive: true });

// Initialize on page load.
updateActiveLink();
updateBackToTop();
updateScrollCue();


// ==========================================
// 7. Back to Top Action
// ==========================================

if (backToTop) {
    backToTop.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
        backToTop.blur();
    });
}

document.querySelectorAll('.career-period').forEach((element) => {
    const [startYear, startMonth] = element.dataset.start.split('-').map(Number);

    const end = element.dataset.current === 'true'
        ? new Date()
        : element.dataset.end
            ? new Date(...element.dataset.end.split('-').map((v, i) =>
                i === 0 ? Number(v) : Number(v) - 1
            ), 1)
            : null;

    if (!end) return;

    const months =
        (end.getFullYear() - startYear) * 12 +
        (end.getMonth() - (startMonth - 1)) + 1;

    const years = Math.floor(months / 12);
    const remainingMonths = months % 12;

    const lang = document.documentElement.lang;

    let duration = '';

    if (lang === 'ja') {
        duration = [
            years > 0 ? `${years}年` : '',
            remainingMonths > 0 ? `${remainingMonths}ヶ月` : ''
        ].filter(Boolean).join('');

    } else if (lang === 'my') {
        const myNumbers = ['၀', '၁', '၂', '၃', '၄', '၅', '၆', '၇', '၈', '၉'];

        const toMyanmarNumber = (number) =>
            String(number).replace(/\d/g, digit => myNumbers[digit]);

        duration = [
            years > 0 ? `${toMyanmarNumber(years)} နှစ်` : '',
            remainingMonths > 0 ? `${toMyanmarNumber(remainingMonths)} လ` : ''
        ].filter(Boolean).join(' ');

    } else {
        duration = [
            years > 0 ? `${years} ${years === 1 ? 'year' : 'years'}` : '',
            remainingMonths > 0
                ? `${remainingMonths} ${remainingMonths === 1 ? 'month' : 'months'}`
                : ''
        ].filter(Boolean).join(' ');
    }

    if (duration) {
        element.textContent += ` (${duration})`;
    }
});
