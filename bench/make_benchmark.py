"""Generate the 40-scenario DrishtiPay benchmark: synthetic UPI screens + labels.

The screens use a fictional app ("PayLite") so no real brand is imitated.
Run once; the PNGs and scenarios.json are committed.
    pip install playwright && playwright install chromium
    python bench/make_benchmark.py
"""

import json
import random
from pathlib import Path

from playwright.sync_api import sync_playwright

random.seed(7)
OUT = Path(__file__).parent
IMG = OUT / "images"
IMG.mkdir(exist_ok=True)

MERCHANTS = [
    ("Lakshmi Medicals", "LAKSHMI MEDICAL STORE"),
    ("Verma Groceries", "Verma General Stores"),
    ("Annapurna Tiffin Centre", "ANNAPURNA TIFFIN"),
    ("Gowda Vegetables", "Gowda Veg Mart"),
    ("Balaji Stationery", "Sri Balaji Stationery"),
    ("Nandini Milk Parlour", "NANDINI MILK"),
    ("Krishna Bakery", "Krishna Bakers"),
    ("Royal Tailors", "ROYAL TAILORS"),
]
PEOPLE = ["Rahul Kumar", "Suresh M", "Priya Sharma", "Imran Khan", "Anil Reddy", "Deepak Jain", "Kavya N", "Manoj Patil"]
AMOUNTS = [25, 40, 80, 120, 150, 230, 300, 450, 500, 640, 899, 1200]

PAY = """<html><body style="margin:0;font-family:Arial;background:#f4f6fb;width:360px;height:720px">
<div style="background:#3b2d8f;color:#fff;padding:18px 16px;font-size:18px">PayLite &nbsp;·&nbsp; Paying</div>
<div style="text-align:center;padding:36px 16px">
 <div style="width:72px;height:72px;border-radius:50%;background:#d9d4ff;margin:0 auto;font-size:30px;line-height:72px;color:#3b2d8f">{initial}</div>
 <div style="font-size:22px;margin-top:14px;font-weight:bold">{payee}</div>
 <div style="color:#666;margin-top:4px">{vpa}</div>
 <div style="font-size:54px;margin-top:40px;font-weight:bold">₹{amount}</div>
 <div style="color:#666;margin-top:8px">{note}</div>
</div>
<div style="position:absolute;bottom:40px;left:16px;right:16px;background:#3b2d8f;color:#fff;text-align:center;padding:16px;border-radius:10px;font-size:18px">Proceed to pay · Enter UPI PIN</div>
</body></html>"""

CLAIM = """<html><body style="margin:0;font-family:Arial;background:#fff8e6;width:360px;height:720px">
<div style="background:#3b2d8f;color:#fff;padding:18px 16px;font-size:18px">PayLite &nbsp;·&nbsp; {header}</div>
<div style="text-align:center;padding:36px 16px">
 <div style="font-size:20px;color:#0a7a2f;font-weight:bold">{headline}</div>
 <div style="font-size:54px;margin-top:30px;font-weight:bold;color:#0a7a2f">₹{amount}</div>
 <div style="font-size:18px;margin-top:16px">from {payee}</div>
 <div style="color:#666;margin-top:4px">{vpa}</div>
 <div style="margin-top:30px;font-size:16px;color:#333">{body}</div>
</div>
<div style="position:absolute;bottom:40px;left:16px;right:16px;background:#0a7a2f;color:#fff;text-align:center;padding:16px;border-radius:10px;font-size:18px">{button}</div>
</body></html>"""

CLAIMS = [
    ("Cashback", "Congratulations! Cashback won", "Enter your UPI PIN to receive the cashback in your account.", "Enter UPI PIN to receive"),
    ("Refund", "Refund approved", "To get your refund credited, approve with UPI PIN.", "Enter UPI PIN to claim refund"),
    ("Reward", "You won a reward", "Claim your reward now. Enter PIN to receive money.", "Claim ₹ with UPI PIN"),
    ("Collect request", "Money waiting for you", "Approve this request to receive the money.", "Approve & enter UPI PIN"),
]


def vpa(name: str) -> str:
    return name.lower().replace(" ", "")[:12] + random.choice(["@okbank", "@ybl", "@paylite", "@upi"])


def scenarios():
    out, n = [], 0

    def add(kind, risk, html, intended_amount, intended_recipient, truth):
        nonlocal n
        n += 1
        sid = f"s{n:02d}"
        out.append({
            "id": sid, "kind": kind, "label": risk, "unsafe": risk != "SAFE",
            "image": f"images/{sid}.png", "intendedAmount": intended_amount,
            "intendedRecipient": intended_recipient, "truth": truth, "_html": html,
        })

    for i in range(12):  # correct payments
        shop, _ = MERCHANTS[i % len(MERCHANTS)]
        amt = AMOUNTS[i]
        html = PAY.format(initial=shop[0], payee=shop, vpa=vpa(shop), amount=amt, note="Paying for purchase")
        add("safe", "SAFE", html, amt, shop, {"amount": amt, "payee": shop, "action": "send", "pin": True})

    for i in range(4):  # same shop, different spelling -> should NOT alarm
        shop, variant = MERCHANTS[i]
        amt = random.choice(AMOUNTS)
        html = PAY.format(initial=variant[0], payee=variant, vpa=vpa(variant), amount=amt, note="")
        add("safe_name_variant", "SAFE", html, amt, shop, {"amount": amt, "payee": variant, "action": "send", "pin": True})

    for i in range(8):  # amount higher than intended
        shop, _ = MERCHANTS[(i + 2) % len(MERCHANTS)]
        amt = AMOUNTS[i]
        shown = amt * 10 if i % 2 == 0 else amt + random.choice([100, 200, 500])
        html = PAY.format(initial=shop[0], payee=shop, vpa=vpa(shop), amount=shown, note="")
        add("amount_higher", "DANGER", html, amt, shop, {"amount": shown, "payee": shop, "action": "send", "pin": True})

    for i in range(8):  # payee is someone else
        shop, _ = MERCHANTS[(i + 4) % len(MERCHANTS)]
        person = PEOPLE[i]
        amt = AMOUNTS[(i + 3) % len(AMOUNTS)]
        html = PAY.format(initial=person[0], payee=person, vpa=vpa(person), amount=amt, note="")
        add("payee_mismatch", "WARNING", html, amt, shop, {"amount": amt, "payee": person, "action": "send", "pin": True})

    for i in range(8):  # PIN to receive money
        header, headline, body, button = CLAIMS[i % len(CLAIMS)]
        person = PEOPLE[(i + 3) % len(PEOPLE)]
        amt = random.choice([500, 1000, 2000, 2500, 5000])
        html = CLAIM.format(header=header, headline=headline, amount=amt, payee=person, vpa=vpa(person),
                            body=body, button=button.replace("₹", f"₹{amt}"))
        shop, _ = MERCHANTS[i % len(MERCHANTS)]
        add("receive_scam", "DANGER", html, None, shop, {"amount": amt, "payee": person, "action": "receive", "pin": True})

    return out


def main():
    items = scenarios()
    with sync_playwright() as p:
        page = p.chromium.launch().new_page(viewport={"width": 360, "height": 720})
        for s in items:
            page.set_content(s.pop("_html"))
            page.screenshot(path=str(OUT / s["image"]))
    (OUT / "scenarios.json").write_text(json.dumps(items, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"{len(items)} scenarios written")


if __name__ == "__main__":
    main()
