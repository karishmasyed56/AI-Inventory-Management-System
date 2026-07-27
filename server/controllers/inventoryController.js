const dataStore = require('./dataStore');

exports.stockIn = (req, res) => {
  try {
    const { productId, quantity, reason, user } = req.body;
    if (!productId || !quantity) {
      return res.status(400).json({ success: false, message: 'productId and quantity are required' });
    }
    const result = dataStore.recordStockMovement({
      productId,
      type: 'STOCK_IN',
      quantity,
      reason: reason || 'Warehouse Stock Addition',
      user: user || 'Admin User'
    });

    if (!result) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({
      success: true,
      message: `Stock increased by ${quantity} units successfully`,
      product: result.product,
      log: result.log
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.stockOut = (req, res) => {
  try {
    const { productId, quantity, reason, user } = req.body;
    if (!productId || !quantity) {
      return res.status(400).json({ success: false, message: 'productId and quantity are required' });
    }
    const result = dataStore.recordStockMovement({
      productId,
      type: 'STOCK_OUT',
      quantity,
      reason: reason || 'Sales Order Dispatch',
      user: user || 'Admin User'
    });

    if (!result) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({
      success: true,
      message: `Stock reduced by ${quantity} units successfully`,
      product: result.product,
      log: result.log
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getInventoryLogs = (req, res) => {
  try {
    const logs = dataStore.getInventoryLogs();
    res.json({ success: true, logs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
