#!/usr/bin/env python3
"""Thermal & Fluid Engineering Calculator (L2 Whitelisted - Python 3.11 Stdlib Only).

Subcommands:
  duct-dp  : Internal pipe / duct pressure drop (Darcy-Weisbach, Haaland + Colebrook-White) & pump/fan power
  hx-lmtd  : Heat exchanger LMTD sizing & fouling-margin area calculation
  hx-ntu   : Heat exchanger epsilon-NTU rating & outlet temperatures
  fin      : Straight rectangular fin efficiency, Biot check, effectiveness & array heat transfer

All inputs/outputs use SI units (m, m3/s, kg/s, Pa, W, W/m2-K, W/m-K, C/K).
Zero external packages, zero network calls, zero subprocesses.
"""
import argparse
import json
import math
import sys

G = 9.80665  # m/s^2

# Standard 1 atm fluid properties (preliminary engineering reference)
FLUID_PRESETS = {
    "water20": {"label": "Water 20C (1 atm)", "rho": 998.0, "cp": 4182.0, "mu": 1.002e-3, "k": 0.598},
    "water60": {"label": "Water 60C (1 atm)", "rho": 983.0, "cp": 4185.0, "mu": 4.67e-4, "k": 0.654},
    "air25":   {"label": "Dry Air 25C (1 atm)", "rho": 1.184, "cp": 1007.0, "mu": 1.849e-5, "k": 0.0255},
    "air60":   {"label": "Dry Air 60C (1 atm)", "rho": 1.060, "cp": 1008.0, "mu": 2.008e-5, "k": 0.0281},
    "air100":  {"label": "Dry Air 100C (1 atm)", "rho": 0.946, "cp": 1011.0, "mu": 2.181e-5, "k": 0.0314},
    "air150":  {"label": "Dry Air 150C (1 atm)", "rho": 0.834, "cp": 1017.0, "mu": 2.382e-5, "k": 0.0354},
}


def friction_factor(re: float, rel_rough: float) -> tuple[float, str]:
    """Compute Darcy friction factor (laminar 64/Re or Haaland + Colebrook-White iteration)."""
    if re <= 0:
        raise ValueError("Reynolds number must be positive.")
    if re < 2300.0:
        return 64.0 / re, "laminar"
    # Haaland explicit initial guess
    term = (rel_rough / 3.7) ** 1.11 + 6.9 / re
    inv_sqrt_f = -1.8 * math.log10(term)
    f = 1.0 / (inv_sqrt_f ** 2)
    # Colebrook-White refinement
    for _ in range(30):
        rhs = -2.0 * math.log10(rel_rough / 3.7 + 2.51 / (re * math.sqrt(f)))
        f_next = 1.0 / (rhs ** 2)
        if abs(f_next - f) < 1e-12:
            f = f_next
            break
        f = f_next
    regime = "transitional (turbulent correlation used)" if re < 4000.0 else "turbulent"
    return f, regime


