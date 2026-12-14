const technicianService = require('../services/technicianService');

class TechnicianController {
  async index(req, res) {
    try {
      const technicians = await technicianService.listAll();
      return res.json(technicians);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
  async store(req, res) {
    try {
      const technician = await technicianService.create(req.body);
      return res.status(201).json(technician);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  }
  async update(req, res) {
    try {
      const technician = await technicianService.update(req.params.id, req.body);
      return res.json(technician);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  }
  async delete(req, res) {
    try {
      await technicianService.delete(req.params.id);
      return res.status(204).send();
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  }
}

module.exports = new TechnicianController();