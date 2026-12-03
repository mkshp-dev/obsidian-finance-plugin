// src/controllers/CommoditiesController.ts

import { writable, type Writable, get } from 'svelte/store';
import type BeancountPlugin from '../main';
import * as queries from '../queries/index';
import { Logger } from '../utils/logger';
import {
    parseCommoditiesPriceDataCSV,
    parseCommodityDetailsCSV,
    parseCombinedCommodityDataCSV,
    parseCommodityPriceHistoryCSV,
    validatePriceSource,
    validateLogoUrl,
    saveCommodityMetadata,
    formatSignificantAmount
} from '../utils/index';
import { PriceService } from '../services/price.service';
import { Notice } from 'obsidian';

/**
 * Interface representing metadata and state of a single commodity.
 */
export interface CommodityInfo {
    /** The commodity symbol (e.g. "USD", "AAPL"). */
    symbol: string;
    /** Alias for symbol (for compatibility with services). */
    name?: string;
    /** Human-readable display name from commodity metadata. */
    displayName?: string | null;
    /** Whether explicit price metadata exists for this commodity. */
    hasPriceMetadata: boolean;
    /** The price metadata string (e.g. "USD:yahoo/AAPL") if exists. */
    priceMetadata?: string;
    /** Alias for priceMetadata (for compatibility). */
    pricemetadata?: string;
    /** Complete metadata dictionary from Beancount. */
    fullMetadata: Record<string, unknown>;
    /** Latest price information if available. */
    currentPrice?: string;
    /** Alias for fullMetadata for UI compatibility. */
    metadata?: Record<string, unknown>;
    /** Logo URL from commodity metadata. */
    logoUrl?: string | null;
    /** Whether the price is latest (updated within last day). */
    isPriceLatest?: boolean;
    /** The date of the last price record. */
    priceDate?: string | null;
    /** Numeric quantity held in Asset accounts (always non-negative). */
    holdings?: number;
    /** Display string for holdings, e.g. "11.80 USD" or "30949 UYU". */
    holdingsRaw?: string;
    /** Holdings converted to operating currency, used for sort. */
    valueInOperatingCurrency?: number;
    /** True for the operating currency (highlighted and pinned to the top). */
    isOperatingCurrency?: boolean;
    /** The file path where this commodity is defined. */
    filename?: string;
    /** The line number in the file where this commodity is defined. */
    lineno?: number;
    /** Price directive history for this commodity. */
    priceHistory?: CommodityPricePoint[];
}

/**
 * A single dated price directive for a commodity.
 */
export interface CommodityPricePoint {
    date: string;
    amount: number;
    currency: string;
    amountRaw: string;
}

/**
 * Interface representing the state of the Commodities view.
 */
export interface CommoditiesState {
    /** List of all loaded commodities. */
    commodities: CommodityInfo[];
    /** The currently selected commodity for detailed view. */
    selectedCommodity: CommodityInfo | null;
    /** Current search filter string. */
    searchTerm: string;
    /** Whether data is loading. */
    loading: boolean;
    /** Error message if loading/saving failed. */
    error: string | null;
    /** Timestamp of last data update. */
    lastUpdated: Date | null;
    /** Whether any commodity data exists. */
    hasCommodityData: boolean;
}

/**
 * CommoditiesController
 *
 * Manages the state and logic for the Commodities tab.
 * Handles loading commodity lists, fetching details (including prices and metadata),
 * creating/updating commodity definitions, and validating price sources/logo URLs.
 */
export class CommoditiesController {
    private plugin: BeancountPlugin;
    private priceService: PriceService;

    // Reactive stores
    /** Store for the full list of commodities. */
    public commodities: Writable<CommodityInfo[]> = writable([]);
    /** Store for the currently selected commodity. */
    public selectedCommodity: Writable<CommodityInfo | null> = writable(null);
    /** Store for the search term. */
    public searchTerm: Writable<string> = writable('');
    /** Store for loading state. */
    public loading: Writable<boolean> = writable(false);
    /** Store for error messages. */
    public error: Writable<string | null> = writable(null);
    /** Store for last update timestamp. */
    public lastUpdated: Writable<Date | null> = writable(null);
    /** Store indicating if any data is present. */
    public hasCommodityData: Writable<boolean> = writable(false);

    // Derived stores for filtering
    /** Store containing commodities filtered by the search term. */
    public filteredCommodities: Writable<CommodityInfo[]> = writable([]);

    // Price fetching stores
    /** Store for price fetching state. */
    public fetchingPrices: Writable<boolean> = writable(false);
    /** Store for last price fetch information. */
    public lastPriceFetch: Writable<{ date: Date, summary: string } | null> = writable(null);
    /** Whether a bean-price command is configured in settings (required for price fetching). */
    public beanPriceAvailable: Writable<boolean>;

