#!/usr/bin/env python3
"""Python port of openelis-analyzer-bridge AnalyzerProfileValidator + ShippedProfileCatalogTest checks.

Usage: python3 -I validate_profile.py <bridge-repo> <profile.json> [<profile.json> ...]
Exit 0 when every file passes. Mirrors the Java rules as of bridge main (Nov 2026); CI's
`mvn test` remains the authority.
"""
import json
import re
import sys
from pathlib import Path

import jsonschema

LOINC_SYSTEM = "http://loinc.org"
LOINC_CODE = re.compile(r"^[0-9]{1,8}-[0-9]$")
STANDARD_SYSTEMS = {
    "http://loinc.org",
    "http://snomed.info/sct",
    "https://openconceptlab.org/orgs/CIEL/sources/CIEL",
}
TABULAR_FIELDS = {"result", "ctValue", "interpretation"}


def glob_to_regex(glob: str) -> str:
    out, i, depth = "", 0, 0
    while i < len(glob):
        c = glob[i]
        if c == "*":
            out += "[^/]*"
        elif c == "?":
            out += "[^/]"
        elif c == "{":
            depth += 1
            out += "(?:"
        elif c == "}" and depth:
            depth -= 1
            out += ")"
        elif c == "," and depth:
            out += "|"
        elif c == "[":
            j = glob.index("]", i)
            out += "[" + glob[i + 1 : j].replace("!", "^", 1) + "]"
            i = j
        else:
            out += re.escape(c)
        i += 1
    if depth:
        raise ValueError("unbalanced braces")
    return "^" + out + "$"


