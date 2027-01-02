from llm.validate import inn_is_valid, kpp_is_valid, ogrn_is_valid


def test_known_public_requisites_pass_checksums() -> None:
    assert inn_is_valid("7707083893")
    assert ogrn_is_valid("1027700132195")
    assert kpp_is_valid("773601001")
    assert inn_is_valid("7736050003")
    assert ogrn_is_valid("1027700070518")


def test_broken_inn_is_rejected() -> None:
    assert not inn_is_valid("0000000000")
    assert not inn_is_valid("123")