def cmd_duct_dp(args) -> dict:
    # Fluid properties
    if args.fluid:
        preset = FLUID_PRESETS[args.fluid]
        rho = args.rho if args.rho is not None else preset["rho"]
        mu = args.mu if args.mu is not None else preset["mu"]
        fluid_src = preset["label"]
    else:
        if args.rho is None or args.mu is None:
            raise ValueError("Provide --fluid preset or both --rho and --mu.")
        rho, mu, fluid_src = args.rho, args.mu, "user-supplied"

    # Geometry: circular or rectangular duct
    if args.diameter is not None:
        if args.diameter <= 0:
            raise ValueError("Diameter must be > 0.")
        dh = args.diameter
        area = math.pi * (args.diameter ** 2) / 4.0
        geom = f"circular D={args.diameter} m"
    elif args.width is not None and args.height is not None:
        if args.width <= 0 or args.height <= 0:
            raise ValueError("Width and height must be > 0.")
        area = args.width * args.height
        dh = 2.0 * args.width * args.height / (args.width + args.height)
        geom = f"rectangular {args.width} x {args.height} m"
    else:
        raise ValueError("Provide --diameter or both --width and --height.")

    if args.flow_m3s is not None:
        q = args.flow_m3s
        v = q / area
    elif args.velocity is not None:
        v = args.velocity
        q = v * area
    else:
        raise ValueError("Provide --flow-m3s or --velocity.")

    if q <= 0 or args.length < 0 or args.eta <= 0 or args.eta > 1.0:
        raise ValueError("Check flow > 0, length >= 0, and 0 < eta <= 1.")

    re = rho * v * dh / mu
    rel_rough = args.roughness / dh
    f, regime = friction_factor(re, rel_rough)
    dyn_p = 0.5 * rho * (v ** 2)
    dp_major = f * (args.length / dh) * dyn_p
    dp_minor = args.k_sum * dyn_p
    dp_elev = rho * G * args.dz
    dp_total = dp_major + dp_minor + dp_elev
    head_m = dp_total / (rho * G)
    dp_mmaq = dp_total / G
    p_hyd_w = q * dp_total
    p_shaft_w = p_hyd_w / args.eta

    warnings = []
    if 2300.0 <= re < 4000.0:
        warnings.append("Transitional flow (2300 <= Re < 4000): friction factor uncertainty is elevated.")
    if rho > 500 and v > 3.5:
        warnings.append(f"Liquid velocity {v:.2f} m/s exceeds typical 1-3 m/s guideline (check erosion/noise).")
    if rho < 10 and v > 20.0:
        warnings.append(f"Gas/air duct velocity {v:.2f} m/s exceeds typical 5-15 m/s guideline (check noise/loss).")

    return {
        "calc": "duct-dp",
        "fluid": fluid_src,
        "geometry": geom,
        "inputs_si": {
            "rho_kg_m3": rho, "mu_Pa_s": mu, "Dh_m": round(dh, 6), "area_m2": round(area, 6),
            "length_m": args.length, "roughness_m": args.roughness, "k_sum": args.k_sum,
            "dz_m": args.dz, "eta": args.eta,
        },
        "results": {
            "flow_m3_s": round(q, 6),
            "mass_flow_kg_s": round(q * rho, 6),
            "velocity_m_s": round(v, 4),
            "reynolds": round(re, 1),
            "flow_regime": regime,
            "darcy_f": round(f, 6),
            "dynamic_pressure_Pa": round(dyn_p, 2),
            "dp_major_Pa": round(dp_major, 2),
            "dp_minor_Pa": round(dp_minor, 2),
            "dp_elevation_Pa": round(dp_elev, 2),
            "dp_total_Pa": round(dp_total, 2),
            "dp_total_mmAq": round(dp_mmaq, 3),
            "dp_total_bar": round(dp_total / 1e5, 5),
            "head_m": round(head_m, 4),
            "hydraulic_power_W": round(p_hyd_w, 2),
            "shaft_power_W": round(p_shaft_w, 2),
            "shaft_power_kW": round(p_shaft_w / 1000.0, 4),
        },
        "warnings": warnings,
    }


