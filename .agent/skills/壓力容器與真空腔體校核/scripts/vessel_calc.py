#!/usr/bin/env python3
"""Pressure Vessel & Vacuum Chamber Calculator (L2 Whitelisted - Python 3.11 Stdlib Only).

Subcommands:
  cylinder   : ASME BPVC Sec. VIII Div. 1 UG-27 internal pressure cylindrical shell (+ Lame thick-wall check)
  head       : ASME VIII-1 UG-32 / UG-34 formed & flat heads (2:1 ellipsoidal, hemispherical, torispherical, flat)
  vacuum-cyl : External pressure / vacuum cylindrical shell elastic buckling (Windenburg-Trilling & long-cylinder limit)
  flat-plate : Roark's Formulas rectangular & circular chamber wall bending stress and center deflection

All inputs/outputs use SI units (MPa, mm, N).
Zero external packages, zero network calls, zero subprocesses.
"""
import argparse
import json
import math
import sys

# Roark's Formulas Table 11.4 coefficients for uniform load on rectangular plate (a >= b)
# (a/b, beta_max_stress, alpha_max_deflection)
ROARK_RECT_CLAMPED = [
    (1.0, 0.3078, 0.0138),
    (1.2, 0.3834, 0.0188),
    (1.4, 0.4356, 0.0226),
    (1.6, 0.4680, 0.0251),
    (1.8, 0.4872, 0.0267),
    (2.0, 0.4974, 0.0277),
    (5.0, 0.5000, 0.0284),
]
ROARK_RECT_SIMPLY = [
    (1.0, 0.2874, 0.0444),
    (1.2, 0.3762, 0.0616),
    (1.4, 0.4530, 0.0770),
    (1.6, 0.5172, 0.0906),
    (1.8, 0.5688, 0.1017),
    (2.0, 0.6102, 0.1110),
    (3.0, 0.7134, 0.1335),
    (5.0, 0.7500, 0.1421),
]


def interp_table(table, ratio: float) -> tuple[float, float]:
    if ratio <= table[0][0]:
        return table[0][1], table[0][2]
    if ratio >= table[-1][0]:
        return table[-1][1], table[-1][2]
    for i in range(len(table) - 1):
        r0, b0, a0 = table[i]
        r1, b1, a1 = table[i + 1]
        if r0 <= ratio <= r1:
            f = (ratio - r0) / (r1 - r0)
            return b0 + f * (b1 - b0), a0 + f * (a1 - a0)
    return table[-1][1], table[-1][2]


