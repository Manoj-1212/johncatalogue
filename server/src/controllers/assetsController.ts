import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs/promises';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const prisma = new PrismaClient();

// ============ COLLAR STYLES ============

export async function getAllCollars(req: Request, res: Response) {
  try {
    const collars = await prisma.collarStyle.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json(collars);
  } catch (error) {
    console.error('Get collars error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function createCollar(req: Request, res: Response) {
  try {
    const { name, description } = req.body;
    const file = (req as any).file;

    if (!name || !file) {
      return res.status(400).json({ error: 'Name and image are required' });
    }

    const imageUrl = path.basename(file.path);

    const collar = await prisma.collarStyle.create({
      data: {
        name,
        description: description || null,
        imageUrl,
      },
    });

    res.status(201).json(collar);
  } catch (error: any) {
    console.error('Create collar error:', error);
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'Collar name already exists' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function deleteCollar(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const collar = await prisma.collarStyle.findUnique({
      where: { id },
    });

    if (!collar) {
      return res.status(404).json({ error: 'Collar not found' });
    }

    // Delete file
    try {
      const filePath = path.join(__dirname, `../../uploads/collars/${collar.imageUrl}`);
      await fs.unlink(filePath);
    } catch (err) {
      console.warn('File deletion warning:', err);
    }

    await prisma.collarStyle.delete({
      where: { id },
    });

    res.json({ message: 'Collar deleted' });
  } catch (error) {
    console.error('Delete collar error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// ============ CUFF STYLES ============

export async function getAllCuffs(req: Request, res: Response) {
  try {
    const cuffs = await prisma.cuffStyle.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json(cuffs);
  } catch (error) {
    console.error('Get cuffs error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function createCuff(req: Request, res: Response) {
  try {
    const { name, description } = req.body;
    const file = (req as any).file;

    if (!name || !file) {
      return res.status(400).json({ error: 'Name and image are required' });
    }

    const imageUrl = path.basename(file.path);

    const cuff = await prisma.cuffStyle.create({
      data: {
        name,
        description: description || null,
        imageUrl,
      },
    });

    res.status(201).json(cuff);
  } catch (error: any) {
    console.error('Create cuff error:', error);
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'Cuff name already exists' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function deleteCuff(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const cuff = await prisma.cuffStyle.findUnique({
      where: { id },
    });

    if (!cuff) {
      return res.status(404).json({ error: 'Cuff not found' });
    }

    // Delete file
    try {
      const filePath = path.join(__dirname, `../../uploads/cuffs/${cuff.imageUrl}`);
      await fs.unlink(filePath);
    } catch (err) {
      console.warn('File deletion warning:', err);
    }

    await prisma.cuffStyle.delete({
      where: { id },
    });

    res.json({ message: 'Cuff deleted' });
  } catch (error) {
    console.error('Delete cuff error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// ============ FABRICS ============

export async function getAllFabrics(req: Request, res: Response) {
  try {
    const fabrics = await prisma.fabric.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json(fabrics);
  } catch (error) {
    console.error('Get fabrics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function createFabric(req: Request, res: Response) {
  try {
    const { name, description, color } = req.body;
    const file = (req as any).file;

    if (!name || !file) {
      return res.status(400).json({ error: 'Name and image are required' });
    }

    const imageUrl = path.basename(file.path);

    const fabric = await prisma.fabric.create({
      data: {
        name,
        description: description || null,
        color: color || null,
        imageUrl,
      },
    });

    res.status(201).json(fabric);
  } catch (error: any) {
    console.error('Create fabric error:', error);
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'Fabric name already exists' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function deleteFabric(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const fabric = await prisma.fabric.findUnique({
      where: { id },
    });

    if (!fabric) {
      return res.status(404).json({ error: 'Fabric not found' });
    }

    // Delete file
    try {
      const filePath = path.join(__dirname, `../../uploads/fabrics/${fabric.imageUrl}`);
      await fs.unlink(filePath);
    } catch (err) {
      console.warn('File deletion warning:', err);
    }

    await prisma.fabric.delete({
      where: { id },
    });

    res.json({ message: 'Fabric deleted' });
  } catch (error) {
    console.error('Delete fabric error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
