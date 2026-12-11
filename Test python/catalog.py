from dataclasses import dataclass


@dataclass(frozen=True)
class Category:
    name: str
    price: int


CATEGORIES = {
    "1": Category("Еда", 3000),
    "2": Category("Одежда", 5000),
    "3": Category("Электроника", 15000),
    "4": Category("Мебель", 30000),
    "5": Category("Документы", 1000),
}

PAYMENT_METHODS = {
    "1": "Kaspi",
    "2": "Карта",
    "3": "Наличные",
}
