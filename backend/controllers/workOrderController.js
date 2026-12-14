const workOrderService = require('../services/workOrderService');

class WorkOrderController {
  async index(req, res) {
    try {
      const orders = await workOrderService.listAll();
      return res.json(orders);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  async store(req, res) {
    try {
      const order = await workOrderService.create(req.body);
      return res.status(201).json(order);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  }

  async updateStatus(req, res) {
    try {
      const order = await workOrderService.updateStatus(req.params.id, req.body.status);
      return res.json(order);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  }

  async delete(req, res) {
    try {
      await workOrderService.delete(req.params.id);
      return res.status(204).send();
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  }
}

module.exports = new WorkOrderController();