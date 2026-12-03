interface FooterInterface {
	getFooter(): HTMLElement;
	hide(): void;
	show(): void;
	isVisible(): boolean;
	add(content: Node): Node;
	remove(content: Node): void;
	clear(): void;
	has(content: Node): boolean;
	isEmpty(): boolean;
	getContent(): string;
	setContent(content: Node): void;
}
