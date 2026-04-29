import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // Create admin user
  const hash = await bcrypt.hash('johntailor2024', 12);
  const admin = await prisma.adminUser.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      passwordHash: hash,
    },
  });
  console.log('Admin user seeded:', admin.username);

  // Seed collar styles
  const collars = [
    { name: 'Classic Spread', description: 'Timeless spread collar for formal occasions' },
    { name: 'Mandarin', description: 'Contemporary mandarin collar for modern look' },
    { name: 'Button-Down', description: 'Practical button-down collar' },
    { name: 'Point Collar', description: 'Sharp point collar for elegant style' },
    { name: 'Cutaway', description: 'Wide cutaway collar for dress occasions' },
  ];

  for (const collar of collars) {
    await prisma.collarStyle.upsert({
      where: { name: collar.name },
      update: {},
      create: {
        name: collar.name,
        description: collar.description,
        imageUrl: `placeholder-${collar.name.toLowerCase().replace(/\s+/g, '-')}.png`,
      },
    });
  }
  console.log('Collar styles seeded');

  // Seed cuff styles
  const cuffs = [
    { name: 'Single Button', description: 'Classic single button cuff' },
    { name: 'French Cuff', description: 'Elegant French cuff with cufflinks' },
    { name: 'Barrel Cuff', description: 'Simple barrel cuff' },
    { name: 'Convertible', description: 'Convertible cuff for versatility' },
  ];

  for (const cuff of cuffs) {
    await prisma.cuffStyle.upsert({
      where: { name: cuff.name },
      update: {},
      create: {
        name: cuff.name,
        description: cuff.description,
        imageUrl: `placeholder-${cuff.name.toLowerCase().replace(/\s+/g, '-')}.png`,
      },
    });
  }
  console.log('Cuff styles seeded');

  // Seed fabrics
  const fabrics = [
    {
      name: 'Egyptian Cotton White',
      description: 'Premium white Egyptian cotton',
      color: '#FFFFFF',
    },
    {
      name: 'Royal Blue Oxford',
      description: 'Classic blue oxford fabric',
      color: '#0047AB',
    },
    {
      name: 'Pale Pink Twill',
      description: 'Soft pale pink twill weave',
      color: '#FFB6C6',
    },
    {
      name: 'Charcoal Herringbone',
      description: 'Distinguished charcoal herringbone pattern',
      color: '#36454F',
    },
    {
      name: 'Navy Stripe',
      description: 'Classic navy with subtle stripes',
      color: '#001F3F',
    },
    {
      name: 'Cream Linen',
      description: 'Breathable cream linen fabric',
      color: '#FFFDD0',
    },
  ];

  for (const fabric of fabrics) {
    await prisma.fabric.upsert({
      where: { name: fabric.name },
      update: {},
      create: {
        name: fabric.name,
        description: fabric.description,
        color: fabric.color,
        imageUrl: `placeholder-${fabric.name.toLowerCase().replace(/\s+/g, '-')}.png`,
      },
    });
  }
  console.log('Fabrics seeded');

  console.log('Database seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