def cmd_cylinder(args) -> dict:
    ri = args.ri if args.ri is not None else (args.di / 2.0 if args.di is not None else None)
    if ri is None or ri <= 0:
        raise ValueError("Provide --ri or --di (> 0 mm).")
    p, s, ej, ca = args.p, args.s, args.ej, args.ca
    if p <= 0 or s <= 0 or not (0 < ej <= 1.0) or ca < 0:
        raise ValueError("Require P>0, S>0, 0<Ej<=1, CA>=0.")

    denom_c = s * ej - 0.6 * p
    if denom_c <= 0:
        raise ValueError("Design pressure exceeds thin-wall UG-27 limit (S*Ej - 0.6*P <= 0); use thick-wall analysis.")

    t_circ = (p * ri) / denom_c
    t_long = (p * ri) / (2.0 * s * ej + 0.4 * p)
    t_min_no_ca = max(t_circ, t_long)
    t_req = t_min_no_ca + ca

    warnings = []
    if t_min_no_ca > 0.5 * ri or p > 0.385 * s * ej:
        warnings.append("Exceeds ASME UG-27 thin-wall limit (t > 0.5*Ri or P > 0.385*S*Ej); verify with Appendix 1-2 / Lame thick-wall equation.")

    eval_nom = {}
    if args.t_nom is not None:
        tc = args.t_nom - ca
        if tc <= 0:
            raise ValueError("Nominal thickness must exceed corrosion allowance.")
        mawp_c = (s * ej * tc) / (ri + 0.6 * tc)
        mawp_l = (2.0 * s * ej * tc) / max(ri - 0.4 * tc, 1e-6)
        mawp = min(mawp_c, mawp_l)
        ro = ri + tc
        k_ratio = ro / ri
        lame_hoop = p * (ro ** 2 + ri ** 2) / (ro ** 2 - ri ** 2)
        ms = (mawp / (p * args.fos)) - 1.0
        eval_nom = {
            "t_nom_mm": args.t_nom,
            "t_corroded_mm": round(tc, 3),
            "Ro_over_Ri": round(k_ratio, 4),
            "MAWP_MPa": round(mawp, 4),
            "lame_inner_hoop_MPa": round(lame_hoop, 3),
            "margin_of_safety": round(ms, 3),
            "status": "PASS" if ms >= 0 and tc >= t_min_no_ca else "FAIL",
        }

    return {
        "calc": "cylinder_UG27",
        "inputs_si": {"P_MPa": p, "Ri_mm": ri, "S_MPa": s, "Ej": ej, "CA_mm": ca, "FoS": args.fos},
        "results": {
            "t_circ_mm": round(t_circ, 3),
            "t_long_mm": round(t_long, 3),
            "t_min_no_CA_mm": round(t_min_no_ca, 3),
            "t_required_mm": round(t_req, 3),
            **eval_nom,
        },
        "warnings": warnings,
    }


def cmd_head(args) -> dict:
    p, di, s, ej, ca = args.p, args.di, args.s, args.ej, args.ca
    if p <= 0 or di <= 0 or s <= 0 or not (0 < ej <= 1.0) or ca < 0:
        raise ValueError("Require P>0, Di>0, S>0, 0<Ej<=1, CA>=0.")

    ri = di / 2.0
    extra = {}
    if args.type == "ellipsoidal_2_1":
        t_no_ca = (p * di) / (2.0 * s * ej - 0.2 * p)
        mawp_fn = lambda tc: (2.0 * s * ej * tc) / (di + 0.2 * tc)
    elif args.type == "hemispherical":
        t_no_ca = (p * ri) / (2.0 * s * ej - 0.2 * p)
        mawp_fn = lambda tc: (2.0 * s * ej * tc) / (ri + 0.2 * tc)
    elif args.type == "torispherical":
        crown_r = args.crown_r if args.crown_r is not None else di
        knuckle_r = args.knuckle_r if args.knuckle_r is not None else 0.06 * di
        if knuckle_r <= 0 or crown_r <= 0:
            raise ValueError("Crown and knuckle radii must be > 0.")
        m_fac = 0.25 * (3.0 + math.sqrt(crown_r / knuckle_r))
        t_no_ca = (p * crown_r * m_fac) / (2.0 * s * ej - 0.2 * p)
        mawp_fn = lambda tc: (2.0 * s * ej * tc) / (crown_r * m_fac + 0.2 * tc)
        extra = {"crown_R_mm": round(crown_r, 2), "knuckle_r_mm": round(knuckle_r, 2), "M_factor": round(m_fac, 4)}
    elif args.type == "flat":
        t_no_ca = di * math.sqrt((args.c_factor * p) / (s * ej))
        mawp_fn = lambda tc: (s * ej * (tc / di) ** 2) / args.c_factor
        extra = {"UG34_C_factor": args.c_factor}
    else:
        raise ValueError(f"Unsupported head type: {args.type}")

    t_req = t_no_ca + ca
    eval_nom = {}
    if args.t_nom is not None:
        tc = args.t_nom - ca
        if tc <= 0:
            raise ValueError("t_nom must exceed CA.")
        mawp = mawp_fn(tc)
        ms = (mawp / p) - 1.0
        eval_nom = {
            "t_nom_mm": args.t_nom,
            "t_corroded_mm": round(tc, 3),
            "MAWP_MPa": round(mawp, 4),
            "margin_of_safety": round(ms, 3),
            "status": "PASS" if ms >= 0 and tc >= t_no_ca else "FAIL",
        }

    return {
        "calc": f"head_{args.type}",
        "inputs_si": {"P_MPa": p, "Di_mm": di, "S_MPa": s, "Ej": ej, "CA_mm": ca, **extra},
        "results": {
            "t_min_no_CA_mm": round(t_no_ca, 3),
            "t_required_mm": round(t_req, 3),
            **eval_nom,
        },
        "warnings": [],
    }


