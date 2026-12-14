const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const categorias = [
    'Ferramentas Manuais e Elétricas',
    'Refrigeração e Frio Industrial',
    'Abate, Escaldagem e Depenagem',
    'Evisceração e Chiller',
    'Cortes, Desossa e Embalagem',
    'Utilidades e Vapor',
    'Movimentação e Transporte',
    'Automação e Painéis Elétricos'
  ];

  const locais = [
    'Oficina de Manutenção',
    'Recepção de Aves Vivas e Pendura',
    'Abate, Sangria e Depenagem',
    'Sala de Evisceração e Resfriamento (Chillers)',
    'Sala de Cortes e Desossa',
    'Embalagem Primária e Secundária',
    'Túneis de Congelamento e Câmaras Frias',
    'Expedição e Docas',
    'Casa de Máquinas (Refrigeração e Caldeiras)',
    'ETA / ETE (Tratamento de Água e Efluentes)'
  ];

  const cepBase = '89801001';
  const res = await fetch(`https://viacep.com.br/ws/${cepBase}/json/`);
  const end = await res.json();

  console.log('Verificando Categorias do Frigorífico...');
  for (const name of categorias) {
    const existe = await prisma.category.findFirst({ where: { name } });
    if (!existe) {
      await prisma.category.create({ data: { name } });
    }
  }

  console.log('Cadastrando Locais do Frigorífico com dados do ViaCEP...');
  for (const name of locais) {
    const existe = await prisma.location.findFirst({ where: { name } });
    if (!existe) {
      await prisma.location.create({
        data: {
          name,
          cep: end.cep || '89801-001',
          street: end.logradouro || 'Avenida Getúlio Dorneles Vargas',
          number: 'S/N',
          neighborhood: end.bairro || 'Centro',
          district: end.bairro || 'Centro',
          city: end.localidade || 'Chapecó',
          state: end.uf || 'SC'
        }
      });
    }
  }

  console.log('✅ Categorias e Locais cadastrados com sucesso via ViaCEP!');
}

main()
  .catch((e) => {
    console.error('❌ Erro ao executar seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
