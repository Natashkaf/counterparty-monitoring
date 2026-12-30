import enum


class Role(str, enum.Enum):
    EMPLOYEE = "employee"
    ADMIN = "admin"


class EntityType(str, enum.Enum):
    LEGAL_ENTITY = "legal_entity"
    INDIVIDUAL_ENTREPRENEUR = "individual_entrepreneur"


class CounterpartyStatus(str, enum.Enum):
    ACTIVE = "Active"
    IN_LIQUIDATION = "In Liquidation"
    LIQUIDATED = "Liquidated"
    BANKRUPTCY = "Bankrupt"
    CEASED = "Ceased Operations"


class SyncStatus(str, enum.Enum):
    OK = "ok"
    CHANGED = "changed"
    LIQUIDATED = "liquidated"
    ERROR = "error"


class Severity(str, enum.Enum):
    CRITICAL = "critical"
    HIGH = "high"
    LOW = "low"


class NotificationChannel(str, enum.Enum):
    IN_APP = "in_app"
    EMAIL = "email"


class SyncJobStatus(str, enum.Enum):
    RUNNING = "running"
    DONE = "done"
    ERROR = "error"


def enum_values(enum_class):
    return [item.value for item in enum_class]
