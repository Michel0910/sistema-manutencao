const locationService = require('../services/locationService');

class LocationController {
  async index(req, res) {
    try {
      const locations = await locationService.listAll();
      return res.json(locations);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
  async store(req, res) {
    try {
      const location = await locationService.create(req.body);
      return res.status(201).json(location);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  }
  async update(req, res) {
    try {
      const location = await locationService.update(req.params.id, req.body);
      return res.json(location);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  }
  async delete(req, res) {
    try {
      await locationService.delete(req.params.id);
      return res.status(204).send();
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  }
}

module.exports = new LocationController();