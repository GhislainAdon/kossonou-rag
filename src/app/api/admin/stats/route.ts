import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    if (user.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const [
      userCount,
      documentCount,
      conversationCount,
      messageCount,
      workspaceCount,
      indexedDocs,
      errorDocs,
      pendingDocs,
    ] = await Promise.all([
      db.user.count(),
      db.document.count(),
      db.conversation.count(),
      db.message.count(),
      db.workspace.count(),
      db.document.count({ where: { status: 'indexed' } }),
      db.document.count({ where: { status: 'error' } }),
      db.document.count({ where: { status: { in: ['pending', 'processing'] } } }),
    ]);

    // Recent activity: last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const [recentUsers, recentDocuments, recentConversations] = await Promise.all([
      db.user.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
      db.document.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
      db.conversation.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
    ]);

    // Total storage
    const storageResult = await db.document.aggregate({
      _sum: { size: true },
    });
    const totalStorage = storageResult._sum.size || 0;

    return NextResponse.json({
      success: true,
      data: {
        users: {
          total: userCount,
          recent: recentUsers,
        },
        documents: {
          total: documentCount,
          indexed: indexedDocs,
          errors: errorDocs,
          pending: pendingDocs,
          recent: recentDocuments,
        },
        conversations: {
          total: conversationCount,
          recent: recentConversations,
          messages: messageCount,
        },
        workspaces: {
          total: workspaceCount,
        },
        storage: {
          totalBytes: totalStorage,
          formatted: formatBytes(totalStorage),
        },
      },
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
