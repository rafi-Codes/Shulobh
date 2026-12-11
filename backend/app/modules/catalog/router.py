from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.models import Product, RetailReference
from app.db.session import get_db

router = APIRouter(prefix="/catalog", tags=["catalog"])


@router.get("/products")
async def list_products(db: Session = Depends(get_db)) -> dict[str, list[object]]:
    items = []
    for product in db.query(Product).all():
        reference = (
            db.query(RetailReference)
            .filter(RetailReference.product_id == product.id)
            .order_by(RetailReference.as_of.desc())
            .first()
        )
        items.append(
            {
                "id": product.id,
                "sku": product.sku,
                "name": product.name,
                "brand": product.brand,
                "pack_size": product.pack_size,
                "perishable": product.perishable,
                "reference": (
                    None
                    if reference is None
                    else {
                        "source": reference.source,
                        "price_paisa": reference.price_paisa,
                        "as_of": reference.as_of,
                    }
                ),
            }
        )
    return {"items": items}
