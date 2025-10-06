import { VoiceCommandRequest, VoiceCommandResponse } from '../types';
import commandParserService from './commandParser.service';
import elevenlabsService from './elevenlabs.service';
import audioCacheService from './audioCache.service';

export class VoiceCommandService {
  /**
   * Process voice command and return response with audio
   */
  async processCommand(request: VoiceCommandRequest): Promise<VoiceCommandResponse> {
    const parsed = commandParserService.parseCommand(request.command);

    let responseMessage: string;
    let actionData: any = null;

    switch (parsed.action) {
      case 'check_stock':
        responseMessage = await this.handleCheckStock(parsed.parameters);
        actionData = { action: 'check_stock', parameters: parsed.parameters };
        break;

      case 'add_item':
        responseMessage = await this.handleAddItem(parsed.parameters);
        actionData = { action: 'add_item', parameters: parsed.parameters };
        break;

      case 'find_product':
        responseMessage = await this.handleFindProduct(parsed.parameters);
        actionData = { action: 'find_product', parameters: parsed.parameters };
        break;

      case 'update_quantity':
        responseMessage = await this.handleUpdateQuantity(parsed.parameters);
        actionData = { action: 'update_quantity', parameters: parsed.parameters };
        break;

      case 'generate_report':
        responseMessage = await this.handleGenerateReport(parsed.parameters);
        actionData = { action: 'generate_report', parameters: parsed.parameters };
        break;

      default:
        responseMessage = "I'm sorry, I didn't understand that command. Please try again.";
        actionData = { action: 'unknown', originalCommand: request.command };
        break;
    }

    // Generate audio response using ElevenLabs (with caching)
    let audioUrl: string | undefined;

    if (elevenlabsService.isConfigured()) {
      try {
        const cacheKey = audioCacheService.generatePublicKey(responseMessage);
        const { fromCache } = await audioCacheService.getOrSet(
          responseMessage,
          () => elevenlabsService.textToSpeech({ text: responseMessage })
        );

        audioUrl = `/cache/audio/${cacheKey}.mp3`;
      } catch (error) {
        console.error('Failed to generate audio response:', error);
      }
    }

    return {
      success: parsed.action !== 'unknown',
      action: parsed.action,
      message: responseMessage,
      data: actionData,
      audioUrl,
    };
  }

  private async handleCheckStock(params: any): Promise<string> {
    // Mock implementation - replace with actual database query
    const product = params.product || 'product';
    const warehouse = params.warehouse ? ` in warehouse ${params.warehouse}` : '';

    // Simulated stock check
    const quantity = Math.floor(Math.random() * 500) + 50;

    return `There are ${quantity} units of ${product}${warehouse} in stock.`;
  }

  private async handleAddItem(params: any): Promise<string> {
    const quantity = params.quantity || 1;
    const product = params.product || params.sku || 'item';
    const warehouse = params.warehouse ? ` to warehouse ${params.warehouse}` : '';

    // Mock implementation
    return `Successfully added ${quantity} units of ${product}${warehouse}.`;
  }

  private async handleFindProduct(params: any): Promise<string> {
    const product = params.product || params.sku || 'product';

    // Mock implementation
    const warehouses = ['A', 'B', 'C'];
    const location = warehouses[Math.floor(Math.random() * warehouses.length)];

    return `${product} is located in warehouse ${location}, aisle ${Math.floor(Math.random() * 20) + 1}.`;
  }

  private async handleUpdateQuantity(params: any): Promise<string> {
    const quantity = params.quantity || 0;
    const product = params.product || params.sku || 'product';

    // Mock implementation
    return `Successfully updated ${product} quantity to ${quantity} units.`;
  }

  private async handleGenerateReport(params: any): Promise<string> {
    const reportType = params.reportType || 'general';

    // Mock implementation
    return `Generating ${reportType} report. You will receive it shortly.`;
  }
}

export default new VoiceCommandService();
