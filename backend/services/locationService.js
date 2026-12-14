const prisma = require('../models/prismaClient');

class LocationService {
  async listAll() {
    return await prisma.location.findMany({ orderBy: { name: 'asc' } });
  }

  async create(data) {
    return await prisma.location.create({
      data: {
        name: data.name,
        cep: data.cep,
        street: data.street,
        number: data.number,
        district: data.district,
        city: data.city,
        state: data.state,
      },
    });
  }

  async update(id, data) {
    return await prisma.location.update({
      where: { id },
      data,
    });
  }

  async delete(id) {
    return await prisma.location.delete({ where: { id } });
  }
}

module.exports = new LocationService();