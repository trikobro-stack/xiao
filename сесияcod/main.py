from collections.abc import Mapping

from models.catalog import CATEGORIES, PAYMENT_METHODS
from models.order import STATUS_OPTIONS
from repositories.order_repository import InMemoryOrderRepository
from services.order_service import OrderService
from services.statistics_service import StatisticsService
from strategies.delivery import DELIVERY_STRATEGIES
from strategies.discount import DISCOUNT_STRATEGIES


def _show_options(options: Mapping[str, object]) -> None:
    for code, option in options.items():
        name = getattr(option, "value", None)
        if name is None:
            name = getattr(option, "name", option)
        print(f"{code}. {name}")


def _create_order(order_service: OrderService) -> None:
    print("\n--- СОЗДАНИЕ ЗАКАЗА ---")
    name = input("Имя клиента: ")
    phone = input("Номер телефона: ")
    address = input("Адрес доставки: ")

    print("\nВыберите категорию:")
    _show_options(CATEGORIES)
    category_code = input("Категория: ")

    print("\nВыберите доставку:")
    _show_options(DELIVERY_STRATEGIES)
    delivery_code = input("Тип доставки: ")

    print("\nВыберите оплату:")
    _show_options(PAYMENT_METHODS)
    payment_code = input("Оплата: ")

    print("\nВыберите скидку:")
    _show_options(DISCOUNT_STRATEGIES)
    discount_code = input("Скидка: ")

    try:
        order = order_service.create_order(
            name,
            phone,
            address,
            category_code,
            delivery_code,
            payment_code,
            discount_code,
        )
    except ValueError as error:
        print(f"Ошибка: {error}")
        return

    print("\nЗаказ успешно создан!")
    print("Клиент:", order.customer.name)
    print("Категория:", order.category)
    print("Доставка:", order.delivery)
    print("Оплата:", order.payment)
    print("Скидка:", order.discount_rate * 100, "%")
    print("Итоговая стоимость:", order.total, "тг")
    input("\nНажмите Enter, чтобы вернуться в меню...")


def _show_orders(order_service: OrderService) -> None:
    print("\n--- ВСЕ ЗАКАЗЫ ---")
    orders = order_service.list_orders()
    if not orders:
        print("Заказов пока нет!")
        return

    for order in orders:
        print(f"\nЗаказ № {order.order_id}")
        print("Клиент:", order.customer.name)
        print("Телефон:", order.customer.phone)
        print("Адрес:", order.customer.address)
        print("Категория:", order.category)
        print("Доставка:", order.delivery)
        print("Оплата:", order.payment)
        print("Стоимость:", order.total)
        print("Статус:", order.status.value)


def _change_order_status(order_service: OrderService) -> None:
    print("\n--- ИЗМЕНЕНИЕ СТАТУСА ---")
    orders = order_service.list_orders()
    if not orders:
        print("Нет заказов!")
        return

    for order in orders:
        print(order.order_id, order.customer.name, order.status.value)

    order_number = input("Номер заказа: ")
    if not order_number.isdigit():
        print("Введите число!")
        return

    print("Выберите новый статус:")
    _show_options(STATUS_OPTIONS)
    status_code = input("Новый статус: ")
    try:
        order_service.change_status(int(order_number), status_code)
    except ValueError as error:
        print(f"Ошибка: {error}")
        return

    print("Статус успешно изменён!")


def _show_statistics(order_service: OrderService) -> None:
    statistics = StatisticsService().summarize(order_service.list_orders())
    print("\n--- СТАТИСТИКА ---")
    print("Количество заказов:", statistics.order_count)
    print("Общая сумма заказов:", statistics.total_money, "тг")
    print("Доставлено:", statistics.delivered_count)
    print("Отменено:", statistics.cancelled_count)


def run() -> None:
    order_service = OrderService(InMemoryOrderRepository())

    print("================================")
    print("       DELIVERY SERVICE")
    print("================================")

    while True:
        print("\n1. Создать заказ")
        print("2. Посмотреть заказы")
        print("3. Изменить статус")
        print("4. Статистика")
        print("5. Выход")

        choice = input("Выберите действие: ")
        if choice == "1":
            _create_order(order_service)
        elif choice == "2":
            _show_orders(order_service)
        elif choice == "3":
            _change_order_status(order_service)
        elif choice == "4":
            _show_statistics(order_service)
        elif choice == "5":
            print("Выход из программы...")
            break
        else:
            print("Неправильный выбор!")


if __name__ == "__main__":
    run()
