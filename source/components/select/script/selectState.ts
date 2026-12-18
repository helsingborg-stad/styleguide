/**
 * The options that are real values.
 * The empty option of a single select is the placeholder, not a value.
 */
export function getOptions(select: HTMLSelectElement): HTMLOptionElement[] {
	return [...select.options].filter((option) => option.value !== '');
}

/**
 * The selected options that are real values.
 * Not selectedOptions: jsdom keeps a stale list of it after a form reset.
 */
export function getSelectedOptions(select: HTMLSelectElement): HTMLOptionElement[] {
	return getOptions(select).filter((option) => option.selected);
}

export function getOption(select: HTMLSelectElement, value: string): HTMLOptionElement | undefined {
	return getOptions(select).find((option) => option.value === value);
}

/**
 * Deselects one value. A single select falls back to its empty placeholder option.
 */
export function deselectOption(select: HTMLSelectElement, option: HTMLOptionElement): void {
	if (select.multiple) {
		option.selected = false;
	} else if (option.selected) {
		select.value = '';
	}
}
