// src/ui/modals/import/FormulaSuggest.ts
// Type-ahead for formula fields on the import mapping page.

import { AbstractInputSuggest, type App } from 'obsidian';
import { formulaSuggestions, type FormulaSuggestContext, type FormulaSuggestion } from '../../../utils/import/formulaSuggest';

export class FormulaSuggest extends AbstractInputSuggest<FormulaSuggestion> {
	private range: { from: number; to: number } | null = null;
	/** Set by Ctrl+Space for the next lookup: list everything that fits. */
	private explicit = false;

	constructor(app: App, private readonly input: HTMLInputElement, private readonly context: () => FormulaSuggestContext) {
		super(app, input);
		this.limit = 60;
		input.addEventListener('keydown', this.onKeyDown);
	}

	private readonly onKeyDown = (e: KeyboardEvent) => {
		if (e.key !== ' ' || !(e.ctrlKey || e.metaKey)) return;
		e.preventDefault();
		this.explicit = true;
		this.input.dispatchEvent(new Event('input', { bubbles: true }));
	};

	protected getSuggestions(): FormulaSuggestion[] {
		const result = formulaSuggestions(this.input.value, this.input.selectionStart ?? this.input.value.length, this.context(), this.explicit);
		this.explicit = false;
		this.range = result;
		return result?.items ?? [];
	}

	renderSuggestion(item: FormulaSuggestion, el: HTMLElement): void {
		el.addClass('beancount-formula-suggestion', `is-${item.kind}`);
		el.createDiv({ cls: 'beancount-formula-suggestion-label', text: item.label });
		if (item.detail) el.createDiv({ cls: 'beancount-formula-suggestion-detail', text: item.detail });
	}

	selectSuggestion(item: FormulaSuggestion): void {
		const range = this.range;
		this.close();
		if (!range) return;
		const value = this.input.value;
		this.input.value = value.slice(0, range.from) + item.text + value.slice(range.to);
		const at = range.from + item.text.length;
		this.input.setSelectionRange(at, at);
		// Tells Svelte's bind:value, and offers what fits next (e.g. nothing after a column).
		this.input.dispatchEvent(new Event('input', { bubbles: true }));
		this.input.focus();
	}

	destroy(): void {
		this.input.removeEventListener('keydown', this.onKeyDown);
		this.close();
	}
}
