from math import ceil

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.Backend.api.core.database import AsyncSessionLocal
from app.Backend.api.models.Item import Item
from app.Backend.api.schemas.item import ItemCreate, ItemUpdate


SEED_PRODUCTS = [
    {
        "sku": "AUDIO-NORTHLINE-001",
        "name": "Northline Wireless Headphones",
        "description": "Immersive wireless audio with brushed metal details and active noise control.",
        "category": "Audio",
        "collection": "Studio Reserve",
        "material": "Aluminum and vegan leather",
        "price": 149,
        "rating": 4.8,
        "inventory": 18,
        "tag": "Best seller",
        "image": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
        "is_featured": True,
    },
    {
        "sku": "BAGS-TRANSIT-001",
        "name": "Transit Daypack",
        "description": "A tailored everyday carry with structured storage and weather-ready finish.",
        "category": "Bags",
        "collection": "City Capsule",
        "material": "Recycled nylon",
        "price": 92,
        "rating": 4.7,
        "inventory": 11,
        "tag": "New",
        "image": "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80",
        "is_featured": True,
    },
    {
        "sku": "HOME-ASTER-001",
        "name": "Aster Desk Lamp",
        "description": "Warm dimmable desk lighting with a sculptural footprint for focused spaces.",
        "category": "Home",
        "collection": "Quiet Living",
        "material": "Powder-coated steel",
        "price": 76,
        "rating": 4.6,
        "inventory": 8,
        "tag": "Limited",
        "image": "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80",
        "is_featured": True,
    },
    {
        "sku": "STYLE-RUNNER-001",
        "name": "Everyday Runner Sneakers",
        "description": "Low-profile runners with responsive cushioning and refined street styling.",
        "category": "Style",
        "collection": "Movement Edit",
        "material": "Knit mesh and suede",
        "price": 118,
        "rating": 4.9,
        "inventory": 24,
        "tag": "Popular",
        "image": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
        "is_featured": True,
    },
    {
        "sku": "DESK-KEYBOARD-001",
        "name": "Low Profile Mechanical Keyboard",
        "description": "A compact tactile board tuned for calm focus, fast input, and clean desks.",
        "category": "Desk",
        "collection": "Workroom Pro",
        "material": "Aluminum case",
        "price": 132,
        "rating": 4.8,
        "inventory": 15,
        "tag": "Staff pick",
        "image": "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80",
        "is_featured": True,
    },
    {
        "sku": "STYLE-WATCH-001",
        "name": "Minimal Field Watch",
        "description": "Slim field watch with luminous markers, sapphire glass, and an understated profile.",
        "category": "Style",
        "collection": "Archive Classics",
        "material": "Stainless steel",
        "price": 184,
        "rating": 4.7,
        "inventory": 7,
        "tag": "Classic",
        "image": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "AUDIO-SPEAKER-001",
        "name": "Obsidian Table Speaker",
        "description": "Compact room-filling speaker wrapped in acoustic fabric and smoked metal.",
        "category": "Audio",
        "collection": "Studio Reserve",
        "material": "Woven fabric and aluminum",
        "price": 128,
        "rating": 4.6,
        "inventory": 16,
        "tag": "New",
        "image": "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "HOME-CHAIR-001",
        "name": "Harbor Lounge Chair",
        "description": "Low lounge chair with generous cushioning and a sculpted ash wood frame.",
        "category": "Home",
        "collection": "Quiet Living",
        "material": "Ash wood and boucle",
        "price": 420,
        "rating": 4.9,
        "inventory": 5,
        "tag": "Limited",
        "image": "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "DESK-MONITOR-STAND-001",
        "name": "Walnut Monitor Stand",
        "description": "Solid walnut riser with cable pass-through and space for desk essentials.",
        "category": "Desk",
        "collection": "Workroom Pro",
        "material": "American walnut",
        "price": 86,
        "rating": 4.8,
        "inventory": 19,
        "tag": "Staff pick",
        "image": "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "BAGS-WEEKENDER-001",
        "name": "Heritage Weekender",
        "description": "Structured overnight bag with leather handles and a separate shoe compartment.",
        "category": "Bags",
        "collection": "City Capsule",
        "material": "Waxed canvas and leather",
        "price": 168,
        "rating": 4.7,
        "inventory": 10,
        "tag": "Classic",
        "image": "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "STYLE-SUNGLASSES-001",
        "name": "Cove Acetate Sunglasses",
        "description": "Hand-polished acetate frames with gradient lenses and a compact case.",
        "category": "Style",
        "collection": "Archive Classics",
        "material": "Acetate and stainless steel",
        "price": 98,
        "rating": 4.6,
        "inventory": 22,
        "tag": "Popular",
        "image": "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "HOME-CANDLE-001",
        "name": "Nocturne Scented Candle",
        "description": "Smoked cedar, amber, and fig in a reusable ceramic vessel.",
        "category": "Home",
        "collection": "Quiet Living",
        "material": "Soy wax and ceramic",
        "price": 42,
        "rating": 4.7,
        "inventory": 32,
        "tag": "New",
        "image": "https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "DESK-NOTEBOOK-001",
        "name": "Archive Hardcover Notebook",
        "description": "Lay-flat notebook with premium dot-grid paper and cloth binding.",
        "category": "Desk",
        "collection": "Workroom Pro",
        "material": "Cloth cover and ivory paper",
        "price": 28,
        "rating": 4.8,
        "inventory": 40,
        "tag": "Essential",
        "image": "https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "AUDIO-EARBUDS-001",
        "name": "Metro Noise-Isolating Earbuds",
        "description": "Pocket-ready earbuds with punchy sound, clear calls, and a matte case.",
        "category": "Audio",
        "collection": "Studio Reserve",
        "material": "Composite shell",
        "price": 89,
        "rating": 4.5,
        "inventory": 28,
        "tag": "Popular",
        "image": "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "BAGS-SLING-001",
        "name": "Compact City Sling",
        "description": "Small crossbody sling with premium zippers and quick-access pockets.",
        "category": "Bags",
        "collection": "City Capsule",
        "material": "Ballistic nylon",
        "price": 74,
        "rating": 4.6,
        "inventory": 17,
        "tag": "New",
        "image": "https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "HOME-THROW-001",
        "name": "Alpaca Blend Throw",
        "description": "Soft textured throw blanket with a warm hand and tailored edge finish.",
        "category": "Home",
        "collection": "Quiet Living",
        "material": "Alpaca wool blend",
        "price": 156,
        "rating": 4.9,
        "inventory": 9,
        "tag": "Limited",
        "image": "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "STYLE-BELT-001",
        "name": "Full Grain Leather Belt",
        "description": "Vegetable-tanned belt with a brushed brass buckle and clean edge paint.",
        "category": "Style",
        "collection": "Archive Classics",
        "material": "Full grain leather",
        "price": 68,
        "rating": 4.8,
        "inventory": 21,
        "tag": "Classic",
        "image": "https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "DESK-DOCK-001",
        "name": "Magnetic Charging Dock",
        "description": "Weighted desk dock with braided cable routing and soft indicator light.",
        "category": "Desk",
        "collection": "Workroom Pro",
        "material": "Zinc alloy",
        "price": 64,
        "rating": 4.6,
        "inventory": 26,
        "tag": "Essential",
        "image": "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "TRAVEL-BOTTLE-001",
        "name": "Insulated Travel Bottle",
        "description": "Double-wall bottle with ceramic lining and a leakproof low-profile cap.",
        "category": "Travel",
        "collection": "City Capsule",
        "material": "Stainless steel",
        "price": 46,
        "rating": 4.7,
        "inventory": 35,
        "tag": "Essential",
        "image": "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "TRAVEL-ORGANIZER-001",
        "name": "Tech Organizer Pouch",
        "description": "Slim pouch for chargers, cables, and small travel tools.",
        "category": "Travel",
        "collection": "City Capsule",
        "material": "Recycled ripstop",
        "price": 54,
        "rating": 4.8,
        "inventory": 25,
        "tag": "Staff pick",
        "image": "https://images.unsplash.com/photo-1553531889-e6cf4d692b1b?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "WELLNESS-DIFFUSER-001",
        "name": "Stone Aroma Diffuser",
        "description": "Quiet ultrasonic diffuser with a matte ceramic shell and warm ambient light.",
        "category": "Wellness",
        "collection": "Quiet Living",
        "material": "Ceramic and BPA-free reservoir",
        "price": 72,
        "rating": 4.7,
        "inventory": 18,
        "tag": "New",
        "image": "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "KITCHEN-GRINDER-001",
        "name": "Burr Coffee Grinder",
        "description": "Compact stainless grinder with precision burrs and a low-noise motor.",
        "category": "Kitchen",
        "collection": "Morning Ritual",
        "material": "Stainless steel and glass",
        "price": 138,
        "rating": 4.8,
        "inventory": 14,
        "tag": "Staff pick",
        "image": "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "KITCHEN-GLASSWARE-001",
        "name": "Smoked Glass Tumbler Set",
        "description": "Set of four weighted tumblers with smoky clarity and thin polished rims.",
        "category": "Kitchen",
        "collection": "Evening Serve",
        "material": "Hand-finished glass",
        "price": 58,
        "rating": 4.6,
        "inventory": 23,
        "tag": "Essential",
        "image": "https://images.unsplash.com/photo-1603199506016-b9a594b593c0?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "DESK-TASK-LIGHT-001",
        "name": "Precision Task Light",
        "description": "Slim adjustable light bar with glare control and memory dimming.",
        "category": "Desk",
        "collection": "Workroom Pro",
        "material": "Anodized aluminum",
        "price": 112,
        "rating": 4.7,
        "inventory": 20,
        "tag": "New",
        "image": "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "AUDIO-TURNTABLE-001",
        "name": "Walnut Bluetooth Turntable",
        "description": "Belt-drive turntable with wireless output and a warm walnut plinth.",
        "category": "Audio",
        "collection": "Studio Reserve",
        "material": "Walnut veneer and aluminum",
        "price": 248,
        "rating": 4.8,
        "inventory": 6,
        "tag": "Limited",
        "image": "https://images.unsplash.com/photo-1616714109948-c74fe5029a4d?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "STYLE-MERINO-SCARF-001",
        "name": "Merino Travel Scarf",
        "description": "Soft merino scarf with a compact drape for flights, commutes, and cool evenings.",
        "category": "Style",
        "collection": "Archive Classics",
        "material": "Fine merino wool",
        "price": 88,
        "rating": 4.7,
        "inventory": 16,
        "tag": "Classic",
        "image": "https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "TRAVEL-CARRYON-001",
        "name": "Aluminum Carry-On Case",
        "description": "Cabin-size case with silent wheels, compression panels, and reinforced corners.",
        "category": "Travel",
        "collection": "City Capsule",
        "material": "Brushed aluminum",
        "price": 360,
        "rating": 4.9,
        "inventory": 8,
        "tag": "Premium",
        "image": "https://images.unsplash.com/photo-1565026057447-bc90a3dceb87?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "BAGS-LAPTOP-SLEEVE-001",
        "name": "Magnetic Laptop Sleeve",
        "description": "Padded sleeve with magnetic closure, soft lining, and a document pocket.",
        "category": "Bags",
        "collection": "City Capsule",
        "material": "Recycled felt and leather trim",
        "price": 64,
        "rating": 4.6,
        "inventory": 30,
        "tag": "Essential",
        "image": "https://images.unsplash.com/photo-1516382799247-87df95d790b7?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "HOME-CERAMIC-VASE-001",
        "name": "Sculpted Ceramic Vase",
        "description": "Tall hand-glazed vase with an organic silhouette and satin finish.",
        "category": "Home",
        "collection": "Quiet Living",
        "material": "Glazed ceramic",
        "price": 94,
        "rating": 4.8,
        "inventory": 12,
        "tag": "Gallery",
        "image": "https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "WELLNESS-YOGA-MAT-001",
        "name": "Cork Recovery Mat",
        "description": "Dense natural cork mat with a grounded feel and easy-roll carry strap.",
        "category": "Wellness",
        "collection": "Reset Studio",
        "material": "Cork and natural rubber",
        "price": 82,
        "rating": 4.7,
        "inventory": 19,
        "tag": "Popular",
        "image": "https://images.unsplash.com/photo-1592432678016-e910b452f9a2?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "DESK-CABLE-TRAY-001",
        "name": "Underdesk Cable Rail",
        "description": "Powder-coated cable rail that keeps adapters, cords, and hubs off the floor.",
        "category": "Desk",
        "collection": "Workroom Pro",
        "material": "Powder-coated steel",
        "price": 48,
        "rating": 4.5,
        "inventory": 34,
        "tag": "Essential",
        "image": "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "KITCHEN-TEAPOT-001",
        "name": "Cast Iron Teapot",
        "description": "Compact cast iron teapot with enamel interior and a balanced pour.",
        "category": "Kitchen",
        "collection": "Morning Ritual",
        "material": "Enameled cast iron",
        "price": 74,
        "rating": 4.6,
        "inventory": 13,
        "tag": "Classic",
        "image": "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "WELLNESS-SLEEP-MASK-001",
        "name": "Weighted Sleep Mask",
        "description": "Soft blackout mask with gentle weighted pressure and a washable silk cover.",
        "category": "Wellness",
        "collection": "Reset Studio",
        "material": "Mulberry silk and glass beads",
        "price": 52,
        "rating": 4.8,
        "inventory": 27,
        "tag": "New",
        "image": "https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "TRAVEL-PACKING-CUBES-001",
        "name": "Compression Packing Cubes",
        "description": "Three lightweight cubes with compression zippers and mesh visibility panels.",
        "category": "Travel",
        "collection": "City Capsule",
        "material": "Recycled nylon mesh",
        "price": 66,
        "rating": 4.7,
        "inventory": 31,
        "tag": "Essential",
        "image": "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "KITCHEN-DINNER-SET-001",
        "name": "Stoneware Dinner Set",
        "description": "Matte glazed dinnerware set with coupe plates and hand-finished bowls.",
        "category": "Kitchen",
        "collection": "Evening Serve",
        "material": "Glazed stoneware",
        "price": 124,
        "rating": 4.8,
        "inventory": 18,
        "tag": "Gallery",
        "image": "/stoneware-dinner-set.svg",
        "is_featured": False,
    },
    {
        "sku": "AUDIO-DAC-AMP-001",
        "name": "Portable DAC Amplifier",
        "description": "Pocket audio amplifier with clean conversion, metal controls, and USB-C input.",
        "category": "Audio",
        "collection": "Studio Reserve",
        "material": "Machined aluminum",
        "price": 116,
        "rating": 4.7,
        "inventory": 15,
        "tag": "Staff pick",
        "image": "https://images.unsplash.com/photo-1545127398-14699f92334b?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "HOME-MARBLE-BOOKENDS-001",
        "name": "Marble Bookends",
        "description": "Pair of weighty marble bookends with softened edges and natural veining.",
        "category": "Home",
        "collection": "Quiet Living",
        "material": "Honed marble",
        "price": 104,
        "rating": 4.7,
        "inventory": 14,
        "tag": "Classic",
        "image": "https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "STYLE-CASHMERE-BEANIE-001",
        "name": "Cashmere Rib Beanie",
        "description": "Warm rib-knit beanie with a soft hand and minimal folded profile.",
        "category": "Style",
        "collection": "Archive Classics",
        "material": "Cashmere blend",
        "price": 72,
        "rating": 4.6,
        "inventory": 24,
        "tag": "New",
        "image": "https://images.unsplash.com/photo-1516826957135-700dedea698c?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "DESK-FELT-PAD-001",
        "name": "Merino Felt Desk Pad",
        "description": "Dense felt desk pad that softens keyboard sound and protects work surfaces.",
        "category": "Desk",
        "collection": "Workroom Pro",
        "material": "Merino wool felt",
        "price": 78,
        "rating": 4.8,
        "inventory": 22,
        "tag": "Essential",
        "image": "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
    {
        "sku": "BAGS-CAMERA-CUBE-001",
        "name": "Camera Cube Insert",
        "description": "Padded modular insert with adjustable dividers for cameras and daily tech.",
        "category": "Bags",
        "collection": "City Capsule",
        "material": "Recycled nylon and foam",
        "price": 88,
        "rating": 4.7,
        "inventory": 20,
        "tag": "Staff pick",
        "image": "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80",
        "is_featured": False,
    },
]

BROKEN_IMAGE_REPLACEMENTS = {
    "https://images.unsplash.com/photo-1545454675-75a9fef82f33?auto=format&fit=crop&w=900&q=80": "https://images.unsplash.com/photo-1616714109948-c74fe5029a4d?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1525974160448-038dacadcc24?auto=format&fit=crop&w=900&q=80": "/stoneware-dinner-set.svg",
}


def build_product_query(
    category: str | None = None,
    search: str | None = None,
    include_inactive: bool = False,
):
    query = select(Item)

    if not include_inactive:
        query = query.where(Item.is_active.is_(True))

    if category and category != "All":
        query = query.where(Item.category == category)

    if search:
        pattern = f"%{search.strip()}%"
        query = query.where(Item.name.ilike(pattern) | Item.description.ilike(pattern))

    return query


def apply_product_sort(query, sort: str = "featured"):
    if sort == "price-low":
        return query.order_by(Item.price.asc(), Item.name.asc())

    if sort == "price-high":
        return query.order_by(Item.price.desc(), Item.name.asc())

    if sort == "rating":
        return query.order_by(Item.rating.desc(), Item.name.asc())

    return query.order_by(Item.is_featured.desc(), Item.name.asc())


async def list_products(
    db: AsyncSession,
    category: str | None = None,
    search: str | None = None,
    include_inactive: bool = False,
) -> list[Item]:
    query = build_product_query(category=category, search=search, include_inactive=include_inactive)
    query = apply_product_sort(query)
    result = await db.execute(query)
    return list(result.scalars().all())


async def list_products_page(
    db: AsyncSession,
    page: int = 1,
    page_size: int = 9,
    category: str | None = None,
    search: str | None = None,
    sort: str = "featured",
) -> dict:
    query = build_product_query(category=category, search=search)
    count_query = select(func.count()).select_from(query.order_by(None).subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar_one()
    total_pages = max(1, ceil(total / page_size)) if total else 1
    current_page = min(page, total_pages)
    offset = (current_page - 1) * page_size

    paged_query = apply_product_sort(query, sort).offset(offset).limit(page_size)
    result = await db.execute(paged_query)
    items = list(result.scalars().all())

    return {
        "items": items,
        "total": total,
        "page": current_page,
        "page_size": page_size,
        "total_pages": total_pages,
        "has_next": current_page < total_pages,
        "has_previous": current_page > 1,
    }


async def list_categories(db: AsyncSession) -> list[str]:
    result = await db.execute(
        select(Item.category)
        .where(Item.is_active.is_(True))
        .group_by(Item.category)
        .order_by(Item.category.asc())
    )
    return ["All", *result.scalars().all()]


async def get_featured_product(db: AsyncSession) -> Item | None:
    result = await db.execute(
        select(Item)
        .where(Item.is_active.is_(True))
        .order_by(Item.is_featured.desc(), Item.rating.desc(), Item.name.asc())
        .limit(1)
    )
    return result.scalar_one_or_none()


async def get_product_by_id(db: AsyncSession, product_id: int) -> Item | None:
    result = await db.execute(select(Item).where(Item.id == product_id))
    return result.scalar_one_or_none()


async def create_product(db: AsyncSession, data: ItemCreate) -> Item:
    product = Item(**data.model_dump())
    db.add(product)
    await db.commit()
    await db.refresh(product)
    return product


async def update_product(db: AsyncSession, product: Item, data: ItemUpdate) -> Item:
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(product, field, value)

    await db.commit()
    await db.refresh(product)
    return product


async def seed_products() -> None:
    async with AsyncSessionLocal() as db:
        seed_skus = [product["sku"] for product in SEED_PRODUCTS]
        result = await db.execute(select(Item).where(Item.sku.in_(seed_skus)))
        existing_items = list(result.scalars().all())
        existing_skus = {item.sku for item in existing_items}
        missing_products = [
            product for product in SEED_PRODUCTS if product["sku"] not in existing_skus
        ]
        has_updates = False

        for item in existing_items:
            replacement_image = BROKEN_IMAGE_REPLACEMENTS.get(item.image)

            if replacement_image and item.image != replacement_image:
                item.image = replacement_image
                has_updates = True

        if not missing_products and not has_updates:
            return

        db.add_all(Item(**product) for product in missing_products)
        await db.commit()
