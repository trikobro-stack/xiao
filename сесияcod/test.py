import os
import subprocess
import sys
from pathlib import Path

APPLICATION = Path(__file__).with_name("test_process_order (1).py")

def run_application(answers: tuple[str, ...]) -> subprocess.CompletedProcess[str]:
    environment = os.environ.copy()
    environment["PYTHONIOENCODING"] = "utf-8"
    return subprocess.run(
        [sys.executable, str(APPLICATION)],
        input="\n".join(answers) + "\n",
        capture_output=True,
        text=True,
        encoding="utf-8",
        env=environment,
        timeout=10,
        check=False,
    )

def test_create_order_applies_discount() -> None:
    result = run_application(
        ("1", "Алия", "1234567890", "Алматы", "1", "1", "1", "2", "5")
    )

    assert result.returncode == 0, result.stderr
    assert "Заказ успешно создан!" in result.stdout
    assert "Итоговая стоимость: 3800.0 тг" in result.stdout

def test_empty_customer_name_is_rejected() -> None:
    result = run_application(("1", "", "5"))

    assert result.returncode == 0, result.stderr
    assert "Ошибка: имя пустое!" in result.stdout
    assert "Заказ успешно создан!" not in result.stdout

def test_status_update_is_reflected_in_statistics() -> None:
    result = run_application(
        (
            "1",
            "Алия",
            "1234567890",
            "Алматы",
            "1",
            "1",
            "1",
            "1",
            "3",
            "1",
            "4",
            "4",
            "5",
        )
    )
    assert result.returncode == 0, result.stderr
    assert "Статус успешно изменён!" in result.stdout
    assert "Количество заказов: 1" in result.stdout
    assert "Доставлено: 1" in result.stdout
    assert "Отменено: 0" in result.stdout
    
