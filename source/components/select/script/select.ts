import type { Popover } from './popover';
import { type SelectConfig, SelectElementSelector } from './selectConfig';

export class Select {
	constructor(
		private config: SelectConfig,
		private popover: Popover,
	) {
		this.setupEventListeners();
	}

	setupEventListeners() {
		this.setupOptionsObserver();
		this.config.select.addEventListener('focusin', (e) => this.triggerDropdown(e));
		this.config.element.addEventListener('focusout', (e) => this.triggerBlurEvent(e));
		this.config.select.addEventListener('change', () => this.disableMultiSelectOptionsWhenMaxSelectionsReached());
		this.config.select.addEventListener('change', () => this.updatePlaceholderText());
		this.config.select.addEventListener('change', () => this.setIsEmptyState());
		this.config.select.addEventListener('change', () => this.updateClearButtonVisibilityState());
		this.config.select.addEventListener('change', () => this.closeSingleSelectDropdown());
		this.config.actionOverlay.addEventListener('keydown', (event) => this.openDropdownOnSpacebar(event));
		this.config.clearButton?.addEventListener('click', () => this.setSingleSelectValue(null));
		this.config.actionOverlay.addEventListener('click', () => this.focusSearchInput());
		this.config.searchField?.addEventListener('input', (e: Event) => this.handleSearchInput(e as InputEvent));

		this.runFunctionsRequiredForInitialization();
	}

	focusSearchInput() {
		if (this.config.searchField) {
			this.config.searchField.value = '';
			setTimeout(() => {
				this.config.searchField?.focus();
			}, 100); // slight delay to ensure dropdown is open
		}
	}

	handleSearchInput(e: InputEvent) {
		const target = e.target as HTMLInputElement;
		const searchTerm = target.value.toLowerCase().trim();

		const optionElements = this.config.dropdown.querySelectorAll<HTMLElement>(`[${SelectElementSelector.selectDropdownOptionElementAttribute}]`);
		let allHidden = true;
		optionElements.forEach((optionElement) => {
			const optionLabelElement = optionElement.querySelector('.c-select__option-label');
			const optionLabelText = optionLabelElement ? optionLabelElement.textContent?.toLowerCase() || '' : '';

			if (optionLabelText.includes(searchTerm)) {
				optionElement.style.display = '';
				allHidden = false;
			} else {
				optionElement.style.display = 'none';
			}
		});

		if (allHidden) {
			this.config.element.classList.add('search-no-results');
		} else {
			this.config.element.classList.remove('search-no-results');
		}
	}

	isIos(): boolean {
		return this.config.element.classList.contains('is-ios');
	}

	isAndroid(): boolean {
		return this.config.element.classList.contains('is-android');
	}

	closeSingleSelectDropdown(): void {
		if (!this.isMultiSelect()) {
			this.popover.hide();
		}
	}

	selectOptionOnElementClick(optionElement: HTMLElement) {
		const newValue: string | null = optionElement.getAttribute(SelectElementSelector.selectDropdownOptionElementAttribute);

		if (newValue === null) {
			return;
		}

		if (this.isMultiSelect()) {
			this.setMultiSelectValue(newValue);
		} else {
			this.setSingleSelectValue(newValue);
		}
	}

