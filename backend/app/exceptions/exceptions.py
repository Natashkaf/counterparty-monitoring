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