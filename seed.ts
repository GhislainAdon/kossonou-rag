import { db } from '@/lib/db';
import { hashPassword } from '@/lib/auth';

async function seed() {
  try {
    console.log('Seeding database...');

    // Check if admin already exists
    const existingAdmin = await db.user.findUnique({
      where: { email: 'admin@kossonou.com' },
    });

    if (existingAdmin) {
      console.log('Admin user already exists, skipping user creation.');
    } else {
      const passwordHash = await hashPassword('admin123');

      const admin = await db.user.create({
        data: {
          email: 'admin@kossonou.com',
          name: 'Admin',
          passwordHash,
          role: 'admin',
          isActive: true,
        },
      });

      // Create a default workspace for the admin
      const workspace = await db.workspace.create({
        data: {
          name: 'Default Workspace',
          description: 'Default workspace for the admin user',
          ownerId: admin.id,
        },
      });

      // Add admin as workspace owner
      await db.workspaceMember.create({
        data: {
          workspaceId: workspace.id,
          userId: admin.id,
          role: 'owner',
        },
      });

      console.log(`Admin user created: admin@kossonou.com / admin123`);
      console.log(`Default workspace: ${workspace.name} (${workspace.id})`);
    }

    // Set default app settings (always run to ensure new settings are added)
    const defaultSettings = [
      { key: 'max_file_size_mb', value: '50' },
      { key: 'max_chunks_per_document', value: '500' },
      { key: 'chunk_size', value: '500' },
      { key: 'chunk_overlap', value: '50' },
      { key: 'rag_top_k', value: '5' },
      { key: 'llm_provider', value: 'zai' },
      { key: 'llm_temperature', value: '0.3' },
      { key: 'llm_max_tokens', value: '2048' },
      { key: 'app_name', value: 'Kossonou RAG' },
      { key: 'ollama_api_url', value: 'http://localhost:11434' },
      { key: 'ollama_model', value: 'llama3' },
      { key: 'openai_model', value: 'gpt-4o' },
      { key: 'claude_model', value: 'claude-sonnet-4-20250514' },
    ];
    for (const setting of defaultSettings) {
      await db.appSettings.upsert({
        where: { key: setting.key },
        update: {},
        create: { key: setting.key, value: setting.value },
      });
    }
    console.log(`App settings ensured (${defaultSettings.length} settings)`);

    console.log('Seed completed successfully!');
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  } finally {
    await db.$disconnect();
  }
}

seed();
