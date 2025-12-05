const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const alice = await prisma.user.upsert({
    where: { email: 'alice@example.com' },
    update: {},
    create: { email: 'alice@example.com', name: 'Alice' },
  });

  const bob = await prisma.user.upsert({
    where: { email: 'bob@example.com' },
    update: {},
    create: { email: 'bob@example.com', name: 'Bob' },
  });

  let tech = await prisma.magazine.findFirst({ where: { title: 'Technology' } });
  if (!tech) {
    tech = await prisma.magazine.create({ data: { title: 'Technology', userId: alice.id } });
  }

  let design = await prisma.magazine.findFirst({ where: { title: 'Design' } });
  if (!design) {
    design = await prisma.magazine.create({ data: { title: 'Design', userId: alice.id } });
  }

  // Create sample posts with media, comments, likes and saves
  const post1 = await prisma.post.create({
    data: {
      title: 'AI newsletter roundup',
      body: 'A curated list of interesting AI articles this week.',
      authorId: alice.id,
      magazineId: tech.id,
      isPublic: true,
      media: {
        create: [
          { type: 'LINK', url: 'https://example.com/ai', metadata: '{"source": "Example"}' },
          { type: 'IMAGE', url: 'https://via.placeholder.com/1200x600', metadata: '{"caption": "AI graph"}' },
        ],
      },
    },
  });

  const post2 = await prisma.post.create({
    data: {
      title: 'Design principles for web apps',
      body: 'Essential UX/UI principles for modern web applications.',
      authorId: alice.id,
      magazineId: design.id,
      isPublic: true,
      media: {
        create: [
          { type: 'VIDEO', url: 'https://example.com/video', metadata: '{"duration": "15:30"}' },
        ],
      },
    },
  });

  // Add comments
  await prisma.comment.create({
    data: {
      content: 'Great summary! Thanks for sharing.',
      authorId: bob.id,
      postId: post1.id,
    },
  });

  // Add likes
  await prisma.like.create({
    data: { postId: post1.id, userId: bob.id },
  });

  await prisma.like.create({
    data: { postId: post2.id, userId: bob.id },
  });

  // Add saves
  await prisma.save.create({
    data: { postId: post1.id, userId: bob.id },
  });

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