def semantic_issues(p):
    f = []
    proto = p.get("protocol", {}).get("name")
    # connection fields
    keys, dup = [], set()
    for fld in p.get("connectionFields", []):
        k = fld.get("key")
        if k in keys:
            dup.add(k)
        keys.append(k)
        if fld.get("inputKind") == "SECRET" and k in p.get("configDefaults", {}):
            f.append(f"$.configDefaults.{k} must not supply a SECRET default")
    for k in dup:
        f.append(f"$.connectionFields keys must be unique: {k}")
    for fld in p.get("connectionFields", []):
        vw = fld.get("visibleWhen")
        if isinstance(vw, dict) and vw.get("fieldKey") not in keys:
            f.append(f"$.connectionFields[{fld.get('key')}].visibleWhen references undeclared field {vw.get('fieldKey')}")
    # file pattern
    if proto == "FILE":
        try:
            rx = re.compile(glob_to_regex(p.get("configDefaults", {}).get("filePattern", "")))
            for ext in p.get("supported_extensions", []):
                if not rx.match("result" + ext):
                    f.append(f"$.configDefaults.filePattern does not match supported extension {ext}")
        except Exception:
            f.append("$.configDefaults.filePattern must be a Java NIO filename glob")
        order = p.get("result_value_order") or ["result"]
        if not set(order) <= TABULAR_FIELDS or len(set(order)) != len(order):
            f.append("$.result_value_order has an unsupported or repeated field")
        mapped = set(p.get("column_mapping", {}).values())
        for fld in order:
            if fld not in mapped:
                f.append(f"$.result_value_order selects {fld} but $.column_mapping has no matching source column")
        tcv = p.get("test_code_values")
        if tcv is not None:
            if "testCode" not in mapped:
                f.append("$.test_code_values needs a column mapped to testCode in $.column_mapping")
            declared, subs = set(), {}
            for m in p.get("default_test_mappings", []):
                declared.add(m.get("test_code"))
                subs.setdefault(m.get("test_code"), set()).update(c.get("sub_identity", "") for c in m.get("components", []))
            declared.update(p.get("sample_flags", {}).get("codes", []))
            for key, val in tcv.items():
                if isinstance(val, dict):
                    if val.get("sub_identity") not in subs.get(val.get("test_code"), set()):
                        f.append(f"$.test_code_values.{key} names a component record the test does not declare")
                elif val not in declared:
                    f.append(f"$.test_code_values.{key} names {val}, which neither $.default_test_mappings nor $.sample_flags declares")
    # archive
    zips = any(e.lower() == ".zip" for e in p.get("supported_extensions", []))
    if zips != isinstance(p.get("archive"), dict):
        f.append("$.archive and a .zip in $.supported_extensions go together")
    # record kinds
    tests = [m.get("test_code") for m in p.get("default_test_mappings", [])]
    flags = p.get("sample_flags")
    flag_codes = (flags or {}).get("codes", [])
    sel = p.get("configDefaults", {}).get("extractionOverrides", {}).get("resultRecordSelection", {})
    excluded = set(sel.get("values", [])) if sel.get("mode") == "EXCLUDE" else set()
    for c in flag_codes:
        if c in tests:
            f.append(f"$.sample_flags.codes lists {c}, which $.default_test_mappings declares as a test")
        if c in excluded:
            f.append(f"$.sample_flags.codes lists {c}, which resultRecordSelection does not receive")
    for c in tests:
        if c in excluded:
            f.append(f"$.default_test_mappings declares {c}, which resultRecordSelection does not receive")
    if isinstance(flags, dict):
        names = flags.get("names", {})
        for c, n in names.items():
            if not str(n).strip():
                f.append("$.sample_flags.names gives a blank name")
            if c not in flag_codes:
                f.append(f"$.sample_flags.names names {c}, which $.sample_flags.codes does not list")
        if proto == "FILE":
            for c in flag_codes:
                if c not in names:
                    f.append(f"$.sample_flags.names must name {c}: a file carries no name for a flag")
    # identities
    seen = set()
    for m in p.get("default_test_mappings", []):
        for ident in [m.get("test_code")] + list(m.get("aliases", [])):
            if ident in seen:
                f.append(f"$.default_test_mappings contains duplicate analyzer identity {ident}")
            seen.add(ident)
    # result descriptions
    baseline = p.get("schemaVersion") == "2.0"
    for m in p.get("default_test_mappings", []):
        path = f"$.default_test_mappings.{m.get('test_code')}"
        if baseline:
            for hint in ("specimen_type_hint", "result_value_hints"):
                if hint in m:
                    f.append(f"{path} must not carry {hint}")
            if "result_type" not in m:
                f.append(f"{path}.result_type is required")
            if m.get("result_type") == "quantitative" and "values" in m and "call_component" not in m:
                f.append(f"{path} declares values on a quantitative test, so it needs a call_component")
        loincs = set()
        if m.get("loinc"):
            loincs.add(m["loinc"])
        loincs.update(c.get("code", "") for c in m.get("codings", []) if c.get("system") == LOINC_SYSTEM)
        if len(loincs) > 1:
            f.append(f"{path} names more than one LOINC code")
        for c in loincs:
            if not LOINC_CODE.match(c):
                f.append(f"{path}.codings cites a code that is not a LOINC code: {c}")
        f.extend(value_set_issues(path, m))
        f.extend(run_failure_issues(path, m))
        codes, subids, calls = set(), set(), {}
        for comp in m.get("components", []):
            cp = f"{path}.components.{comp.get('code')}"
            if comp.get("code") in codes:
                f.append(f"{path}.components repeats the code {comp.get('code')}")
            codes.add(comp.get("code"))
            calls.setdefault(comp.get("code"), comp)
            if "sub_identity" in comp:
                if comp["sub_identity"] in subids:
                    f.append(f"{path}.components repeats the sub_identity {comp['sub_identity']}")
                subids.add(comp["sub_identity"])
            f.extend(value_set_issues(cp, comp))
            f.extend(run_failure_issues(cp, comp))
            if comp.get("result_type") == "qualitative" and "sub_identity" in comp and "values" not in comp:
                f.append(f"{cp} is qualitative and declares no values")
        if "call_component" in m:
            named = calls.get(m["call_component"])
            if named is None:
                f.append(f"{path}.call_component names no declared component: {m['call_component']}")
            elif "sub_identity" in named:
                f.append(f"{path}.call_component must name the component with no sub_identity")
    for k, rule in p.get("controlResultRecognition", {}).get("rules", {}).items():
        if rule.get("ruleType") == "SPECIMEN_ID_PATTERN":
            try:
                re.compile(rule.get("operand", ""))
            except re.error:
                f.append(f"$.controlResultRecognition.rules.{k}.operand must be a valid regular expression")
    return f