def cmd_hx_lmtd(args) -> dict:
    thi, tho, tci, tco = args.thi, args.tho, args.tci, args.tco
    if thi <= tho:
        raise ValueError("Hot fluid must cool down: thi > tho.")
    if tco <= tci:
        raise ValueError("Cold fluid must heat up: tco > tci.")

    if args.arrangement == "counterflow":
        dt1 = thi - tco
        dt2 = tho - tci
    elif args.arrangement == "parallel":
        dt1 = thi - tci
        dt2 = tho - tco
    else:
        raise ValueError("arrangement must be counterflow or parallel.")

    if dt1 <= 0 or dt2 <= 0:
        raise ValueError(f"Temperature crossover detected: dT1={dt1:.2f} K, dT2={dt2:.2f} K.")

    if abs(dt1 - dt2) < 1e-6:
        lmtd = 0.5 * (dt1 + dt2)
    else:
        lmtd = (dt1 - dt2) / math.log(dt1 / dt2)

    q_h = args.mh * args.cph * (thi - tho) if (args.mh and args.cph) else None
    q_c = args.mc * args.cpc * (tco - tci) if (args.mc and args.cpc) else None
    q = args.q if args.q is not None else (q_h if q_h is not None else q_c)
    if q is None or q <= 0:
        raise ValueError("Provide --q (W) or mass flow + cp to determine heat duty Q.")

    warnings = []
    if q_h is not None and q_c is not None:
        imbalance = abs(q_h - q_c) / max(q_h, q_c)
        if imbalance > 0.02:
            warnings.append(f"Energy balance mismatch: Q_hot={q_h:.1f} W vs Q_cold={q_c:.1f} W ({imbalance*100:.1f}%).")

    if args.u <= 0 or args.f_factor <= 0 or args.f_factor > 1.0:
        raise ValueError("Check U > 0 and 0 < F <= 1.0.")

    a_clean = q / (args.u * args.f_factor * lmtd)
    a_design = a_clean * (1.0 + args.fouling_margin)

    extra = {}
    ch = args.mh * args.cph if (args.mh and args.cph) else (q / (thi - tho))
    cc = args.mc * args.cpc if (args.mc and args.cpc) else (q / (tco - tci))
    cmin, cmax = min(ch, cc), max(ch, cc)
    qmax = cmin * (thi - tci)
    extra = {
        "C_hot_W_K": round(ch, 2),
        "C_cold_W_K": round(cc, 2),
        "Cr": round(cmin / cmax, 4),
        "effectiveness": round(q / qmax, 4),
        "NTU_clean": round((args.u * a_clean) / cmin, 4),
    }

    return {
        "calc": "hx-lmtd",
        "arrangement": args.arrangement,
        "inputs_si": {
            "Thi_C": thi, "Tho_C": tho, "Tci_C": tci, "Tco_C": tco,
            "Q_W": round(q, 2), "U_W_m2K": args.u, "F_factor": args.f_factor,
            "fouling_margin_pct": round(args.fouling_margin * 100.0, 1),
        },
        "results": {
            "dT1_K": round(dt1, 3),
            "dT2_K": round(dt2, 3),
            "LMTD_K": round(lmtd, 3),
            "effective_LMTD_K": round(args.f_factor * lmtd, 3),
            "Q_kW": round(q / 1000.0, 4),
            "area_clean_m2": round(a_clean, 4),
            "area_design_m2": round(a_design, 4),
            **extra,
        },
        "warnings": warnings,
    }


def eps_ntu(ntu: float, cr: float, arrangement: str) -> float:
    if ntu <= 0:
        return 0.0
    if cr < 1e-9 or arrangement == "condenser_evaporator":
        return 1.0 - math.exp(-ntu)
    if arrangement == "counterflow":
        if abs(1.0 - cr) < 1e-6:
            return ntu / (1.0 + ntu)
        e = math.exp(-ntu * (1.0 - cr))
        return (1.0 - e) / (1.0 - cr * e)
    if arrangement == "parallel":
        return (1.0 - math.exp(-ntu * (1.0 + cr))) / (1.0 + cr)
    if arrangement == "crossflow_unmixed":
        # Standard Incropera & DeWitt approximation for both fluids unmixed
        return 1.0 - math.exp((ntu ** 0.22 / cr) * (math.exp(-cr * (ntu ** 0.78)) - 1.0))
    raise ValueError(f"Unsupported arrangement: {arrangement}")


