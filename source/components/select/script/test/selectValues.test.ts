import SelectValues from '../selectValues';

const values = ['a', 'b', 'c'];

function setup({ multiple = false, selected = [] as string[] } = {}) {
	document.body.innerHTML = `
		<form>
			<select ${multiple ? 'multiple' : ''}></select>
			<div data-js-select-values></div>
			<div data-js-select-toggle tabindex="0"><span data-js-select-placeholder>Pick one</span></div>
			<template data-js-select-value-template>
				<button type="button" aria-label="Remove" data-js-select-value><span data-js-select-value-label></span></button>
			</template>
		</form>`;

	const form = document.querySelector('form') as HTMLFormElement;
	const select = document.querySelector('select') as HTMLSelectElement;
	const container = document.querySelector('[data-js-select-values]') as HTMLElement;
	const template = document.querySelector('template') as HTMLTemplateElement;
	const placeholder = document.querySelector('[data-js-select-placeholder]') as HTMLElement;
	const toggle = document.querySelector('[data-js-select-toggle]') as HTMLElement;

	if (!multiple) {
		select.append(new Option('Pick one', ''));
	}
	values.forEach((value) => select.append(new Option(`Option ${value}`, value, selected.includes(value), selected.includes(value))));

	new SelectValues(select, container, template, placeholder, toggle).init();

	const buttons = () => [...container.querySelectorAll<HTMLButtonElement>('[data-js-select-value]')];
	const labels = () => buttons().map((button) => button.textContent?.trim());
	const change = (update: () => void) => {
		update();
		select.dispatchEvent(new Event('change'));
	};

	return { form, select, placeholder, toggle, buttons, labels, change };
}

describe('SelectValues', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('shows the placeholder when nothing is selected', () => {
		const { labels, placeholder } = setup();

		expect(labels()).toEqual([]);
		expect(placeholder.hidden).toBe(false);
	});

	it('shows a button per selected value and hides the placeholder', () => {
		const { labels, placeholder } = setup({ multiple: true, selected: ['a', 'c'] });

		expect(labels()).toEqual(['Option a', 'Option c']);
		expect(placeholder.hidden).toBe(true);
	});

	it('names each button after the value it removes', () => {
		const { buttons } = setup({ selected: ['b'] });

		expect(buttons()[0].getAttribute('aria-label')).toBe('Remove Option b');
	});

	it('updates when the select changes', () => {
		const { select, labels, change } = setup();

		change(() => (select.value = 'c'));

		expect(labels()).toEqual(['Option c']);
	});

	it('removes a value from a multiple select', () => {
		const { select, buttons, labels } = setup({ multiple: true, selected: ['a', 'b'] });

		buttons()[0].click();

		expect([...select.selectedOptions].map((option) => option.value)).toEqual(['b']);
		expect(labels()).toEqual(['Option b']);
	});

	it('falls back to the empty option in a single select', () => {
		const { select, buttons, placeholder } = setup({ selected: ['a'] });

		buttons()[0].click();

		expect(select.value).toBe('');
		expect(placeholder.hidden).toBe(false);
	});

	it('fires change on the select when a value is removed', () => {
		const { select, buttons } = setup({ selected: ['a'] });
		const onChange = jest.fn();
		select.addEventListener('change', onChange);

		buttons()[0].click();

		expect(onChange).toHaveBeenCalledTimes(1);
	});

	it('moves focus to the toggle when the focused button is removed', () => {
		const { buttons, toggle } = setup({ selected: ['a'] });

		buttons()[0].focus();
		buttons()[0].click();

		expect(document.activeElement).toBe(toggle);
	});

	it('updates when the form is reset', () => {
		jest.useFakeTimers();
		const { form, select, labels, change } = setup({ multiple: true, selected: ['a'] });

		change(() => ([...select.options].forEach((option) => (option.selected = true))));
		form.reset();
		jest.runAllTimers();

		expect(labels()).toEqual(['Option a']);
		jest.useRealTimers();
	});
});
