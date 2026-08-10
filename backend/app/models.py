from typing import List, Optional
from datetime import datetime
from sqlmodel import SQLModel, Field, Relationship

# --- PRODUCT MODEL ---
class Product(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(index=True)
    description: str
    price: float
    stock_quantity: int
    category: str = Field(index=True)

    order_items: List["OrderItem"] = Relationship(back_populates="product")


# --- ORDER ITEM MODEL ---
class OrderItem(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    order_id: int = Field(foreign_key="order.id")
    product_id: int = Field(foreign_key="product.id")
    quantity: int
    unit_price: float

    order: Optional["Order"] = Relationship(back_populates="items")
    product: Optional[Product] = Relationship(back_populates="order_items")


# --- ORDER MODEL ---
class Order(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    customer_name: str
    customer_email: str
    total_amount: float
    status: str = Field(default="COMPLETED")
    created_at: datetime = Field(default_factory=datetime.utcnow)

    items: List[OrderItem] = Relationship(back_populates="order")


# --- DTO / RESPONSE SCHEMAS FOR FASTAPI ---
class OrderItemRead(SQLModel):
    id: int
    order_id: int
    product_id: int
    quantity: int
    unit_price: float
    product: Optional[Product] = None

class OrderRead(SQLModel):
    id: int
    customer_name: str
    customer_email: str
    total_amount: float
    status: str
    created_at: datetime
    items: List[OrderItemRead] = []  # 👈 Explicitly exposed for JSON serialization!

class OrderItemCreate(SQLModel):
    product_id: int
    quantity: int

class OrderCreate(SQLModel):
    customer_name: str
    customer_email: str
    items: List[OrderItemCreate]