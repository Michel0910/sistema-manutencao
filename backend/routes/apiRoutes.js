const express = require('express');
const router = express.Router();

const authenticateToken = require('../middleware/authenticateToken');
const prisma = require('../models/prismaClient');

const categoryController = require('../controllers/categoryController');
const locationController = require('../controllers/locationController');
const technicianController = require('../controllers/technicianController');
const equipmentController = require('../controllers/equipmentController');
const workOrderController = require('../controllers/workOrderController');

// Rota pública para testar se a API está no ar
router.get('/health', (req, res) => res.json({ status: 'API Operacional!' }));

// Aplica proteção com Firebase em todas as rotas abaixo
router.use(authenticateToken);

// Usuários (retorna perfil logado e lista de usuários)
router.get('/users/me', (req, res) => res.json(req.user));
router.get('/users', async (req, res) => {
  const users = await prisma.user.findMany({ orderBy: { createdAt: 'desc' } });
  res.json(users);
});

// Dashboard
router.get('/dashboard', equipmentController.dashboard);

// Categorias
router.get('/categories', categoryController.index);
router.post('/categories', categoryController.store);
router.put('/categories/:id', categoryController.update);
router.delete('/categories/:id', categoryController.delete);

// Locais
router.get('/locations', locationController.index);
router.post('/locations', locationController.store);
router.put('/locations/:id', locationController.update);
router.delete('/locations/:id', locationController.delete);

// Técnicos
router.get('/technicians', technicianController.index);
router.post('/technicians', technicianController.store);
router.put('/technicians/:id', technicianController.update);
router.delete('/technicians/:id', technicianController.delete);

// Equipamentos
router.get('/equipments', equipmentController.index);
router.post('/equipments', equipmentController.store);
router.put('/equipments/:id', equipmentController.update);
router.delete('/equipments/:id', equipmentController.delete);

// Ordens de Serviço
router.get('/work-orders', workOrderController.index);
router.post('/work-orders', workOrderController.store);
router.patch('/work-orders/:id/status', workOrderController.updateStatus);
router.delete('/work-orders/:id', workOrderController.delete);

module.exports = router;