    /**
     * Creates an instance of CommoditiesController.
     * @param {BeancountPlugin} plugin - The main plugin instance.
     */
    constructor(plugin: BeancountPlugin) {
        this.plugin = plugin;
        this.priceService = new PriceService(plugin);
        this.beanPriceAvailable = writable(this.priceService.hasBeanPriceCommand());
        this.setupReactivity();
        Logger.log('[CommoditiesController] initialized');
    }

    /** Re-checks bean-price availability against current settings and updates the store. */
    public refreshBeanPriceAvailability(): void {
        this.beanPriceAvailable.set(this.priceService.hasBeanPriceCommand());
    }

    /**
     * Sets up reactive subscriptions to update filtered lists automatically.
     */
    private setupReactivity() {
        // Update filtered commodities when search term or commodities change
        let currentCommodities: CommodityInfo[] = [];
        let currentSearchTerm = '';

        this.commodities.subscribe(value => {
            currentCommodities = value;
            this.updateFilteredCommodities(currentCommodities, currentSearchTerm);
        });

        this.searchTerm.subscribe(value => {
            currentSearchTerm = value;
            this.updateFilteredCommodities(currentCommodities, currentSearchTerm);
        });
    }

    /**
     * Updates the filteredCommodities store based on the search term.
     * @param {CommodityInfo[]} commodities - The full list.
     * @param {string} searchTerm - The search term.
     */
    private updateFilteredCommodities(commodities: CommodityInfo[], searchTerm: string) {
        if (!searchTerm.trim()) {
            this.filteredCommodities.set(commodities);
            return;
        }

        const normalizedSearch = searchTerm.toLowerCase();
        const filtered = commodities.filter(commodity =>
            commodity.symbol.toLowerCase().includes(normalizedSearch) ||
            (commodity.displayName || '').toLowerCase().includes(normalizedSearch)
        );
        this.filteredCommodities.set(filtered);
    }

    /** Returns the ledger-inferred decimal precision for a currency (see CurrencyPrecisionService). */
    public getCurrencyDecimals(currency: string): number {
        return this.plugin.currencyPrecisionService.getDecimals(currency);
    }

    /** Returns the configured operating currency (e.g. "INR", "USD"). */
    public getOperatingCurrency(): string {
        return this.plugin.settings.operatingCurrency || 'USD';
    }

