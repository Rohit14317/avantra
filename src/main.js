// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

// Initialize animations when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    initHeroAnimations();
    initScrollReveals();
    initHeaderScroll();
    initParallax();
    initBookingForm();
});

function initHeroAnimations() {
    const tl = gsap.timeline();

    tl.to('.hero h1', {
        opacity: 1,
        y: 0,
        duration: 1.2,
        ease: 'power4.out',
        delay: 0.5
    })
    .to('.hero p', {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: 'power3.out'
    }, '-=0.8')
    .to('.hero-ctas', {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: 'power3.out'
    }, '-=0.8')
    .to('.hero-bg img', {
        scale: 1,
        duration: 2.5,
        ease: 'power2.out'
    }, 0);
}

function initScrollReveals() {
    const reveals = document.querySelectorAll('.reveal');

    reveals.forEach((el) => {
        gsap.to(el, {
            scrollTrigger: {
                trigger: el,
                start: 'top 85%',
                toggleActions: 'play none none none'
            },
            opacity: 1,
            y: 0,
            duration: 1.2,
            ease: 'power3.out'
        });
    });
}

function initHeaderScroll() {
    const header = document.getElementById('main-header');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
}

function initParallax() {
    gsap.to('.hero-bg img', {
        scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true
        },
        y: 200,
        ease: 'none'
    });
}

function initBookingForm() {
    const bookingForm = document.getElementById('booking-form');
    const resMessage = document.getElementById('res-message');
    
    if (!bookingForm || !resMessage) return;

    bookingForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = {
            guests: document.getElementById('res-guests').value,
            date: document.getElementById('res-date').value,
            time: document.getElementById('res-time').value,
            occasion: document.getElementById('res-occasion').value
        };

        if (!formData.date) {
            resMessage.textContent = 'Please select a date for your visit.';
            resMessage.style.color = '#ff4d4d';
            return;
        }

        resMessage.textContent = 'Confirming availability...';
        resMessage.style.color = 'var(--text-secondary)';

        try {
            const response = await fetch('http://localhost:3000/api/reserve', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (response.ok) {
                resMessage.innerHTML = `
                    <p style="color: var(--accent-gold); margin-bottom: 15px;">Reservation Confirmed. We look forward to your visit.</p>
                    <a href="https://wa.me/919994914317?text=${encodeURIComponent('Hi Avartana, I just booked a table for ' + formData.guests + ' on ' + formData.date + ' at ' + formData.time + '. (' + formData.occasion + ')')}" 
                       target="_blank" 
                       class="btn" 
                       style="padding: 10px 20px; font-size: 11px; background: #25D366; color: #fff; border: none;">
                       Confirm via WhatsApp
                    </a>
                `;
                bookingForm.reset();
            } else {
                resMessage.textContent = result.error || 'Something went wrong. Please try again.';
                resMessage.style.color = '#ff4d4d';
            }
        } catch (error) {
            console.error('Submission error:', error);
            resMessage.textContent = 'Server connection error. Please call 044 2220 0000.';
            resMessage.style.color = '#ff4d4d';
        }
    });
}

// Add smooth scroll behavior for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            window.scrollTo({
                top: target.offsetTop - 80,
                behavior: 'smooth'
            });
        }
    });
});