	selectOptionOnDropdownOptionElementKeyDown(event: KeyboardEvent): any {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			(event.target as HTMLElement).click();
		}
	}

	openDropdownOnSpacebar(event: KeyboardEvent): any {
		if (event.key === ' ') {
			event.preventDefault();
			this.config.actionOverlay.click();
		}
	}

	runFunctionsRequiredForInitialization() {
		this.disableMultiSelectOptionsWhenMaxSelectionsReached();
		this.updateSelectedItemsListeners();
		this.updateVisualRepresentation();
		this.setIsEmptyState();
		this.updateClearButtonVisibilityState();
		this.updatePlaceholderText();
		this.disableMultiSelectOptionsWhenMaxSelectionsReached();
	}

	// This function is used to trigger the dropdown the label is clicked
	private triggerDropdown(e: FocusEvent) {
		if (this.isIos() || this.isAndroid()) {
			return;
		}

		this.config.actionOverlay.click();
		this.config.actionOverlay.focus();
	}
	// This method is used to trigger the blur event on the select element when the focus is moved outside of it
	private triggerBlurEvent(e: FocusEvent) {
		const relatedTarget = e.relatedTarget as HTMLElement | null;

		if (!relatedTarget || !this.config.element.contains(relatedTarget)) {
			this.config.select.dispatchEvent(new Event('blur'));
		}
	}

	disableMultiSelectOptionsWhenMaxSelectionsReached() {
		if (!this.isMultiSelect()) return;

		const limitReached = this.maxSelectionsReached();
		const optionElements = this.config.select.querySelectorAll<HTMLOptionElement>('option');

		optionElements.forEach((optionElement) => {
			const disabled = limitReached && !optionElement.selected;
			const optionListElementSelector = `[${SelectElementSelector.selectDropdownOptionElementAttribute}="${optionElement.value}"]`;
			const optionListElement = this.config.dropdown.querySelector<HTMLElement>(optionListElementSelector);

			optionElement.disabled = disabled;
			optionListElement?.setAttribute('aria-disabled', disabled ? 'true' : 'false');
		});
	}

	updatePlaceholderText() {
		const optionElements = this.config.select.querySelectorAll<HTMLOptionElement>('option:checked');
		const placeholderText = Array.from(optionElements)
			.map((option) => option.textContent?.trim())
			.join(', ');
		this.config.actionOverlay.textContent = placeholderText ? placeholderText : this.config.placeholderText;
	}

	updateSelectedItemsListeners(updatedVisualOptionsList: NodeListOf<Element> | false = false): void {
		const visualOptionsList = updatedVisualOptionsList ? updatedVisualOptionsList : this.getVisualOptionsList();
		if (visualOptionsList.length) {
			visualOptionsList.forEach((optionElement) => {
				optionElement.addEventListener('click', () => this.selectOptionOnElementClick(optionElement as HTMLElement));

				optionElement.addEventListener('keydown', (event) => this.selectOptionOnDropdownOptionElementKeyDown(event as KeyboardEvent));
			});
		}
	}

	updateClearButtonVisibilityState() {
		const clearButton = this.config.clearButton;
		if (!clearButton) return;

		if (this.config.select.value === '') {
			clearButton?.setAttribute('aria-hidden', 'true');
		} else {
			clearButton?.setAttribute('aria-hidden', 'false');
		}
	}

	setMultiSelectValue(newValue: string) {
		const selectedValues = this.getSelectedValues();

		if (selectedValues.includes(newValue)) {
			selectedValues.splice(selectedValues.indexOf(newValue), 1);
			this.deSelectOption(newValue);
		} else if (!this.maxSelectionsReached()) {
			selectedValues.push(newValue);
			this.selectOption(newValue);
		}

		selectedValues.forEach((value) => {
			const option = this.config.dropdown.querySelector(`[${SelectElementSelector.selectDropdownOptionElementAttribute}="${value}"]`);
			if (option instanceof HTMLElement) {
				option.classList.add(SelectElementSelector.activeOptionCssClass);
				option.setAttribute('aria-selected', 'true');
			}
		});

		this.setIsEmptyState();
	}

	maxSelectionsReached(): boolean {
		const maxSelections = this.getMaxSelections();
		return maxSelections > 0 && this.getSelectedValues().length >= maxSelections;
	}

	getMaxSelections(): number {
		const maxSelections = this.config.select.getAttribute(SelectElementSelector.maxSelectionsAttribute);
		return maxSelections ? parseInt(maxSelections) : 0;
	}

	selectOption(value: string): void {
		const option = this.getOptionElementByValue(value);
		if (option) {
			option.selected = true;
			option.setAttribute('selected', 'selected');
			this.dispatchSelectChangeEvent();
		}
	}

	deSelectOption(value: string): void {
		const option = this.getOptionElementByValue(value);
		if (option) {
			option.selected = false;
			option.removeAttribute('selected');
			this.dispatchSelectChangeEvent();
		}
	}

	getOptionElementByValue(value: string) {
		for (let i = 0; i < this.config.select.options.length; i++) {
			const option = this.config.select.options[i];
			if (option.value === value) {
				return option;
			}
		}
	}

	dispatchSelectChangeEvent() {
		this.config.select.dispatchEvent(new Event('change'));
	}

	setSingleSelectValue(newValue: string | null) {
		this.config.select.value = newValue || '';
		this.dispatchSelectChangeEvent();
	}

	setIsEmptyState() {
		if (this.config.select.value === '') {
			this.config.element.classList.add(SelectElementSelector.emptySelectCssClass);
		} else {
			this.config.element.classList.remove(SelectElementSelector.emptySelectCssClass);
		}
	}

	updateVisualRepresentation(): void {
		this.config.select.addEventListener('change', () => {
			this.resetDropdownElement(this.config.dropdown);

			const selectedValues = this.getSelectedValues();
			if (selectedValues.length) {
				selectedValues.forEach((value) => {
					const option = this.config.dropdown.querySelector(`[${SelectElementSelector.selectDropdownOptionElementAttribute}="${value}"]`);
					if (option instanceof HTMLElement) {
						option.classList.add(SelectElementSelector.activeOptionCssClass);
						option.setAttribute('aria-selected', 'true');
					}
				});
			}
		});
	}

	resetDropdownElement(dropdownElement: HTMLElement) {
		const options = dropdownElement.querySelectorAll(`[${SelectElementSelector.selectDropdownOptionElementAttribute}]`);
		if (options.length) {
			options.forEach((option) => {
				option.classList.remove(SelectElementSelector.activeOptionCssClass);
				option.setAttribute('aria-selected', 'false');
			});
		}
	}

	setupOptionsObserver() {
		const observerOptions = {
			childList: true,
			subtree: true,
		};

		let options: HTMLOptionElement[] = [];
		const optionsObserver = new MutationObserver((mutations) => {
			mutations.forEach((mutation) => {
				if (mutation.type === 'childList') {
					mutation.addedNodes.forEach((node) => {
						if (node instanceof HTMLOptionElement) {
							if (node.value) {
								options.push(node);
							}
						}
					});
				}
			});
			this.addNewOptionsToList(options);
			options = [];
		});

		optionsObserver.observe(this.config.select, observerOptions);
	}

	addNewOptionsToList(options: HTMLOptionElement[]) {
		options.forEach((option) => {
			const optionTemplateClone = this.config.optionTemplate.content.cloneNode(true) as DocumentFragment;
			const dropdownOptionElement = optionTemplateClone.querySelector('.c-select__option') as HTMLElement;
			if (!dropdownOptionElement || !optionTemplateClone) return;
			dropdownOptionElement.dataset.jsDropdownOption = option.value;
			dropdownOptionElement.classList.add('is-fetched');

			const optionLabelElement = optionTemplateClone.querySelector('.c-select__option-label');
			if (optionLabelElement) {
				optionLabelElement.textContent = option.textContent;
			}

			this.config.dropdown.appendChild(optionTemplateClone);
		});

		this.updateSelectedItemsListeners(this.getUpdatedVisualOptionsList());
	}

	getUpdatedVisualOptionsList() {
		return this.config.dropdown.querySelectorAll(`[${SelectElementSelector.selectDropdownOptionElementAttribute}].is-fetched`) ?? false;
	}

	getSelectedValues(): string[] {
		return this.isMultiSelect() ? Array.from(this.config.select.selectedOptions).map((option) => option.value) : [this.config.select.value];
	}

	getVisualOptionsList(): NodeListOf<HTMLElement> {
		return this.config.dropdown.querySelectorAll(`[${SelectElementSelector.selectDropdownOptionElementAttribute}]`);
	}

	isMultiSelect(): boolean {
		return this.config.select.hasAttribute('multiple');
	}
}
