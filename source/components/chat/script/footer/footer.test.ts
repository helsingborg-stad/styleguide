import Footer from './footer';

describe('Footer', () => {
	let element: HTMLElement;
	let footer: Footer;

	beforeEach(() => {
		element = document.createElement('div');
		element.innerHTML = '<!-- Chat footer area -->';
		footer = new Footer(element);
	});

	it('shows and hides the footer', () => {
		expect(footer.isVisible()).toBe(false);

		footer.show();
		expect(footer.isVisible()).toBe(true);
		expect(element.classList.contains('is-visible')).toBe(true);

		footer.hide();
		expect(footer.isVisible()).toBe(false);
	});

	it('is empty when it only contains comments or whitespace', () => {
		expect(footer.isEmpty()).toBe(true);
	});

	it('adds content and returns the added node', () => {
		const content = document.createElement('span');
		content.textContent = 'Typing…';

		const added = footer.add(content);

		expect(added).toBe(content);
		expect(footer.has(content)).toBe(true);
		expect(footer.isEmpty()).toBe(false);
	});

	it('removes only the given content', () => {
		const first = footer.add(document.createElement('span'));
		const second = footer.add(document.createElement('span'));

		footer.remove(first);

		expect(footer.has(first)).toBe(false);
		expect(footer.has(second)).toBe(true);
	});

	it('ignores removal of content that is not in the footer', () => {
		const outside = document.createElement('span');
		document.body.appendChild(outside);

		expect(() => footer.remove(outside)).not.toThrow();
		expect(outside.parentNode).toBe(document.body);

		outside.remove();
	});

	it('clears all content', () => {
		footer.add(document.createElement('span'));
		footer.add(document.createTextNode('text'));

		footer.clear();

		expect(footer.isEmpty()).toBe(true);
		expect(footer.getContent()).toBe('');
	});

	it('replaces all content with setContent', () => {
		footer.add(document.createElement('span'));
		const replacement = document.createElement('strong');
		replacement.textContent = 'New';

		footer.setContent(replacement);

		expect(footer.getContent()).toBe('<strong>New</strong>');
	});
});
