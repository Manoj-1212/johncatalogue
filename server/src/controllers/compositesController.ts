import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs/promises';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const prisma = new PrismaClient();

export async function getCompositeByIds(req: Request, res: Response) {
  try {
    const { collarId, cuffId, fabricId } = req.query;

    if (!collarId || !cuffId || !fabricId) {
      return res.status(400).json({
        error: 'collarId, cuffId, and fabricId are required',
      });
    }

    const composite = await prisma.compositeImage.findUnique({
      where: {
        collarId_cuffId_fabricId: {
          collarId: collarId as string,
          cuffId: cuffId as string,
          fabricId: fabricId as string,
        },
      },
    });

    if (!composite) {
      return res.status(404).json({ error: 'Composite not found' });
    }

    res.json(composite);
  } catch (error) {
    console.error('Get composite error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getAllComposites(req: Request, res: Response) {
  try {
    const composites = await prisma.compositeImage.findMany({
      include: {
        collar: true,
        cuff: true,
        fabric: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(composites);
  } catch (error) {
    console.error('Get all composites error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function createComposite(req: Request, res: Response) {
  try {
    const { collarId, cuffId, fabricId } = req.body;
    const file = (req as any).file;

    if (!collarId || !cuffId || !fabricId || !file) {
      return res.status(400).json({
        error: 'collarId, cuffId, fabricId, and image are required',
      });
    }

    // Verify all assets exist
    const [collar, cuff, fabric] = await Promise.all([
      prisma.collarStyle.findUnique({ where: { id: collarId } }),
      prisma.cuffStyle.findUnique({ where: { id: cuffId } }),
      prisma.fabric.findUnique({ where: { id: fabricId } }),
    ]);

    if (!collar || !cuff || !fabric) {
      return res.status(400).json({ error: 'Invalid collar, cuff, or fabric ID' });
    }

    const imageUrl = path.basename(file.path);

    const composite = await prisma.compositeImage.upsert({
      where: {
        collarId_cuffId_fabricId: { collarId, cuffId, fabricId },
      },
      update: { imageUrl },
      create: {
        collarId,
        cuffId,
        fabricId,
        imageUrl,
      },
    });

    res.status(201).json(composite);
  } catch (error: any) {
    console.error('Create composite error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function deleteComposite(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const composite = await prisma.compositeImage.findUnique({
      where: { id },
    });

    if (!composite) {
      return res.status(404).json({ error: 'Composite not found' });
    }

    // Delete file
    try {
      const filePath = path.join(__dirname, `../../uploads/composites/${composite.imageUrl}`);
      await fs.unlink(filePath);
    } catch (err) {
      console.warn('File deletion warning:', err);
    }

    await prisma.compositeImage.delete({
      where: { id },
    });

    res.json({ message: 'Composite deleted' });
  } catch (error) {
    console.error('Delete composite error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