def cmd_vacuum_cyl(args) -> dict:
    pe, do, length, t, e_mod, nu = args.pe, args.do, args.length, args.t, args.e, args.nu
    if any(v <= 0 for v in (pe, do, length, t, e_mod)) or not (0.0 < nu < 0.5):
        raise ValueError("Require Pe, Do, length, t, E > 0 and 0 < nu < 0.5.")

    l_do = length / do
    do_t = do / t
    t_do = t / do
    l_crit = 1.11 * do * math.sqrt(do_t)

    p_cr_long = (2.0 * e_mod / (1.0 - nu ** 2)) * (t_do ** 3)
    wt_denom = l_do - 0.45 * math.sqrt(t_do)
    if wt_denom > 0.05 and length < l_crit:
        p_cr_wt = (2.60 * e_mod * (t_do ** 2.5)) / wt_denom
        p_cr = max(p_cr_long, p_cr_wt)
        regime = "intermediate/short cylinder (Windenburg-Trilling)"
    else:
        p_cr_wt = None
        p_cr = p_cr_long
        regime = "long cylinder limit (L >= L_crit)"

    hoop_comp = (pe * do) / (2.0 * t)
    sf_buckle = p_cr / pe
    ms_buckle = (sf_buckle / args.req_sf) - 1.0

    warnings = []
    if do_t < 10.0:
        warnings.append(f"Do/t={do_t:.1f} < 10: thick-walled shell; ASME UG-28(c)(2) inelastic/yield check governs.")
    status = "PASS" if ms_buckle >= 0 else "FAIL"

    yield_info = {}
    if args.sy is not None:
        sf_yield = args.sy / hoop_comp
        ms_yield = (sf_yield / 2.0) - 1.0
        yield_info = {
            "Sy_MPa": args.sy,
            "hoop_yield_SF": round(sf_yield, 2),
            "hoop_yield_MS_FoS2": round(ms_yield, 3),
        }
        if ms_yield < 0:
            status = "FAIL"
            warnings.append("Hoop compressive stress exceeds Sy/2.0.")

    if ms_buckle < 0:
        warnings.append(f"Buckling SF={sf_buckle:.2f} < required {args.req_sf}: increase thickness or add external stiffening rings to shorten L.")

    return {
        "calc": "vacuum_cyl_buckling",
        "inputs_si": {
            "Pe_MPa": pe, "Do_mm": do, "L_mm": length, "t_mm": t,
            "E_MPa": e_mod, "nu": nu, "req_buckling_SF": args.req_sf,
        },
        "results": {
            "L_over_Do": round(l_do, 4),
            "Do_over_t": round(do_t, 2),
            "L_critical_mm": round(l_crit, 1),
            "buckling_regime": regime,
            "P_cr_long_MPa": round(p_cr_long, 5),
            "P_cr_WT_MPa": round(p_cr_wt, 5) if p_cr_wt is not None else None,
            "P_cr_governing_MPa": round(p_cr, 5),
            "hoop_compressive_stress_MPa": round(hoop_comp, 3),
            "buckling_SF": round(sf_buckle, 2),
            "buckling_MS": round(ms_buckle, 3),
            **yield_info,
            "status": status,
        },
        "warnings": warnings,
    }


