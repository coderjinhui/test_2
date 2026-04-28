import asyncio

from sqlalchemy import select

from app.models.book import Book
from app.models.category import Category
from app.models.enums import UserRole
from app.models.user import User
from app.utils.security import hash_password
from database import async_session


async def seed():
    async with async_session() as db:
        # Check if already seeded
        result = await db.execute(select(User).where(User.email == "admin@bookstore.com"))
        if result.scalar_one_or_none():
            print("Seed data already exists, skipping.")
            return

        # Create admin user
        admin = User(
            username="admin",
            email="admin@bookstore.com",
            hashed_password=hash_password("admin123"),
            role=UserRole.ADMIN,
        )
        db.add(admin)

        # Create regular user
        customer = User(
            username="user",
            email="user@bookstore.com",
            hashed_password=hash_password("user123"),
            role=UserRole.CUSTOMER,
        )
        db.add(customer)
        await db.flush()
        print("Created users: admin@bookstore.com / admin123, user@bookstore.com / user123")

    async with async_session() as db:
        # Create categories
        categories_data = [
            ("文学", "中外文学名著、小说、诗歌、散文等"),
            ("科技", "计算机科学、人工智能、编程技术、自然科学"),
            ("历史", "中国历史、世界历史、历史人物传记"),
            ("哲学", "东西方哲学思想、伦理学、逻辑学"),
            ("艺术", "绘画、音乐、设计、影视艺术"),
        ]
        categories = {}
        for name, desc in categories_data:
            cat = Category(name=name, description=desc)
            db.add(cat)
            await db.flush()
            categories[name] = cat
        print(f"Created {len(categories_data)} categories")

    async with async_session() as db:
        # Re-fetch categories with IDs
        result = await db.execute(select(Category))
        cat_list = list(result.scalars().all())
        cat_map = {c.name: c for c in cat_list}

        books_data = [
            # 文学
            ("红楼梦", "曹雪芹", "9787020002207", 59.80, 100, "中国古典四大名著之首", "文学"),
            ("百年孤独", "加西亚·马尔克斯", "9787544253994", 39.50, 80, "魔幻现实主义文学代表作", "文学"),
            ("活着", "余华", "9787530215319", 28.00, 150, "讲述人如何去承受巨大的苦难", "文学"),
            ("围城", "钱钟书", "9787020024759", 32.00, 60, "中国现代文学的经典之作", "文学"),
            # 科技
            ("深入理解计算机系统", "Randal E. Bryant", "9787111544937", 139.00, 50, "计算机科学经典教材", "科技"),
            ("Python编程：从入门到实践", "Eric Matthes", "9787115428028", 89.00, 120, "Python入门最佳实践", "科技"),
            ("算法导论", "Thomas H. Cormen", "9787111407010", 128.00, 40, "算法领域的权威教材", "科技"),
            ("人工智能：一种现代方法", "Stuart Russell", "9787302522430", 158.00, 35, "AI领域的经典教科书", "科技"),
            # 历史
            ("史记", "司马迁", "9787101051186", 48.00, 90, "史家之绝唱，无韵之离骚", "历史"),
            ("万历十五年", "黄仁宇", "9787108009821", 26.00, 110, "大历史观的经典之作", "历史"),
            ("人类简史", "尤瓦尔·赫拉利", "9787508647357", 68.00, 130, "从动物到上帝的人类发展史", "历史"),
            ("明朝那些事儿", "当年明月", "9787213048225", 35.00, 200, "通俗易懂的明朝历史", "历史"),
            # 哲学
            ("苏菲的世界", "乔斯坦·贾德", "9787506341288", 38.00, 85, "哲学入门经典小说", "哲学"),
            ("道德经", "老子", "9787101058794", 18.00, 70, "道家哲学思想的源头", "哲学"),
            ("存在与时间", "海德格尔", "9787100125574", 78.00, 25, "20世纪最重要的哲学著作之一", "哲学"),
            ("论语", "孔子弟子", "9787101051849", 22.00, 95, "儒家思想的经典著作", "哲学"),
            # 艺术
            ("艺术的故事", "贡布里希", "9787534269998", 156.00, 30, "最经典的艺术入门读物", "艺术"),
            ("美的历程", "李泽厚", "9787108020321", 42.00, 55, "中国美学经典著作", "艺术"),
            ("设计中的设计", "原研哉", "9787532131565", 48.00, 45, "日本设计大师的设计哲学", "艺术"),
            ("色彩的秘密", "卡西亚·圣克莱尔", "9787559633996", 68.00, 40, "探索色彩的文化与历史", "艺术"),
        ]

        for title, author, isbn, price, stock, desc, cat_name in books_data:
            book = Book(
                title=title,
                author=author,
                isbn=isbn,
                price=price,
                stock=stock,
                description=desc,
                category_id=cat_map[cat_name].id,
                cover_image_url=None,
            )
            db.add(book)

        await db.commit()
        print(f"Created {len(books_data)} books")

    print("Seed completed successfully!")


if __name__ == "__main__":
    asyncio.run(seed())
