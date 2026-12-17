import { dispatchSelectChange, onFormReset } from './selectEvents';

/**
 * Keeps the visual option inputs and the native select in sync.
 * The inputs have no name: the native select is the only value that is submitted.
 */
class SelectOptionSync {
	constructor(
		private select: HTMLSelectElement,
		private inputs: HTMLInputElement[],
	) {}

	public init(): void {
		this.inputs.forEach((input) => input.addEventListener('change', () => this.onInputChange(input)));
		this.select.addEventListener('change', () => this.syncInputsFromSelect());
		onFormReset(this.select, () => this.syncInputsFromSelect());

		this.syncInputsFromSelect();
	}

	private onInputChange(input: HTMLInputElement): void {
		const option = this.getOption(input.value);

		if (!option) {
			console.warn(`Option with value "${input.value}" not found in select.`);
			return;
		}

		if (this.select.multiple) {
			option.selected = input.checked;
		} else {
			this.select.value = option.value;
		}

		dispatchSelectChange(this.select);
	}

	private syncInputsFromSelect(): void {
		this.inputs.forEach((input) => {
			input.checked = this.getOption(input.value)?.selected ?? false;
		});
	}

	private getOption(value: string): HTMLOptionElement | undefined {
		return [...this.select.options].find((option) => option.value === value);
	}
}

export default SelectOptionSync;
