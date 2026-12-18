import { SelectAttribute } from './interface';

/**
 * Filters the options in the dropdown by what is typed in the search field.
 * The search is cleared when the dropdown closes, so it opens with every option shown.
 */
class SelectSearch {
	constructor(
		private input: HTMLInputElement,
		private items: HTMLElement[],
		private noResults: HTMLElement | null,
		private popoverElement: HTMLElement,
	) {}

	public init(): void {
		this.input.addEventListener('input', () => this.filter());
		this.input.addEventListener('keydown', (event) => this.onKeydown(event));
		this.popoverElement.addEventListener('toggle', (event) => this.onToggle(event as ToggleEvent));
	}

	public filter(): void {
		const query = this.normalize(this.input.value);
		let matches = 0;

		this.items.forEach((item) => {
			const isMatch = this.normalize(item.getAttribute(SelectAttribute.SearchItem) ?? '').includes(query);
			item.hidden = !isMatch;
			matches += Number(isMatch);
		});

		if (this.noResults) {
			this.noResults.hidden = matches > 0;
		}
	}

	public clear(): void {
		this.input.value = '';
		this.filter();
	}

	private normalize(text: string): string {
		return text.trim().toLocaleLowerCase();
	}

	private onKeydown(event: KeyboardEvent): void {
		if (event.key === 'Enter') {
			event.preventDefault();
		}
	}

	private onToggle(event: ToggleEvent): void {
		if (event.newState === 'open') {
			this.input.focus();
		} else {
			this.clear();
		}
	}
}

export default SelectSearch;
