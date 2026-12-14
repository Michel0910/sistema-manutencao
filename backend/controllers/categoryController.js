const categoryService = require('../services/categoryService');

class CategoryController {
  async index(req, res) {
    try {
      const categories = await categoryService.listAll();
      return res.json(categories);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
  async store(req, res) {
    try {
      const category = await categoryService.create(req.body.name);
      return res.status(201).json(category);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  }
  async update(req, res) {
    try {
      const category = await categoryService.update(req.params.id, req.body.name);
      return res.json(category);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  }
  async delete(req, res) {
    try {
      await categoryService.delete(req.params.id);
      return res.status(204).send();
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  }
}

module.exports = new CategoryController();