    /**
     * Load all commodities data using BQL queries.
     * Fetches commodity list and price data, then merges them.
     */
    public async loadData(): Promise<void> {
        this.loading.set(true);
        this.error.set(null);

        Logger.log('[CommoditiesController] loadData: starting');
        try {
            // Get operating currency from settings
            const operatingCurrency = this.plugin.settings.operatingCurrency || 'USD';

            // Execute two queries in parallel: combined holdings+price+logo, and price data for date/isLatest.
            // Also ensure currency precision data is ready before we format any amounts below.
            const [combinedCSV, priceDataCSV] = await Promise.all([
                this.plugin.runQuery(queries.getCombinedCommodityDataQuery(operatingCurrency)),
                this.plugin.runQuery(queries.getCommoditiesPriceDataQuery(operatingCurrency)),
                this.plugin.currencyPrecisionService.ensureLoaded()
            ]);

            Logger.log('[CommoditiesController] loadData: received CSV data');

            // Parse CSV results
            const combinedMap = parseCombinedCommodityDataCSV(combinedCSV, operatingCurrency);
            const priceDataMap = parseCommoditiesPriceDataCSV(priceDataCSV);

            // Build the full symbol set: held commodities + priced commodities
            const allSymbols = new Set([...combinedMap.keys(), ...priceDataMap.keys()]);

            Logger.log(`[CommoditiesController] parsed ${combinedMap.size} held commodities, ${priceDataMap.size} price entries`);

            // Merge data: combined query is the primary source for held commodities;
            // priceDataMap fills in date/isLatest and catches priced-but-unheld commodities.
            const commodities: CommodityInfo[] = Array.from(allSymbols).map(symbol => {
                const combined = combinedMap.get(symbol);
                const priceData = priceDataMap.get(symbol);
                const isOperatingCurrency = symbol === operatingCurrency;

                // Prefer combined query values; fall back to priceDataMap for price/logo
                const logoUrl = combined?.logo || priceData?.logo || null;
                const price = combined?.price ?? priceData?.price ?? null;
                const priceNum = price !== null ? parseFloat(price) : null;
                const displayName = combined?.displayName || priceData?.displayName || null;

                return {
                    symbol,
                    name: symbol,
                    displayName,
                    hasPriceMetadata: !!(logoUrl || price),
                    priceMetadata: logoUrl || undefined,
                    fullMetadata: {
                        ...(displayName ? { name: displayName } : {}),
                        ...(logoUrl ? { logo: logoUrl } : {}),
                    },
                    metadata: {
                        ...(displayName ? { name: displayName } : {}),
                        ...(logoUrl ? { logo: logoUrl } : {}),
                    },
                    // Query rounds price_ to a generous 10dp (see getCombinedCommodityDataQuery) so
                    // it isn't truncated server-side; format here with only as many decimals as the
                    // value needs (min 2, up to 8) so low-value commodities stay visible while
                    // "clean" prices don't show trailing zeros.
                    currentPrice: priceNum !== null && Number.isFinite(priceNum)
                        ? `${formatSignificantAmount(priceNum)} ${operatingCurrency}`
                        : undefined,
                    logoUrl,
                    priceDate: priceData?.date || null,
                    isPriceLatest: priceData?.isLatest || false,
                    holdings: combined?.holdings ?? 0,
                    holdingsRaw: combined?.holdingsRaw || '',
                    valueInOperatingCurrency: combined?.valueOp ?? 0,
                    isOperatingCurrency,
                };
            });

            // Sort: operating currency first, then by value desc, then alphabetical.
            commodities.sort((a, b) => {
                if (a.isOperatingCurrency !== b.isOperatingCurrency) {
                    return a.isOperatingCurrency ? -1 : 1;
                }
                const va = a.valueInOperatingCurrency ?? 0;
                const vb = b.valueInOperatingCurrency ?? 0;
                if (va !== vb) return vb - va;
                return a.symbol.localeCompare(b.symbol);
            });
            this.commodities.set(commodities);
            this.lastUpdated.set(new Date());

            // Update hasCommodityData flag based on loaded commodities
            this.hasCommodityData.set(commodities.length > 0);

        } catch (error) {
            Logger.error('Error querying commodities via BQL:', error);
            this.error.set(error instanceof Error ? error.message : 'Failed to query commodities from ledger');
            this.hasCommodityData.set(false);
        } finally {
            this.loading.set(false);
        }
    }

    /**
     * Load detailed information for a specific commodity by symbol using BQL.
     * Updates selectedCommodity store.
     * @param {string} symbol - The commodity symbol.
     */
    public async loadCommodityDetails(symbol: string): Promise<void> {
        Logger.log('[CommoditiesController] loadCommodityDetails:', symbol);
        try {
            const [detailsCSV, priceHistoryCSV] = await Promise.all([
                this.plugin.runQuery(queries.getCommodityDetailsQuery(symbol)),
                this.plugin.runQuery(queries.getCommodityPriceHistoryQuery(symbol))
            ]);
            const details = parseCommodityDetailsCSV(detailsCSV);
            const priceHistory = parseCommodityPriceHistoryCSV(priceHistoryCSV);

            Logger.log('[CommoditiesController] loadCommodityDetails: parsed ->', details);

            const existing = get(this.selectedCommodity) || this.getCommodityBySymbol(symbol);
            const metadata = {
                ...(existing?.metadata || {}),
                ...details.metadata,
                ...(details.displayName ? { name: details.displayName } : {}),
                ...(details.logo ? { logo: details.logo } : {}),
                ...(details.priceMetadata ? { price: details.priceMetadata } : {}),
            };

            this.selectedCommodity.set({
                ...(existing || {}),
                symbol: details.symbol || symbol,
                name: details.symbol || symbol,
                displayName: details.displayName || existing?.displayName || null,
                hasPriceMetadata: !!details.priceMetadata || !!existing?.hasPriceMetadata,
                priceMetadata: details.priceMetadata || undefined,
                pricemetadata: details.priceMetadata || undefined,
                fullMetadata: metadata,
                metadata,
                logoUrl: details.logo || existing?.logoUrl || null,
                filename: details.filename || undefined,
                lineno: details.lineno || undefined,
                priceHistory
            });

        } catch (error) {
            Logger.warn(`Failed to query commodity details via BQL for ${symbol}: ${error}`);
        }
    }

