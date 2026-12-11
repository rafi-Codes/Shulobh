from decimal import Decimal

from app.db.base import Base
from app.db.models import Area, Product, RetailReference, User, UserRole, Wholesaler
from app.db.session import SessionLocal, engine


def seed() -> None:
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        db.query(RetailReference).delete()
        db.query(Product).delete()
        db.query(Wholesaler).delete()
        db.query(Area).delete()
        db.query(User).delete()

        areas = [
            Area(name="Mirpur 10", code="mirpur-10"),
            Area(name="Mohammadpur", code="mohammadpur"),
        ]
        db.add_all(areas)
        db.flush()

        products = [
            Product(sku="DEMO-OIL-5L", name="Soybean oil", brand="Demo Sun", pack_size="5 L bottle", perishable=False),
            Product(sku="DEMO-RICE-5KG", name="Rice", brand="Demo Grain", pack_size="5 kg bag", perishable=False),
            Product(sku="DEMO-SPICE-100G", name="Chili powder", brand="Demo Spice", pack_size="100 g packet", perishable=False),
            Product(sku="DEMO-MILK-1L", name="Milk", brand="Demo Dairy", pack_size="1 L bottle", perishable=True),
            Product(sku="DEMO-RICE-CARTON-20KG", name="Rice carton", brand="Demo Grain", pack_size="4 x 5 kg bags", perishable=False, weight_kg_per_unit=Decimal("20")),
        ]
        db.add_all(products)
        db.flush()
        for product, source, price in [
            (products[0], "TCB", 90000),
            (products[1], "DAM", 65000),
            (products[2], "TCB", 12000),
            (products[3], "DAM", 9000),
            (products[4], "TCB", 260000),
        ]:
            db.add(RetailReference(product_id=product.id, source=source, price_paisa=price, as_of="2026-12-06"))

        for index in range(1, 4):
            user = User(
                phone=f"01{index}00000000",
                email=f"wholesaler{index}@shulobh.local",
                name=f"Demo Wholesaler {index}",
                role=UserRole.wholesaler,
            )
            db.add(user)
            db.flush()
            db.add(Wholesaler(
                user_id=user.id,
                business_name=f"Demo Wholesale {index}",
                verified=True,
                reliability_score=Decimal(str([0.96, 0.84, 0.92][index - 1])),
                deposit_paisa=500000,
            ))

        for index in range(1, 41):
            area = "Mirpur 10" if index <= 24 else "Mohammadpur"
            db.add(User(
                phone=f"01700{index:06d}",
                name=f"Household {index}",
                role=UserRole.household,
            ))

        db.add_all([
            User(phone="01811111111", name="Demo Delivery One", role=UserRole.delivery_staff),
            User(phone="01822222222", name="Demo Delivery Two", role=UserRole.delivery_staff),
            User(phone="01833333333", name="Demo Delivery Three", role=UserRole.delivery_staff),
            User(email="admin@shulobh.local", name="Shulobh Admin", role=UserRole.admin),
        ])
        db.commit()


if __name__ == "__main__":
    seed()
