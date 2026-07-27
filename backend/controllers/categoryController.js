const { getDB } = require('../config/database');

async function getCategories(req, res, next) {
  try {
    const db = await getDB();
    const categories = await db.all(`
      SELECT c.*, COUNT(p.id) as product_count
      FROM categories c
      LEFT JOIN products p ON c.id = p.category_id
      GROUP BY c.id
      ORDER BY c.name ASC
    `);

    res.json({ success: true, categories });
  } catch (err) {
    next(err);
  }
}

async function createCategory(req, res, next) {
  try {
    const db = await getDB();
    const { name, icon, description } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }

    const result = await db.run(
      `INSERT INTO categories (name, icon, description) VALUES (?, ?, ?)`,
      [name, icon || 'Package', description || '']
    );

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      categoryId: result.lastID
    });
  } catch (err) {
    next(err);
  }
}

async function updateCategory(req, res, next) {
  try {
    const db = await getDB();
    const { id } = req.params;
    const { name, icon, description } = req.body;

    await db.run(
      `UPDATE categories SET name = ?, icon = ?, description = ? WHERE id = ?`,
      [name, icon, description, id]
    );

    res.json({ success: true, message: 'Category updated successfully' });
  } catch (err) {
    next(err);
  }
}

async function deleteCategory(req, res, next) {
  try {
    const db = await getDB();
    const { id } = req.params;

    await db.run('DELETE FROM categories WHERE id = ?', [id]);
    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory
};