    /**
     * Save metadata (creates or updates commodity directive in Beancount).
     * @param {string} symbol - The commodity symbol.
     * @param {Record<string, any>} metadata - The metadata key-value pairs.
     * @returns {Promise<boolean | any>} The result object or false on failure.
     */
    public async saveMetadata(symbol: string, metadata: Record<string, unknown>): Promise<false | { success: boolean; error?: string }> {
        this.loading.set(true);
        this.error.set(null);
        try {
            Logger.log(`[CommoditiesController] saveMetadata: ${symbol}`);

            // Get file location from selected commodity
            const current = get(this.selectedCommodity);
            const filename = current?.filename;
            const lineno = current?.lineno;

            if (!filename || !lineno) {
                throw new Error('Commodity location not available. Please reload the commodity details.');
            }

            // Use native TypeScript save function (no backend needed!)
            const createBackup = this.plugin.settings.createBackups ?? true;
            const result = await saveCommodityMetadata(this.plugin, symbol, metadata, filename, lineno, createBackup);

            Logger.log('[CommoditiesController] saveMetadata: result ->', result);

            if (!result.success) {
                throw new Error(result.error || 'Failed to save metadata');
            }

            // Refresh list and selected commodity
            await this.loadData();
            await this.loadCommodityDetails(symbol);
            return result;
        } catch (error) {
            Logger.error('Error saving commodity metadata:', error);
            const msg = error instanceof Error ? error.message : 'Failed to save metadata';
            this.error.set(msg);
            return false;
        } finally {
            this.loading.set(false);
        }
    }

    /**
     * Test price source string using native bean-price execution.
     * @param {string} symbol - The commodity symbol.
     * @returns {Promise<any>} The validation result.
     */
    public async testPriceSource(symbol: string): Promise<{ success: boolean; output?: string; error?: string }> {
        this.loading.set(true);
        this.error.set(null);
        try {
            const current = get(this.selectedCommodity) || this.getCommodityBySymbol(symbol);
            const priceMeta = current?.priceMetadata || (current?.fullMetadata?.['price'] as string | undefined);
            Logger.log(`[CommoditiesController] testPriceSource: ${symbol}`);

            if (!priceMeta) {
                return { success: false, error: 'No price metadata found for commodity' };
            }

            // Use native TypeScript validation (no backend needed)
            const result = await validatePriceSource(this.plugin, priceMeta);

            Logger.log('[CommoditiesController] testPriceSource result ->', result);
            return result;
        } catch (error) {
            Logger.error('Error testing price source:', error);
            this.error.set(error instanceof Error ? error.message : 'Failed to test price source');
            return { success: false, error: String(error) };
        } finally {
            this.loading.set(false);
        }
    }

    /**
     * Validates a logo URL using native fetch (checks content type).
     * @param {string} symbol - The commodity symbol (for logging/context).
     * @param {string} url - The URL to test.
     * @returns {Promise<any>} The validation result.
     */
    public async testLogoUrl(symbol: string, url: string): Promise<{ success: boolean; contentType?: string; error?: string }> {
        Logger.log(`[CommoditiesController] testLogoUrl: ${symbol}`);
        try {
            if (!url || url.trim() === '') {
                return { success: false, error: 'No URL provided' };
            }

            // Use native TypeScript validation (no backend needed)
            const result = await validateLogoUrl(url);

            Logger.log('[CommoditiesController] testLogoUrl result ->', result);
            return result;
        } catch (error) {
            Logger.error('Error testing logo URL:', error);
            return { success: false, error: String(error) };
        }
    }

    /**
     * Helper to find a commodity in the current list by symbol.
     * @param {string} symbol - The symbol to find.
     * @returns {CommodityInfo | undefined} The commodity info.
     */
    private getCommodityBySymbol(symbol: string): CommodityInfo | undefined {
        const list = get(this.commodities);
        return list.find(c => c.symbol === symbol);
    }

    /**
     * Selects a commodity and loads its full details.
     * @param {CommodityInfo} commodity - The commodity to select.
     */
    public async selectCommodity(commodity: CommodityInfo): Promise<void> {
        Logger.log('[CommoditiesController] selectCommodity ->', commodity?.symbol);
        this.selectedCommodity.set(commodity);
        await this.loadCommodityDetails(commodity.symbol);
    }

    /**
     * Clears the currently selected commodity.
     */
    public clearSelection(): void {
        this.selectedCommodity.set(null);
    }

    /**
     * Sets the search term.
     * @param {string} term - The new search term.
     */
    public setSearchTerm(term: string): void {
        this.searchTerm.set(term);
    }

