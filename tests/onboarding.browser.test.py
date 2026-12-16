#!/usr/bin/env python3
"""Browser verification for onboarding draft preservation on service switch and retry state."""

import functools
import http.server
import json
import os
import socketserver
import threading
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DIST_DIR = ROOT / "dist"
SCREENSHOT_DIR = Path(os.environ.get("ONBOARDING_SCREENSHOT_DIR", "")) if os.environ.get("ONBOARDING_SCREENSHOT_DIR") else None


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_static_server():
    handler = functools.partial(QuietHandler, directory=str(DIST_DIR))
    server = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server, f"http://127.0.0.1:{port}"


def fill_web_briefing(page, include_contact=True):
    page.locator('input[name="service"][value="web"]').check()
    page.locator("#detail-button").click()

    # Step 1
    page.locator('input[name="name"]').fill("Ana García")
    page.locator('input[name="project"]').fill("Estudio Norte")
    page.locator("#next-button").click()

    # Step 2
    page.locator('textarea[name="business"]').fill("Arquitectura residencial sostenible")
    page.locator('textarea[name="audience"]').fill("Familias y promotores locales")
    page.locator("#next-button").click()

    # Step 3
    page.locator('input[name="goal"][value="vender"]').check()
    page.locator('textarea[name="success"]').fill("Recibir 15 consultas cualificadas al mes")
    page.locator("#next-button").click()

    # Step 4
    page.locator('input[name="needs"][value="landing"]').check()
    page.locator('input[name="needs"][value="tienda"]').check()
    page.locator('textarea[name="mustHave"]').fill("Integración con calendario y catálogo")
    page.locator("#next-button").click()

    # Step 5
    page.locator('textarea[name="sections"]').fill("Inicio, Proyectos, Proceso, Contacto")
    page.locator('textarea[name="materials"]').fill("Logo vectorial y fotografías de obra")
    page.locator("#next-button").click()

    # Step 6
    page.locator('textarea[name="referenceUrls"]').fill("https://ejemplo-arquitectura.test")
    page.locator('textarea[name="referenceNotes"]').fill("Minimalismo cálido, evitar colores estridentes")

    if include_contact:
        page.locator("#next-button").click()
        # Step 7
        page.locator('input[name="email"]').fill("ana@estudionorte.test")
        page.locator('textarea[name="timing"]').fill("Lanzamiento en otoño")
        page.locator('input[name="consent"]').check()


def test_draft_preserved_across_service_switch_and_reload(context, base_url):
    page = context.new_page()
    page.route("**/api/form-challenge", lambda route: route.fulfill(
        status=200,
        content_type="application/json",
        body=json.dumps({
            "token": "1700000000000.11111111-1111-1111-1111-111111111111.sig1",
            "issuedAt": int(time.time() * 1000) - 5000,
            "minWaitMs": 2500,
            "expiresAt": int(time.time() * 1000) + 3600_000,
        }),
    ))

    page.goto(f"{base_url}/onboarding.html", wait_until="networkidle")
    fill_web_briefing(page, include_contact=False)

    # Go back to Step 0
    for _ in range(6):
        page.locator("#back-button").click()

    # Attempting to switch to AI prompts before discarding; keeping answers preserves web selection
    page.locator('input[name="service"][value="ai"]').click()
    page.locator(".draft-dialog[open]").wait_for(timeout=3000)
    page.locator('.draft-dialog [value="keep"]').click()
    assert page.locator('input[name="service"][value="web"]').is_checked()

    # Switch into short mode (which disables steps 1..6) and save a question
    page.locator("#next-button").click()
    page.locator('textarea[name="question"]').fill("Queremos rediseñar nuestra web en otoño")

    # Verify draft in localStorage preserved all disabled web fields and omitted website honeypot
    raw_draft = page.evaluate('localStorage.getItem("waika-briefing-draft-v1")')
    assert raw_draft, "Expected draft in localStorage after switching to short mode"
    draft = json.loads(raw_draft)
    data = draft["data"]
    assert data["service"] == "web"
    assert "website" not in data
    assert data["question"] == "Queremos rediseñar nuestra web en otoño"
    assert data["audience"] == "Familias y promotores locales"
    assert data["goal"] == "vender"
    assert data["success"] == "Recibir 15 consultas cualificadas al mes"
    assert sorted(data["needs"]) == ["landing", "tienda"]
    assert data["mustHave"] == "Integración con calendario y catálogo"
    assert data["sections"] == "Inicio, Proyectos, Proceso, Contacto"
    assert data["materials"] == "Logo vectorial y fotografías de obra"
    assert data["referenceUrls"] == "https://ejemplo-arquitectura.test"
    assert data["referenceNotes"] == "Minimalismo cálido, evitar colores estridentes"

    # Reload and expand back to the full detailed web path
    page.reload(wait_until="networkidle")
    page.locator("#expand-brief").click()

    # Step 1
    assert page.locator('input[name="name"]').input_value() == "Ana García"
    assert page.locator('input[name="project"]').input_value() == "Estudio Norte"

    # Step 2
    page.locator("#next-button").click()
    assert page.locator('textarea[name="business"]').input_value() == "Arquitectura residencial sostenible"
    assert page.locator('textarea[name="audience"]').input_value() == "Familias y promotores locales"

    # Step 3
    page.locator("#next-button").click()
    assert page.locator('input[name="goal"][value="vender"]').is_checked()
    assert page.locator('textarea[name="success"]').input_value() == "Recibir 15 consultas cualificadas al mes"

    # Step 4
    page.locator("#next-button").click()
    assert page.locator('input[name="needs"][value="landing"]').is_checked()
    assert page.locator('input[name="needs"][value="tienda"]').is_checked()
    assert page.locator('textarea[name="mustHave"]').input_value() == "Integración con calendario y catálogo"

    if SCREENSHOT_DIR:
        SCREENSHOT_DIR.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(SCREENSHOT_DIR / "onboarding-draft-restored.png"), full_page=True)

    # Step 5
    page.locator("#next-button").click()
    assert page.locator('textarea[name="sections"]').input_value() == "Inicio, Proyectos, Proceso, Contacto"
    assert page.locator('textarea[name="materials"]').input_value() == "Logo vectorial y fotografías de obra"

    # Step 6
    page.locator("#next-button").click()
    assert page.locator('textarea[name="referenceUrls"]').input_value() == "https://ejemplo-arquitectura.test"
    assert page.locator('textarea[name="referenceNotes"]').input_value() == "Minimalismo cálido, evitar colores estridentes"

    page.close()
    print("PASS: draft preserved across keep-dialog, short mode, reload, and expand")