def cmd_hx_ntu(args) -> dict:
    ch = args.ch if args.ch is not None else (args.mh * args.cph if (args.mh and args.cph) else None)
    cc = args.cc if args.cc is not None else (args.mc * args.cpc if (args.mc and args.cpc) else None)
    if ch is None or cc is None or ch <= 0 or cc <= 0:
        raise ValueError("Provide --ch/--cc (W/K) or mass flow and cp for both streams.")
    if args.u <= 0 or args.area <= 0:
        raise ValueError("U and area must be > 0.")
    if args.thi <= args.tci:
        raise ValueError("Require thi > tci.")

    cmin, cmax = min(ch, cc), max(ch, cc)
    cr = cmin / cmax
    ua = args.u * args.area
    ntu = ua / cmin
    eps = eps_ntu(ntu, cr, args.arrangement)
    qmax = cmin * (args.thi - args.tci)
    q = eps * qmax
    tho = args.thi - q / ch
    tco = args.tci + q / cc

    return {
        "calc": "hx-ntu",
        "arrangement": args.arrangement,
        "inputs_si": {
            "Thi_C": args.thi, "Tci_C": args.tci,
            "Ch_W_K": round(ch, 3), "Cc_W_K": round(cc, 3),
            "U_W_m2K": args.u, "area_m2": args.area,
        },
        "results": {
            "Cmin_W_K": round(cmin, 3),
            "Cmax_W_K": round(cmax, 3),
            "Cr": round(cr, 4),
            "UA_W_K": round(ua, 2),
            "NTU": round(ntu, 4),
            "effectiveness": round(eps, 4),
            "Q_max_W": round(qmax, 2),
            "Q_actual_W": round(q, 2),
            "Q_actual_kW": round(q / 1000.0, 4),
            "Tho_C": round(tho, 2),
            "Tco_C": round(tco, 2),
        },
        "warnings": [],
    }


