const equipmentService = require('../services/equipmentService');

class EquipmentController {
  async index(req, res) {
    try {
      const { search } = req.query;
      const equipments = await equipmentService.listAll(search);
      return res.json(equipments);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
  async dashboard(req, res) {
    try {
      const stats = await equipmentService.getDashboardStats();
      return res.json(stats);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
  async store(req, res) {
    try {
      const equipment = await equipmentService.create(req.body);
      return res.status(201).json(equipment);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  }
  async update(req, res) {
    try {
      const equipment = await equipmentService.update(req.params.id, req.body);
      return res.json(equipment);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  }
  async delete(req, res) {
    try {
      await equipmentService.delete(req.params.id);
      return res.status(204).send();
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  }
}

module.exports = new EquipmentController();