from sqlmodel import Session, select
from app.database import engine, create_db_and_tables
from app.models import Product

def seed_products():
    create_db_and_tables()
    with Session(engine) as session:
        existing = session.exec(select(Product)).first()
        if existing:
            print("Database already seeded!")
            return

        sample_products = [
            Product(name="Wireless Headphones", description="Noise-canceling over-ear headphones", price=129.99, stock_quantity=15, category="Electronics"),
            Product(name="Organic Coffee Beans 1kg", description="Medium roast whole bean coffee", price=24.50, stock_quantity=50, category="Groceries"),
            Product(name="Cotton Denim Jacket", description="Classic blue denim jacket", price=79.00, stock_quantity=20, category="Apparel"),
            Product(name="Stainless Steel Water Bottle", description="1L insulated water bottle", price=19.99, stock_quantity=35, category="Home & Kitchen"),
            Product(name="Smart Fitness Watch", description="Heart rate & GPS activity tracker", price=199.50, stock_quantity=10, category="Electronics"),
        ]

        session.add_all(sample_products)
        session.commit()
        print("Seeded database with sample products successfully!")

if __name__ == "__main__":
    seed_products()