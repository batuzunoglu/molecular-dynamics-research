"""Fundamental physical constants and unit conventions for Molecular Dynamics.

Internal MD Unit System
-----------------------
- Length:   Ångström (Å) = 1e-10 m
- Time:     femtosecond (fs) = 1e-15 s
- Mass:     unified atomic mass unit (u / Da) = 1.66053906892e-27 kg (CODATA 2022)
- Velocity: Å/fs = 1e5 m/s

References
----------
- NIST CODATA 2022 Fundamental Physical Constants.
- IUPAC / CIAAW Standard Atomic Weights.
"""

from types import MappingProxyType

# Unit labels
UNIT_LENGTH = "Å"
UNIT_TIME = "fs"
UNIT_MASS = "u"
UNIT_VELOCITY = "Å/fs"

# CODATA 2022 exact/recommended conversion factors to SI
ANGSTROM_TO_METER: float = 1.0e-10
FEMTOSECOND_TO_SECOND: float = 1.0e-15
ATOMIC_MASS_UNIT_KG: float = 1.66053906892e-27
VELOCITY_ANGSTROM_FS_TO_M_S: float = 1.0e5

# Standard atomic weights in unified atomic mass units (u)
ATOMIC_MASSES_U: MappingProxyType[str, float] = MappingProxyType(
    {
        "H": 1.008,
        "He": 4.002602,
        "C": 12.011,
        "N": 14.007,
        "O": 15.999,
        "Ne": 20.1797,
        "Na": 22.98976928,
        "Cl": 35.45,
        "Ar": 39.948,
    }
)
