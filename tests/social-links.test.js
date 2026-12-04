const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const script = fs.readFileSync(path.join(root, 'scripts', 'main.js'), 'utf8');
const data = JSON.parse(fs.readFileSync(path.join(root, 'data', 'social-links.json'), 'utf8'));

function createElement(tagName) {
    return {
        tagName,
        children: [],
        append(...children) {
            this.children.push(...children);
        },
        replaceChildren(fragment) {
            this.children = fragment.children;
        }
    };
}

async function renderSocialLinks(fetch) {
    const list = createElement('ul');
    const fallback = createElement('fallback');
    const errors = [];
    list.append(fallback);

    const document = {
        querySelector(selector) {
            return selector === '[data-social-list]' ? list : null;
        },
        createElement,
        createDocumentFragment() {
            return createElement('fragment');
        }
    };

    vm.runInNewContext(script, {
        document,
        fetch,
        console: { error: (...args) => errors.push(args) }
    });
    await new Promise((resolve) => setImmediate(resolve));

    return { list, fallback, errors };
}

test('renders fictional profiles and local destinations from JSON', async () => {
    const { list, errors } = await renderSocialLinks(async () => ({
        ok: true,
        json: async () => data
    }));

    assert.equal(errors.length, 0);
    assert.equal(list.children.length, data.links.length);
    for (const [index, link] of data.links.entries()) {
        const card = list.children[index].children[0];
        if (link.href) {
            assert.equal(card.tagName, 'a');
            assert.equal(card.href, link.href);
        } else {
            assert.equal(card.tagName, 'div');
            assert.equal(card.children[0].src, 'assets/social-networks/' + link.icon);
            assert.ok(fs.existsSync(path.join(root, card.children[0].src)));
            assert.equal(card.children[1].children[0].textContent, link.name);
        }
    }
});

test('preserves the fallback and reports failures or invalid destinations', async () => {
    const responses = [
        async () => ({ ok: false, status: 404 }),
        async () => ({ ok: true, json: async () => ({ links: [{ name: 'External', href: 'https://example.com' }] }) }),
        async () => ({ ok: true, json: async () => ({ links: [{ name: 'Invalid', icon: '../invalid.svg' }] }) }),
        async () => ({ ok: true, json: async () => ({ links: [{ name: 'Invalid', href: '#contact', sticker: '../invalid.png' }] }) }),
        async () => ({ ok: true, json: async () => ({ links: [{ name: 'Invalid', href: '#contact', icon: '../invalid.svg' }] }) }),
        async () => ({ ok: true, json: async () => ({ links: [{ name: 'Invalid', href: '#contact', description: 123 }] }) })
    ];

    for (const response of responses) {
        const { list, fallback, errors } = await renderSocialLinks(response);
        assert.equal(list.children[0], fallback);
        assert.equal(errors.length, 1);
    }
});

test('allows links without a decorative sticker', async () => {
    const { list, errors } = await renderSocialLinks(async () => ({
        ok: true,
        json: async () => ({ links: [{ name: 'Contact', href: '#contact' }] })
    }));

    assert.equal(errors.length, 0);
    assert.equal(list.children[0].children.length, 1);
    assert.equal(list.children[0].className, 'social-links__item');
    assert.equal(list.children[0].children[0].textContent, 'Contact');
});

test('renders local destination cards with their icons and descriptions', async () => {
    const { list, errors } = await renderSocialLinks(async () => ({
        ok: true,
        json: async () => data
    }));

    assert.equal(errors.length, 0);
    for (const [href, icon] of [
        ['#contact', 'envelope-color.svg'],
        ['#gallery', 'eye-show-svgrepo-com.svg']
    ]) {
        const index = data.links.findIndex((link) => link.href === href);
        const link = data.links[index];
        const card = list.children[index].children[0];
        assert.equal(link.icon, icon);
        assert.ok(link.description);
        assert.equal(card.href, href);
        assert.equal(card.children[0].src, 'assets/social-networks/' + icon);
        assert.equal(card.children[0].alt, '');
        assert.equal(card.children[1].children[0].textContent, link.name);
        assert.equal(card.children[1].children[1].textContent, link.description);
        assert.ok(fs.existsSync(path.join(root, card.children[0].src)));
        const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
        assert.ok(html.includes(`src="assets/social-networks/${icon}"`));
    }
});

test('the HTML fallback uses the same stickers as the JSON', () => {
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    const fallback = html.split('<ul class="social-links__list" data-social-list>')[1].split('</ul>')[0];
    const stickers = [...fallback.matchAll(/src="assets\/decorative\/stickers\/(lenn-[^"]+\.png)"/g)]
        .map((match) => match[1]);

    assert.deepEqual(stickers, data.links.map((link) => link.sticker));
});

test('the HTML fallback uses the same translated social content as the JSON', () => {
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    const fallback = html.split('<ul class="social-links__list" data-social-list>')[1].split('</ul>')[0];

    for (const link of data.links) {
        assert.ok(fallback.includes(`>${link.name}</`));
        if (link.description) {
            assert.ok(fallback.includes(`>${link.description}</`));
        }
        if (link.handle) {
            assert.ok(fallback.includes(`>${link.handle}</`));
        }
    }
});

test('renders a decorative sticker for each configured card', async () => {
    const { list, errors } = await renderSocialLinks(async () => ({
        ok: true,
        json: async () => data
    }));

    assert.equal(errors.length, 0);
    for (const [index, link] of data.links.entries()) {
        assert.match(link.sticker, /^lenn-[a-z0-9-]+\.png$/);
        const sticker = list.children[index].children[1];
        assert.equal(sticker.className, 'social-links__sticker');
        assert.equal(sticker.src, 'assets/decorative/stickers/' + link.sticker);
        assert.equal(sticker.alt, '');
        assert.ok(fs.existsSync(path.join(root, sticker.src)));
    }
});
