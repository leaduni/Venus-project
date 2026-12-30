"""Script de carga horaria: el Excel de la FIIS trae los encabezados en la fila 8."""
import importlib.util
import sys
import types
from pathlib import Path
from unittest.mock import MagicMock

import pandas as pd

SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "seed_carga_horaria.py"
COLUMNAS = [
    "CÓDIGO", "NOMBRE DEL CURSO", "SECCIÓN", "EVAL", "DOCENTE", "TIPO CLASE",
    "AULA", "DÍA", "HORA INICIO", "HORA FINAL", "DNI", "VACANTES",
]


def test_carga_el_formato_oficial(tmp_path, monkeypatch):
    # Nunca tocar el Supabase real ni el .env local.
    cliente = MagicMock()
    monkeypatch.setitem(sys.modules, "supabase", types.SimpleNamespace(create_client=lambda *_: cliente, Client=object))
    monkeypatch.setitem(sys.modules, "dotenv", types.SimpleNamespace(load_dotenv=lambda: None))
    monkeypatch.setenv("SUPABASE_URL", "http://test")
    monkeypatch.setenv("SUPABASE_SERVICE_ROLE_KEY", "test")

    filas = [["CARGA HORARIA"]] * 7 + [
        COLUMNAS,
        [" BMA01 ", "Cálculo", "A", None, "Docente Uno", "T", "S1", " lunes", 8, 10, None, 40],
        ["BFI01", "Física", "B", None, None, "PRÁCTICA", None, "MARTES", "14:00", "16:00", None, 30],
        ["BQU01", "Química", "C", None, "Docente Dos", "LAB", "L1", "JUEVES", None, "12", None, 20],
    ]
    excel = tmp_path / "carga.xlsx"
    pd.DataFrame(filas).to_excel(excel, header=False, index=False)

    spec = importlib.util.spec_from_file_location("seed_carga_horaria", SCRIPT)
    modulo = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(modulo)
    modulo.seed_carga_horaria(str(excel))

    registros = cliente.table.return_value.insert.call_args.args[0]
    assert [r["codigo"] for r in registros] == ["BMA01", "BFI01"]  # sin hora de inicio no entra
    assert [r["tipo_clase"] for r in registros] == ["T", "P"]
    assert [(r["hora_inicio"], r["hora_fin"]) for r in registros] == [("08:00:00", "10:00:00"), ("14:00", "16:00")]
    assert registros[0]["dia"] == "LUNES"
    assert registros[1]["docente"] == registros[1]["aula"] == "POR ASIGNAR"
    assert all(v == v for r in registros for v in r.values())  # ningún NaN hacia la base
    assert registros[0]["ciclo"] == "2026-II"
