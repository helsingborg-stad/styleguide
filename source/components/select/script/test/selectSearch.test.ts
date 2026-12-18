import SelectSearch from '../selectSearch';

const labels = ['Apple', 'Banana', 'Mango'];

function setup() {
	const popoverElement = document.createElement('div');
	popoverElement.innerHTML = `
		<input type="search" data-js-select-search>
		${labels.map((label) => `<div data-js-select-search-item="${label}"><style>.transition {}</style>${label}</div>`).join('')}
		<div data-js-select-search-no-results hidden>No results</div>`;
	document.body.append(popoverElement);

	const input = popoverElement.querySelector('input') as HTMLInputElement;
	const items = [...popoverElement.querySelectorAll<HTMLElement>('[data-js-select-search-item]')];
	const noResults = popoverElement.querySelector<HTMLElement>('[data-js-select-search-no-results]') as HTMLElement;

	const search = new SelectSearch(input, items, noResults, popoverElement);
	search.init();

	const type = (value: string) => {
		input.value = value;
		input.dispatchEvent(new Event('input'));
	};
	const shown = () => items.filter((item) => !item.hidden).map((item) => item.getAttribute('data-js-select-search-item'));
	const toggle = (newState: 'open' | 'closed') =>
		popoverElement.dispatchEvent(Object.assign(new Event('toggle'), { newState }));

	return { input, noResults, type, shown, toggle };
}

describe('SelectSearch', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('shows only the options that contain the search, ignoring case', () => {
		const { type, shown } = setup();

		type('AN');

		expect(shown()).toEqual(['Banana', 'Mango']);
	});

	it('matches the label only, not other text in the option', () => {
		const { type, shown } = setup();

		type('transition');

		expect(shown()).toEqual([]);
	});

	it('shows every option when the search is empty', () => {
		const { type, shown } = setup();

		type('mango');
		type('  ');

		expect(shown()).toEqual(labels);
	});

	it('shows the no results message only when nothing matches', () => {
		const { type, noResults } = setup();

		type('xyz');
		expect(noResults.hidden).toBe(false);

		type('a');
		expect(noResults.hidden).toBe(true);
	});

	it('does not submit the form on Enter', () => {
		const { input } = setup();
		const event = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true });

		input.dispatchEvent(event);

		expect(event.defaultPrevented).toBe(true);
	});

	it('focuses the search when the dropdown opens', () => {
		const { input, toggle } = setup();

		toggle('open');

		expect(document.activeElement).toBe(input);
	});

	it('clears the search when the dropdown closes', () => {
		const { input, type, shown, toggle } = setup();

		type('mango');
		toggle('closed');

		expect(input.value).toBe('');
		expect(shown()).toEqual(labels);
	});
});
