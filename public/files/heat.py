"""Steady diffusion on the unit square. Run with Python 3, no dependencies.
Example: python heat.py --grid 16 --steps 200 > field.csv
Add --local for a source restricted to the upper-left quadrant.
The CSV contains interior points with x changing fastest, starting at (h,h).
"""
import argparse
import csv
import math
import sys


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--grid", type=int, choices=(8, 16, 32), default=16)
    parser.add_argument("--steps", type=int, default=200)
    parser.add_argument("--local", action="store_true")
    args = parser.parse_args()
    if not 0 <= args.steps <= 4000:
        parser.error("steps must be between 0 and 4000")
    n = args.grid
    h = 1 / (n + 1)
    field = [[0.0] * (n + 2) for _ in range(n + 2)]
    rhs = [[0.0] * (n + 2) for _ in range(n + 2)]
    inside = range(1, n + 1)
    for j in inside:
        for i in inside:
            if not args.local or (i <= n // 2 and j > n // 2):
                rhs[j][i] = h * h

    def neighbors(a, j, i):
        return a[j][i-1] + a[j][i+1] + a[j-1][i] + a[j+1][i]

    for _ in range(args.steps):
        updated = [[0.0] * (n + 2) for _ in range(n + 2)]
        for j in inside:
            for i in inside:
                updated[j][i] = (neighbors(field, j, i) + rhs[j][i]) / 4
        field = updated

    writer = csv.writer(sys.stdout, lineterminator="\n")
    writer.writerow(["id", "x", "y", "b", "u", "residual"])
    error, scale = 0.0, 0.0
    for j in inside:
        for i in inside:
            b, u = rhs[j][i], field[j][i]
            r = b - (4 * u - neighbors(field, j, i))
            writer.writerow([(j-1)*n+i, i*h, j*h, b, u, r])
            error += r*r
            scale += b*b
    print("Relative residual:", math.sqrt(error / scale), file=sys.stderr)


if __name__ == "__main__":
    main()