def cmd_flat_plate(args) -> dict:
    p, t, e_mod, nu = args.p, args.t, args.e, args.nu
    if any(v <= 0 for v in (p, args.b, t, e_mod, args.s_allow)) or not (0.0 < nu < 0.5):
        raise ValueError("Require P, b, t, E, s_allow > 0 and 0 < nu < 0.5.")

    if args.shape == "rect":
        a_side = max(args.a if args.a is not None else args.b, args.b)
        b_side = min(args.a if args.a is not None else args.b, args.b)
        ratio = a_side / b_side
        table = ROARK_RECT_CLAMPED if args.bc == "clamped" else ROARK_RECT_SIMPLY
        beta, alpha = interp_table(table, ratio)
        sigma_max = beta * p * (b_side ** 2) / (t ** 2)
        defl_max = alpha * p * (b_side ** 4) / (e_mod * (t ** 3))
        span = b_side
        geom_out = {"a_mm": a_side, "b_mm": b_side, "a_over_b": round(ratio, 3), "roark_beta": round(beta, 4), "roark_alpha": round(alpha, 5)}
    elif args.shape == "circ":
        r = args.b
        if args.bc == "clamped":
            sigma_max = 0.75 * p * (r ** 2) / (t ** 2)
            defl_max = (3.0 * (1.0 - nu ** 2) * p * (r ** 4)) / (16.0 * e_mod * (t ** 3))
        else:
            sigma_max = (3.0 * (3.0 + nu) / 8.0) * p * (r ** 2) / (t ** 2)
            defl_max = (3.0 * (1.0 - nu) * (5.0 + nu) * p * (r ** 4)) / (16.0 * e_mod * (t ** 3))
        span = 2.0 * r
        geom_out = {"radius_mm": r, "diameter_mm": span}
    else:
        raise ValueError("shape must be rect or circ.")

    defl_limit = args.max_defl_mm if args.max_defl_mm is not None else (span / args.max_defl_ratio)
    ms_stress = (args.s_allow / (sigma_max * args.fos)) - 1.0
    ms_defl = (defl_limit / defl_max) - 1.0 if defl_max > 0 else 999.0
    status = "PASS" if (ms_stress >= 0 and ms_defl >= 0) else "FAIL"

    warnings = []
    if defl_max > 0.5 * t:
        warnings.append(f"Large deflection (delta={defl_max:.2f} mm > 0.5*t): small-deflection linear plate theory overestimates deflection; membrane stiffening applies.")
    if ms_defl < 0:
        warnings.append(f"Deflection {defl_max:.3f} mm exceeds limit {defl_limit:.3f} mm: increase wall thickness or add external ribs.")
    if ms_stress < 0:
        warnings.append(f"Bending stress {sigma_max:.2f} MPa exceeds allowable {args.s_allow/args.fos:.2f} MPa.")

    return {
        "calc": f"flat_plate_{args.shape}_{args.bc}",
        "inputs_si": {
            "P_MPa": p, "t_mm": t, "E_MPa": e_mod, "nu": nu,
            "S_allow_MPa": args.s_allow, "FoS": args.fos, "defl_limit_mm": round(defl_limit, 4),
            **geom_out,
        },
        "results": {
            "sigma_max_MPa": round(sigma_max, 3),
            "deflection_max_mm": round(defl_max, 4),
            "span_over_deflection": round(span / defl_max, 1) if defl_max > 0 else None,
            "stress_MS": round(ms_stress, 3),
            "deflection_MS": round(ms_defl, 3),
            "status": status,
        },
        "warnings": warnings,
    }


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)

    p1 = sub.add_parser("cylinder", help="ASME VIII-1 UG-27 internal pressure cylindrical shell")
    p1.add_argument("--p", type=float, required=True, help="Design internal pressure (MPa)")
    p1.add_argument("--ri", type=float, help="Inner radius (mm)")
    p1.add_argument("--di", type=float, help="Inner diameter (mm)")
    p1.add_argument("--s", type=float, required=True, help="Allowable stress S at design temp (MPa)")
    p1.add_argument("--ej", type=float, default=0.85, help="Weld joint efficiency (default 0.85)")
    p1.add_argument("--ca", type=float, default=0.0, help="Corrosion allowance (mm)")
    p1.add_argument("--t-nom", type=float, help="Nominal wall thickness for MAWP & MS check (mm)")
    p1.add_argument("--fos", type=float, default=1.0, help="Extra FoS for MS (default 1.0 for ASME S)")
    p1.add_argument("--json", action="store_true")

    p2 = sub.add_parser("head", help="ASME VIII-1 UG-32/UG-34 pressure vessel heads")
    p2.add_argument("--type", choices=["ellipsoidal_2_1", "hemispherical", "torispherical", "flat"], required=True)
    p2.add_argument("--p", type=float, required=True)
    p2.add_argument("--di", type=float, required=True)
    p2.add_argument("--s", type=float, required=True)
    p2.add_argument("--ej", type=float, default=0.85)
    p2.add_argument("--ca", type=float, default=0.0)
    p2.add_argument("--crown-r", type=float)
    p2.add_argument("--knuckle-r", type=float)
    p2.add_argument("--c-factor", type=float, default=0.30, help="UG-34 C factor for flat cover")
    p2.add_argument("--t-nom", type=float)
    p2.add_argument("--json", action="store_true")

    p3 = sub.add_parser("vacuum-cyl", help="Vacuum / external pressure cylindrical shell buckling")
    p3.add_argument("--pe", type=float, default=0.101325, help="External pressure (MPa, default 0.101325)")
    p3.add_argument("--do", type=float, required=True, help="Outer diameter Do (mm)")
    p3.add_argument("--length", type=float, required=True, help="Unsupported length L (mm)")
    p3.add_argument("--t", type=float, required=True, help="Wall thickness t (mm)")
    p3.add_argument("--e", type=float, required=True, help="Young's modulus E (MPa)")
    p3.add_argument("--nu", type=float, default=0.30)
    p3.add_argument("--sy", type=float, help="Yield strength Sy (MPa, optional)")
    p3.add_argument("--req-sf", type=float, default=3.5, help="Required elastic buckling SF (default 3.5)")
    p3.add_argument("--json", action="store_true")

    p4 = sub.add_parser("flat-plate", help="Roark rectangular/circular vacuum or pressure flat plate")
    p4.add_argument("--shape", choices=["rect", "circ"], required=True)
    p4.add_argument("--bc", choices=["clamped", "simply_supported"], default="clamped")
    p4.add_argument("--p", type=float, default=0.101325, help="Uniform pressure (MPa, default 0.101325)")
    p4.add_argument("--b", type=float, required=True, help="Short side b (mm) for rect, or radius r (mm) for circ")
    p4.add_argument("--a", type=float, help="Long side a (mm) for rect")
    p4.add_argument("--t", type=float, required=True, help="Plate thickness t (mm)")
    p4.add_argument("--e", type=float, required=True, help="Young's modulus E (MPa)")
    p4.add_argument("--nu", type=float, default=0.30)
    p4.add_argument("--s-allow", type=float, required=True, help="Allowable bending stress (MPa)")
    p4.add_argument("--max-defl-ratio", type=float, default=500.0, help="Span/deflection limit (default 500)")
    p4.add_argument("--max-defl-mm", type=float, help="Explicit max deflection limit (mm)")
    p4.add_argument("--fos", type=float, default=1.0)
    p4.add_argument("--json", action="store_true")

    args = ap.parse_args(argv)
    dispatch = {"cylinder": cmd_cylinder, "head": cmd_head, "vacuum-cyl": cmd_vacuum_cyl, "flat-plate": cmd_flat_plate}
    res = dispatch[args.cmd](args)
    print(json.dumps(res, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
