const prisma = require('../models/prismaClient');

class EquipmentService {
  // Lista equipamentos (com filtro opcional de pesquisa por nome ou patrimônio)
  async listAll(search = '') {
    return await prisma.equipment.findMany({
      where: search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { patrimony: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {},
      include: {
        category: true,
        location: true,
        workOrders: { include: { technician: true }, orderBy: { openedAt: 'desc' } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(data) {
    return await prisma.equipment.create({
      data: {
        name: data.name,
        patrimony: data.patrimony,
        acquisitionDate: new Date(data.acquisitionDate),
        status: data.status || 'ATIVO',
        photoUrl: data.photoUrl || null,
        categoryId: data.categoryId,
        locationId: data.locationId,
      },
    });
  }

  async update(id, data) {
    return await prisma.equipment.update({
      where: { id },
      data: {
        name: data.name,
        patrimony: data.patrimony,
        acquisitionDate: data.acquisitionDate ? new Date(data.acquisitionDate) : undefined,
        status: data.status,
        photoUrl: data.photoUrl,
        categoryId: data.categoryId,
        locationId: data.locationId,
      },
    });
  }

  async delete(id) {
    return await prisma.equipment.delete({ where: { id } });
  }

  // Indicadores reais do Dashboard
  async getDashboardStats() {
    const ativos = await prisma.equipment.count({ where: { status: 'ATIVO' } });
    const emManutencao = await prisma.equipment.count({ where: { status: 'MANUTENCAO' } });
    const preventivas = await prisma.workOrder.count({ where: { type: 'PREVENTIVA' } });

    return { ativos, emManutencao, preventivas };
  }
}

module.exports = new EquipmentService(); 