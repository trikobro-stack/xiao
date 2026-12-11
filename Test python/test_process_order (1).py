
orders = []
total_money = 0

def delivery_system():
    global total_money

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
            print("\n--- СОЗДАНИЕ ЗАКАЗА ---")

            name = input("Имя клиента: ")
            phone = input("Номер телефона: ")
            address = input("Адрес доставки: ")

            if name == "":
                print("Ошибка: имя пустое!")
                continue

            if phone == "":
                print("Ошибка: телефон пустой!")
                continue

            if len(phone) < 10:
                print("Ошибка: неправильный телефон!")
                continue

            if address == "":
                print("Ошибка: адрес пустой!")
                continue

            print("\nВыберите категорию:")
            print("1. Еда")
            print("2. Одежда")
            print("3. Электроника")
            print("4. Мебель")
            print("5. Документы")

            category = input("Категория: ")

            if category == "1":
                category_name = "Еда"
                price = 3000
            elif category == "2":
                category_name = "Одежда"
                price = 5000
            elif category == "3":
                category_name = "Электроника"
                price = 15000
            elif category == "4":
                category_name = "Мебель"
                price = 30000
            elif category == "5":
                category_name = "Документы"
                price = 1000
            else:
                print("Неправильная категория!")
                continue

            print("\nВыберите доставку:")
            print("1. Обычная")
            print("2. Быстрая")
            print("3. Экспресс")

            delivery = input("Тип доставки: ")

            if delivery == "1":
                delivery_name = "Обычная"
                delivery_price = 1000
            elif delivery == "2":
                delivery_name = "Быстрая"
                delivery_price = 2000
            elif delivery == "3":
                delivery_name = "Экспресс"
                delivery_price = 4000
            else:
                print("Неправильный тип доставки!")
                continue

            print("\nВыберите оплату:")
            print("1. Kaspi")
            print("2. Карта")
            print("3. Наличные")

            payment = input("Оплата: ")

            if payment == "1":
                payment_name = "Kaspi"
            elif payment == "2":
                payment_name = "Карта"
            elif payment == "3":
                payment_name = "Наличные"
            else:
                print("Неправильный способ оплаты!")
                continue

            print("\nВыберите скидку:")
            print("1. Нет скидки")
            print("2. Скидка 5%")
            print("3. Скидка 10%")
            print("4. Скидка 20%")

            discount = input("Скидка: ")

            if discount == "1":
                discount_value = 0
            elif discount == "2":
                discount_value = 0.05
            elif discount == "3":
                discount_value = 0.10
            elif discount == "4":
                discount_value = 0.20
            else:
                print("Неправильная скидка!")
                continue

            subtotal = price + delivery_price
            discount_money = subtotal * discount_value
            final_price = subtotal - discount_money

            print("\nПроверка заказа:")

            if name == "":
                print("Ошибка имени!")
                continue

            if phone == "":
                print("Ошибка телефона!")
                continue

            if address == "":
                print("Ошибка адреса!")
                continue

            if final_price <= 0:
                print("Ошибка стоимости!")
                continue

            order = {
                "name": name,
                "phone": phone,
                "address": address,
                "category": category_name,
                "price": price,
                "delivery": delivery_name,
                "delivery_price": delivery_price,
                "payment": payment_name,
                "discount": discount_value,
                "total": final_price,
                "status": "Новый"
            }

            orders.append(order)
            total_money += final_price

            print("\nЗаказ успешно создан!")
            print("Клиент:", name)
            print("Категория:", category_name)
            print("Доставка:", delivery_name)
            print("Оплата:", payment_name)
            print("Скидка:", discount_value * 100, "%")
            print("Итоговая стоимость:", final_price, "тг")

        elif choice == "2":
            print("\n--- ВСЕ ЗАКАЗЫ ---")

            if len(orders) == 0:
                print("Заказов пока нет!")
            else:
                for i in range(len(orders)):
                    print("\nЗаказ №", i + 1)
                    print("Клиент:", orders[i]["name"])
                    print("Телефон:", orders[i]["phone"])
                    print("Адрес:", orders[i]["address"])
                    print("Категория:", orders[i]["category"])
                    print("Доставка:", orders[i]["delivery"])
                    print("Оплата:", orders[i]["payment"])
                    print("Стоимость:", orders[i]["total"])
                    print("Статус:", orders[i]["status"])

        elif choice == "3":
            print("\n--- ИЗМЕНЕНИЕ СТАТУСА ---")

            if len(orders) == 0:
                print("Нет заказов!")
                continue

            for i in range(len(orders)):
                print(i + 1, orders[i]["name"], orders[i]["status"])

            order_number = input("Номер заказа: ")

            if not order_number.isdigit():
                print("Введите число!")
                continue

            order_number = int(order_number)

            if order_number < 1:
                print("Неправильный номер!")
                continue

            if order_number > len(orders):
                print("Такого заказа нет!")
                continue

            print("1. Новый")
            print("2. Готовится")
            print("3. В пути")
            print("4. Доставлен")
            print("5. Отменён")

            status = input("Новый статус: ")

            if status == "1":
                orders[order_number - 1]["status"] = "Новый"
            elif status == "2":
                orders[order_number - 1]["status"] = "Готовится"
            elif status == "3":
                orders[order_number - 1]["status"] = "В пути"
            elif status == "4":
                orders[order_number - 1]["status"] = "Доставлен"
            elif status == "5":
                orders[order_number - 1]["status"] = "Отменён"
            else:
                print("Неправильный статус!")
                continue

            print("Статус успешно изменён!")

        elif choice == "4":
            print("\n--- СТАТИСТИКА ---")
            print("Количество заказов:", len(orders))
            print("Общая сумма заказов:", total_money, "тг")

            delivered = 0
            cancelled = 0

            for order in orders:
                if order["status"] == "Доставлен":
                    delivered += 1
                elif order["status"] == "Отменён":
                    cancelled += 1

            print("Доставлено:", delivered)
            print("Отменено:", cancelled)

        elif choice == "5":
            print("Выход из программы...")
            break

        else:
            print("Неправильный выбор!")

delivery_system()
