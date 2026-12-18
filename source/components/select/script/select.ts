import type Popover from '../../../js/popover/popover';
import { SelectAttribute } from './interface';
import SelectClear from './selectClear';
import SelectDropdown from './selectDropdown';
import SelectOptionSync from './selectOptionSync';
import SelectSearch from './selectSearch';
import SelectValues from './selectValues';

/**
 * Finds the elements of one select component and connects its features.
 */
class Select {
	constructor(
		private element: HTMLElement,
		private popover: Popover,
	) {}

	public init(): void {
		const toggle = this.element.querySelector<HTMLElement>(`[${SelectAttribute.Toggle}]`);
		const select = this.element.querySelector<HTMLSelectElement>(`[${SelectAttribute.Select}]`);
		const placeholder = this.element.querySelector<HTMLElement>(`[${SelectAttribute.Placeholder}]`);
		const values = this.element.querySelector<HTMLElement>(`[${SelectAttribute.Values}]`);
		const valueTemplate = this.element.querySelector<HTMLTemplateElement>(`[${SelectAttribute.ValueTemplate}]`);
		const clear = this.element.querySelector<HTMLElement>(`[${SelectAttribute.Clear}]`);
		const popoverElement = this.popover.getPopoverData().popoverElement;
		const inputs = [...popoverElement.querySelectorAll<HTMLInputElement>(`[${SelectAttribute.Option}]`)];
		const search = popoverElement.querySelector<HTMLInputElement>(`[${SelectAttribute.Search}]`);
		const searchItems = [...popoverElement.querySelectorAll<HTMLElement>(`[${SelectAttribute.SearchItem}]`)];
		const searchNoResults = popoverElement.querySelector<HTMLElement>(`[${SelectAttribute.SearchNoResults}]`);

		if (!toggle || !select) {
			return;
		}

		new SelectDropdown(this.popover, toggle, this.element).init();
		new SelectOptionSync(select, inputs).init();

		if (values && valueTemplate) {
			new SelectValues(select, values, valueTemplate, placeholder, toggle).init();
		}

		if (clear) {
			new SelectClear(select, clear, toggle).init();
		}

		if (search) {
			new SelectSearch(search, searchItems, searchNoResults, popoverElement).init();
		}
	}
}

export default Select;
