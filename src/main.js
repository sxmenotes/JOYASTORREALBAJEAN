/**
 * src/main.js — Entrypoint de Vite para Torrealba Joyas
 * 
 * Importa el CSS principal (Tailwind + fuentes + estilos custom).
 * Importa la lógica de JS original (galería, lazy loading, etc.)
 * 
 * Este módulo ES es el único que necesita Vite para procesar
 * el árbol de dependencias de JS y CSS.
 */

// CSS principal (Tailwind real + fuentes self-hosted + custom styles)
import './main.css';

// ============================================================
// Lógica original de main.js — preservada íntegramente
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
    // Mobile Menu Toggle
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileLinks = mobileMenu?.querySelectorAll('a') || [];

    mobileBtn?.addEventListener('click', () => {
        const isMenuOpen = mobileMenu.classList.contains('opacity-100');
        
        if (isMenuOpen) {
            mobileMenu.classList.remove('opacity-100', 'pointer-events-auto');
            mobileMenu.classList.add('opacity-0', 'pointer-events-none');
            mobileBtn.querySelector('span').textContent = 'menu';
            document.body.style.overflow = '';
        } else {
            mobileMenu.classList.remove('opacity-0', 'pointer-events-none');
            mobileMenu.classList.add('opacity-100', 'pointer-events-auto');
            mobileBtn.querySelector('span').textContent = 'close';
            document.body.style.overflow = 'hidden';
        }
    });

    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.remove('opacity-100', 'pointer-events-auto');
            mobileMenu.classList.add('opacity-0', 'pointer-events-none');
            mobileBtn.querySelector('span').textContent = 'menu';
            document.body.style.overflow = '';
        });
    });

    // Scroll Reveal Animation (Intersection Observer)
    const revealElements = document.querySelectorAll('.reveal-on-scroll');

    const revealCallback = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    };

    const revealObserver = new IntersectionObserver(revealCallback, {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // Dynamic Word Changing Effect
    const dynamicWordEl = document.getElementById('dynamic-word');
    if (dynamicWordEl) {
        const words = [
            "Inolvidables", "Eternos", "Únicos", "Mágicos", "Perfectos",
            "Infinitos", "Sublimes", "Auténticos", "Brillantes", "Sinceros",
            "Preciosos", "Valiosos", "Compartidos", "Soñados", "Inmortales",
            "Románticos", "Apasionados", "Verdaderos", "Genuinos", "Extraordinarios"
        ];
        let currentWordIndex = 0;

        setInterval(() => {
            dynamicWordEl.classList.add('opacity-0');
            setTimeout(() => {
                currentWordIndex = (currentWordIndex + 1) % words.length;
                dynamicWordEl.textContent = words[currentWordIndex];
                dynamicWordEl.classList.remove('opacity-0');
            }, 300);
        }, 1500);
    }

    // --- Auto Slider de Imágenes ---
    const sliderObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const slider = entry.target;
            if (entry.isIntersecting) {
                if (!slider.dataset.intervalId) {
                    const imgs = slider.querySelectorAll("img");
                    if (imgs.length < 2) return;
                    const intervalTime = parseInt(slider.getAttribute("data-interval") || "2000");
                    const id = setInterval(() => {
                        let current = parseInt(slider.dataset.current || "0");
                        imgs[current].classList.replace("opacity-100", "opacity-0");
                        current = (current + 1) % imgs.length;
                        imgs[current].classList.replace("opacity-0", "opacity-100");
                        slider.dataset.current = current;
                    }, intervalTime);
                    slider.dataset.intervalId = id;
                }
            } else {
                if (slider.dataset.intervalId) {
                    clearInterval(slider.dataset.intervalId);
                    slider.dataset.intervalId = "";
                }
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll(".auto-slider").forEach(slider => {
        slider.dataset.current = "0";
        sliderObserver.observe(slider);
    });

    // --- Video Auto Slider ---
    document.querySelectorAll(".video-slider").forEach(slider => {
        const vids = slider.querySelectorAll("video");
        if (vids.length < 2) return;
        let current = 0;
        
        vids[current].classList.remove("opacity-0");
        vids[current].classList.add("opacity-100");
        vids[current].play().catch(e => console.log("Autoplay prevent:", e));

        vids.forEach((vid, index) => {
            vid.addEventListener('ended', () => {
                vid.classList.replace("opacity-100", "opacity-0");
                current = (index + 1) % vids.length;
                const nextVid = vids[current];
                nextVid.classList.replace("opacity-0", "opacity-100");
                nextVid.currentTime = 0;
                nextVid.play().catch(e => console.log("Play prevent:", e));
            });
        });
    });

    // --- Pop-up Modal Workshop ---
    const wsModal = document.getElementById("workshop-modal");
    if (wsModal) {
        const wsOpenBtn = document.getElementById("open-workshop-btn");
        const wsCloseBtn = document.getElementById("close-workshop-modal");
        const wsOverlay = document.getElementById("workshop-modal-overlay");
        const wsForm = document.getElementById("workshop-form");

        function openWsModal() {
            wsModal.classList.remove("hidden");
            document.body.style.overflow = "hidden";
        }

        function closeWsModal() {
            wsModal.classList.add("hidden");
            document.body.style.overflow = "";
        }

        wsOpenBtn?.addEventListener("click", (e) => { e.preventDefault(); openWsModal(); });
        wsCloseBtn?.addEventListener("click", closeWsModal);
        wsOverlay?.addEventListener("click", closeWsModal);

        wsForm?.addEventListener("submit", (e) => {
            e.preventDefault();
            const name = document.getElementById("ws-name").value.trim();
            const email = document.getElementById("ws-email").value.trim();
            const comments = document.getElementById("ws-comments").value.trim();
            const region = document.getElementById("ws-region").value;
            const city = document.getElementById("ws-city").value;
            const phone = "56950082045";
            let message = `¡Hola! Me gustaría solicitar información sobre las clases y talleres de orfebrería.%0A%0A`;
            message += `*Mis datos:*%0A`;
            message += `- Nombre: ${name}%0A`;
            message += `- Email: ${email}%0A`;
            message += `- Ubicación: ${city}, ${region}%0A%0A`;
            message += `*Lo que me gustaría aprender:*%0A${comments}`;
            window.open(`https://wa.me/${phone}?text=${message}`, "_blank");
            closeWsModal();
        });
    }

    // --- Galeria Dinamica (Mosaic) con True Lazy Loading ---
    // gallery_data se carga por fetch() desde galeria-data.js (Fase 5)
    // Esta lógica usa el mediaObserver para lazy load real
    const galleryMosaicContainer = document.getElementById("gallery-mosaic-container");

    const mediaObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const wrapper = entry.target;
            const type = wrapper.getAttribute("data-type");
            const src = wrapper.getAttribute("data-src");

            if (entry.isIntersecting) {
                if (!wrapper.dataset.loaded) {
                    if (type === 'image') {
                        const img = wrapper.querySelector('img');
                        if (img) img.src = src;
                    } else if (type === 'video') {
                        const video = wrapper.querySelector('video');
                        if (video) {
                            const canPlayWebm = !!(video.canPlayType && video.canPlayType('video/webm').replace(/no/, ''));
                            video.src = canPlayWebm ? src.replace(/\.mp4$/, '.webm') : src;
                            video.load();
                        }
                    }
                    wrapper.dataset.loaded = "true";
                }
                if (type === 'video') {
                    const video = wrapper.querySelector('video');
                    if (video && wrapper.dataset.loaded) video.play().catch(() => {});
                }
            } else {
                if (type === 'video') {
                    const video = wrapper.querySelector('video');
                    if (video) video.pause();
                }
            }
        });
    }, { rootMargin: "150px", threshold: 0.1 });

    if (galleryMosaicContainer) {
        // Gallery rendering — data will be injected by galeria.js via fetch (Fase 5)
        // Exposed globally so galeria.js can call it
        window._renderGallery = function renderGallery(galleryData, filterType) {
            galleryMosaicContainer.innerHTML = '';
            const filteredData = galleryData.filter(item => item.type === filterType);

            filteredData.forEach((item, index) => {
                let spanClasses = "";
                if (index % 9 === 0) spanClasses = "md:col-span-2 md:row-span-2";
                else if (index % 7 === 0) spanClasses = "md:row-span-2";
                else if (index % 11 === 0) spanClasses = "md:col-span-2";

                const wrapper = document.createElement("div");
                wrapper.className = `bg-surface-dim rounded-2xl overflow-hidden cursor-pointer group relative border border-secondary/30 lightbox-trigger ${spanClasses}`;
                wrapper.setAttribute("data-type", item.type);
                wrapper.setAttribute("data-src", item.src);

                if (item.type === 'image') {
                    const imgName = item.src.split('/').pop().replace(/\.[^.]+$/, '');
                    const optBase = `assets/optimized/gallery/${imgName}`;
                    wrapper.setAttribute("data-src", `${optBase}/800w.jpg`);
                    wrapper.innerHTML = `
                        <picture class="w-full h-full">
                            <source type="image/avif" srcset="${optBase}/480w.avif 480w, ${optBase}/800w.avif 800w" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw">
                            <source type="image/webp" srcset="${optBase}/480w.webp 480w, ${optBase}/800w.webp 800w" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw">
                            <img src="${optBase}/800w.jpg" srcset="${optBase}/480w.jpg 480w, ${optBase}/800w.jpg 800w" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" alt="Joya Torrealba" loading="lazy" decoding="async" class="w-full h-full object-cover transform transition-transform duration-700 group-hover:scale-105 pointer-events-none">
                        </picture>
                        <div class="absolute inset-0 bg-primary/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                            <span class="material-symbols-outlined text-surface text-4xl">zoom_in</span>
                        </div>
                    `;
                } else {
                    const vidName = item.src.split('/').pop().replace(/\.[^.]+$/, '');
                    const optBase = `assets/videos-optimized/${vidName}`;
                    wrapper.setAttribute("data-src", `${optBase}/${vidName}.mp4`);
                    wrapper.innerHTML = `
                        <video data-src="${optBase}/${vidName}.mp4" poster="${optBase}/${vidName}-poster.jpg" preload="none" class="w-full h-full object-cover transform transition-transform duration-700 group-hover:scale-105 pointer-events-none" loop muted playsinline></video>
                        <div class="absolute inset-0 bg-primary/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                            <span class="material-symbols-outlined text-surface text-4xl">play_circle</span>
                        </div>
                    `;
                }

                galleryMosaicContainer.appendChild(wrapper);
                mediaObserver.observe(wrapper);
            });
        };

        // Gallery Tabs Logic (shared, called from galeria.js after data loads)
        window._initGalleryTabs = function(galleryData) {
            const galleryTabs = document.querySelectorAll("#gallery-tabs button");
            const gallerySlider = document.getElementById("gallery-tab-slider");

            if (galleryTabs.length > 0 && gallerySlider) {
                const activeTab = document.querySelector("#gallery-tabs button.text-on-primary");
                if (activeTab) {
                    gallerySlider.style.width = activeTab.offsetWidth + "px";
                    gallerySlider.style.transform = `translateX(${activeTab.offsetLeft - 4}px)`;
                }

                window.addEventListener('resize', () => {
                    const cur = document.querySelector("#gallery-tabs button.text-on-primary");
                    if (cur) {
                        gallerySlider.style.width = cur.offsetWidth + "px";
                        gallerySlider.style.transform = `translateX(${cur.offsetLeft - 4}px)`;
                    }
                });

                galleryTabs.forEach(tab => {
                    tab.addEventListener("click", () => {
                        const target = tab.getAttribute("data-target");
                        if (tab.classList.contains("text-on-primary")) return;

                        gallerySlider.style.width = tab.offsetWidth + "px";
                        gallerySlider.style.transform = `translateX(${tab.offsetLeft - 4}px)`;

                        galleryTabs.forEach(t => {
                            t.classList.remove("text-on-primary");
                            t.classList.add("text-on-surface");
                        });
                        tab.classList.remove("text-on-surface");
                        tab.classList.add("text-on-primary");

                        galleryMosaicContainer.classList.add("opacity-0", "translate-y-4", "transition-all", "duration-300");
                        setTimeout(() => {
                            window._renderGallery(galleryData, target);
                            galleryMosaicContainer.classList.remove("opacity-0", "translate-y-4");
                        }, 300);
                    });
                });
            }
        };
    }

    // --- Lightbox Galería ---
    const lightboxModal = document.getElementById("lightbox-modal");
    if (lightboxModal) {
        const lightboxContainer = document.getElementById("lightbox-content-container");
        const lightboxCloseBtn = document.getElementById("lightbox-close");

        function openLightbox(type, src) {
            lightboxContainer.innerHTML = '';
            if (type === 'image') {
                const img = document.createElement('img');
                img.src = src;
                img.className = 'max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl';
                lightboxContainer.appendChild(img);
            } else if (type === 'video') {
                const video = document.createElement('video');
                video.src = src;
                video.className = 'max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl';
                video.autoplay = true;
                video.loop = true;
                video.muted = true;
                video.playsInline = true;
                lightboxContainer.appendChild(video);
            }
            lightboxModal.classList.remove("hidden");
            setTimeout(() => {
                lightboxModal.classList.remove("opacity-0");
                lightboxModal.classList.add("opacity-100");
            }, 10);
            document.body.style.overflow = "hidden";
        }

        function closeLightbox() {
            lightboxModal.classList.remove("opacity-100");
            lightboxModal.classList.add("opacity-0");
            setTimeout(() => {
                lightboxModal.classList.add("hidden");
                lightboxContainer.innerHTML = '';
                document.body.style.overflow = "";
            }, 300);
        }

        if (galleryMosaicContainer) {
            galleryMosaicContainer.addEventListener("click", (e) => {
                const trigger = e.target.closest(".lightbox-trigger");
                if (trigger) {
                    openLightbox(trigger.getAttribute("data-type"), trigger.getAttribute("data-src"));
                }
            });
        }

        lightboxCloseBtn?.addEventListener("click", closeLightbox);
        lightboxModal.addEventListener("click", (e) => {
            if (e.target === lightboxModal || e.target === lightboxContainer) closeLightbox();
        });
    }

    // --- Universal Lazy Loading para Videos de Alto Rendimiento ---
    // (Preservado íntegramente — lógica de lazy-video con data-src)
    const lazyVideos = document.querySelectorAll('video.lazy-video, video[data-src]');
    if (lazyVideos.length > 0) {
        const lazyVideoObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                const video = entry.target;
                if (entry.isIntersecting) {
                    if (video.dataset.src && (!video.currentSrc || video.currentSrc === '')) {
                        const canPlayWebm = !!(video.canPlayType && video.canPlayType('video/webm').replace(/no/, ''));
                        const webmCandidate = video.dataset.src.replace(/\.mp4$/, '.webm');
                        video.src = canPlayWebm ? webmCandidate : video.dataset.src;
                        video.load();
                    }
                    video.play().catch(() => {});
                } else {
                    if (!video.paused) video.pause();
                }
            });
        }, { rootMargin: "300px 0px", threshold: 0.05 });

        lazyVideos.forEach(vid => lazyVideoObserver.observe(vid));
    }

    // --- Pop-up de Primer Ingreso ("Últimos cupos 2026-2027") ---
    const WELCOME_STORAGE_KEY = 'torrealba_welcome_popup_2026_seen';
    const popupPhotoUrl = new URL('../assets/popup_bg.jpg', import.meta.url).href;
    if (!sessionStorage.getItem(WELCOME_STORAGE_KEY)) {
        const popupEl = document.createElement('div');
        popupEl.className = 'tj-popup-backdrop';
        popupEl.id = 'tj-welcome-popup';
        popupEl.setAttribute('role', 'dialog');
        popupEl.setAttribute('aria-modal', 'true');
        popupEl.setAttribute('aria-labelledby', 'tj-popup-title');
        popupEl.innerHTML = `
            <div class="tj-popup-card">
                <button type="button" class="tj-popup-close" id="tj-popup-close" aria-label="Cerrar aviso">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
                        <path d="M6 6l12 12M18 6L6 18"/>
                    </svg>
                </button>
                <div class="tj-popup-media">
                    <img src="${popupPhotoUrl}" alt="Argollas de matrimonio Torrealba Joyas" decoding="async" />
                </div>
                <div class="tj-popup-body">
                    <div class="tj-popup-emblem" aria-hidden="true">
                        <svg width="42" height="26" viewBox="0 0 44 28" fill="none" stroke="currentColor" stroke-width="1.2">
                            <circle cx="16" cy="15" r="9.5"/>
                            <circle cx="28" cy="15" r="9.5"/>
                            <path d="M16 5.5l-2.5-3.5h5L16 5.5z" fill="currentColor" stroke="none"/>
                        </svg>
                    </div>
                    <div class="tj-popup-kicker">Últimos cupos 2026 – 2027</div>
                    <h2 class="tj-popup-title" id="tj-popup-title">Reserva ya tu hora de atención</h2>
                    <p class="tj-popup-desc">
                        Cada par de argollas y anillo de compromiso es forjado a mano de forma exclusiva en nuestro taller. Explora nuestro catálogo y agenda tu atención personalizada para asegurar tu fecha.
                    </p>
                    <div class="tj-popup-actions">
                        <a href="contacto.html" class="tj-popup-btn tj-popup-btn--primary" data-popup-action="agendar">Agendar Hora</a>
                        <a href="catalogo.html" class="tj-popup-btn tj-popup-btn--secondary" data-popup-action="catalogo">Ver Catálogo</a>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(popupEl);

        const closeWelcomePopup = () => {
            popupEl.classList.remove('is-open');
            sessionStorage.setItem(WELCOME_STORAGE_KEY, '1');
            setTimeout(() => {
                popupEl.remove();
            }, 500);
        };

        setTimeout(() => {
            popupEl.classList.add('is-open');
        }, 550);

        popupEl.querySelector('#tj-popup-close')?.addEventListener('click', closeWelcomePopup);
        popupEl.addEventListener('click', (e) => {
            if (e.target === popupEl) closeWelcomePopup();
        });
        popupEl.querySelectorAll('[data-popup-action]').forEach((btn) => {
            btn.addEventListener('click', () => {
                sessionStorage.setItem(WELCOME_STORAGE_KEY, '1');
            });
        });
        document.addEventListener('keydown', function onEsc(e) {
            if (e.key === 'Escape' && popupEl.classList.contains('is-open')) {
                closeWelcomePopup();
                document.removeEventListener('keydown', onEsc);
            }
        });
    }

    // --- Transición suave desde Landing hacia Colección ---
    const colLinks = document.querySelectorAll('a[href="coleccion.html"], a[href$="/coleccion.html"]');
    if (colLinks.length > 0) {
        let prefetched = false;
        const prefetchCollection = () => {
            if (prefetched) return;
            prefetched = true;
            const link = document.createElement('link');
            link.rel = 'prefetch';
            link.href = 'coleccion.html';
            document.head.appendChild(link);
        };

        const removeCurtain = () => {
            document.getElementById('tj-col-curtain')?.remove();
        };
        window.addEventListener('pageshow', removeCurtain);

        colLinks.forEach((anchor) => {
            anchor.addEventListener('pointerenter', prefetchCollection, { once: true, passive: true });
            anchor.addEventListener('touchstart', prefetchCollection, { once: true, passive: true });
            anchor.addEventListener('click', (e) => {
                if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

                e.preventDefault();
                prefetchCollection();
                sessionStorage.setItem('torrealba_col_transition', '1');

                let curtain = document.getElementById('tj-col-curtain');
                if (!curtain) {
                    curtain = document.createElement('div');
                    curtain.id = 'tj-col-curtain';
                    curtain.className = 'tj-col-curtain';
                    curtain.setAttribute('aria-hidden', 'true');
                    curtain.innerHTML = `
                        <div class="tj-col-curtain__inner">
                            <svg class="tj-col-curtain__ring" viewBox="0 0 64 64" fill="none">
                                <circle cx="32" cy="32" r="28" stroke="#d4af37" stroke-width="1" />
                                <circle cx="32" cy="32" r="22" stroke="#d4af37" stroke-width="0.8" stroke-dasharray="1.5 6" opacity="0.75" />
                            </svg>
                            <span class="tj-col-curtain__kicker">Nueva Colección</span>
                            <div class="tj-col-curtain__title">Hilo de <span>Oro</span></div>
                        </div>
                    `;
                    document.body.appendChild(curtain);
                }

                requestAnimationFrame(() => {
                    curtain.classList.add('is-active');
                });

                const targetHref = anchor.href;
                setTimeout(() => {
                    window.location.href = targetHref;
                }, 520);
            });
        });
    }
});
