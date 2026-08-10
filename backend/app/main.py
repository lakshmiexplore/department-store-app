from typing import List
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session, select
from sqlalchemy.orm import selectinload

from app.database import create_db_and_tables, get_session
from app.models import Product, Order, OrderItem, OrderCreate, OrderRead

app = FastAPI(title="Department Store API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    create_db_and_tables()

@app.get("/")
def read_root():
    return {"message": "Department Store API is running"}

@app.get("/products", response_model=List[Product])
def get_products(session: Session = Depends(get_session)):
    products = session.exec(select(Product)).all()
    return products

@app.post("/orders", response_model=OrderRead)
def create_order(order_data: OrderCreate, session: Session = Depends(get_session)):
    total_amount = 0.0

    new_order = Order(
        customer_name=order_data.customer_name,
        customer_email=order_data.customer_email,
        total_amount=0.0
    )
    session.add(new_order)
    session.commit()
    session.refresh(new_order)

    for item in order_data.items:
        product = session.get(Product, item.product_id)
        if not product:
            raise HTTPException(status_code=404, detail=f"Product with ID {item.product_id} not found")
        
        if product.stock_quantity < item.quantity:
            raise HTTPException(
                status_code=400, 
                detail=f"Insufficient stock for '{product.name}'. Available: {product.stock_quantity}, Requested: {item.quantity}"
            )
        
        product.stock_quantity -= item.quantity
        session.add(product)

        line_total = product.price * item.quantity
        total_amount += line_total

        order_item = OrderItem(
            order_id=new_order.id,
            product_id=product.id,
            quantity=item.quantity,
            unit_price=product.price
        )
        session.add(order_item)

    new_order.total_amount = total_amount
    session.add(new_order)
    session.commit()

    statement = select(Order).where(Order.id == new_order.id).options(selectinload(Order.items).joinedload(OrderItem.product))
    return session.exec(statement).first()


# 3. Get all orders (Response uses OrderRead so items serializer executes)
@app.get("/orders", response_model=List[OrderRead])
def get_orders(session: Session = Depends(get_session)):
    statement = select(Order).options(selectinload(Order.items)).order_by(Order.created_at.desc())
    orders = session.exec(statement).all()
    return orders