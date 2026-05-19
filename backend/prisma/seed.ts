import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("senha123", 12);

  await prisma.user.upsert({
    where: { email: "demo@coopers.test" },
    update: {},
    create: {
      name: "Usuário Demo",
      email: "demo@coopers.test",
      password: passwordHash,
      todos: {
        create: [
          { title: "Pay bills", completed: false, position: 0 },
          { title: "Organize meeting", completed: false, position: 1 },
          { title: "Buy groceries", completed: true, position: 0 },
        ],
      },
    },
  });

  const posts = [
    {
      title: "Family Time",
      excerpt:
        "Spending quality time with loved ones creates memories that last forever.",
      imageUrl:
        "https://images.unsplash.com/photo-1511895426328-dc8714191300?w=800&q=80",
      category: "Lifestyle",
    },
    {
      title: "Work Life Balance",
      excerpt:
        "Finding harmony between career ambitions and personal wellbeing.",
      imageUrl:
        "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&q=80",
      category: "Career",
    },
    {
      title: "Great Coffee",
      excerpt:
        "A perfect cup of coffee can transform your entire morning routine.",
      imageUrl:
        "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80",
      category: "Food",
    },
    {
      title: "Weekend Hikes",
      excerpt:
        "Exploring nature trails refreshes the mind and strengthens the body.",
      imageUrl:
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80",
      category: "Health",
    },
    {
      title: "Creative Projects",
      excerpt:
        "Side projects fuel creativity and keep passion alive outside work.",
      imageUrl:
        "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&q=80",
      category: "Creativity",
    },
  ];

  const count = await prisma.post.count();
  if (count === 0) {
    await prisma.post.createMany({ data: posts });
  } else {
    for (const post of posts) {
      await prisma.post.updateMany({
        where: { title: post.title },
        data: { imageUrl: post.imageUrl, excerpt: post.excerpt, category: post.category },
      });
    }
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
