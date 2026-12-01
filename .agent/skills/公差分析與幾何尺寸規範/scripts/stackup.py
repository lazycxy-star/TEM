#!/usr/bin/env python3
"""1-D tolerance stack-up: worst-case, RSS, and Monte Carlo (Python stdlib only).

Input CSV columns: name,nominal,plus,minus,direction[,dist][,cpk]
  direction: +1 or -1 (sense of the dimension around the loop)
  plus/minus: positive numbers (e.g. 0.05,0.05 for +/-0.05)
  dist: normal (default) | uniform | triangular
  cpk:  process capability for normal dists (default 1.0 -> tol = 3 sigma)

Usage:
  python3 stackup.py chain.csv --lsl 0.1 --usl 0.6 --out stack
Outputs <out>.json (and optional PNG plots if matplotlib is installed).
"""
import argparse
import csv
import json
import math
import random


def load(path):
    rows = []
    with open(path, encoding="utf-8") as f:
        for r in csv.DictReader(f):
            rows.append(dict(
                name=r["name"],
                nominal=float(r["nominal"]),
                plus=abs(float(r["plus"])),
                minus=abs(float(r["minus"])),
                direction=float(r["direction"]),
                dist=(r.get("dist") or "normal").strip(),
                cpk=float(r.get("cpk") or 1.0),
            ))
    return rows


def percentile(sorted_vals, pct):
    if not sorted_vals:
        return 0.0
    k = (len(sorted_vals) - 1) * (pct / 100.0)
    f = math.floor(k)
    c = math.ceil(k)
    if f == c:
        return sorted_vals[int(k)]
    return sorted_vals[f] * (c - k) + sorted_vals[c] * (k - f)


def analyse(rows, lsl, usl, n=50_000, seed=0):
    rng = random.Random(seed)
    nominal_gap = sum(r["direction"] * r["nominal"] for r in rows)
    mean_gap = sum(r["direction"] * (r["nominal"] + (r["plus"] - r["minus"]) / 2.0) for r in rows)
    part_half = [(r["plus"] + r["minus"]) / 2.0 for r in rows]
    half = [abs(r["direction"]) * h for r, h in zip(rows, part_half)]
    wc = sum(half)
    rss = math.sqrt(sum(h ** 2 for h in half))

    specs = []
    for r, h in zip(rows, part_half):
        mu = r["nominal"] + (r["plus"] - r["minus"]) / 2.0
        specs.append((r["direction"], r["dist"], mu, h, r["cpk"]))

    samples = [0.0] * n
    for i in range(n):
        total = 0.0
        for direction, dist, mu, h, cpk in specs:
            if dist == "uniform":
                x = rng.uniform(mu - h, mu + h)
            elif dist == "triangular":
                x = rng.triangular(mu - h, mu + h, mu)
            else:
                sigma = h / (3.0 * cpk) if cpk > 0 else 0.0
                x = rng.gauss(mu, sigma)
            total += direction * x
        samples[i] = total

    mc_mean = sum(samples) / n
    mc_var = sum((x - mc_mean) ** 2 for x in samples) / n
    mc_std = math.sqrt(mc_var)
    sorted_s = sorted(samples)

    rss_sq = rss ** 2 if rss > 0 else 1.0
    res = {
        "nominal_gap": nominal_gap,
        "mean_gap": mean_gap,
        "worst_case": {"min": mean_gap - wc, "max": mean_gap + wc, "half_range": wc},
        "rss": {"min": mean_gap - rss, "max": mean_gap + rss, "half_range": rss},
        "monte_carlo": {
            "n": n,
            "mean": mc_mean,
            "std": mc_std,
            "p0.135": percentile(sorted_s, 0.135),
            "p99.865": percentile(sorted_s, 99.865),
        },
        "contributors": sorted(
            [
                {"name": r["name"], "half_tol": h, "pct_rss": 100.0 * (h ** 2) / rss_sq}
                for r, h in zip(rows, half)
            ],
            key=lambda d: -d["pct_rss"],
        ),
    }
    if lsl is not None or usl is not None:
        lo = -math.inf if lsl is None else lsl
        hi = math.inf if usl is None else usl
        fail_count = sum(1 for x in samples if x < lo or x > hi)
        fail = fail_count / n
        res["spec"] = {
            "lsl": lsl,
            "usl": usl,
            "worst_case_ok": (lsl is None or mean_gap - wc >= lsl) and (usl is None or mean_gap + wc <= usl),
            "rss_ok": (lsl is None or mean_gap - rss >= lsl) and (usl is None or mean_gap + rss <= usl),
            "mc_reject_rate": fail,
            "mc_reject_ppm": fail * 1e6,
        }
    return res, samples


def maybe_plot(res, samples, out, lsl, usl):
    try:
        import matplotlib
        matplotlib.use("Agg")
        import matplotlib.pyplot as plt
    except ImportError:
        return False

    c = res["contributors"]
    fig, ax = plt.subplots(figsize=(7, 0.4 * len(c) + 1.5))
    ax.barh([d["name"] for d in c][::-1], [d["pct_rss"] for d in c][::-1], color="#3b6ea5")
    ax.set_xlabel("% contribution to RSS variance")
    ax.set_title("Tolerance contributors")
    fig.tight_layout()
    fig.savefig(f"{out}_contrib.png", dpi=150)

    fig, ax = plt.subplots(figsize=(7, 4))
    ax.hist(samples, bins=120, color="#3b6ea5", alpha=0.8)
    for v, lab in ((lsl, "LSL"), (usl, "USL")):
        if v is not None:
            ax.axvline(v, color="#c0392b", ls="--")
            ax.text(v, ax.get_ylim()[1] * 0.95, lab, color="#c0392b", ha="center")
    ax.set_xlabel("Gap")
    ax.set_title("Monte Carlo gap distribution")
    fig.tight_layout()
    fig.savefig(f"{out}_hist.png", dpi=150)
    return True


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("csv")
    p.add_argument("--lsl", type=float)
    p.add_argument("--usl", type=float)
    p.add_argument("--n", type=int, default=50_000)
    p.add_argument("--out", default=None, help="Optional output prefix for JSON (and PNG if matplotlib is installed)")
    p.add_argument("--no-plot", action="store_true")
    a = p.parse_args()
    rows = load(a.csv)
    res, s = analyse(rows, a.lsl, a.usl, a.n)
    if a.out:
        if not a.no_plot:
            maybe_plot(res, s, a.out, a.lsl, a.usl)
        with open(f"{a.out}.json", "w", encoding="utf-8") as f:
            json.dump(res, f, indent=2)
    print(json.dumps(res, indent=2))


if __name__ == "__main__":
    main()
