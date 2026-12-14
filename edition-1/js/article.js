/* =====================================================================
   ARTICLE.JS: shared behaviour for every article page in edition-1
   1. Reading progress bar (in the header)
   2. Mobile menu (open / close)
   3. Cover carousel: builds arrows + dots from the slides, autoplays every 5 seconds
   Load at the end of <body>: <script src="js/article.js"></script>
   ===================================================================== */

(function () {
    'use strict';

    /* ---------- 1. READING PROGRESS BAR ---------- */
    // Fills as the reader moves through the element with id="article".
    var progressBar = document.getElementById('reading-progress-bar');
    var article = document.getElementById('article');

    function updateReadingProgress() {
        var box = article.getBoundingClientRect();
        var scrolled = -box.top + window.innerHeight * 0.2;
        var total = box.height - window.innerHeight * 0.6;
        var percent = Math.min(1, Math.max(0, scrolled / total)) * 100;
        progressBar.style.width = percent + '%';
    }

    if (progressBar && article) {
        window.addEventListener('scroll', updateReadingProgress, { passive: true });
        window.addEventListener('resize', updateReadingProgress);
        updateReadingProgress();
    }


    /* ---------- 2. MOBILE MENU ---------- */
    var menuToggle = document.getElementById('menu-toggle');
    var mainMenu = document.getElementById('main-menu');

    if (menuToggle && mainMenu) {
        menuToggle.addEventListener('click', function () {
            var isOpen = mainMenu.classList.toggle('is-open');
            menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            menuToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
        });
    }


    /* ---------- 3. COVER CAROUSEL ---------- */
    // The HTML only lists the slides. This adds the arrows and one dot per slide,
    // so adding or removing a banner never needs any other change.
    var carousel = document.querySelector('.carousel');
    if (!carousel) {
        return;
    }

    var track = carousel.querySelector('.carousel__track');
    var slides = [].slice.call(carousel.querySelectorAll('.carousel__slide'));
    var slideCount = slides.length;

    slides.forEach(function (slide, i) {
        slide.setAttribute('role', 'group');
        slide.setAttribute('aria-label', 'Image ' + (i + 1) + ' of ' + slideCount);
    });

    // One image: nothing to rotate, so no arrows, dots or autoplay
    if (slideCount < 2) {
        return;
    }

    function makeButton(className, label, text) {
        var button = document.createElement('button');
        button.type = 'button';
        button.className = className;
        button.setAttribute('aria-label', label);
        button.innerHTML = text;
        return button;
    }

    var previousButton = makeButton('carousel__button carousel__button--previous', 'Previous image', '&#8249;');
    var nextButton = makeButton('carousel__button carousel__button--next', 'Next image', '&#8250;');
    var dotsContainer = document.createElement('div');
    dotsContainer.className = 'carousel__dots';

    var dots = slides.map(function (slide, i) {
        var dot = makeButton('carousel__dot', 'Go to image ' + (i + 1), '');
        dot.addEventListener('click', function () { showSlide(i); });
        dotsContainer.appendChild(dot);
        return dot;
    });

    carousel.appendChild(previousButton);
    carousel.appendChild(nextButton);
    carousel.appendChild(dotsContainer);

    var currentSlide = 0;

    function showSlide(index) {
        currentSlide = (index + slideCount) % slideCount;
        track.style.transform = 'translateX(-' + currentSlide * 100 + '%)';
        dots.forEach(function (dot, i) {
            dot.setAttribute('aria-current', i === currentSlide ? 'true' : 'false');
        });
    }

    previousButton.addEventListener('click', function () { showSlide(currentSlide - 1); });
    nextButton.addEventListener('click', function () { showSlide(currentSlide + 1); });
    showSlide(0);

    // Autoplay: next image every 5 seconds, paused while the reader hovers or uses the controls
    var autoplay = null;
    function startAutoplay() {
        stopAutoplay();
        autoplay = setInterval(function () { showSlide(currentSlide + 1); }, 5000);
    }
    function stopAutoplay() {
        clearInterval(autoplay);
    }

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        startAutoplay();
        carousel.addEventListener('mouseenter', stopAutoplay);
        carousel.addEventListener('mouseleave', startAutoplay);
        carousel.addEventListener('focusin', stopAutoplay);
    }
})();
