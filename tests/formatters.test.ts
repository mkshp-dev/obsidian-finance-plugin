import { describe, it, expect } from 'vitest';
import { parsePeriodLabel, tidyInventoryCell } from '../src/utils/formatters';

describe('parsePeriodLabel', () => {
    it('parses monthly ISO format labels correctly', () => {
        const result = parsePeriodLabel('2025-10', 'month');
        expect(result).toEqual({
            startDate: '2025-10-01',
            endDate: '2025-10-31'
        });
    });

    it('parses monthly formatted text labels correctly', () => {
        const result = parsePeriodLabel('OCT 2025', 'month');
        expect(result).toEqual({
            startDate: '2025-10-01',
            endDate: '2025-10-31'
        });
    });

    it('parses February in leap years correctly', () => {
        const result = parsePeriodLabel('2024-02', 'month');
        expect(result).toEqual({
            startDate: '2024-02-01',
            endDate: '2024-02-29'
        });
    });

    it('parses weekly ISO format labels correctly', () => {
        const result = parsePeriodLabel('2025-10-12', 'week');
        expect(result).toEqual({
            startDate: '2025-10-06',
            endDate: '2025-10-12'
        });
    });

    it('parses yearly labels correctly', () => {
        const result = parsePeriodLabel('2025', 'month');
        expect(result).toEqual({
            startDate: '2025-01-01',
            endDate: '2025-12-31'
        });
    });

    it('handles empty or invalid inputs gracefully', () => {
        expect(parsePeriodLabel('', 'month')).toEqual({ startDate: '', endDate: '' });
        expect(parsePeriodLabel('invalid', 'month')).toEqual({ startDate: '', endDate: '' });
    });
});

// Cells as bean-query 0.2 writes them with -f csv (quotes already removed).
describe('tidyInventoryCell', () => {
    it('drops a blank currency slot before the amount', () => {
        expect(tidyInventoryCell('           , 9000.00 USD')).toBe('9000.00 USD');
    });

    it('drops a blank currency slot after the amount', () => {
        expect(tidyInventoryCell(' 450.00 CAD,            ')).toBe('450.00 CAD');
    });

    it('keeps every currency of a mixed inventory, without padding', () => {
        expect(tidyInventoryCell(' 7 AAPL { 187.00 USD}, 5 GOOGL { 144.00 USD}, 3 MSFT { 418.00 USD},   688.45 USD          '))
            .toBe('7 AAPL {187.00 USD}, 5 GOOGL {144.00 USD}, 3 MSFT {418.00 USD}, 688.45 USD');
    });

    it('removes alignment padding inside a single position', () => {
        expect(tidyInventoryCell(' 10    AAPL  {   187.00 USD}')).toBe('10 AAPL {187.00 USD}');
        expect(tidyInventoryCell(' -14.20 USD   ')).toBe('-14.20 USD');
    });

    it('does not split a cost that contains a comma', () => {
        expect(tidyInventoryCell('2 AAPL {150.00 USD, 2026-01-02},          ')).toBe('2 AAPL {150.00 USD, 2026-01-02}');
    });

    it('turns an inventory of only blank slots into an empty cell', () => {
        expect(tidyInventoryCell('      ,      ')).toBe('');
    });

    it('leaves text cells unchanged, even with commas', () => {
        expect(tidyInventoryCell('Rent, utilities and more')).toBe('Rent, utilities and more');
        expect(tidyInventoryCell('Expenses:Food:Dining')).toBe('Expenses:Food:Dining');
        expect(tidyInventoryCell('2026-12-05')).toBe('2026-12-05');
        expect(tidyInventoryCell('a,,b')).toBe('a,,b');
        expect(tidyInventoryCell('')).toBe('');
    });
});