def test_502_retry_immediate_state_and_fast_delivery(context, base_url):
    page = context.new_page()
    challenge_calls = []
    briefing_calls = []

    def handle_challenge(route):
        call_num = len(challenge_calls) + 1
        challenge_calls.append(call_num)
        # First challenge is already aged past 2500ms; any subsequent challenge requires full 2500ms wait.
        now_ms = int(time.time() * 1000)
        issued_at = now_ms - 5000 if call_num == 1 else now_ms
        route.fulfill(
            status=200,
            content_type="application/json",
            body=json.dumps({
                "token": f"{issued_at}.22222222-2222-2222-2222-22222222222{call_num}.sig{call_num}",
                "issuedAt": issued_at,
                "minWaitMs": 2500,
                "expiresAt": now_ms + 3600_000,
            }),
        )

    def handle_briefing(route):
        payload = json.loads(route.request.post_data)
        briefing_calls.append(payload)
        attempt = len(briefing_calls)
        if attempt == 1:
            # Non-JSON 502 error page
            route.fulfill(status=502, content_type="text/html", body="<html><body>502 Bad Gateway</body></html>")
        elif attempt == 2:
            # JSON 502
            route.fulfill(
                status=502,
                content_type="application/json",
                body=json.dumps({"success": False, "message": "No hemos podido confirmar el registro."}),
            )
        else:
            route.fulfill(
                status=200,
                content_type="application/json",
                body=json.dumps({
                    "success": True,
                    "reference": "WK-AABBCCDDEEFF",
                    "crmAccepted": True,
                    "webhookAccepted": True,
                }),
            )

    page.route("**/api/form-challenge", handle_challenge)
    page.route("**/api/briefing", handle_briefing)

    page.goto(f"{base_url}/onboarding.html", wait_until="networkidle")
    fill_web_briefing(page, include_contact=True)

    # Attempt 1: non-JSON 502
    page.locator("#next-button").click()
    page.locator("#briefing-status.error").wait_for(timeout=3000)
    assert "No hemos podido confirmar el registro" in page.locator("#briefing-status").text_content()
    assert "Enviar solicitud" in page.locator("#next-button").text_content()
    assert len(challenge_calls) == 1

    # Attempt 2: JSON 502 — check immediate sending UI synchronously on click
    immediate = page.evaluate("""() => {
      const btn = document.querySelector("#next-button");
      const status = document.querySelector("#briefing-status");
      btn.click();
      return { btnText: btn.textContent, statusText: status.textContent, statusClass: status.className, disabled: btn.disabled };
    }""")
    assert immediate["btnText"] == "Enviando tu solicitud…", f"Expected immediate sending button text, got {immediate!r}"
    assert immediate["statusText"] == "Enviando tu solicitud…", f"Expected immediate sending status, got {immediate!r}"
    assert immediate["statusClass"] == "form-status", f"Expected cleared error class, got {immediate!r}"
    assert immediate["disabled"] is True

    page.locator("#briefing-status.error").wait_for(timeout=3000)
    assert len(challenge_calls) == 1

    # Attempt 3: 200 OK — should reuse challenge and complete quickly (< 1000ms)
    t0 = time.monotonic()
    page.locator("#next-button").click()
    page.locator("#briefing-status.briefing-success").wait_for(timeout=3000)
    elapsed_ms = (time.monotonic() - t0) * 1000

    assert elapsed_ms < 1000, f"Retry took too long ({elapsed_ms:.0f}ms); challenge was likely refetched"
    assert len(challenge_calls) == 1, f"Expected 1 challenge call, got {len(challenge_calls)}"
    assert len(briefing_calls) == 3
    assert briefing_calls[0]["formChallenge"] == briefing_calls[1]["formChallenge"] == briefing_calls[2]["formChallenge"]
    assert briefing_calls[0]["submissionId"] == briefing_calls[1]["submissionId"] == briefing_calls[2]["submissionId"]
    assert "WK-AABBCCDDEEFF" in page.locator("#briefing-reference").text_content()

    if SCREENSHOT_DIR:
        SCREENSHOT_DIR.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(SCREENSHOT_DIR / "onboarding-retry-success.png"), full_page=True)

    page.close()
    print(f"PASS: 502 retry showed immediate sending state and succeeded in {elapsed_ms:.0f}ms reusing challenge")


