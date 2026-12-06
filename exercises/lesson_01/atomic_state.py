"""Exercise 01: Representing and Transforming an N-Atom Classical State.

Implement each stub below using NumPy. Do not mutate input arrays in place.
Run the unit tests with:
    python3 -m unittest -v exercises/lesson_01/test_atomic_state.py
"""

from dataclasses import dataclass
import numpy as np


@dataclass
class AtomicSystem:
    """Classical N-atom microstate in internal MD units (Å, fs, u).

    Attributes
    ----------
    symbols : tuple[str, ...]
        Element symbols of length N.
    masses : np.ndarray
        Atomic masses in u, shape (N,), dtype float64, strictly positive.
    positions : np.ndarray
        Atomic coordinates in Å, shape (N, 3), dtype float64.
    velocities : np.ndarray
        Atomic velocities in Å/fs, shape (N, 3), dtype float64.
    """

    symbols: tuple[str, ...]
    masses: np.ndarray
    positions: np.ndarray
    velocities: np.ndarray

    def __post_init__(self) -> None:
        raise NotImplementedError(
            "Validate and normalize symbols, masses (N,), positions (N, 3), and velocities (N, 3)."
        )


def total_mass(masses: np.ndarray) -> float:
    """Return the total system mass M = sum_i m_i in u."""
    raise NotImplementedError("Implement total_mass(masses).")


def center_of_mass(positions: np.ndarray, masses: np.ndarray) -> np.ndarray:
    """Return the 3D center-of-mass position R_COM in Å, shape (3,)."""
    raise NotImplementedError("Implement center_of_mass(positions, masses).")


def momenta(velocities: np.ndarray, masses: np.ndarray) -> np.ndarray:
    """Return per-atom linear momenta p_i = m_i * v_i in u·Å/fs, shape (N, 3)."""
    raise NotImplementedError("Implement momenta(velocities, masses).")


def total_momentum(velocities: np.ndarray, masses: np.ndarray) -> np.ndarray:
    """Return the total linear momentum P_tot = sum_i m_i * v_i in u·Å/fs, shape (3,)."""
    raise NotImplementedError("Implement total_momentum(velocities, masses).")


def center_of_mass_velocity(velocities: np.ndarray, masses: np.ndarray) -> np.ndarray:
    """Return the center-of-mass velocity V_COM = P_tot / M in Å/fs, shape (3,)."""
    raise NotImplementedError("Implement center_of_mass_velocity(velocities, masses).")


def remove_com_drift(velocities: np.ndarray, masses: np.ndarray) -> np.ndarray:
    """Return a new (N, 3) velocity array in the zero-momentum frame (v'_i = v_i - V_COM)."""
    raise NotImplementedError("Implement remove_com_drift(velocities, masses).")


def free_flight_step(
    positions: np.ndarray,
    velocities: np.ndarray,
    dt_fs: float,
) -> np.ndarray:
    """Return new (N, 3) positions after force-free propagation r(t + dt) = r(t) + v * dt."""
    raise NotImplementedError("Implement free_flight_step(positions, velocities, dt_fs).")
