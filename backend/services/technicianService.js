const prisma = require('../models/prismaClient');

class TechnicianService {
  async listAll() {
    return await prisma.technician.findMany({ orderBy: { name: 'asc' } });
  }

  async create(data) {
    return await prisma.technician.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        specialty: data.specialty,
      },
    });
  }

  async update(id, data) {
    return await prisma.technician.update({
      where: { id },
      data,
    });
  }

  async delete(id) {
    return await prisma.technician.delete({ where: { id } });
  }
}

module.exports = new TechnicianService();