def test_403_refetches_challenge_with_immediate_sending_state(context, base_url):
    page = context.new_page()
    challenge_calls = []
    briefing_calls = []

    def handle_challenge(route):
        call_num = len(challenge_calls) + 1
        challenge_calls.append(call_num)
        now_ms = int(time.time() * 1000)
        # First challenge ready immediately; second challenge requires 400ms wait to test immediate UI during wait
        issued_at = now_ms - 5000 if call_num == 1 else now_ms
        min_wait = 2500 if call_num == 1 else 400
        route.fulfill(
            status=200,
            content_type="application/json",
            body=json.dumps({
                "token": f"{issued_at}.33333333-3333-3333-3333-33333333333{call_num}.sig{call_num}",
                "issuedAt": issued_at,
                "minWaitMs": min_wait,
                "expiresAt": now_ms + 3600_000,
            }),
        )

    def handle_briefing(route):
        payload = json.loads(route.request.post_data)
        briefing_calls.append(payload)
        if len(briefing_calls) == 1:
            route.fulfill(
                status=403,
                content_type="application/json",
                body=json.dumps({"success": False, "message": "La validación del formulario ha caducado."}),
            )
        else:
            route.fulfill(
                status=200,
                content_type="application/json",
                body=json.dumps({"success": True, "reference": "WK-112233445566"}),
            )

    page.route("**/api/form-challenge", handle_challenge)
    page.route("**/api/briefing", handle_briefing)

    page.goto(f"{base_url}/onboarding.html", wait_until="networkidle")
    fill_web_briefing(page, include_contact=True)

    # Attempt 1: 403 clears formChallenge
    page.locator("#next-button").click()
    page.locator("#briefing-status.error").wait_for(timeout=3000)
    assert len(challenge_calls) == 1

    # Attempt 2: must immediately show sending state while fetching a new challenge & waiting minWaitMs
    page.locator("#next-button").click()
    assert page.locator("#next-button").text_content() == "Enviando tu solicitud…"
    assert page.locator("#briefing-status").text_content() == "Enviando tu solicitud…"

    page.locator("#briefing-status.briefing-success").wait_for(timeout=3000)
    assert len(challenge_calls) == 2
    assert briefing_calls[0]["formChallenge"] != briefing_calls[1]["formChallenge"]

    page.close()
    print("PASS: 403 cleared challenge and refetched with immediate sending state")


def test_challenge_error_restores_button_label(context, base_url):
    page = context.new_page()
    page.route("**/api/form-challenge", lambda route: route.fulfill(
        status=503,
        content_type="application/json",
        body=json.dumps({"message": "Protección del formulario no configurada."}),
    ))

    page.goto(f"{base_url}/onboarding.html", wait_until="networkidle")
    fill_web_briefing(page, include_contact=True)

    page.locator("#next-button").click()
    page.locator("#briefing-status.error").wait_for(timeout=3000)
    assert "No pudimos validar el formulario" in page.locator("#briefing-status").text_content()
    btn_text = page.locator("#next-button").text_content()
    assert "Enviar solicitud" in btn_text and "↗" in btn_text, f"Unexpected button label: {btn_text!r}"
    assert not page.locator("#next-button").is_disabled()

    page.close()
    print("PASS: challenge error restored 'Enviar solicitud ↗' button label")


def main():
    server, base_url = start_static_server()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            try:
                for test_fn in (
                    test_draft_preserved_across_service_switch_and_reload,
                    test_502_retry_immediate_state_and_fast_delivery,
                    test_403_refetches_challenge_with_immediate_sending_state,
                    test_challenge_error_restores_button_label,
                ):
                    context = browser.new_context(viewport={"width": 1280, "height": 900})
                    try:
                        test_fn(context, base_url)
                    finally:
                        context.close()
            finally:
                browser.close()
    finally:
        server.shutdown()
        server.server_close()


if __name__ == "__main__":
    main()
