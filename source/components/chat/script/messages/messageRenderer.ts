import { scrollToBottom } from '../helper/scroll';

class MessageRenderer {
	constructor(
		private messageArea: HTMLElement,
		private container: HTMLElement,
	) {}

	public render(message: MessageInterface, pendingMessage: MessageInterface | null = null): void {
		const messageContainer = message.getMessageContainer();

		if (pendingMessage && pendingMessage.getId() !== message.getId()) {
			this.messageArea.insertBefore(messageContainer, pendingMessage.getMessageContainer());
		} else {
			this.messageArea.appendChild(messageContainer);
		}

		scrollToBottom(this.container);
	}

	public moveToBottom(message: MessageInterface): void {
		this.messageArea.appendChild(message.getMessageContainer());
		scrollToBottom(this.container);
	}
}

export default MessageRenderer;
