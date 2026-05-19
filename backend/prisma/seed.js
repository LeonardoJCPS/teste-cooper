"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    const passwordHash = await bcryptjs_1.default.hash("senha123", 12);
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
            excerpt: "Spending quality time with loved ones creates memories that last forever.",
            imageUrl: "/images/good-things-1.jpg",
            category: "Lifestyle",
        },
        {
            title: "Work Life Balance",
            excerpt: "Finding harmony between career ambitions and personal wellbeing.",
            imageUrl: "/images/good-things-2.jpg",
            category: "Career",
        },
        {
            title: "Great Coffee",
            excerpt: "A perfect cup of coffee can transform your entire morning routine.",
            imageUrl: "/images/good-things-3.jpg",
            category: "Food",
        },
        {
            title: "Weekend Hikes",
            excerpt: "Exploring nature trails refreshes the mind and strengthens the body.",
            imageUrl: "/images/good-things-4.jpg",
            category: "Health",
        },
        {
            title: "Creative Projects",
            excerpt: "Side projects fuel creativity and keep passion alive outside work.",
            imageUrl: "/images/good-things-5.jpg",
            category: "Creativity",
        },
    ];
    for (const post of posts) {
        const existing = await prisma.post.findFirst({
            where: { title: post.title },
        });
        if (!existing) {
            await prisma.post.create({ data: post });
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
