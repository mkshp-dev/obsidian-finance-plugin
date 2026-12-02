// src/ui/modals/QuickAddModal.ts
// "Quick add" picker (ribbon icon + command): search your transaction snippets,
// Enter adds the chosen one dated today, Shift+Enter or ✎ opens the
// add-transaction form pre-filled to review it first. Snippets with fill-in
// fields (${…}) always open the form, since they need values.

import { App, FuzzySuggestModal, Notice, setIcon, type FuzzyMatch } from 'obsidian';
import type BeancountPlugin from '../../main';
import { hasPlaceholders, snippetSummary, type SnippetDefinition } from '../../utils/snippets';
import { writeSnippetTransaction, todayISO } from '../../utils/quickAdd';
import { UnifiedTransactionModal } from './UnifiedTransactionModal';
import { ConfirmModal } from './ConfirmModal';

/** Opens the picker, or first walks the user through turning snippets on / creating one. */
export function openQuickAdd(app: App, plugin: BeancountPlugin): void {
	if (!plugin.settings.enableUserSnippets) {
		new ConfirmModal(
			app,
			'Turn on transaction snippets?',
			'Quick add lists the transactions saved in snippets.beancount. Turn snippets on and open that file to add your first one?',
			() => { void enableAndOpenSnippets(plugin); }
		).open();
		return;
	}
	if (plugin.snippetDefinitions.length === 0) {
		new Notice('No snippets yet. Add one to snippets.beancount, or save one from a journal transaction (📋).');
		void plugin.openSnippetsFile();
		return;
	}
	new QuickAddModal(app, plugin).open();
}

async function enableAndOpenSnippets(plugin: BeancountPlugin): Promise<void> {
	plugin.settings.enableUserSnippets = true;
	await plugin.saveSettings();
	await plugin.loadSnippets();
	await plugin.openSnippetsFile();
}

export class QuickAddModal extends FuzzySuggestModal<SnippetDefinition> {
	private plugin: BeancountPlugin;

	constructor(app: App, plugin: BeancountPlugin) {
		super(app);
		this.plugin = plugin;
		this.setPlaceholder('Quick add a frequent transaction…');
		this.setInstructions([
			{ command: '↵', purpose: 'add for today' },
			{ command: 'shift ↵', purpose: 'review first' },
			{ command: 'esc', purpose: 'dismiss' },
		]);
		// Shift+Enter picks the highlighted item like Enter does; onChooseItem
		// sees the shift key and opens the form instead of writing.
		this.scope.register(['Shift'], 'Enter', (evt) => {
			(this as unknown as { chooser: { useSelectedItem(evt: KeyboardEvent): void } }).chooser.useSelectedItem(evt);
			return false;
		});
	}

	getItems(): SnippetDefinition[] {
		return this.plugin.snippetDefinitions;
	}

	getItemText(item: SnippetDefinition): string {
		return item.name;
	}

	renderSuggestion(match: FuzzyMatch<SnippetDefinition>, el: HTMLElement): void {
		const snippet = match.item;
		el.addClass('beancount-quick-add-item');
		const text = el.createDiv({ cls: 'beancount-quick-add-text' });
		super.renderSuggestion(match, text.createDiv({ cls: 'beancount-quick-add-name' }));
		text.createDiv({
			cls: 'beancount-quick-add-summary',
			text: hasPlaceholders(snippet.text) ? 'Has fill-in fields, opens the form' : snippetSummary(snippet),
		});

		const review = el.createEl('button', {
			cls: 'clickable-icon beancount-quick-add-review',
			attr: { 'aria-label': 'Review before adding', type: 'button' },
		});
		setIcon(review, 'pencil');
		review.addEventListener('click', (evt) => {
			evt.preventDefault();
			evt.stopPropagation();
			this.close();
			this.review(snippet);
		});
	}

	onChooseItem(item: SnippetDefinition, evt: MouseEvent | KeyboardEvent): void {
		if (evt.shiftKey || hasPlaceholders(item.text)) {
			this.review(item);
			return;
		}
		void this.add(item);
	}

	private review(snippet: SnippetDefinition): void {
		new UnifiedTransactionModal(this.app, this.plugin, null, this.plugin.getDashboardRefreshCallback(), { tab: 'transaction', snippet }).open();
	}

	private async add(snippet: SnippetDefinition): Promise<void> {
		try {
			await writeSnippetTransaction(this.plugin, snippet.name, todayISO());
			new Notice(`Added "${snippet.name}" for today`);
		} catch (error) {
			new Notice(`Couldn't add "${snippet.name}": ${error instanceof Error ? error.message : String(error)}`);
		}
	}
}
