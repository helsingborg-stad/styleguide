import SelectClear from '../selectClear';

function setup({ multiple = false, selected = [] as string[] } = {}) {
	document.body.innerHTML = `
		<form>
			<select ${multiple ? 'multiple' : ''}></select>
			<div data-js-select-toggle tabindex="0"></div>
			<button type="button" data-js-select-clear hidden></button>
		</form>`;

	const form = document.querySelector('form') as HTMLFormElement;
	const select = document.querySelector('select') as HTMLSelectElement;
	const toggle = document.querySelector('[data-js-select-toggle]') as HTMLElement;
	const button = document.querySelector('[data-js-select-clear]') as HTMLButtonElement;

	if (!multiple) {
		select.append(new Option('Pick one', ''));
	}
	['a', 'b', 'c'].forEach((value) =>
		select.append(new Option(value, value, selected.includes(value), selected.includes(value))),
	);

	new SelectClear(select, button, toggle).init();

	const selectedValues = () => [...select.options].filter((option) => option.selected && option.value).map((option) => option.value);
	const change = (update: () => void) => {
		update();
		select.dispatchEvent(new Event('change'));
	};

	return { form, select, toggle, button, selectedValues, change };
}

describe('SelectClear', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('is hidden when nothing is selected', () => {
		const { button } = setup();

		expect(button.hidden).toBe(true);
	});

	it('is shown when something is selected', () => {
		const { button } = setup({ selected: ['b'] });

		expect(button.hidden).toBe(false);
	});

	it('shows and hides when the selection changes', () => {
		const { select, button, change } = setup();

		change(() => (select.value = 'a'));
		expect(button.hidden).toBe(false);

		change(() => (select.value = ''));
		expect(button.hidden).toBe(true);
	});

	it('clears every value in a multiple select', () => {
		const { button, selectedValues } = setup({ multiple: true, selected: ['a', 'c'] });

		button.click();

		expect(selectedValues()).toEqual([]);
		expect(button.hidden).toBe(true);
	});

	it('falls back to the empty option in a single select', () => {
		const { select, button } = setup({ selected: ['b'] });

		button.click();

		expect(select.value).toBe('');
	});

	it('fires change on the select', () => {
		const { select, button } = setup({ selected: ['a'] });
		const onChange = jest.fn();
		select.addEventListener('change', onChange);

		button.click();

		expect(onChange).toHaveBeenCalledTimes(1);
	});

	it('moves focus to the toggle, since the button hides itself', () => {
		const { button, toggle } = setup({ selected: ['a'] });

		button.focus();
		button.click();

		expect(document.activeElement).toBe(toggle);
	});

	it('updates when the form is reset', () => {
		jest.useFakeTimers();
		const { form, button, change, select } = setup({ multiple: true });

		change(() => (select.options[0].selected = true));
		form.reset();
		jest.runAllTimers();

		expect(button.hidden).toBe(true);
		jest.useRealTimers();
	});
});
