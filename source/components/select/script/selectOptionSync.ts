import { dispatchSelectChange, onFormReset } from './selectEvents';
import { deselectOption, getOption } from './selectState';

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
		const option = getOption(this.select, input.value);

		if (!option) {
			console.warn(`Option with value "${input.value}" not found in select.`);
			return;
		}

		// A radio only fires change when it is checked, so a single select is never deselected here.
		if (input.checked) {
			option.selected = true;
		} else {
			deselectOption(this.select, option);
		}

		dispatchSelectChange(this.select);
	}

	private syncInputsFromSelect(): void {
		this.inputs.forEach((input) => {
			input.checked = getOption(this.select, input.value)?.selected ?? false;
		});
	}
}

export default SelectOptionSync;
