class UserAlreadyExists(Exception):
    """Пользователь уже существует"""


class InvalidCredentials(Exception):
    """Неправильные входные данные"""


class UserInactive(Exception):
    """Неактивный пользователь"""


class UserNotFound(Exception):
    """Пользователь не найден"""


class NotEnoughAdmins(Exception):
    """Админов меньше или равно 1"""


class CounterpartyAlreadyExists(Exception):
    """Контрагент с такими реквизитами уже существует"""


class CounterpartyNotFound(Exception):
    """Контрагент не найден"""


class CounterpartyHasContracts(Exception):
    """Нельзя удалить контрагента, у которого есть договоры"""


class CounterpartyHasRelatedRecords(Exception):
    """Нельзя удалить контрагента, на которого ссылаются записи истории"""


class ContractAlreadyExists(Exception):
    """Договор с таким номером у контрагента уже существует"""


class ContractNotFound(Exception):
    """Договор не найден"""


class ContractHasEvents(Exception):
    """Нельзя удалить договор, на который ссылаются события"""


class ContractForbidden(Exception):
    """Нет доступа к договору"""


class EventNotFound(Exception):
    """Событие не найдено"""


class EventForbidden(Exception):
    """Нет доступа к событию"""


class NotificationNotFound(Exception):
    """Уведомление не найдено"""

class TaskIsNotFound(Exception):
    """Задача не найдена"""

class TaskIsAlreadyDone(Exception):
    """Задача уже сделана"""

class CheckRecordNotFound(Exception):
    """Запись проверки не найдена или недоступна пользователю."""

class SyncJobNotFound(Exception):
    """Запуск синхронизации не найден."""
