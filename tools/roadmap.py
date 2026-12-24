"""Render and verify the version-controlled RaceSense tracker."""
import argparse, json, sys
from pathlib import Path
from urllib.parse import urlparse
ROOT = Path(__file__).resolve().parents[1]
valid = {"pending","ready","in_progress","blocked","in_review","verified","deferred"}
def get_state():
    state=json.loads((ROOT/"docs/phases.json").read_text())
    phases=state["phases"]
    if [p["id"] for p in phases] != [f"TEL-{i:03}" for i in range(24)]:
        raise ValueError("Unexpected or missing phase IDs")
    for p in phases:
        if p["status"] not in valid: raise ValueError(f"Unknown status: {p['id']}")
        if p["status"] in {"verified","deferred"} and not p["evidence"].strip():
            raise ValueError(f"Evidence/reason required: {p['id']}")
        if p["required"] and p["status"]=="deferred":
            raise ValueError(f"Required phase cannot be deferred: {p['id']}")
    return state
def render(state):
    phases=state["phases"]
    required=[p for p in phases if p["required"]]
    done=sum(p["status"]=="verified" for p in required)
    lines=["# RaceSense project roadmap","",f"**{done}/{len(required)} required phases verified ({done/len(required):.0%}).**",
           "", "Conditional phases are tracked separately until approved. A plan or starter preview is not a verified engineering phase.",
           "", "| Phase | Milestone | Work | Scope | Status | Acceptance gate | Evidence |",
           "|---|---|---|---|---|---|---|"]
    for p in phases:
        fields=[p["id"],p["milestone"],p["title"],"Required" if p["required"] else "Conditional",p["status"].replace("_"," ").title(),p["acceptance"],p["evidence"] or "—"]
        lines.append("| "+" | ".join(str(x).replace("|",r"\|").replace("\n"," ") for x in fields)+" |")
    lines+=["","Update docs/phases.json after evidence review; regenerate with `python3 tools/roadmap.py`.",""]
    return "\n".join(lines)
def release_gate(state):
    # TEL-023 is the actual deployment & post-deploy smoke check; cannot precede deployment.
    blockers=[p["id"] for p in state["phases"] if p["id"]!="TEL-023" and
              (p["status"]!="verified" if p["required"] else p["status"] not in {"verified","deferred"})]
    cfg=json.loads((ROOT/"web-dashboard/config.json").read_text())
    url=urlparse(cfg.get("api_url",""))
    if cfg.get("mode")!="public_demo" or url.scheme!="https" or not url.hostname or url.username or url.password or url.query or url.fragment or not url.path.endswith("/api/v1/public/demo/snapshot"):
        blockers.append("approved HTTPS public snapshot configuration")
    if state.get("publication_approved") is not True: blockers.append("documented owner/publication approval")
    if blockers: raise ValueError("Publication blocked: "+", ".join(blockers))
def main():
    parser=argparse.ArgumentParser(); parser.add_argument("--check",action="store_true"); parser.add_argument("--release",action="store_true"); args=parser.parse_args()
    state=get_state(); target=ROOT/"ROADMAP.md"; generated=render(state)
    if args.check or args.release:
        if not target.exists() or target.read_text()!=generated: raise ValueError("ROADMAP.md is out of sync; regenerate")
    else: target.write_text(generated)
    if args.release: release_gate(state)
    print("Roadmap verified" if args.check or args.release else "Roadmap generated")
if __name__=="__main__":
    try: main()
    except (ValueError,KeyError) as exc: print(exc,file=sys.stderr);sys.exit(1)
