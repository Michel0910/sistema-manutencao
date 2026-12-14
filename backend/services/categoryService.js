const prisma = require('../models/prismaClient');

class CategoryService {
  async listAll() {
    return await prisma.category.findMany({ orderBy: { name: 'asc' } });
  }

  async create(name) {
    if (!name) throw new Error('O nome da categoria é obrigatório.');
    return await prisma.category.create({ data: { name } });
  }

  async update(id, name) {
    return await prisma.category.update({
      where: { id },
      data: { name },
    });
  }

  async delete(id) {
    return await prisma.category.delete({ where: { id } });
  }
}

module.exports = new CategoryService();