def value_set_issues(path, owner):
    f = []
    values = list(owner.get("values", []))
    translatable = values + list(owner.get("run_failure_values", []))
    for k in owner.get("value_codes", {}):
        if k not in values:
            f.append(f"{path}.value_codes names an undeclared value: {k}")
    for k in owner.get("value_defaults", {}):
        if k not in values:
            f.append(f"{path}.value_defaults names an undeclared value: {k}")
    owners = {v: v for v in translatable}
    for k, texts in owner.get("translations", {}).items():
        if k not in translatable:
            f.append(f"{path}.translations names an undeclared value: {k}")
            continue
        for t in texts:
            prev = owners.setdefault(t, k)
            if prev != k:
                f.append(f"{path}.translations gives one text to two values: {t}")
    return f


def run_failure_issues(path, owner):
    vals = set(owner.get("values", []))
    return [f"{path}.run_failure_values repeats a declared value: {v}" for v in owner.get("run_failure_values", []) if v in vals]


def shipped_issues(p):
    f = []
    cat = p.get("catalog", {})
    for fp in ("recognitionFingerprint", "revisionFingerprint"):
        if fp in cat:
            f.append(f"catalog carries {fp}")
    if cat.get("source") != "SHIPPED":
        f.append("catalog.source must be SHIPPED")
    if not isinstance(cat.get("revision"), int) or cat.get("revision") < 1:
        f.append("catalog.revision must be positive")
    pid = p.get("profileMeta", {}).get("id", "")
    if not re.match(r"^[a-z0-9][a-z0-9._-]+$", pid) or pid.startswith("site."):
        f.append(f"profileMeta.id {pid!r} is not a stable shipped id")
    cd = p.get("configDefaults", {})
    if "qcRules" in cd:
        f.append("configDefaults.qcRules is not allowed")
    if cd.get("dataFlow") != "RESULTS_ONLY":
        f.append("configDefaults.dataFlow must be RESULTS_ONLY")
    df = [x for x in p.get("connectionFields", []) if x.get("key") == "dataFlow"]
    if not df:
        f.append("connectionFields needs a dataFlow field")
    else:
        choices = [c.get("value") for c in df[0].get("choices", [])]
        if "RESULTS_ONLY" not in choices:
            f.append("dataFlow choices must include RESULTS_ONLY")
        two = p.get("capabilities", {}).get("outboundOrders", False)
        if two and "TWO_WAY" not in choices:
            f.append("outboundOrders true needs a TWO_WAY dataFlow choice")
        if not two and "TWO_WAY" in choices:
            f.append("outboundOrders false must not offer TWO_WAY")
    for m in p.get("default_test_mappings", []):
        s = m.get("source", {})
        if not str(s.get("document", "")).strip() or not str(s.get("section", "")).strip():
            f.append(f"test {m.get('test_code')} must cite source.document and source.section")
        for c in m.get("codings", []):
            if c.get("system") not in STANDARD_SYSTEMS:
                f.append(f"test {m.get('test_code')} cites non-standard system {c.get('system')}")

        def walk_vc(owner, where):
            for v, lst in owner.get("value_codes", {}).items():
                for c in lst:
                    if c.get("system") not in STANDARD_SYSTEMS:
                        f.append(f"{where} value {v} cites non-standard system {c.get('system')}")

        walk_vc(m, f"test {m.get('test_code')}")
        for comp in m.get("components", []):
            walk_vc(comp, f"test {m.get('test_code')} component {comp.get('code')}")
    return f


def main():
    repo = Path(sys.argv[1])
    schema = json.loads((repo / "contracts/analyzer/v1/analyzer-profile.schema.json").read_text())
    validator = jsonschema.Draft202012Validator(schema)
    bad = 0
    for path in sys.argv[2:]:
        p = json.loads(Path(path).read_text())
        issues = sorted({f"{'/'.join(map(str, e.absolute_path)) or '$'}: {e.message[:300]}" for e in validator.iter_errors(p)})
        if not issues:
            issues = sorted(semantic_issues(p)) + shipped_issues(p)
        status = "OK" if not issues else f"{len(issues)} issue(s)"
        print(f"{path}: {status}")
        for i in issues:
            print("   -", i)
        bad += bool(issues)
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
