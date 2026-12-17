import SelectOptionSync from '../selectOptionSync';

const values = ['a', 'b', 'c'];

function setup({ multiple = false, selected = [] as string[] } = {}) {
	const form = document.createElement('form');
	const select = document.createElement('select');
	select.name = 'field';
	select.multiple = multiple;

	const inputs = values.map((value) => {
		const option = new Option(value, value, selected.includes(value), selected.includes(value));
		select.append(option);

		const input = document.createElement('input');
		input.type = multiple ? 'checkbox' : 'radio';
		input.value = value;
		return input;
	});

	form.append(select, ...inputs);
	document.body.append(form);
	new SelectOptionSync(select, inputs).init();

	const selectedValues = () => [...select.selectedOptions].map((option) => option.value);
	const checkedValues = () => inputs.filter((input) => input.checked).map((input) => input.value);
	const submitted = () => [...new FormData(form).entries()].map(([name, value]) => `${name}=${value}`);

	return { form, select, inputs, selectedValues, checkedValues, submitted };
}

describe('SelectOptionSync', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('checks the inputs that match the selected options on init', () => {
		const { checkedValues } = setup({ multiple: true, selected: ['a', 'c'] });

		expect(checkedValues()).toEqual(['a', 'c']);
	});

	it('selects one option in a single select', () => {
		const { inputs, selectedValues, checkedValues } = setup({ selected: ['a'] });

		inputs[1].click();

		expect(selectedValues()).toEqual(['b']);
		expect(checkedValues()).toEqual(['b']);
	});

	it('toggles options in a multiple select', () => {
		const { inputs, selectedValues } = setup({ multiple: true, selected: ['a'] });

		inputs[1].click();
		expect(selectedValues()).toEqual(['a', 'b']);

		inputs[0].click();
		expect(selectedValues()).toEqual(['b']);
	});

	it('fires input and change on the select', () => {
		const { select, inputs } = setup();
		const onInput = jest.fn();
		const onChange = jest.fn();
		select.addEventListener('input', onInput);
		select.addEventListener('change', onChange);

		inputs[2].click();

		expect(onInput).toHaveBeenCalledTimes(1);
		expect(onChange).toHaveBeenCalledTimes(1);
	});

	it('submits only the select value', () => {
		const { inputs, submitted } = setup({ multiple: true });

		inputs[0].click();
		inputs[2].click();

		expect(submitted()).toEqual(['field=a', 'field=c']);
	});

	it('updates the inputs when the select changes', () => {
		const { select, checkedValues } = setup({ selected: ['a'] });

		select.value = 'c';
		select.dispatchEvent(new Event('change'));

		expect(checkedValues()).toEqual(['c']);
	});

	it('updates the inputs when the form is reset', () => {
		jest.useFakeTimers();
		const { form, inputs, checkedValues } = setup({ multiple: true, selected: ['a'] });

		inputs[1].click();
		form.reset();
		jest.runAllTimers();

		expect(checkedValues()).toEqual(['a']);
		jest.useRealTimers();
	});
});
