import { App, FuzzySuggestModal } from 'obsidian';
import type { SnippetDefinition } from '../../utils/snippets';

export class SnippetSuggestModal extends FuzzySuggestModal<SnippetDefinition> {
    private items: SnippetDefinition[];
    private onSelect: (item: SnippetDefinition) => void;

    constructor(app: App, items: SnippetDefinition[], onSelect: (item: SnippetDefinition) => void) {
        super(app);
        this.items = items;
        this.onSelect = onSelect;
        this.setPlaceholder("Search transaction snippet...");
    }

    getItems(): SnippetDefinition[] {
        return this.items;
    }

    getItemText(item: SnippetDefinition): string {
        return item.name;
    }

    onChooseItem(item: SnippetDefinition, evt: MouseEvent | KeyboardEvent): void {
        this.onSelect(item);
    }
}
