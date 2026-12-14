const prisma = require('../models/prismaClient');

class WorkOrderService {
  async listAll() {
    return await prisma.workOrder.findMany({
      include: {
        equipment: true,
        technician: true,
      },
      orderBy: { openedAt: 'desc' },
    });
  }

  async create(data) {
    // Cria a ordem de serviço e coloca o equipamento em MANUTENCAO automaticamente
    const [workOrder] = await prisma.$transaction([
      prisma.workOrder.create({
        data: {
          equipmentId: data.equipmentId,
          technicianId: data.technicianId,
          type: data.type || 'CORRETIVA',
          priority: data.priority || 'MEDIA',
          description: data.description,
          status: 'ABERTA',
        },
      }),
      prisma.equipment.update({
        where: { id: data.equipmentId },
        data: { status: 'MANUTENCAO' },
      }),
    ]);

    return workOrder;
  }

  async updateStatus(id, status) {
    const workOrder = await prisma.workOrder.update({
      where: { id },
      data: {
        status,
        finishedAt: status === 'CONCLUIDA' ? new Date() : null,
      },
    });

    // Se a ordem for concluída, o equipamento volta a ficar ATIVO
    if (status === 'CONCLUIDA') {
      await prisma.equipment.update({
        where: { id: workOrder.equipmentId },
        data: { status: 'ATIVO' },
      });
    }

    return workOrder;
  }
}

module.exports = new WorkOrderService();