    /**
     * Creates a new commodity directive in the Beancount file.
     * @param {string} symbol - The commodity symbol (e.g., BTC, AAPL).
     * @param {string} date - The date in YYYY-MM-DD format.
     * @param {string} [priceMetadata] - Optional price metadata (e.g., "USD:yahoo/AAPL").
     * @param {string} [logoUrl] - Optional logo URL.
     * @returns {Promise<{success: boolean, error?: string}>} The result of the operation.
     */
    public async createCommodity(
        symbol: string,
        date: string,
        priceMetadata?: string,
        logoUrl?: string
    ): Promise<{ success: boolean; error?: string }> {
        this.loading.set(true);
        this.error.set(null);

        try {
            // Import the createCommodity utility function
            const { createCommodity } = await import('../utils/index');

            const createBackup = this.plugin.settings.createBackups ?? true;
            const result = await createCommodity(
                this.plugin,
                symbol,
                date,
                priceMetadata,
                logoUrl,
                createBackup
            );

            if (!result.success) {
                this.error.set(result.error || 'Failed to create commodity');
                return result;
            }

            // Refresh the commodity list to show the new commodity
            await this.loadData();

            Logger.log(`[CommoditiesController] Successfully created commodity ${symbol}`);
            return { success: true };

        } catch (error) {
            Logger.error('[CommoditiesController] createCommodity error:', error);
            const errorMsg = error instanceof Error ? error.message : 'Failed to create commodity';
            this.error.set(errorMsg);
            return { success: false, error: errorMsg };
        } finally {
            this.loading.set(false);
        }
    }

    /**
     * Triggers a refresh of the commodity data.
     */
    public async refresh(): Promise<void> {
        await this.loadData();
    }

    /**
     * Deletes a commodity directive from the Beancount file.
     * Loads the commodity's file location, deletes the directive block, then refreshes.
     * @param {string} symbol - The commodity symbol to delete.
     * @returns {Promise<{ success: boolean; error?: string }>}
     */
    public async deleteCommodity(symbol: string): Promise<{ success: boolean; error?: string }> {
        this.loading.set(true);
        this.error.set(null);
        try {
            // Ensure we have fresh file location data
            await this.loadCommodityDetails(symbol);
            const current = get(this.selectedCommodity);
            const filename = current?.filename;
            const lineno = current?.lineno;

            if (!filename || !lineno) {
                throw new Error('Commodity location not available. Please reload the commodity details.');
            }

            const { deleteCommodityDirective } = await import('../utils/index');
            const createBackup = this.plugin.settings.createBackups ?? true;
            const result = await deleteCommodityDirective(this.plugin, symbol, filename, lineno, createBackup);

            if (!result.success) {
                throw new Error(result.error || 'Failed to delete commodity');
            }

            // Clear selection and refresh
            this.clearSelection();
            await this.loadData();

            Logger.log(`[CommoditiesController] Successfully deleted commodity ${symbol}`);
            return { success: true };

        } catch (error) {
            Logger.error('[CommoditiesController] deleteCommodity error:', error);
            const errorMsg = error instanceof Error ? error.message : 'Failed to delete commodity';
            this.error.set(errorMsg);
            return { success: false, error: errorMsg };
        } finally {
            this.loading.set(false);
        }
    }


    /**
     * Fetches current prices for all commodities by running bean-price on
     * the main ledger file. Appends new price directives to prices.beancount.
     */
    public async fetchPrices(): Promise<void> {
        // Prevent concurrent fetches
        if (get(this.fetchingPrices)) {
            Logger.log('[CommoditiesController] Price fetch already in progress');
            new Notice('Price fetch already in progress');
            return;
        }

        this.fetchingPrices.set(true);
        this.error.set(null);

        try {
            new Notice('Fetching prices via bean-price...');

            const result = await this.priceService.fetchAndSavePrices();

            const summary = `Fetched ${result.fetchedCount}, saved ${result.savedCount}`;
            this.lastPriceFetch.set({ date: new Date(), summary });

            if (result.fetchedCount === 0) {
                new Notice('⚠ Bean-price returned no price directives. Check your commodity price metadata.');
            } else if (result.savedCount === 0) {
                new Notice(`ℹ All ${result.fetchedCount} fetched price(s) were already up to date.`);
            } else {
                new Notice(`✓ Saved ${result.savedCount} new price(s) to prices.beancount`);
            }

            if (result.failed.length > 0) {
                const msg = result.failed[0].error;
                this.error.set(msg);
                new Notice(`Error: ${msg}`);
            }

            // Refresh cards to show updated prices, and re-infer display precision
            // now that new price directives may have been added.
            await Promise.all([this.loadData(), this.plugin.currencyPrecisionService.refresh()]);

        } catch (error) {
            Logger.error('[CommoditiesController] fetchPrices error:', error);
            const errorMsg = error instanceof Error ? error.message : 'Failed to fetch prices';
            this.error.set(errorMsg);
            new Notice(`Error fetching prices: ${errorMsg}`);
        } finally {
            this.fetchingPrices.set(false);
        }
    }
}
