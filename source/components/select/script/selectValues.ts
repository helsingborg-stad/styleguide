import { SelectAttribute } from './interface';
import { dispatchSelectChange, onFormReset } from './selectEvents';
import { deselectOption, getSelectedOptions } from './selectState';

/**
 * Shows the selected values as buttons in the field. Pressing a button removes that value.
 * The placeholder is shown when nothing is selected.
 */
class SelectValues {
	constructor(
		private select: HTMLSelectElement,
		private container: HTMLElement,
		private template: HTMLTemplateElement,
		private placeholder: HTMLElement | null,
		private toggle: HTMLElement,
	) {}

	public init(): void {
		this.select.addEventListener('change', () => this.render());
		onFormReset(this.select, () => this.render());

		this.render();
	}

	private render(): void {
		const selected = getSelectedOptions(this.select);

		this.container.replaceChildren(...selected.map((option) => this.createButton(option)));

		if (this.placeholder) {
			this.placeholder.hidden = selected.length > 0;
		}
	}

	private createButton(option: HTMLOptionElement): HTMLElement {
		const button = this.template.content.firstElementChild?.cloneNode(true) as HTMLElement;
		const label = button.querySelector(`[${SelectAttribute.ValueLabel}]`);

		if (label) {
			label.textContent = option.text;
		}

		// The template holds the translated "Remove" text; add the value it removes.
		button.setAttribute('aria-label', `${button.getAttribute('aria-label') ?? ''} ${option.text}`.trim());
		button.addEventListener('click', () => this.remove(option, button));

		return button;
	}

	private remove(option: HTMLOptionElement, button: HTMLElement): void {
		const hadFocus = button.contains(document.activeElement);

		deselectOption(this.select, option);
		dispatchSelectChange(this.select);

		// The button is gone after the re-render, so keep keyboard users in the field.
		if (hadFocus) {
			this.toggle.focus();
		}
	}
}

export default SelectValues;
