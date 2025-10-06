import { Router, Request, Response, NextFunction } from 'express';
import { AppError } from '../middleware/errorHandler';
import { InventoryItem } from '../types';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// Mock data store (replace with actual database)
let inventoryData: InventoryItem[] = [
  {
    id: '1',
    sku: 'WIDGET-001',
    name: 'Blue Widget',
    quantity: 250,
    warehouse: 'A',
    category: 'widgets',
    lastUpdated: new Date(),
  },
  {
    id: '2',
    sku: 'GADGET-002',
    name: 'Red Gadget',
    quantity: 150,
    warehouse: 'B',
    category: 'gadgets',
    lastUpdated: new Date(),
  },
  {
    id: '3',
    sku: 'TOOL-003',
    name: 'Green Tool',
    quantity: 75,
    warehouse: 'A',
    category: 'tools',
    lastUpdated: new Date(),
  },
];

/**
 * GET /api/inventory
 * Get all inventory items
 */
router.get('/', (req: Request, res: Response) => {
  const { warehouse, category, search } = req.query;

  let filtered = [...inventoryData];

  if (warehouse) {
    filtered = filtered.filter(item => item.warehouse === warehouse);
  }

  if (category) {
    filtered = filtered.filter(item => item.category === category);
  }

  if (search) {
    const searchLower = (search as string).toLowerCase();
    filtered = filtered.filter(
      item =>
        item.name.toLowerCase().includes(searchLower) ||
        item.sku.toLowerCase().includes(searchLower)
    );
  }

  res.json({
    success: true,
    data: filtered,
    total: filtered.length,
  });
});

/**
 * GET /api/inventory/:id
 * Get single inventory item
 */
router.get('/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const item = inventoryData.find(i => i.id === req.params.id);

    if (!item) {
      throw new AppError(404, 'Item not found');
    }

    res.json({
      success: true,
      data: item,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/inventory
 * Create new inventory item
 */
router.post('/', (req: Request, res: Response, next: NextFunction) => {
  try {
    const { sku, name, quantity, warehouse, category } = req.body;

    if (!sku || !name || quantity === undefined) {
      throw new AppError(400, 'SKU, name, and quantity are required');
    }

    const newItem: InventoryItem = {
      id: uuidv4(),
      sku,
      name,
      quantity: parseInt(quantity),
      warehouse,
      category,
      lastUpdated: new Date(),
    };

    inventoryData.push(newItem);

    res.status(201).json({
      success: true,
      data: newItem,
      message: 'Item created successfully',
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/inventory/:id
 * Update inventory item
 */
router.put('/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const index = inventoryData.findIndex(i => i.id === req.params.id);

    if (index === -1) {
      throw new AppError(404, 'Item not found');
    }

    const updatedItem: InventoryItem = {
      ...inventoryData[index],
      ...req.body,
      id: req.params.id,
      lastUpdated: new Date(),
    };

    inventoryData[index] = updatedItem;

    res.json({
      success: true,
      data: updatedItem,
      message: 'Item updated successfully',
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PATCH /api/inventory/:id/quantity
 * Update item quantity
 */
router.patch('/:id/quantity', (req: Request, res: Response, next: NextFunction) => {
  try {
    const { quantity, operation } = req.body;

    if (quantity === undefined) {
      throw new AppError(400, 'Quantity is required');
    }

    const index = inventoryData.findIndex(i => i.id === req.params.id);

    if (index === -1) {
      throw new AppError(404, 'Item not found');
    }

    let newQuantity: number;

    switch (operation) {
      case 'add':
        newQuantity = inventoryData[index].quantity + parseInt(quantity);
        break;
      case 'subtract':
        newQuantity = inventoryData[index].quantity - parseInt(quantity);
        break;
      case 'set':
      default:
        newQuantity = parseInt(quantity);
        break;
    }

    if (newQuantity < 0) {
      throw new AppError(400, 'Quantity cannot be negative');
    }

    inventoryData[index].quantity = newQuantity;
    inventoryData[index].lastUpdated = new Date();

    res.json({
      success: true,
      data: inventoryData[index],
      message: 'Quantity updated successfully',
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/inventory/:id
 * Delete inventory item
 */
router.delete('/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const index = inventoryData.findIndex(i => i.id === req.params.id);

    if (index === -1) {
      throw new AppError(404, 'Item not found');
    }

    const deletedItem = inventoryData.splice(index, 1)[0];

    res.json({
      success: true,
      data: deletedItem,
      message: 'Item deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/inventory/stats/summary
 * Get inventory statistics
 */
router.get('/stats/summary', (_req: Request, res: Response) => {
  const totalItems = inventoryData.reduce((sum, item) => sum + item.quantity, 0);
  const totalProducts = inventoryData.length;
  const warehouses = [...new Set(inventoryData.map(item => item.warehouse))];
  const categories = [...new Set(inventoryData.map(item => item.category))];

  const lowStock = inventoryData.filter(item => item.quantity < 100).length;

  res.json({
    success: true,
    data: {
      totalItems,
      totalProducts,
      warehouses: warehouses.length,
      categories: categories.length,
      lowStockItems: lowStock,
    },
  });
});

export default router;
