import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { deleteDocumentFile } from '@/lib/documents';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const document = await db.document.findUnique({
      where: { id },
      include: {
        uploader: {
          select: { id: true, name: true, email: true },
        },
        chunks: {
          orderBy: { chunkIndex: 'asc' },
        },
      },
    });

    if (!document) {
      return NextResponse.json({ success: false, error: 'Document not found' }, { status: 404 });
    }

    // Check workspace membership
    if (user.role !== 'admin') {
      const member = await db.workspaceMember.findFirst({
        where: { workspaceId: document.workspaceId, userId: user.id },
      });
      if (!member) {
        return NextResponse.json({ success: false, error: 'Access denied' }, { status: 403 });
      }
    }

    return NextResponse.json({
      success: true,
      data: document,
    });
  } catch (error) {
    console.error('Get document error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const document = await db.document.findUnique({
      where: { id },
    });

    if (!document) {
      return NextResponse.json({ success: false, error: 'Document not found' }, { status: 404 });
    }

    // Check workspace membership
    if (user.role !== 'admin') {
      const member = await db.workspaceMember.findFirst({
        where: { workspaceId: document.workspaceId, userId: user.id },
      });
      if (!member) {
        return NextResponse.json({ success: false, error: 'Access denied' }, { status: 403 });
      }
    }

    // Delete chunks (cascade should handle this, but let's be explicit)
    await db.documentChunk.deleteMany({
      where: { documentId: id },
    });

    // Delete document record
    await db.document.delete({
      where: { id },
    });

    // Delete file from disk
    deleteDocumentFile(document.filename);

    // Create audit log
    await db.auditLog.create({
      data: {
        userId: user.id,
        action: 'delete_document',
        resource: 'document',
        details: JSON.stringify({ documentId: id, filename: document.originalName }),
      },
    });

    return NextResponse.json({
      success: true,
      data: { id },
    });
  } catch (error) {
    console.error('Delete document error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
