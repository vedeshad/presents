/*=================================================
  PRESENTS Salon - Interactivity & GSAP Animations
  =================================================*/

// Document Ready
$(document).ready(function() {

    // Set booking date input min to today (keeps it current every time page loads)
    const _today = new Date();
    const _pad   = n => String(n).padStart(2, '0');
    const _todayStr = `${_today.getFullYear()}-${_pad(_today.getMonth() + 1)}-${_pad(_today.getDate())}`;
    $('#date').attr('min', _todayStr);

    // Inline date validation on change — same pattern as chatbot
    $('#date').on('change', function () {
        const val    = $(this).val();
        const $group = $(this).closest('.form-group');
        if (val) {
            const picked = new Date(val + 'T00:00:00');
            const today  = new Date(); today.setHours(0, 0, 0, 0);
            if (picked < today) {
                $(this).val('');
                $group.addClass('has-error');
                $group.find('.date-error-msg').text('Please select today or a future date.');
            } else {
                $group.removeClass('has-error');
                $group.find('.date-error-msg').text('');
            }
        }
    });

    // 1. Mobile Menu Toggle
    $('.mobile-menu-toggle').click(function() {
        $(this).toggleClass('active');
        $('.mobile-nav-overlay').toggleClass('active');
        $('body').toggleClass('no-scroll');
    });

    $('.mobile-nav-links a').click(function() {
        $('.mobile-menu-toggle').removeClass('active');
        $('.mobile-nav-overlay').removeClass('active');
        $('body').removeClass('no-scroll');
    });

    // 2. Navbar Scroll Effect
    $(window).scroll(function() {
        if ($(this).scrollTop() > 50) {
            $('.navbar').addClass('scrolled');
        } else {
            $('.navbar').removeClass('scrolled');
        }
    });

    // 3. GSAP Animations & ScrollTrigger Registration
    // Ensure GSAP and ScrollTrigger are loaded correctly
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        // a. Hero Entrance Animation
        gsap.from(".gsap-hero-title", {
            duration: 1.5,
            y: 50,
            opacity: 0,
            ease: "power4.out",
            delay: 0.2
        });

        gsap.from(".gsap-hero-text", {
            duration: 1.5,
            y: 30,
            opacity: 0,
            ease: "power3.out",
            delay: 0.5
        });

        gsap.from(".gsap-hero-btn", {
            duration: 1.5,
            y: 20,
            opacity: 0,
            ease: "power3.out",
            delay: 0.8,
            stagger: 0.2
        });

        // b. 3D Parallax Effects on Hero Elements
        // Background slow scroll
        gsap.to(".hero-bg-stark", {
            y: "30%",
            ease: "none",
            scrollTrigger: {
                trigger: ".hero-stark",
                start: "top top",
                end: "bottom top",
                scrub: true
            }
        });



        // c. Service Cards Staggered Fade Up
        gsap.from(".gsap-service", {
            y: 100,
            opacity: 0,
            duration: 1,
            stagger: 0.2,
            scrollTrigger: {
                trigger: ".carousel-container", /* Updated for new Services section */
                start: "top 80%",
                toggleActions: "play none none reverse"
            }
        });

        // Carousel arrow + auto-slide logic
        const track    = document.getElementById('servicesTrack');
        const btnPrev  = document.getElementById('carouselPrev');
        const btnNext  = document.getElementById('carouselNext');
        const carousel = document.querySelector('.carousel-container');

        if (track && btnPrev && btnNext && carousel) {

            // Bug fix: read the card width lazily so GSAP has time to paint it
            const getSlideAmount = () => {
                const card = track.querySelector('.flip-card');
                if (!card) return 0;
                const gap = parseInt(getComputedStyle(track).gap) || 25;
                return card.getBoundingClientRect().width + gap;
            };

            // Bug fix: clamp scroll to avoid floating-point overshoot
            const atEnd = () =>
                Math.round(track.scrollLeft + track.clientWidth) >= Math.round(track.scrollWidth);

            const scrollNext = () => {
                if (atEnd()) {
                    track.scrollTo({ left: 0, behavior: 'smooth' });
                } else {
                    track.scrollBy({ left: getSlideAmount(), behavior: 'smooth' });
                }
            };

            const scrollPrev = () => {
                track.scrollBy({ left: -getSlideAmount(), behavior: 'smooth' });
            };

            // Bug fix: always clear before starting so timers don't stack
            let autoSlideTimer = null;
            const stopAutoSlide  = () => { clearInterval(autoSlideTimer); autoSlideTimer = null; };
            const startAutoSlide = () => { stopAutoSlide(); autoSlideTimer = setInterval(scrollNext, 3500); };

            btnNext.addEventListener('click', (e) => { e.preventDefault(); scrollNext(); });
            btnPrev.addEventListener('click', (e) => { e.preventDefault(); scrollPrev(); });

            // Bug fix: pause on the whole carousel-container, not just the track,
            // so hovering the arrows also pauses auto-slide
            carousel.addEventListener('mouseenter', stopAutoSlide);
            carousel.addEventListener('mouseleave', startAutoSlide);
            track.addEventListener('touchstart',   stopAutoSlide,  { passive: true });
            track.addEventListener('touchend',     startAutoSlide, { passive: true });

            // Bug fix: delay start so GSAP entrance animation finishes first
            setTimeout(startAutoSlide, 800);
        }

        // d. About Section Elements
        gsap.from(".gsap-about-text", {
            x: -50,
            opacity: 0,
            duration: 1,
            scrollTrigger: {
                trigger: ".stark-split",
                start: "top 75%",
                toggleActions: "play none none reverse"
            }
        });

        gsap.from(".gsap-about-img", {
            x: 50,
            opacity: 0,
            duration: 1,
            delay: 0.2,
            scrollTrigger: {
                trigger: ".stark-split",
                start: "top 75%",
                toggleActions: "play none none reverse"
            }
        });

        // e. Gallery Grid Pop In
        gsap.from(".gsap-gallery", {
            scale: 0.8,
            opacity: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: "back.out(1.7)",
            scrollTrigger: {
                trigger: ".masonry-grid-stark",
                start: "top 85%",
                toggleActions: "play none none reverse"
            }
        });


    } else {
        console.warn('GSAP or ScrollTrigger is missing.');
    }

    // 4. Booking Form Validation & WhatsApp Integration
    $('#bookingForm').on('submit', function(e) {
        e.preventDefault();
        
        let isValid = true;
        const name = $('#name').val().trim();
        const phone = $('#phone').val().trim();
        const service = $('#service').val();
        const date = $('#date').val();
        const time = $('#time').val();
        const notes = $('#notes').val().trim();

        // Basic Validation Reset
        $('.form-group').removeClass('has-error');

        if(name === "") { $('#name').parent().addClass('has-error'); isValid = false; }
        if(phone === "") { $('#phone').parent().addClass('has-error'); isValid = false; }
        if(!service) { $('#service').parent().addClass('has-error'); isValid = false; }

        // Date validation — reject empty or past dates
        if (!date) {
            $('#date').parent().addClass('has-error'); isValid = false;
        } else {
            const picked = new Date(date + 'T00:00:00');
            const today  = new Date(); today.setHours(0, 0, 0, 0);
            if (picked < today) {
                $('#date').parent().addClass('has-error'); isValid = false;
                $('#date').parent().find('label').attr('data-error', 'Please select today or a future date');
            }
        }
        
        if (isValid) {
            // Send booking payload directly to the salon's correct WhatsApp number
            const salonWhatsappNumber = '919751112530'; 

            // Construct Message
            const message = `*PRESENTS Salon Booking Request*\n\n` +
                            `*Name:* ${name}\n` +
                            `*Phone:* ${phone}\n` +
                            `*Service:* ${service}\n` +
                            `*Date:* ${date}\n` +
                            `*Time:* ${time}\n` +
                            `*Notes:* ${notes ? notes : 'None'}`;

            // Create WhatsApp Link
            const whatsappUrl = `https://wa.me/${salonWhatsappNumber}?text=${encodeURIComponent(message)}`;

            // Open in new tab
            window.open(whatsappUrl, '_blank');
            
            // Optional: Reset form
            this.reset();
            alert("Redirecting to WhatsApp to complete your booking!");
        }
    });

    // 5. Smooth Scrolling for Anchor Links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            // Prevent default if it's an internal # link
            if (this.getAttribute('href') !== '#') {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth'
                    });
                }
            }
        });
    });

});
