"""Unit tests for Exercise 01: Atomic Positions, Velocities, and Masses."""

from pathlib import Path
import sys
import unittest
import numpy as np

# Ensure exercises/lesson_01 is importable regardless of working directory
sys.path.insert(0, str(Path(__file__).resolve().parent))

from atomic_state import (
    AtomicSystem,
    center_of_mass,
    center_of_mass_velocity,
    free_flight_step,
    momenta,
    remove_com_drift,
    total_mass,
    total_momentum,
)


class TestAtomicState(unittest.TestCase):
    def setUp(self) -> None:
        # Asymmetric He + Ar dimer
        self.symbols_2 = ("He", "Ar")
        self.masses_2 = np.array([4.0, 40.0], dtype=np.float64)
        self.pos_2 = np.array([[0.0, 0.0, 0.0], [11.0, 0.0, 0.0]], dtype=np.float64)
        self.vel_2 = np.array([[0.20, 0.00, 0.00], [0.00, 0.02, 0.00]], dtype=np.float64)

        # 3D H2O-like configuration
        self.masses_3 = np.array([16.0, 1.0, 1.0], dtype=np.float64)
        self.pos_3 = np.array(
            [
                [0.0, 0.0, 0.0],
                [0.757, 0.586, 0.0],
                [-0.757, 0.586, 0.0],
            ],
            dtype=np.float64,
        )
        self.vel_3 = np.array(
            [
                [0.01, -0.02, 0.03],
                [-0.04, 0.05, -0.01],
                [0.02, 0.01, -0.02],
            ],
            dtype=np.float64,
        )

    def test_atomic_system_validation(self) -> None:
        sys_ok = AtomicSystem(
            symbols=self.symbols_2,
            masses=[4.0, 40.0],
            positions=self.pos_2.tolist(),
            velocities=self.vel_2.tolist(),
        )
        self.assertEqual(sys_ok.masses.dtype, np.float64)
        self.assertEqual(sys_ok.positions.shape, (2, 3))

        # Empty system
        with self.assertRaises(ValueError):
            AtomicSystem((), np.zeros((0,)), np.zeros((0, 3)), np.zeros((0, 3)))

        # Symbol length mismatch
        with self.assertRaises(ValueError):
            AtomicSystem(("He",), self.masses_2, self.pos_2, self.vel_2)

        # Wrong position shape
        with self.assertRaises(ValueError):
            AtomicSystem(self.symbols_2, self.masses_2, np.zeros((2, 2)), self.vel_2)

        # Non-positive mass
        with self.assertRaises(ValueError):
            AtomicSystem(self.symbols_2, np.array([0.0, 40.0]), self.pos_2, self.vel_2)

        with self.assertRaises(ValueError):
            AtomicSystem(self.symbols_2, np.array([-4.0, 40.0]), self.pos_2, self.vel_2)

        # Non-finite coordinates
        bad_pos = self.pos_2.copy()
        bad_pos[0, 0] = np.nan
        with self.assertRaises(ValueError):
            AtomicSystem(self.symbols_2, self.masses_2, bad_pos, self.vel_2)

    def test_total_mass(self) -> None:
        self.assertAlmostEqual(total_mass(np.array([12.0])), 12.0)
        self.assertAlmostEqual(total_mass(self.masses_2), 44.0)
        self.assertAlmostEqual(total_mass(self.masses_3), 18.0)

    def test_center_of_mass(self) -> None:
        com_2 = center_of_mass(self.pos_2, self.masses_2)
        np.testing.assert_allclose(com_2, np.array([10.0, 0.0, 0.0]), atol=1e-12)

        com_3 = center_of_mass(self.pos_3, self.masses_3)
        expected_y = (1.0 * 0.586 + 1.0 * 0.586) / 18.0
        np.testing.assert_allclose(com_3, np.array([0.0, expected_y, 0.0]), atol=1e-12)

    def test_momenta_and_total_momentum(self) -> None:
        p = momenta(self.vel_2, self.masses_2)
        self.assertEqual(p.shape, (2, 3))
        np.testing.assert_allclose(
            p,
            np.array([[0.8, 0.0, 0.0], [0.0, 0.8, 0.0]]),
            atol=1e-12,
        )
        p_tot = total_momentum(self.vel_2, self.masses_2)
        np.testing.assert_allclose(p_tot, np.array([0.8, 0.8, 0.0]), atol=1e-12)

    def test_center_of_mass_velocity(self) -> None:
        v_com = center_of_mass_velocity(self.vel_2, self.masses_2)
        np.testing.assert_allclose(
            v_com, np.array([0.8 / 44.0, 0.8 / 44.0, 0.0]), atol=1e-12
        )

        # Exact cancellation
        vel_zero = np.array([[0.20, 0.0, 0.0], [-0.02, 0.0, 0.0]])
        np.testing.assert_allclose(
            center_of_mass_velocity(vel_zero, self.masses_2),
            np.zeros(3),
            atol=1e-12,
        )

    def test_remove_com_drift_preserves_relative_velocities(self) -> None:
        vel_orig = self.vel_3.copy()
        vel_rel_before = vel_orig[1] - vel_orig[0]

        vel_clean = remove_com_drift(vel_orig, self.masses_3)
        # Input must not be mutated
        np.testing.assert_allclose(vel_orig, self.vel_3, atol=1e-15)

        # Resulting COM velocity must be zero
        v_com_after = center_of_mass_velocity(vel_clean, self.masses_3)
        np.testing.assert_allclose(v_com_after, np.zeros(3), atol=1e-12)

        # Pairwise relative velocities must be invariant
        vel_rel_after = vel_clean[1] - vel_clean[0]
        np.testing.assert_allclose(vel_rel_after, vel_rel_before, atol=1e-12)

    def test_free_flight_step_and_com_theorem(self) -> None:
        dt = 25.0
        pos_orig = self.pos_3.copy()
        pos_next = free_flight_step(pos_orig, self.vel_3, dt)

        # Input must not be mutated
        np.testing.assert_allclose(pos_orig, self.pos_3, atol=1e-15)

        com_0 = center_of_mass(self.pos_3, self.masses_3)
        v_com = center_of_mass_velocity(self.vel_3, self.masses_3)
        com_1 = center_of_mass(pos_next, self.masses_3)

        np.testing.assert_allclose(com_1, com_0 + v_com * dt, atol=1e-12)


if __name__ == "__main__":
    unittest.main()
