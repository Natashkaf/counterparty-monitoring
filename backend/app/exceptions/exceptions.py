class UserAlreadyExists(Exception):
    """Пользователь уже существует"""

class InvalidCredentials(Exception):
    """Неправильные входные данные"""

class UserInactive(Exception):
    """Неактивный пользователь"""