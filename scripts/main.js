/**
 * Progressive enhancement for the LennDraws demo page.
 */
(function () {
    'use strict';

    const IDEA_PROMPTS = Object.freeze([
        'Dibuja una taza que se cree una nave espacial.',
        'Imagina un lápiz que siempre llega tarde.',
        'Convierte una media perdida en detective.',
        'Diseña un cactus que quiere dar abrazos.',
        'Dibuja una nube que guarda secretos.',
        'Haz que una tostadora tenga miedo del pan.',
        'Crea un personaje para un botón que nadie encuentra.',
        'Imagina qué haría una planta durante sus vacaciones.'
    ]);

    async function initializeSocialLinks() {
        const list = document.querySelector('[data-social-list]');

        if (!list) {
            return;
        }

        try {
            const response = await fetch('data/social-links.json');

            if (!response.ok) {
                throw new Error('Social links request failed: ' + response.status);
            }

            const data = await response.json();

            if (!data || !Array.isArray(data.links)) {
                throw new Error('Social links must be an array.');
            }

            const fragment = document.createDocumentFragment();

            data.links.forEach(function (link) {
                if (!link || typeof link.name !== 'string' || !link.name.trim()) {
                    throw new Error('Every social link must have a name.');
                }

                const item = document.createElement('li');
                item.className = 'social-links__item';

                if (link.sticker !== undefined
                    && (typeof link.sticker !== 'string'
                        || !/^lenn-[a-z0-9-]+\.png$/.test(link.sticker))) {
                    throw new Error('Invalid social link sticker: ' + link.name);
                }

                if (link.href !== undefined) {
                    if (typeof link.href !== 'string' || !/^#[a-zA-Z][\w-]*$/.test(link.href)) {
                        throw new Error('Only local section links are allowed.');
                    }

                    const anchor = document.createElement('a');
                    anchor.className = 'social-card';
                    anchor.href = link.href;
                    anchor.textContent = link.name;
                    item.append(anchor);
                } else {
                    if (typeof link.icon !== 'string'
                        || !/^[a-zA-Z0-9_-]+\.svg$/.test(link.icon)
                        || typeof link.handle !== 'string'
                        || typeof link.description !== 'string') {
                        throw new Error('Invalid unavailable social link: ' + link.name);
                    }

                    const card = document.createElement('div');
                    const icon = document.createElement('img');
                    const content = document.createElement('div');
                    const name = document.createElement('span');
                    const handle = document.createElement('span');
                    const description = document.createElement('p');

                    card.className = 'social-card social-card--unavailable';
                    icon.className = 'social-card__icon';
                    icon.src = 'assets/social-networks/' + link.icon;
                    icon.alt = '';
                    icon.width = 48;
                    icon.height = 48;
                    icon.loading = 'lazy';
                    icon.decoding = 'async';
                    content.className = 'social-card__content';
                    name.className = 'social-card__name';
                    name.textContent = link.name;
                    handle.className = 'social-card__handle';
                    handle.textContent = link.handle;
                    description.className = 'social-card__description';
                    description.textContent = link.description;
                    content.append(name, handle, description);
                    card.append(icon, content);
                    item.append(card);
                }

                if (link.sticker) {
                    const sticker = document.createElement('img');
                    item.className += ' social-links__item--with-sticker';
                    sticker.className = 'social-links__sticker';
                    sticker.src = 'assets/decorative/stickers/' + link.sticker;
                    sticker.alt = '';
                    sticker.width = 1254;
                    sticker.height = 1254;
                    sticker.loading = 'lazy';
                    sticker.decoding = 'async';
                    item.append(sticker);
                }

                fragment.append(item);
            });

            list.replaceChildren(fragment);
        } catch (error) {
            console.error('Could not load social links; showing the HTML fallback.', error);
        }
    }

    function initializeGallery() {
        const gallery = document.querySelector('[data-gallery]');

        if (!gallery) {
            return;
        }

        const filters = gallery.querySelector('[data-gallery-filters]');
        const filterButtons = Array.from(gallery.querySelectorAll('[data-gallery-filter]'));
        const items = Array.from(gallery.querySelectorAll('[data-gallery-item]'));
        const status = gallery.querySelector('[data-gallery-status]');

        if (!filters || filterButtons.length === 0 || items.length === 0 || !status) {
            return;
        }

        filterButtons.forEach(function (button) {
            button.addEventListener('click', function () {
                const selectedCategory = button.dataset.galleryFilter;
                let visibleCount = 0;

                filterButtons.forEach(function (filterButton) {
                    filterButton.setAttribute(
                        'aria-pressed',
                        String(filterButton === button)
                    );
                });

                items.forEach(function (item) {
                    const isVisible = selectedCategory === 'all'
                        || item.dataset.category === selectedCategory;

                    item.hidden = !isVisible;

                    if (isVisible) {
                        visibleCount += 1;
                    }
                });

                status.textContent = 'Se muestran ' + visibleCount + ' '
                    + (visibleCount === 1 ? 'obra.' : 'obras.');
            });
        });

        filters.hidden = false;
        status.textContent = 'Se muestran ' + items.length + ' obras.';
    }

    function initializeArtworkViewer() {
        const viewer = document.querySelector('[data-artwork-viewer]');
        const title = document.querySelector('[data-artwork-title]');
        const content = document.querySelector('[data-artwork-content]');

        if (!viewer || !title || !content || typeof viewer.showModal !== 'function') {
            return;
        }

        let returnFocusTarget = null;

        document.querySelectorAll('[data-artwork-open]').forEach(function (link) {
            link.addEventListener('click', function (event) {
                const thumbnail = link.querySelector('img');
                const caption = link.querySelector('figcaption');

                if (!thumbnail) {
                    return;
                }

                event.preventDefault();
                returnFocusTarget = link;
                title.textContent = caption ? caption.textContent : thumbnail.alt;

                const image = document.createElement('img');
                image.className = 'artwork-viewer__image';
                image.src = link.href;
                image.alt = thumbnail.alt;
                content.replaceChildren(image);
                viewer.showModal();
            });
        });

        viewer.addEventListener('click', function (event) {
            if (event.target === viewer) {
                viewer.close();
            }
        });

        viewer.addEventListener('close', function () {
            content.replaceChildren();

            if (returnFocusTarget && returnFocusTarget.isConnected) {
                returnFocusTarget.focus();
            }

            returnFocusTarget = null;
        });
    }

    function initializeIdeaGenerator() {
        const generator = document.querySelector('[data-idea-generator]');

        if (!generator) {
            return;
        }

        const result = generator.querySelector('[data-idea-result]');
        const status = generator.querySelector('[data-idea-status]');
        const generateButton = generator.querySelector('[data-idea-generate]');
        const copyButton = generator.querySelector('[data-idea-copy]');

        if (!result || !status || !generateButton || !copyButton) {
            return;
        }

        let currentIdea = '';
        let previousIndex = -1;

        generateButton.disabled = false;
        status.textContent = 'Elige generar para recibir una idea de dibujo.';

        generateButton.addEventListener('click', function () {
            let nextIndex = Math.floor(Math.random() * IDEA_PROMPTS.length);

            if (IDEA_PROMPTS.length > 1 && nextIndex === previousIndex) {
                nextIndex = (nextIndex + 1) % IDEA_PROMPTS.length;
            }

            previousIndex = nextIndex;
            currentIdea = IDEA_PROMPTS[nextIndex];
            result.textContent = currentIdea;
            copyButton.disabled = false;
            status.textContent = 'Nueva idea lista.';
        });

        copyButton.addEventListener('click', function () {
            if (!currentIdea) {
                return;
            }

            if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
                status.textContent = 'No se puede copiar desde este navegador. Selecciona la idea y cópiala manualmente.';
                return;
            }

            navigator.clipboard.writeText(currentIdea)
                .then(function () {
                    status.textContent = 'Idea copiada.';
                })
                .catch(function (error) {
                    console.error('Could not copy the drawing prompt.', error);
                    status.textContent = 'No se pudo copiar. Selecciona la idea y cópiala manualmente.';
                });
        });
    }

    initializeSocialLinks();
    initializeGallery();
    initializeArtworkViewer();
    initializeIdeaGenerator();
}());
