export enum SelectElementSelector {
	selectElementAttribute = 'data-js-select-element',
	maxSelectionsAttribute = 'data-js-select-max',
	selectClearAttribute = 'data-js-select-clear',
	selectDropdownElementAttribute = 'data-js-dropdown-element',
	selectDropdownOptionElementAttribute = 'data-js-dropdown-option',
	actionOverlayElementAttribute = 'data-js-select-action-overlay',
	placeholderAttribute = 'data-js-placeholder',
	activeOptionCssClass = 'is-selected',
	emptySelectCssClass = 'is-empty',
	searchFieldElementAttribute = 'data-js-select-search-input',
}

export interface SelectConfig {
	element: HTMLElement;
	select: HTMLSelectElement;
	dropdown: HTMLElement;
	actionOverlay: HTMLElement;
	clearButton: HTMLElement | null;
	searchField: HTMLInputElement | null;
	optionTemplate: HTMLTemplateElement;
	placeholderText: string;
}

export function createSelectConfig(element: HTMLElement): SelectConfig {
	const query = <T extends Element>(attribute: string) => element.querySelector<T>(`[${attribute}]`);

	return {
		element,
		select: query<HTMLSelectElement>(SelectElementSelector.selectElementAttribute) as HTMLSelectElement,
		dropdown: query<HTMLElement>(SelectElementSelector.selectDropdownElementAttribute) as HTMLElement,
		actionOverlay: query<HTMLElement>(SelectElementSelector.actionOverlayElementAttribute) as HTMLElement,
		clearButton: query<HTMLElement>(SelectElementSelector.selectClearAttribute),
		searchField: query<HTMLInputElement>(SelectElementSelector.searchFieldElementAttribute),
		optionTemplate: element.querySelector('template') as HTMLTemplateElement,
		placeholderText: query(SelectElementSelector.placeholderAttribute)?.getAttribute(SelectElementSelector.placeholderAttribute) || '',
	};
}
