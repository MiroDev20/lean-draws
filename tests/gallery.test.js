const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const script = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'main.js'), 'utf8');

test('opens the artwork viewer with the card caption and restores focus', () => {
    const handlers = {};
    const title = {};
    const content = {
        replaceChildren(...children) {
            this.children = children;
        }
    };
    const viewer = {
        open: false,
        showModal() {
            this.open = true;
        },
        addEventListener(type, handler) {
            handlers[type] = handler;
        }
    };
    const thumbnail = { alt: 'Artwork description' };
    const caption = { textContent: 'Artwork title' };
    const link = {
        href: 'assets/gallery/example.png',
        isConnected: true,
        focused: false,
        querySelector(selector) {
            return selector === 'img' ? thumbnail : caption;
        },
        addEventListener(type, handler) {
            handlers.open = handler;
        },
        focus() {
            this.focused = true;
        }
    };
    const elements = {
        '[data-artwork-viewer]': viewer,
        '[data-artwork-title]': title,
        '[data-artwork-content]': content
    };
    const document = {
        querySelector(selector) {
            return elements[selector] || null;
        },
        querySelectorAll(selector) {
            return selector === '[data-artwork-open]' ? [link] : [];
        },
        createElement() {
            return {};
        }
    };

    vm.runInNewContext(script, { document });
    let prevented = false;
    handlers.open({ preventDefault() { prevented = true; } });

    assert.equal(prevented, true);
    assert.equal(viewer.open, true);
    assert.equal(title.textContent, caption.textContent);
    assert.equal(content.children[0].src, link.href);
    assert.equal(content.children[0].alt, thumbnail.alt);

    handlers.close();
    assert.equal(content.children.length, 0);
    assert.equal(link.focused, true);
});

test('announces gallery counts in English for all and filtered artwork', () => {
    const buttons = ['all', 'characters'].map((category) => ({
        dataset: { galleryFilter: category },
        setAttribute() {},
        addEventListener(type, handler) { this.click = handler; }
    }));
    const items = [
        { dataset: { category: 'characters' } },
        { dataset: { category: 'humor' } }
    ];
    const status = {};
    const filters = {};
    const gallery = {
        querySelector(selector) {
            return selector === '[data-gallery-filters]' ? filters : status;
        },
        querySelectorAll(selector) {
            return selector === '[data-gallery-filter]' ? buttons : items;
        }
    };
    const document = {
        querySelector(selector) { return selector === '[data-gallery]' ? gallery : null; },
        querySelectorAll() { return []; }
    };

    vm.runInNewContext(script, { document });
    assert.equal(status.textContent, 'Showing 2 artworks.');
    buttons[1].click();
    assert.equal(status.textContent, 'Showing 1 artwork.');
    assert.equal(items[0].hidden, false);
    assert.equal(items[1].hidden, true);
});