def cmd_fin(args) -> dict:
    if any(v <= 0 for v in (args.length, args.thickness, args.width, args.k, args.h)) or args.count < 1:
        raise ValueError("Length, thickness, width, k, h must be > 0 and count >= 1.")
    p = 2.0 * (args.width + args.thickness)
    ac = args.width * args.thickness
    lc = args.length + 0.5 * args.thickness
    af = 2.0 * args.width * lc
    m = math.sqrt(args.h * p / (args.k * ac))
    mlc = m * lc
    eta_f = math.tanh(mlc) / mlc
    eps_f = eta_f * af / ac
    bi = args.h * args.thickness / (2.0 * args.k)
    dt = args.tb - args.tinf
    q_single = eta_f * args.h * af * dt
    q_fins = args.count * q_single
    q_base = args.h * args.base_area * dt
    q_total = q_fins + q_base
    a_total = args.count * af + args.base_area
    eta_o = 1.0 - (args.count * af / a_total) * (1.0 - eta_f) if a_total > 0 else eta_f

    warnings = []
    if bi >= 0.1:
        warnings.append(f"Biot number Bi={bi:.4f} >= 0.1: 1D fin conduction assumption loses accuracy.")
    if eps_f < 2.0:
        warnings.append(f"Fin effectiveness {eps_f:.2f} < 2.0: adding fins may not be cost-effective.")

    return {
        "calc": "fin",
        "inputs_si": {
            "length_m": args.length, "thickness_m": args.thickness, "width_m": args.width,
            "k_W_mK": args.k, "h_W_m2K": args.h, "Tb_C": args.tb, "Tinf_C": args.tinf,
            "count": args.count, "unfinned_base_area_m2": args.base_area,
        },
        "results": {
            "m_1_m": round(m, 4),
            "Lc_m": round(lc, 6),
            "mLc": round(mlc, 4),
            "fin_area_Af_m2": round(af, 6),
            "fin_efficiency": round(eta_f, 4),
            "fin_effectiveness": round(eps_f, 3),
            "biot_number": round(bi, 5),
            "Q_single_fin_W": round(q_single, 3),
            "Q_all_fins_W": round(q_fins, 2),
            "Q_unfinned_base_W": round(q_base, 2),
            "Q_total_W": round(q_total, 2),
            "overall_surface_efficiency": round(eta_o, 4),
        },
        "warnings": warnings,
    }


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)

    p1 = sub.add_parser("duct-dp", help="Pipe/duct pressure drop & pump/fan power")
    p1.add_argument("--fluid", choices=sorted(FLUID_PRESETS.keys()))
    p1.add_argument("--rho", type=float)
    p1.add_argument("--mu", type=float)
    p1.add_argument("--diameter", type=float, help="Circular inner diameter (m)")
    p1.add_argument("--width", type=float, help="Rectangular duct width (m)")
    p1.add_argument("--height", type=float, help="Rectangular duct height (m)")
    p1.add_argument("--flow-m3s", type=float, help="Volumetric flow rate (m3/s)")
    p1.add_argument("--velocity", type=float, help="Mean flow velocity (m/s)")
    p1.add_argument("--length", type=float, required=True, help="Pipe/duct length (m)")
    p1.add_argument("--roughness", type=float, default=4.5e-5, help="Absolute roughness (m, default 4.5e-5)")
    p1.add_argument("--k-sum", type=float, default=0.0, help="Sum of minor loss K coefficients")
    p1.add_argument("--dz", type=float, default=0.0, help="Elevation change z2-z1 (m)")
    p1.add_argument("--eta", type=float, default=0.70, help="Pump/fan efficiency (default 0.70)")
    p1.add_argument("--json", action="store_true")

    p2 = sub.add_parser("hx-lmtd", help="Heat exchanger LMTD sizing")
    p2.add_argument("--thi", type=float, required=True)
    p2.add_argument("--tho", type=float, required=True)
    p2.add_argument("--tci", type=float, required=True)
    p2.add_argument("--tco", type=float, required=True)
    p2.add_argument("--q", type=float, help="Heat duty Q (W)")
    p2.add_argument("--mh", type=float, help="Hot mass flow (kg/s)")
    p2.add_argument("--cph", type=float, help="Hot specific heat (J/kg-K)")
    p2.add_argument("--mc", type=float, help="Cold mass flow (kg/s)")
    p2.add_argument("--cpc", type=float, help="Cold specific heat (J/kg-K)")
    p2.add_argument("--u", type=float, required=True, help="Overall U (W/m2-K)")
    p2.add_argument("--f-factor", type=float, default=1.0, help="LMTD correction factor F")
    p2.add_argument("--arrangement", choices=["counterflow", "parallel"], default="counterflow")
    p2.add_argument("--fouling-margin", type=float, default=0.15, help="Fouling area margin fraction (default 0.15)")
    p2.add_argument("--json", action="store_true")

    p3 = sub.add_parser("hx-ntu", help="Heat exchanger epsilon-NTU rating")
    p3.add_argument("--thi", type=float, required=True)
    p3.add_argument("--tci", type=float, required=True)
    p3.add_argument("--ch", type=float, help="Hot heat capacity rate (W/K)")
    p3.add_argument("--cc", type=float, help="Cold heat capacity rate (W/K)")
    p3.add_argument("--mh", type=float)
    p3.add_argument("--cph", type=float)
    p3.add_argument("--mc", type=float)
    p3.add_argument("--cpc", type=float)
    p3.add_argument("--u", type=float, required=True)
    p3.add_argument("--area", type=float, required=True)
    p3.add_argument("--arrangement", choices=["counterflow", "parallel", "crossflow_unmixed", "condenser_evaporator"], default="counterflow")
    p3.add_argument("--json", action="store_true")

    p4 = sub.add_parser("fin", help="Rectangular straight fin efficiency & heat transfer")
    p4.add_argument("--length", type=float, required=True, help="Fin length L (m)")
    p4.add_argument("--thickness", type=float, required=True, help="Fin thickness t (m)")
    p4.add_argument("--width", type=float, required=True, help="Fin width w (m)")
    p4.add_argument("--k", type=float, required=True, help="Thermal conductivity k (W/m-K)")
    p4.add_argument("--h", type=float, required=True, help="Convection coefficient h (W/m2-K)")
    p4.add_argument("--tb", type=float, required=True, help="Base temperature (C)")
    p4.add_argument("--tinf", type=float, required=True, help="Ambient/fluid temperature (C)")
    p4.add_argument("--count", type=int, default=1, help="Number of fins")
    p4.add_argument("--base-area", type=float, default=0.0, help="Unfinned exposed base area (m2)")
    p4.add_argument("--json", action="store_true")

    args = ap.parse_args(argv)
    dispatch = {"duct-dp": cmd_duct_dp, "hx-lmtd": cmd_hx_lmtd, "hx-ntu": cmd_hx_ntu, "fin": cmd_fin}
    res = dispatch[args.cmd](args)
    print(json.dumps(res, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
