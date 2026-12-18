import { dispatchSelectChange, onFormReset } from './selectEvents';
import { deselectOption, getSelectedOptions } from './selectState';

/**
 * A button that clears every selected value. Only visible when something is selected.
 */
class SelectClear {
	constructor(
		private select: HTMLSelectElement,
		private button: HTMLElement,
		private toggle: HTMLElement,
	) {}

	public init(): void {
		this.button.addEventListener('click', () => this.clear());
		this.select.addEventListener('change', () => this.update());
		onFormReset(this.select, () => this.update());

		this.update();
	}

	private clear(): void {
		getSelectedOptions(this.select).forEach((option) => deselectOption(this.select, option));
		dispatchSelectChange(this.select);

		// The button hides itself, so keep keyboard users in the field.
		this.toggle.focus();
	}

	private update(): void {
		this.button.hidden = getSelectedOptions(this.select).length === 0;
	}
}

export default SelectClear;
