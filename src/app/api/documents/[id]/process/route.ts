import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { indexDocument } from '@/lib/documents';

export async function POST(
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

    // Trigger indexing
    const result = await indexDocument(id);

    // Create audit log
    await db.auditLog.create({
      data: {
        userId: user.id,
        action: 'process_document',
        resource: 'document',
        details: JSON.stringify({ documentId: id, success: result.success, chunkCount: result.chunkCount }),
      },
    });

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      data: {
        documentId: id,
        chunkCount: result.chunkCount,
      },
    });
  } catch (error) {
    console.error('Process document error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
