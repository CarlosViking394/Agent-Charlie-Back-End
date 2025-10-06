import { CommandParseResult } from '../types';

export class CommandParserService {
  /**
   * Parse voice command and extract action and parameters
   */
  parseCommand(command: string): CommandParseResult {
    const lowerCommand = command.toLowerCase().trim();

    // Check stock patterns
    if (this.matchesPattern(lowerCommand, ['check', 'stock', 'inventory', 'quantity', 'how many'])) {
      return this.parseCheckStock(command);
    }

    // Add item patterns
    if (this.matchesPattern(lowerCommand, ['add', 'create', 'new item', 'register'])) {
      return this.parseAddItem(command);
    }

    // Find product patterns
    if (this.matchesPattern(lowerCommand, ['find', 'search', 'locate', 'where is'])) {
      return this.parseFindProduct(command);
    }

    // Update quantity patterns
    if (this.matchesPattern(lowerCommand, ['update', 'change', 'modify', 'set quantity'])) {
      return this.parseUpdateQuantity(command);
    }

    // Generate report patterns
    if (this.matchesPattern(lowerCommand, ['report', 'generate', 'analytics', 'summary'])) {
      return this.parseGenerateReport(command);
    }

    return {
      action: 'unknown',
      parameters: { originalCommand: command },
      confidence: 0,
    };
  }

  private matchesPattern(command: string, keywords: string[]): boolean {
    return keywords.some(keyword => command.includes(keyword));
  }

  private parseCheckStock(command: string): CommandParseResult {
    const productMatch = this.extractProduct(command);
    const warehouseMatch = this.extractWarehouse(command);

    return {
      action: 'check_stock',
      parameters: {
        product: productMatch,
        warehouse: warehouseMatch,
        originalCommand: command,
      },
      confidence: productMatch ? 0.9 : 0.6,
    };
  }

  private parseAddItem(command: string): CommandParseResult {
    const quantityMatch = this.extractQuantity(command);
    const productMatch = this.extractProduct(command);
    const skuMatch = this.extractSKU(command);
    const warehouseMatch = this.extractWarehouse(command);

    return {
      action: 'add_item',
      parameters: {
        quantity: quantityMatch,
        product: productMatch,
        sku: skuMatch,
        warehouse: warehouseMatch,
        originalCommand: command,
      },
      confidence: (quantityMatch && (productMatch || skuMatch)) ? 0.9 : 0.6,
    };
  }

  private parseFindProduct(command: string): CommandParseResult {
    const productMatch = this.extractProduct(command);
    const skuMatch = this.extractSKU(command);

    return {
      action: 'find_product',
      parameters: {
        product: productMatch,
        sku: skuMatch,
        originalCommand: command,
      },
      confidence: (productMatch || skuMatch) ? 0.9 : 0.5,
    };
  }

  private parseUpdateQuantity(command: string): CommandParseResult {
    const quantityMatch = this.extractQuantity(command);
    const productMatch = this.extractProduct(command);
    const skuMatch = this.extractSKU(command);

    return {
      action: 'update_quantity',
      parameters: {
        quantity: quantityMatch,
        product: productMatch,
        sku: skuMatch,
        originalCommand: command,
      },
      confidence: (quantityMatch && (productMatch || skuMatch)) ? 0.9 : 0.6,
    };
  }

  private parseGenerateReport(command: string): CommandParseResult {
    const reportTypeMatch = this.extractReportType(command);

    return {
      action: 'generate_report',
      parameters: {
        reportType: reportTypeMatch || 'general',
        originalCommand: command,
      },
      confidence: 0.8,
    };
  }

  private extractQuantity(command: string): number | null {
    const patterns = [
      /(\d+)\s*units?/i,
      /(\d+)\s*pieces?/i,
      /(\d+)\s*items?/i,
      /add\s+(\d+)/i,
      /(\d+)\s+of/i,
    ];

    for (const pattern of patterns) {
      const match = command.match(pattern);
      if (match) {
        return parseInt(match[1], 10);
      }
    }

    return null;
  }

  private extractProduct(command: string): string | null {
    const patterns = [
      /(?:of|for|product|item)\s+([a-zA-Z0-9\s-]+?)(?:\s+(?:in|to|from|sku|warehouse)|$)/i,
      /([a-zA-Z]+\s+widgets?)/i,
      /([a-zA-Z]+\s+product)/i,
    ];

    for (const pattern of patterns) {
      const match = command.match(pattern);
      if (match) {
        return match[1].trim();
      }
    }

    return null;
  }

  private extractSKU(command: string): string | null {
    const patterns = [
      /sku\s*[:#]?\s*([a-zA-Z0-9-]+)/i,
      /product\s*(?:code|id)\s*[:#]?\s*([a-zA-Z0-9-]+)/i,
    ];

    for (const pattern of patterns) {
      const match = command.match(pattern);
      if (match) {
        return match[1].trim();
      }
    }

    return null;
  }

  private extractWarehouse(command: string): string | null {
    const patterns = [
      /(?:warehouse|location)\s*([a-zA-Z0-9]+)/i,
      /(?:to|in)\s+warehouse\s*([a-zA-Z0-9]+)/i,
    ];

    for (const pattern of patterns) {
      const match = command.match(pattern);
      if (match) {
        return match[1].trim();
      }
    }

    return null;
  }

  private extractReportType(command: string): string | null {
    const lowerCommand = command.toLowerCase();

    if (lowerCommand.includes('inventory')) return 'inventory';
    if (lowerCommand.includes('sales')) return 'sales';
    if (lowerCommand.includes('stock')) return 'stock';
    if (lowerCommand.includes('warehouse')) return 'warehouse';

    return null;
  }
}

export default new CommandParserService();
