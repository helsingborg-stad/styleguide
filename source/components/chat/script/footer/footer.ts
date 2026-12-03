class Footer implements FooterInterface {
	private isVisibleClass = 'is-visible';

	public constructor(private footerElement: HTMLElement) {}

	public getFooter(): HTMLElement {
		return this.footerElement;
	}

	public hide(): void {
		this.getFooter().classList.remove(this.isVisibleClass);
	}

	public show(): void {
		this.getFooter().classList.add(this.isVisibleClass);
	}

	public isVisible(): boolean {
		return this.getFooter().classList.contains(this.isVisibleClass);
	}

	/**
	 * Appends content to the footer.
	 * Returns the added node, keep it to remove it later.
	 */
	public add(content: Node): Node {
		this.getFooter().appendChild(content);

		return content;
	}

	/**
	 * Removes previously added content from the footer.
	 */
	public remove(content: Node): void {
		if (this.has(content)) {
			this.getFooter().removeChild(content);
		}
	}

	/**
	 * Removes all content from the footer.
	 */
	public clear(): void {
		this.getFooter().replaceChildren();
	}

	public has(content: Node): boolean {
		return content.parentNode === this.getFooter();
	}

	public isEmpty(): boolean {
		return this.getFooter().childElementCount === 0 && (this.getFooter().textContent ?? '').trim() === '';
	}

	public getContent(): string {
		return this.getFooter().innerHTML;
	}

	/**
	 * Replaces all footer content with the given content.
	 */
	public setContent(content: Node): void {
		this.getFooter().replaceChildren(content);
	}
}

export default Footer;
